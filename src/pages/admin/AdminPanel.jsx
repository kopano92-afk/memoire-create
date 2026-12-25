import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { ChevronDown, Gift, Printer, Radio, Search } from "lucide-react";
import AdminHead from "../../components/AdminHead";
import AdminNavBar from "../../components/AdminNavBar";
import GiftDetails from "../../components/GiftDetails";
import { formatGiftDate } from "../../data/gift";
import { matchesStatus, sendByOf, SPECIAL, statusOf, STEPS } from "../../data/orderTodo";
import { coverOf } from "../../design/covers";
import { db, functions } from "../../firebase/config";
import { cleanLink } from "../../magazine/scan";
import useUserRole from "../../hooks/useUserRole";
import "./orders.css";

const REFUND = { label: "Wants a refund", next: "cancelled", nextLabel: "Cancel the order" };
const CANCELLED = { label: "Cancelled and refunded" };
const DOOR_FLOW = {
  paid: { label: "New, paid", next: "in_production", nextLabel: "Start printing" },
  in_production: { label: "Being printed", next: "printed", nextLabel: "Mark as printed" },
  printed: { label: "Printed", next: "awaiting_courier_pickup", nextLabel: "Ready for the courier" },
  awaiting_courier_pickup: { label: "Waiting for the courier", next: "shipped", nextLabel: "Mark as sent" },
  shipped: { label: "On the way", next: "delivered", nextLabel: "Mark as delivered" },
  delivered: { label: "Delivered" },
  refund_requested: REFUND,
  cancelled: CANCELLED,
};
const PICKUP_FLOW = {
  paid: DOOR_FLOW.paid,
  in_production: DOOR_FLOW.in_production,
  printed: { label: "Printed", next: "ready_for_dropoff", nextLabel: "Ready to drop off" },
  ready_for_dropoff: { label: "Ready to drop off", next: "dropped_off", nextLabel: "Mark as dropped off" },
  dropped_off: { label: "Dropped off" },
  refund_requested: REFUND,
  cancelled: CANCELLED,
};
const toDoor = (order) => ["door_to_door_economy", "door_to_door_express"].includes(order.deliveryOptionId);
const flowFor = (order) => (toDoor(order) ? DOOR_FLOW : PICKUP_FLOW);

const CHIPS = [
  ["gifts", SPECIAL.gifts.label],
  ["tags", SPECIAL.tags.label],
  ["refund_requested", "Refunds asked"],
  ["cancelled", "Cancelled"],
];

const updateOrderStatus = httpsCallable(functions, "updateOrderStatus");
const rand = (n) => `R${(Number(n) || 0).toLocaleString("en-ZA")}`;
const nameOf = (o) => `${o.shipping?.firstName || ""} ${o.shipping?.lastName || ""}`.trim() || "No name";
const dateOf = (d) => (d ? d.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }) : "No date");
const whatsApp = (phone) => {
  const digits = String(phone || "").replace(/\D/g, "").replace(/^0(?=\d{9}$)/, "27");
  return digits.length >= 11 ? `https://wa.me/${digits}` : null;
};

// Where the customer's NFC tag goes: { key, type, url, mediaUrl, mediaType }.
function tagOf(order) {
  for (const [key, value] of Object.entries(order.textValues || {})) {
    if (typeof value !== "string" || !value.startsWith("{")) continue;
    try {
      const tag = JSON.parse(value);
      if (tag.type === "link" || tag.type === "media") return { ...tag, key };
    } catch { /* words that only look like settings */ }
  }
  return null;
}

// What the server noticed when the order was paid (functions/index.js).
const warningsOf = ({ safety }) => [
  safety?.testPayment && "This was a test payment. No money was received, so do not print it.",
  safety?.photos === "flagged" && "The photo check found nudity, graphic violence or a hate symbol. Look at the photos before printing.",
  safety?.photos === "unchecked" && "Some photos could not be checked automatically. Look at them before printing.",
  safety?.removed > 0 && "A link or picture that was not safe was left out of this order.",
].filter(Boolean);

function CopyButton({ text, children, className = "mc-link" }) {
  const [said, setSaid] = useState("");
  const copy = () => navigator.clipboard.writeText(text).then(() => setSaid("Copied"), () => setSaid("Could not copy"));
  useEffect(() => {
    if (!said) return;
    const wait = setTimeout(() => setSaid(""), 2000);
    return () => clearTimeout(wait);
  }, [said]);
  return <button type="button" className={className} onClick={copy}><span aria-live="polite">{said || children}</span></button>;
}

