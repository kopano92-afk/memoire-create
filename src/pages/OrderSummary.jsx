import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { functions, auth, db } from "../firebase/config";
import { httpsCallable } from "firebase/functions";
import PargoPicker from "../components/PargoPicker";
import GiftOptions from "../components/GiftOptions";
import { earliestGiftDate, latestGiftDate, formatGiftDate, isIsoDate } from "../data/gift";
import { TEMPLATES as ALL_TEMPLATES } from "../data/templates";
import { fetchPricing, DEFAULT_DELIVERY_OPTIONS } from "../data/pricing";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import Barcode from "../design/Barcode";
import Parcel from "../design/Parcel";
import { coverOf } from "../design/covers";
import { setIssue } from "../design/issue";
import { applyLook } from "../design/looks";
import "./checkout.css";

const SA_PROVINCES = [
  "Eastern Cape","Free State","Gauteng","KwaZulu-Natal",
  "Limpopo","Mpumalanga","Northern Cape","North West","Western Cape",
];

export default function OrderSummaryApp() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state || {};
  const templateId = Number(state.templateId);
  const template = ALL_TEMPLATES.find(t => t.id === templateId);

  if (!template) {
    return (
      <div className="mc">
        <SiteNav step={2} />
        <main className="mc-page mc-empty">
          <h1 className="mc-h mc-h1">Nothing to order yet</h1>
          <p className="mc-lead">Pick a design first. If you started one before, it is in your drafts.</p>
          <div className="mc-chips"><Link className="mc-btn" to="/templates">See the designs</Link><Link className="mc-btn line" to="/drafts">My drafts</Link></div>
        </main>
      </div>
    );
  }

  // Hooks must not run after an early return, so the checkout form lives in its own component.
  return <OrderSummaryForm template={template} state={state} navigate={navigate} />;
}

