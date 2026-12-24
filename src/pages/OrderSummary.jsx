import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { functions, auth } from "../firebase/config";
import { httpsCallable } from "firebase/functions";
import PargoPicker from "../components/PargoPicker";
import GiftOptions from "../components/GiftOptions";
import { earliestGiftDate, latestGiftDate, formatGiftDate, isIsoDate } from "../data/gift";
import { TEMPLATES as ALL_TEMPLATES } from "../data/templates";
import { fetchPricing, DEFAULT_DELIVERY_OPTIONS } from "../data/pricing";

const GOLD = "#c9a96e";
const BG = "#faf8f5";
const TEXT = "#1a1714";
const MUTED = "#8a8178";
const BORDER = "#d6cfc7";
const SURFACE = "#f2ede7";

const SA_PROVINCES = [
  "Eastern Cape","Free State","Gauteng","KwaZulu-Natal",
  "Limpopo","Mpumalanga","Northern Cape","North West","Western Cape",
];

const layoutCss = `
  .memoire-checkout-container {
    width: 100% !important;
    max-width: 1200px !important; 
    margin: 0 auto !important;
    padding: 24px 20px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .memoire-checkout-main, .memoire-checkout-sidebar { 
    width: 100%; 
    box-sizing: border-box; 
  }
  
  @media (min-width: 900px) {
    .memoire-checkout-container {
      display: grid !important;
      grid-template-columns: minmax(0, 1.2fr) 400px !important;
      align-items: start;
      gap: 60px !important;
      padding: 48px 40px !important;
    }
    .memoire-checkout-sidebar {
      position: sticky;
      top: 88px;
    }
  }
`;

function SectionLabel({ children }) {
  return (
    <p style={{
      fontFamily: "'DM Sans', sans-serif",
      fontSize: "10px", fontWeight: 600,
      letterSpacing: "0.12em", textTransform: "uppercase",
      color: MUTED, marginBottom: "14px", marginTop: 0,
    }}>
      {children}
    </p>
  );
}

function Divider({ my = 20 }) {
  return <div style={{ borderTop: `1px solid ${BORDER}`, margin: `${my}px 0` }} />;
}

function Card({ children, mb = 16 }) {
  return (
    <div style={{
      background: "#fff",
      border: `1px solid ${BORDER}`,
      borderRadius: "10px",
      padding: "20px",
      marginBottom: mb,
    }}>
      {children}
    </div>
  );
}