function Order({ order, open, busy, onToggle, onStatus, onTagDone }) {
  const flow = flowFor(order);
  const status = statusOf(order);
  const step = flow[status] || { label: status };
  const tag = tagOf(order);
  const hasTag = order.nfc === true || !!tag;
  const cover = coverOf({ id: Number(order.templateId) });
  const tagUrl = `https://memoirecreate.co.za/n/${order.id}`;
  const { shipping = {} } = order;
  const pickup = !toDoor(order) && order.delivery?.pickupPoint;
  const receiver = (order.gift?.sendTo === "recipient" && order.gift.recipientName) || nameOf(order);
  const street = [shipping.address1, shipping.address2].filter(Boolean).join(", ");
  const city = [shipping.city, shipping.province, shipping.postalCode].filter(Boolean).join(", ");
  const chat = whatsApp(shipping.phone);
  const email = shipping.email || order.accountEmail;
  const sendBy = sendByOf(order);
  const warnings = warningsOf(order);
  const finished = status === "delivered" || status === "dropped_off";

  return (
    <article className={`ao-order ${open ? "open" : ""} ${status === "refund_requested" ? "hold" : ""}`}>
      <div className="ao-top">
        <button type="button" className="ao-who" aria-expanded={open} onClick={onToggle}>
          {cover ? <img src={cover} alt="" loading="lazy" /> : <span className="ao-none" aria-hidden="true">{(order.template || "M")[0]}</span>}
          <span>
            <b>{nameOf(order)}</b>
            <span>{order.template || "Magazine"}, {order.pageCount} pages, {rand(order.total)}</span>
            <span>{dateOf(order.createdAt)}</span>
            <span className="ao-marks">
              <i className={status === "refund_requested" ? "bad" : finished ? "good" : status === "cancelled" ? "" : "gold"}>{step.label}</i>
              {warnings.length > 0 && <i className="bad">Look before you print</i>}
              {hasTag && <i><Radio size={14} aria-hidden="true" />{order.nfcProgrammed ? "Tag written" : "NFC tag"}</i>}
              {order.gift && <i><Gift size={14} aria-hidden="true" />{sendBy ? `Gift, send by ${formatGiftDate(sendBy)}` : "Gift"}</i>}
            </span>
          </span>
          <ChevronDown size={20} aria-hidden="true" />
        </button>
        <div className="ao-act">
          <Link className="mc-btn line small" to={`/admin/print/${order.id}`}><Printer size={17} aria-hidden="true" />See and print</Link>
          {step.next && <button type="button" className={`mc-btn small ${step.next === "cancelled" ? "stop" : "go"}`} disabled={busy} onClick={() => onStatus(order, step.next)}>{busy ? "Saving…" : step.nextLabel}</button>}
        </div>
      </div>

      {open && (
        <div className="ao-more">
          {warnings.length > 0 && <div className="wide mc-bad" role="alert">{warnings.map((w) => <p key={w}>{w}</p>)}</div>}
          {order.gift && <div className="wide"><GiftDetails order={order} /></div>}
          {tag && (
            <section className="ao-tag wide">
              <h3>NFC tag</h3>
              <p>Write this address on the tag. It opens <a href={(tag.type === "media" ? tag.mediaUrl : cleanLink(tag.url)) || undefined} target="_blank" rel="noreferrer">{tag.type === "media" ? `the customer’s ${tag.mediaType === "video" ? "video" : "photo"}` : tag.url}</a>.</p>
              <div>
                <code>{tagUrl}</code>
                <CopyButton text={tagUrl} className="mc-btn line small">Copy the address</CopyButton>
                {order.nfcProgrammed ? <p>This tag is written.</p> : <button type="button" className="mc-btn small" onClick={() => onTagDone(order, tag)}>The tag is written</button>}
              </div>
            </section>
          )}
          <section>
            <h3>Customer</h3>
            <p>{nameOf(order)}<br />{email || "No email"}{order.accountEmail && order.accountEmail !== email && <><br />Signs in as {order.accountEmail}</>}{shipping.phone && <><br />{shipping.phone}</>}</p>
            <div className="ao-links">
              {email && <a className="mc-link" href={`mailto:${email}?subject=${encodeURIComponent("Your Mémoire Create order")}`}>Email</a>}
              {chat && <a className="mc-link" href={chat} target="_blank" rel="noreferrer">WhatsApp</a>}
              {shipping.phone && <a className="mc-link" href={`tel:${shipping.phone}`}>Call</a>}
            </div>
          </section>
          <section>
            <h3>{pickup ? "Pickup point" : "Send to"}</h3>
            <p>{receiver}<br />{pickup ? <>{pickup.name}<br />{pickup.address}</> : <>{street || "No address"}<br />{city}</>}</p>
            <CopyButton text={[receiver, ...(pickup ? [pickup.name, pickup.address] : [street, city]), shipping.phone].filter(Boolean).join("\n")}>Copy for the label</CopyButton>
          </section>
          <section className="ao-sum">
            <h3>Paid</h3>
            <div><span>{order.pageCount} pages</span><span>{rand(order.price)}</span></div>
            {order.promoCode && <div><span>Promo code</span><span>{order.promoCode}</span></div>}
            <div><span>Delivery</span><span>{rand(order.deliveryPrice)}</span></div>
            <div><span>Total</span><span>{rand(order.total)}</span></div>
          </section>
          <section className="wide">
            <label className="mc-field" style={{ maxWidth: 340 }}>
              <span className="mc-label">Move it to another step</span>
              <select className="mc-input" value={status} disabled={busy} onChange={(e) => onStatus(order, e.target.value)}>
                {!flow[status] && <option value={status}>{status}</option>}
                {Object.entries(flow).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
              </select>
            </label>
            <p className="mc-small" style={{ marginTop: 10, color: "var(--muted)" }}>The customer gets an email each time the step changes. Payment number: {order.paystackReference || order.id}</p>
          </section>
        </div>
      )}
    </article>
  );
}

export default function AdminPanel() {
  const { isOwner } = useUserRole();
  const [orders, setOrders] = useState(null);
  const [opens, setOpens] = useState([]);
  const [params, setParams] = useSearchParams(); // the filter is in the address, so other pages can link to it
  const show = params.get("show") || "all";
  const setShow = (next) => setParams(next === "all" ? {} : { show: next }, { replace: true });
  const [tab, setTab] = useState("orders");
  const [search, setSearch] = useState("");
  const [design, setDesign] = useState("all");
  const [oldest, setOldest] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [note, setNote] = useState(null); // { bad, text }

  useEffect(() => onSnapshot(query(collection(db, "orders"), orderBy("createdAt", "desc")), (snap) => {
    setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate?.() || null })));
  }, (err) => {
    console.error("Failed to load orders:", err);
    setNote({ bad: true, text: "The orders did not load. Check your internet and refresh the page." });
    setOrders((o) => o || []);
  }), []);

  useEffect(() => onSnapshot(collection(db, "template_analytics"), (snap) => {
    setOpens(snap.docs.map((d) => ({ key: d.id, ...d.data() })).sort((a, b) => (b.opens || 0) - (a.opens || 0)));
  }, (err) => console.error("Failed to load what people open:", err)), []);

  const setStatus = async (order, status) => {
    if (status === statusOf(order)) return;
    if (status === "cancelled" && !window.confirm(`Cancel ${nameOf(order)}’s order? They get an email that says it is cancelled. Pay the money back in Paystack yourself.`)) return;
    setNote(null);
    setBusyId(order.id);
    try {
      await updateOrderStatus({ orderId: order.id, status });
      setNote({ text: `${nameOf(order)}’s order is now: ${flowFor(order)[status].label}.` });
    } catch (err) {
      console.error("Failed to set order status:", err);
      setNote({ bad: true, text: "The order did not change. Check your internet and try again." });
    } finally {
      setBusyId(null);
    }
  };

  const tagDone = async (order, { key, ...tag }) => {
    setNote(null);
    try {
      await updateDoc(doc(db, "orders", order.id), { [`textValues.${key}`]: JSON.stringify({ ...tag, status: "ready" }), nfcProgrammed: true });
    } catch (err) {
      console.error("Failed to mark the tag as written:", err);
      setNote({ bad: true, text: "The tag was not marked. Check your internet and try again." });
    }
  };

  const designs = useMemo(() => [...new Set((orders || []).map((o) => o.template).filter(Boolean))].sort(), [orders]);
  const words = search.trim().toLowerCase();

  const shown = useMemo(() => {
    const found = (orders || []).filter((o) => matchesStatus(o, show) && (design === "all" || o.template === design)
      && (!words || [o.id, o.paystackReference, nameOf(o), o.shipping?.email, o.accountEmail, o.shipping?.phone, o.template].some((v) => String(v || "").toLowerCase().includes(words))));
    if (show === "gifts") return found.sort((a, b) => sendByOf(a).localeCompare(sendByOf(b)));
    return oldest ? found.reverse() : found;
  }, [orders, show, design, words, oldest]);

  const customers = useMemo(() => {
    const byEmail = new Map();
    for (const o of orders || []) {
      const email = o.accountEmail || o.shipping?.email;
      if (!email) continue;
      const c = byEmail.get(email) || { email, name: nameOf(o), count: 0, spent: 0 };
      c.count += 1;
      if (statusOf(o) !== "cancelled") c.spent += Number(o.total) || 0;
      byEmail.set(email, c);
    }
    return [...byEmail.values()].filter((c) => !words || `${c.name} ${c.email}`.toLowerCase().includes(words)).sort((a, b) => b.spent - a.spent);
  }, [orders, words]);

  const count = (filter) => (orders || []).filter((o) => matchesStatus(o, filter)).length;
  const paid = (orders || []).reduce((n, o) => (statusOf(o) === "cancelled" ? n : n + (Number(o.total) || 0)), 0);

  return (
    <div className="mc">
      <AdminNavBar />
      <main className="ao">
        <AdminHead title="Your" gold="orders" help="Tap an order to see everything about it. The gold button moves it to the next step and emails the customer.">
          {isOwner && orders && <p>{orders.length} {orders.length === 1 ? "order" : "orders"}, {rand(paid)} in all</p>}
        </AdminHead>

        <div className="ao-tabs" role="group" aria-label="What to show">
          {[["orders", "Orders"], ["customers", "Customers"], ["opens", "Most opened designs"]].map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}
        </div>

        {tab === "orders" && (
          <div className="ao-road" role="group" aria-label="Which step?">
            <button type="button" aria-pressed={show === "all"} className="some" onClick={() => setShow("all")}><b>{orders?.length ?? "…"}</b><span>All orders</span></button>
            {STEPS.map((s) => <button key={s.key} type="button" aria-pressed={show === s.key} className={count(s.key) ? "some" : ""} onClick={() => setShow(s.key)}><b>{orders ? count(s.key) : "…"}</b><span>{s.label}</span></button>)}
          </div>
        )}

        {tab !== "opens" && (
          <div className="ao-find">
            <label className="an-search"><Search size={18} aria-hidden="true" /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tab === "orders" ? "Name, email, phone or design" : "Name or email"} aria-label="Search" /></label>
            {tab === "orders" && <>
              <select className="mc-input" aria-label="Which design?" value={design} onChange={(e) => setDesign(e.target.value)}><option value="all">Every design</option>{designs.map((d) => <option key={d}>{d}</option>)}</select>
              <select className="mc-input" aria-label="Sort" value={oldest ? "old" : "new"} onChange={(e) => setOldest(e.target.value === "old")}><option value="new">Newest first</option><option value="old">Oldest first</option></select>
            </>}
          </div>
        )}

        {tab === "orders" && <div className="mc-chips">{CHIPS.map(([key, label]) => <button key={key} type="button" className="mc-chip" aria-pressed={show === key} onClick={() => setShow(show === key ? "all" : key)}>{label}<span className="ao-chip-n">{count(key)}</span></button>)}</div>}

        {note && <p role={note.bad ? "alert" : "status"} className={note.bad ? "mc-bad" : ""} style={{ marginBottom: 16 }}>{note.text}</p>}

        {!orders ? <p className="ao-empty" role="status">Opening your orders…</p> : tab === "orders" ? (
          shown.length ? shown.map((o) => <Order key={o.id} order={o} open={openId === o.id} busy={busyId === o.id} onToggle={() => setOpenId(openId === o.id ? null : o.id)} onStatus={setStatus} onTagDone={tagDone} />)
            : <p className="ao-empty">{orders.length ? "No orders here. Try “All orders” or clear the search." : "No orders yet. The first one shows here by itself."}</p>
        ) : tab === "customers" ? (
          customers.length ? <ul className="ao-list">{customers.map((c) => (
            <li key={c.email}>
              <div><b>{c.name}</b><small>{c.email}</small></div>
              <div className="end"><b>{rand(c.spent)}</b><small>{c.count} {c.count === 1 ? "order" : "orders"}</small><button type="button" className="mc-link" onClick={() => { setTab("orders"); setSearch(c.email); setDesign("all"); setShow("all"); }}>See orders</button></div>
            </li>
          ))}</ul> : <p className="ao-empty">No customers here yet.</p>
        ) : opens.length ? (
          <ul className="ao-list">{opens.map((t) => <li key={t.key}><b>{t.name}</b><span>{t.opens || 0} {t.opens === 1 ? "time" : "times"}</span></li>)}</ul>
        ) : <p className="ao-empty">Nobody has opened a design yet.</p>}
      </main>
    </div>
  );
}