function OrderSummaryForm({ template, state, navigate }) {
  const pageCount = state.pageCount || 12;
  const nfc = state.nfc || false;
  const title = state.designName || template.name; // a blended design has a name of its own
  const extras = state.extras || (nfc ? [{ label: "Video chip and QR page", detail: "Opens the link or video you added" }] : []);
  const [draftId] = useState(() => sessionStorage.getItem(`memoire_draft_${template.id}`) || null);
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    setIssue({ category: template.category });
    applyLook(template.category);
    window.scrollTo(0, 0);
    document.documentElement.classList.add("no-chat");
    return () => document.documentElement.classList.remove("no-chat");
  }, [template.category]);

  useEffect(() => {
    if (draftId) getDoc(doc(db, "drafts", draftId)).then((snap) => snap.exists() && setDraft(snap.data())).catch(() => {});
  }, [draftId]);

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    address1: "", address2: "", city: "", province: "", postalCode: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [deliveryOptionId, setDeliveryOptionId] = useState(null);
  const [deliveryOptions, setDeliveryOptions] = useState(DEFAULT_DELIVERY_OPTIONS);

  useEffect(() => {
    fetchPricing().then(({ deliveryOptions }) => setDeliveryOptions(deliveryOptions));
  }, []);
  
  const [isGift, setIsGift] = useState(false);
  const [gift, setGift] = useState({ recipientName: "", sendTo: "recipient", arriveBy: "", note: "", hidePrice: true });
  const sendToRecipient = isGift && gift.sendTo === "recipient";

  // Until a delivery method is chosen, allow any date the fastest one can make.
  const earliestDate = deliveryOptionId
    ? earliestGiftDate(deliveryOptionId)
    : deliveryOptions.filter(d => !d.disabled).map(d => earliestGiftDate(d.id)).sort()[0];
  const giftDateTooSoon = isGift && isIsoDate(gift.arriveBy) && gift.arriveBy < earliestDate;

  function handleGiftChange(changes) {
    setGift(g => ({ ...g, ...changes }));
    setErrors(er => {
      const next = { ...er };
      Object.keys(changes).forEach(key => { delete next[key]; });
      return next;
    });
  }

  const [cgSearching, setCgSearching] = useState(false);
  const [cgResults, setCgResults] = useState([]);
  const [cgSelectedPoint, setCgSelectedPoint] = useState(null);
  const [pargoSelectedPoint, setPargoSelectedPoint] = useState(null);
  
  const magazinePrice = state.price || 399;
  const selectedDelivery = deliveryOptions.find(d => d.id === deliveryOptionId);
  const deliveryPrice = selectedDelivery ? selectedDelivery.price : 0;

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [promoChecking, setPromoChecking] = useState(false);

  const calcPromoDiscount = (price, promo) => {
    if (!promo) return 0;
    let amt = 0;
    if (promo.discountType === "percentage") amt = Math.round(price * (promo.discountValue / 100));
    else if (promo.discountType === "flat") amt = Math.round(promo.discountValue);
    return Math.max(0, Math.min(amt, price));
  };

  const promoDiscountAmount = calcPromoDiscount(magazinePrice, appliedPromo);
  const discountedMagazinePrice = magazinePrice - promoDiscountAmount;
  const total = discountedMagazinePrice + deliveryPrice;

  async function handleApplyPromo() {
    const code = promoInput.trim();
    if (!code) return;
    setPromoChecking(true);
    setPromoError("");
    try {
      const validate = httpsCallable(functions, "validatePromoCode");
      const result = await validate({ code, pageCount });
      setAppliedPromo({ code: code.toUpperCase(), discountType: result.data.discountType, discountValue: result.data.discountValue });
    } catch (err) {
      console.error("Promo validation failed:", err);
      setAppliedPromo(null);
      setPromoError(err.message || "This code isn't valid.");
    } finally {
      setPromoChecking(false);
    }
  }

  function handleRemovePromo() {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoError("");
  }

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: undefined }));
  }

  function validate() {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Please fill this in";
    if (!form.lastName.trim()) e.lastName = "Please fill this in";
    if (!form.email.trim() || !form.email.includes("@")) e.email = "Please check your email address";
    if (!form.phone.trim()) e.phone = "Please fill this in";
    if (!form.address1.trim()) e.address1 = "Please fill this in";
    if (!form.city.trim()) e.city = "Please fill this in";
    if (!form.province) e.province = "Please fill this in";
    if (!form.postalCode.trim()) e.postalCode = "Please fill this in";
    if (isGift) {
      if (!gift.recipientName.trim()) e.recipientName = "Please fill this in";
      if (!isIsoDate(gift.arriveBy)) e.arriveBy = "Please choose a date";
      else if (gift.arriveBy < earliestDate) e.arriveBy = `The earliest we can do is ${formatGiftDate(earliestDate)}`;
      else if (gift.arriveBy > latestGiftDate()) e.arriveBy = `Please choose a date before ${formatGiftDate(latestGiftDate())}`;
    }
    return e;
  }

  function fail(found) {
    setErrors(found);
    setTimeout(() => {
      const first = document.querySelector(".ck [aria-invalid=true], .ck [role=alert]");
      first?.scrollIntoView({ block: "center", behavior: "smooth" });
      first?.focus?.({ preventScroll: true });
    });
  }

  function handlePay() {
    const e = validate();
    if (!deliveryOptionId) e.delivery = "Choose how it should get to you";
    if (Object.keys(e).length) return fail(e);

    if (!auth.currentUser) return fail({ pay: "Please sign in to finish this order." });
    if ((deliveryOptionId === "courier_guy_locker" && !cgSelectedPoint) ||
        (deliveryOptionId === "pargo" && !pargoSelectedPoint)) {
      return fail({ delivery: "Choose a pickup point" });
    }
    if (![12, 24].includes(pageCount)) return fail({ pay: "Something went wrong with the number of pages. Please go back and pick the design again." });

    setSubmitting(true);

    const handler = window.PaystackPop.setup({
      key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
      email: form.email || "test@test.com",
      amount: Math.round(total * 100),
      currency: "ZAR",
      ref: "MEM-" + Date.now() + "-" + Math.floor(Math.random() * 10000),
      callback: (response) => {
        verifyAndCreateOrder(response.reference);
      },
      onClose: () => {
        setSubmitting(false);
      },
    });

    handler.openIframe();
  }

  async function verifyAndCreateOrder(reference) {
    try {
      const verifyPayment = httpsCallable(functions, "verifyPaystackPayment");
      const { data } = await verifyPayment({
        reference,
        orderData: {
          templateId: template.id,
          draftId,
          template: title,
          category: template.category,
          pageCount,
          nfc,
          price: magazinePrice,
          promoCode: appliedPromo?.code || null,
          total,
          shipping: form,
          delivery: {
            optionId: deliveryOptionId,
            pickupPoint: cgSelectedPoint || pargoSelectedPoint || null,
          },
          gift: isGift ? gift : null,
        },
      });

      // The next magazine in this design starts fresh.
      sessionStorage.removeItem(`memoire_draft_${template.id}`);
      navigate("/confirmation", {
        replace: true,
        state: {
          orderId: data?.orderId, templateId: template.id, title, category: template.category, pageCount, extras,
          magazinePrice, promo: appliedPromo?.code || null, discount: promoDiscountAmount, total,
          delivery: selectedDelivery, pickupPoint: cgSelectedPoint || pargoSelectedPoint || null, shipping: form, gift: isGift ? gift : null,
          cover: draft && { photos: draft.photos || {}, textValues: draft.textValues || {}, textStyles: draft.textStyles || {} },
        },
      });

    } catch (err) {
      console.error("Payment verification failed:", err);
      setSubmitting(false);
      fail({ pay: `We could not confirm the payment. Please email support@memoirecreate.co.za with this reference: ${reference}` });
    }
  }

  async function handleSearchCourierGuy() {
    setErrors(e => ({ ...e, address1: undefined }));
    const searchAddress = `${form.address1}, ${form.city}, ${form.province}`;
    if (!form.address1 || !form.city) {
      setErrors(e => ({ ...e, address1: "Fill in your address first" }));
      return;
    }
    setCgSearching(true);

    setCgResults([]);
    try {
      const search = httpsCallable(functions, "searchCourierGuyPickupPoints");
      const result = await search({ address: searchAddress, type: "locker" });
      setCgResults(result.data.points || []);
    } catch (err) {
      console.error("Courier Guy search failed:", err);
      setErrors(e => ({ ...e, delivery: "We could not find lockers near that address" }));
    } finally {
      setCgSearching(false);
    }
  }

  const field = (name, label, props = {}) => (
    <div className={props.half ? "" : "ck-full"}>
      <label className="mc-label" htmlFor={`ck-${name}`}>{label}</label>
      <input id={`ck-${name}`} name={name} className="mc-input" value={form[name]} onChange={handleChange} aria-invalid={!!errors[name]}
        type={props.type} inputMode={props.inputMode} autoComplete={props.auto} placeholder={props.placeholder} />
      {errors[name] && <p className="mc-bad">{errors[name]}</p>}
    </div>
  );
  const their = gift.recipientName.trim();
  const payLabel = submitting ? "One moment…" : `Pay R${total}`;

  return (
    <div className="mc ck">
      <SiteNav step={2} />
      <main>
        <div className="ck-main">
          <header>
            <h1 className="mc-h mc-h1">{sendToRecipient ? "Send it to them" : "Bring it home"}</h1>
            <p className="mc-lead">{title}, {pageCount} pages. <button type="button" className="mc-link" onClick={() => navigate(-1)}>Keep editing</button></p>
          </header>

          <section>
            <GiftOptions
              enabled={isGift}
              onToggle={(on) => { setIsGift(on); setErrors({}); }}
              gift={gift}
              onChange={handleGiftChange}
              errors={errors}
              earliestDate={earliestDate}
              latestDate={latestGiftDate()}
              dateTooSoon={giftDateTooSoon}
              deliveryLabel={selectedDelivery?.label}
            />
          </section>

          <section>
            <h2 className="mc-h mc-h3">Your details</h2>
            <div className="ck-form">
              {field("firstName", "First name", { half: true, auto: "given-name" })}
              {field("lastName", "Last name", { half: true, auto: "family-name" })}
              {field("email", "Email", { type: "email", auto: "email", placeholder: "you@example.com" })}
              {field("phone", "Phone", { type: "tel", auto: "tel", placeholder: "082 000 0000" })}
            </div>
            {sendToRecipient && <p className="mc-small">Order updates and courier calls come to you, so the surprise stays safe.</p>}
          </section>

          <section>
            <h2 className="mc-h mc-h3">{sendToRecipient ? (their ? `Where ${their} lives` : "Where they live") : "Where it’s going"}</h2>
            <div className="ck-form">
              {field("address1", "Street address", { auto: sendToRecipient ? "off" : "address-line1" })}
              {field("address2", "Flat, complex or unit, if there is one", { auto: sendToRecipient ? "off" : "address-line2" })}
              {field("city", "City or town", { half: true, auto: sendToRecipient ? "off" : "address-level2" })}
              {field("postalCode", "Postal code", { half: true, inputMode: "numeric", auto: sendToRecipient ? "off" : "postal-code" })}
              <div className="ck-full">
                <label className="mc-label" htmlFor="ck-province">Province</label>
                <select id="ck-province" name="province" className="mc-input" value={form.province} onChange={handleChange} aria-invalid={!!errors.province}>
                  <option value="">Choose one</option>
                  {SA_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                {errors.province && <p className="mc-bad">{errors.province}</p>}
              </div>
            </div>
          </section>

          <section>
            <h2 className="mc-h mc-h3">How it gets there</h2>
            <p>Printing takes 1 to 2 business days. The delivery time starts after that.</p>
            <div className="ck-list" role="radiogroup" aria-label="Delivery method">
              {deliveryOptions.map((opt) => {
                const late = isIsoDate(gift.arriveBy) && gift.arriveBy < earliestGiftDate(opt.id);
                return (
                  <label key={opt.id} className="mc-opt">
                    <input type="radio" name="deliveryOption" disabled={opt.disabled} checked={deliveryOptionId === opt.id}
                      onChange={() => { setDeliveryOptionId(opt.id); setCgResults([]); setCgSelectedPoint(null); setPargoSelectedPoint(null); setErrors({}); }} />
                    <span>
                      <b>{opt.label}</b>
                      <small>{opt.eta}</small>
                      {isGift && !opt.disabled && (
                        <small>{late ? `Too slow for your date. The earliest is ${formatGiftDate(earliestGiftDate(opt.id))}.` : `Can arrive from ${formatGiftDate(earliestGiftDate(opt.id))}`}</small>
                      )}
                    </span>
                    <b>R{opt.price}</b>
                  </label>
                );
              })}
            </div>
            {errors.delivery && <p className="mc-bad" role="alert">{errors.delivery}</p>}

            {deliveryOptionId === "courier_guy_locker" && (
              <div className="ck-list">
                <button type="button" className="mc-btn line" onClick={handleSearchCourierGuy} disabled={cgSearching}>{cgSearching ? "Looking…" : "Find lockers near me"}</button>
                {cgResults.map((point) => (
                  <label key={point.id} className="mc-opt">
                    <input type="radio" name="cgPoint" checked={cgSelectedPoint?.id === point.id} onChange={() => setCgSelectedPoint(point)} />
                    <span><b>{point.name}</b><small>{point.address}, {point.city}</small></span>
                  </label>
                ))}
              </div>
            )}
            {deliveryOptionId === "pargo" && (
              <div infinite-wrapper="true" className="infinite-wrapper ck-map">
                <PargoPicker address={`${form.address1}, ${form.city}`} onSelect={setPargoSelectedPoint} />
              </div>
            )}
          </section>
        </div>

        <aside className="ck-side">
          <Parcel templateId={template.id} data={draft} poster={coverOf(template)} gift={isGift} />
          <div className="mc-slipwrap">
            <div className="mc-slip">
              <dl>
                <dt>{title}, {pageCount} pages</dt><dd>R{magazinePrice}</dd>
                {promoDiscountAmount > 0 && <><dt>Code {appliedPromo.code}</dt><dd>−R{promoDiscountAmount}</dd></>}
                {extras.map((x) => <div key={x.label} className="ck-extra"><dt>{x.label}{x.detail && <small>{x.detail}</small>}</dt><dd>Free</dd></div>)}
                {isGift && <><dt>Gift card and note</dt><dd>Free</dd></>}
                <dt>{selectedDelivery ? selectedDelivery.label : "Delivery"}</dt><dd>{selectedDelivery ? `R${selectedDelivery.price}` : "Choose one"}</dd>
              </dl>
              <hr />
              <div className="ck-total"><span>{selectedDelivery ? "Total" : "Before delivery"}</span><b className="mc-h">R{total}</b></div>
              {appliedPromo ? (
                <p>{appliedPromo.code} is on. <button type="button" className="mc-link" onClick={handleRemovePromo}>Remove</button></p>
              ) : (
                <form className="ck-promo" onSubmit={(e) => { e.preventDefault(); handleApplyPromo(); }}>
                  <input className="mc-input" aria-label="Promo code" value={promoInput} autoComplete="off" onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoError(""); }} placeholder="Promo code" aria-invalid={!!promoError} />
                  <button className="mc-btn line" disabled={promoChecking || !promoInput.trim()}>{promoChecking ? "Checking…" : "Use it"}</button>
                </form>
              )}
              {promoError && <p className="mc-bad">{promoError}</p>}
              <button type="button" className="mc-btn wide" onClick={handlePay} disabled={submitting}>{payLabel}</button>
              {errors.pay && <p className="mc-bad" role="alert">{errors.pay}</p>}
              <p className="mc-small">You pay on Paystack’s secure page. We never see your card.</p>
              <Barcode seed={template.id} />
            </div>
          </div>
        </aside>
      </main>
      <div className="ck-bar"><span><small>{selectedDelivery ? "Total" : "Before delivery"}</small><b className="mc-h">R{total}</b></span><button type="button" className="mc-btn" onClick={handlePay} disabled={submitting}>{submitting ? "One moment…" : "Pay"}</button></div>
      <SiteFooter />
    </div>
  );
}