export default function OrderSummaryApp() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state || {};
  const templateId = state.templateId ?? 1;
  const template = ALL_TEMPLATES.find(t => t.id === templateId);

  if (!template) {
    return (
      <div style={{ background: "#faf8f5", minHeight: "100vh", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#1a1714" }}>Template not found</h2>
        <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#8a8178", marginBottom: 20 }}>We couldn't load the details for this template.</p>
        <button onClick={() => navigate("/")} style={{ padding: "10px 20px", background: "#c9a96e", color: "white", border: "none", borderRadius: 4, cursor: "pointer" }}>Return Home</button>
      </div>
    );
  }

  // Hooks must not run after an early return, so the checkout form lives in its own component.
  return <OrderSummaryForm template={template} state={state} navigate={navigate} />;
}

function OrderSummaryForm({ template, state, navigate }) {
  const pageCount = state.pageCount || 12;
  const nfc = state.nfc || false;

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
    if (!form.firstName.trim()) e.firstName = "Required";
    if (!form.lastName.trim()) e.lastName = "Required";
    if (!form.email.trim() || !form.email.includes("@")) e.email = "Valid email required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.address1.trim()) e.address1 = "Required";
    if (!form.city.trim()) e.city = "Required";
    if (!form.province) e.province = "Required";
    if (!form.postalCode.trim()) e.postalCode = "Required";
    if (isGift) {
      if (!gift.recipientName.trim()) e.recipientName = "Required";
      if (!isIsoDate(gift.arriveBy)) e.arriveBy = "Please choose a date";
      else if (gift.arriveBy < earliestDate) e.arriveBy = `The earliest we can do is ${formatGiftDate(earliestDate)}`;
      else if (gift.arriveBy > latestGiftDate()) e.arriveBy = `Please choose a date before ${formatGiftDate(latestGiftDate())}`;
    }
    return e;
  }

  function handlePay() {
    const e = validate();
     if (Object.keys(e).length) { setErrors(e); return; }

    if (!auth.currentUser) {
      setErrors({ email: "You must be signed in to complete this order." });
      return;
    }
    if (!deliveryOptionId) {
      setErrors({ address1: "Please choose a delivery method." });
      return;
    }
    if ((deliveryOptionId === "courier_guy_locker" && !cgSelectedPoint) ||
        (deliveryOptionId === "pargo" && !pargoSelectedPoint)) {
      setErrors({ address1: "Please select a pickup point before continuing." });
      return;
    }

    const VALID_PAGE_COUNTS = [12, 24];
    if (!VALID_PAGE_COUNTS.includes(pageCount)) {
      setErrors({ address1: "This template has an invalid page count. Please go back and reselect." });
      return;
    }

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
      const draftId = sessionStorage.getItem(`memoire_draft_${template.id}`) || null;

      const verifyPayment = httpsCallable(functions, "verifyPaystackPayment");
      await verifyPayment({
        reference,
        orderData: {
          templateId: template.id,
          draftId,
          template: template.name,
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

      // --- REDIRECT DIRECTLY TO DASHBOARD ---
      navigate('/dashboard');

    } catch (err) {
      console.error("Payment verification failed:", err);
      setErrors({ email: "Payment could not be verified. Please contact support with your reference: " + reference });
      setSubmitting(false);
    }
  }

  async function handleSearchCourierGuy() {
    setErrors(e => ({ ...e, address1: undefined }));
    const searchAddress = `${form.address1}, ${form.city}, ${form.province}`;
    if (!form.address1 || !form.city) {
      setErrors(e => ({ ...e, address1: "Fill in your address above first..." }));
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
      setErrors(e => ({ ...e, address1: "Could not find pickup points near that address." }));
    } finally {
      setCgSearching(false);
    }
  }

  const inp = (name) => ({
    width: "100%",
    padding: "11px 12px",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "15px",
    color: TEXT,
    background: "#fff",
    border: `1.5px solid ${errors[name] ? "#c0392b" : BORDER}`,
    borderRadius: "7px",
    outline: "none",
    boxSizing: "border-box",
  });

  const lbl = {
    display: "block",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "13px", fontWeight: 500,
    color: TEXT, marginBottom: "5px",
  };

  const err = {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "11px", color: "#c0392b", marginTop: "3px",
  };

  return (
    <div style={{ background: BG, minHeight: "100vh", paddingBottom: "60px", width: "100%" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        #root { 
  min-height: 100vh; 
}

        input:focus, select:focus { border-color: ${GOLD} !important; box-shadow: 0 0 0 3px ${GOLD}22; }
        input::placeholder, select::placeholder { color: ${MUTED}; }
        @keyframes spin { to { transform: rotate(360deg); } }
        ${layoutCss}
      `}</style>

      {/* Nav */}
      <nav style={{
        background: BG, borderBottom: `1px solid ${BORDER}`,
        padding: "0 20px", height: "56px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <span
          onClick={() => navigate('/')}
          style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", color: TEXT, letterSpacing: "0.04em", cursor: "pointer" }}
        >
          Mémoire Create
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          {["Personalise", "Review", "Pay"].map((step, i) => (
            <div key={step} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              {i > 0 && <div style={{ width: "16px", height: "1px", background: i <= 1 ? GOLD : BORDER }} />}
              <div style={{
                width: "18px", height: "18px", borderRadius: "50%",
                background: i === 1 ? GOLD : i < 1 ? "#e8dfd4" : "transparent",
                border: i === 2 ? `1px solid ${BORDER}` : "none",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "9px", fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif",
                color: i === 1 ? "#fff" : MUTED,
                flexShrink: 0,
              }}>
                {i < 1 ? "✓" : i + 1}
              </div>
              <span style={{
                fontFamily: "'DM Sans', sans-serif", fontSize: "11px",
                color: i === 1 ? TEXT : MUTED,
                fontWeight: i === 1 ? 600 : 400,
                display: i === 0 ? "none" : "inline",
              }}>
                {step}
              </span>
            </div>
          ))}
        </div>
      </nav>

      <div className="memoire-checkout-container">
        <div className="memoire-checkout-main">
          <button
            onClick={() => navigate(-1)}
            style={{
              background: 'none', border: 'none', padding: 0, cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: MUTED,
              marginBottom: 20, display: 'inline-flex', alignItems: 'center', gap: 6
            }}
          >
            ← Back
          </button>

          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "10px", color: MUTED, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "6px" }}>
            Almost there
          </p>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "26px", fontWeight: 400, color: TEXT, marginBottom: "24px" }}>
            Review your order
          </h1>

          <Card>
            <SectionLabel>Your magazine</SectionLabel>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "17px", color: TEXT, marginBottom: "3px" }}>
                  {template.name}
                </p>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED }}>
                  {template.category} · {pageCount} pages
                </p>
              </div>
              <span style={{
                background: SURFACE, border: `1px solid ${BORDER}`,
                borderRadius: "4px", padding: "2px 9px",
                fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: MUTED, flexShrink: 0,
              }}>
                {pageCount}pg
              </span>
            </div>

            {nfc && (
              <div style={{
                marginTop: "16px", padding: "11px 14px",
                background: "#fff8ee", border: "1px solid #e8d8b0",
                borderRadius: "8px", display: "flex", alignItems: "flex-start", gap: "10px",
              }}>
                <span style={{ fontSize: "16px", flexShrink: 0 }}>📱</span>
                <div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: TEXT, marginBottom: "2px" }}>
                    NFC chip included · <span style={{ color: GOLD }}>Free</span>
                  </p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: MUTED }}>
                    Video message uploaded — tap-to-play on delivery
                  </p>
                </div>
              </div>
            )}
          </Card>

          <Card>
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
          </Card>

          <Card>
            <SectionLabel>{sendToRecipient ? "Your details & their address" : "Contact & shipping address"}</SectionLabel>

            <div style={{ display: "flex", gap: "12px", marginBottom: "14px" }}>
              <div style={{ flex: 1 }}>
                <label style={lbl}>{sendToRecipient ? "Your first name" : "First name"}</label>
                <input name="firstName" value={form.firstName} onChange={handleChange} style={inp("firstName")} />
                {errors.firstName && <p style={err}>{errors.firstName}</p>}
              </div>
              <div style={{ flex: 1 }}>
                <label style={lbl}>{sendToRecipient ? "Your last name" : "Last name"}</label>
                <input name="lastName" value={form.lastName} onChange={handleChange} style={inp("lastName")} />
                {errors.lastName && <p style={err}>{errors.lastName}</p>}
              </div>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>{sendToRecipient ? "Your email" : "Email"}</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} style={inp("email")} />
              {errors.email && <p style={err}>{errors.email}</p>}
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>{sendToRecipient ? "Your phone" : "Phone"}</label>
              <input name="phone" value={form.phone} onChange={handleChange} style={inp("phone")} />
              {errors.phone && <p style={err}>{errors.phone}</p>}
              {sendToRecipient && (
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: MUTED, marginTop: "6px" }}>
                  Order updates and courier calls come to you, so the surprise stays safe.
                </p>
              )}
            </div>

            <Divider my={16} />

            {sendToRecipient && (
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: TEXT, marginBottom: "12px" }}>
                Where should we send {gift.recipientName.trim() || "their"}{gift.recipientName.trim() ? "’s" : ""} gift?
              </p>
            )}

            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>Address line 1</label>
              <input name="address1" value={form.address1} onChange={handleChange} style={inp("address1")} placeholder="Street address" />
              {errors.address1 && <p style={err}>{errors.address1}</p>}
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>Address line 2 (optional)</label>
              <input name="address2" value={form.address2} onChange={handleChange} style={inp("address2")} placeholder="Apartment, suite, unit, etc." />
            </div>

            <div style={{ display: "flex", gap: "12px", marginBottom: "14px" }}>
              <div style={{ flex: 1 }}>
                <label style={lbl}>City</label>
                <input name="city" value={form.city} onChange={handleChange} style={inp("city")} />
                {errors.city && <p style={err}>{errors.city}</p>}
              </div>
              <div style={{ flex: 1 }}>
                <label style={lbl}>Postal code</label>
                <input name="postalCode" value={form.postalCode} onChange={handleChange} style={inp("postalCode")} />
                {errors.postalCode && <p style={err}>{errors.postalCode}</p>}
              </div>
            </div>

            <div>
              <label style={lbl}>Province</label>
              <select name="province" value={form.province} onChange={handleChange} style={inp("province")}>
                <option value="">Select province</option>
                {SA_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              {errors.province && <p style={err}>{errors.province}</p>}
            </div>
          </Card>

          <Card mb={0}>
            <SectionLabel>Delivery method</SectionLabel>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: MUTED, marginBottom: "14px", marginTop: "-6px" }}>
              Printing takes 1–2 business days before your order ships — this is separate from the delivery time below.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {deliveryOptions.map(opt => (
                <label key={opt.id} style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  padding: "12px 14px", borderRadius: "8px",
                  border: `1.5px solid ${deliveryOptionId === opt.id ? GOLD : BORDER}`,
                  opacity: opt.disabled ? 0.5 : 1,
                  cursor: opt.disabled ? "not-allowed" : "pointer",
                }}>
                  <input
                    type="radio"
                    name="deliveryOption"
                    disabled={opt.disabled}
                    checked={deliveryOptionId === opt.id}
                    onChange={() => { setDeliveryOptionId(opt.id); setCgResults([]); setCgSelectedPoint(null); setPargoSelectedPoint(null); setErrors({}); }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13.5px", fontWeight: 600, color: TEXT }}>{opt.label}</div>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: MUTED }}>{opt.eta}</div>
                    {isGift && !opt.disabled && (
                      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", marginTop: 2, color: isIsoDate(gift.arriveBy) && gift.arriveBy < earliestGiftDate(opt.id) ? "#c0392b" : MUTED }}>
                        {isIsoDate(gift.arriveBy) && gift.arriveBy < earliestGiftDate(opt.id)
                          ? `Too slow for your date (earliest ${formatGiftDate(earliestGiftDate(opt.id))})`
                          : `Can arrive from ${formatGiftDate(earliestGiftDate(opt.id))}`}
                      </div>
                    )}
                  </div>
                  <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13.5px", fontWeight: 600, color: TEXT }}>R{opt.price}</div>
                </label>
              ))}
            </div>

            {deliveryOptionId === "courier_guy_locker" && (
              <div style={{ marginTop: 16 }}>
                <button onClick={handleSearchCourierGuy} disabled={cgSearching}
                  style={{ padding: "10px 16px", borderRadius: 6, border: `1px solid ${GOLD}`, background: "transparent", color: GOLD, fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  {cgSearching ? "Searching…" : "Find nearby lockers"}
                </button>
                <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                  {cgResults.map(point => (
                    <label key={point.id} style={{
                      display: "flex", alignItems: "flex-start", gap: 10, padding: 10,
                      borderRadius: 6, border: `1.5px solid ${cgSelectedPoint?.id === point.id ? GOLD : BORDER}`, cursor: "pointer",
                    }}>
                      <input type="radio" name="cgPoint" checked={cgSelectedPoint?.id === point.id} onChange={() => setCgSelectedPoint(point)} style={{ marginTop: 3 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{point.name}</div>
                        <div style={{ fontSize: 12, color: MUTED }}>{point.address}, {point.city}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {deliveryOptionId === "pargo" && (
              <div
                infinite-wrapper="true"
                className="infinite-wrapper"
                style={{
                  marginTop: 16,
                  height: "450px",
                  overflowY: "auto",
                  position: "relative",
                  border: `1px solid ${BORDER}`,
                  borderRadius: "8px"
                }}
              >
                <PargoPicker address={`${form.address1}, ${form.city}`} onSelect={setPargoSelectedPoint} />
              </div>
            )}
          </Card>
        </div>

        <div className="memoire-checkout-sidebar">
          <Card>
            <SectionLabel>Order total</SectionLabel>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: TEXT }}>
                  {template.name} ({pageCount}pg)
                </span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 500, color: TEXT }}>
                  R{magazinePrice}
                </span>
              </div>
              {promoDiscountAmount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: GOLD }}>
                    Promo — {appliedPromo.code}
                  </span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 500, color: GOLD }}>
                    −R{promoDiscountAmount}
                  </span>
                </div>
              )}
              {nfc && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: TEXT }}>NFC chip add-on</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: GOLD }}>Free</span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", color: MUTED }}>
                  Delivery {selectedDelivery ? `— ${selectedDelivery.label}` : "(not selected)"}
                </span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 500, color: TEXT }}>
                  {selectedDelivery ? `R${selectedDelivery.price}` : "—"}
                </span>
              </div>
            </div>

            <Divider my={16} />

            {appliedPromo ? (
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "11px 14px", background: "#fbf6eb", border: `1px solid ${GOLD}55`,
                borderRadius: "8px", marginBottom: "16px",
              }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: TEXT }}>
                  ✓ Code <strong>{appliedPromo.code}</strong> applied
                </span>
                <button onClick={handleRemovePromo} style={{ background: "none", border: "none", color: MUTED, fontFamily: "'DM Sans', sans-serif", fontSize: "12px", cursor: "pointer", textDecoration: "underline" }}>
                  Remove
                </button>
              </div>
            ) : (
              <div style={{ marginBottom: "16px" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    value={promoInput}
                    onChange={(e) => { setPromoInput(e.target.value); setPromoError(""); }}
                    placeholder="Promo code"
                    style={{ ...inp(""), flex: 1, textTransform: "uppercase" }}
                  />
                  <button
                    onClick={handleApplyPromo}
                    disabled={promoChecking || !promoInput.trim()}
                    style={{
                      padding: "0 18px", borderRadius: "7px", border: "none",
                      background: promoChecking || !promoInput.trim() ? BORDER : TEXT,
                      color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600,
                      cursor: promoChecking || !promoInput.trim() ? "not-allowed" : "pointer",
                    }}
                  >
                    {promoChecking ? "Checking…" : "Apply"}
                  </button>
                </div>
                {promoError && <p style={err}>{promoError}</p>}
              </div>
            )}

            <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: "14px", display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "20px" }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED }}>Total</span>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", color: TEXT }}>R{total}</span>
            </div>

            {Object.keys(errors).length > 0 && (
              <div style={{ color: "#c0392b", fontSize: "13px", marginBottom: "15px", textAlign: "center", fontFamily: "'DM Sans', sans-serif" }}>
                {errors.email || errors.address1 || errors.arriveBy || "Please resolve errors before continuing."}
              </div>
            )}

            <button
              onClick={handlePay}
              disabled={submitting}
              style={{
                width: "100%", padding: "15px",
                background: submitting ? BORDER : GOLD,
                color: submitting ? MUTED : "#fff",
                border: "none", borderRadius: "8px",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "15px", fontWeight: 600,
                cursor: submitting ? "not-allowed" : "pointer",
                letterSpacing: "0.02em",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                marginBottom: "10px",
              }}
            >
              {submitting ? (
                <>
                  <span style={{
                    width: "14px", height: "14px",
                    border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff",
                    borderRadius: "50%", animation: "spin 0.6s linear infinite", display: "inline-block",
                  }} />
                  Saving order…
                </>
              ) : (
                <>
                  Pay securely with Paystack
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </>
              )}
            </button>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
              <svg width="11" height="13" viewBox="0 0 12 14" fill="none">
                <rect x="1" y="5" width="10" height="8" rx="1.5" stroke={MUTED} strokeWidth="1.2" />
                <path d="M3.5 5V3.5a2.5 2.5 0 015 0V5" stroke={MUTED} strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: MUTED }}>
                Secured by Paystack · 256-bit SSL
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}