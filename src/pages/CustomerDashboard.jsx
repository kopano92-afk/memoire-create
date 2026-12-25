import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { TEMPLATES } from "../data/templates";
import { formatGiftDate } from "../data/gift";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import MagPage from "../design/MagPage";
import { coverOf } from "../design/covers";
import { lookVars } from "../design/looks";
import BookLoader from "../components/BookLoader";
import "./account.css";

const DOOR = ["Order received", "Printing", "Printed", "Waiting for the courier", "On its way", "Delivered"];
const PICKUP = ["Order received", "Printing", "Printed", "Going to the pickup point", "Ready to collect"];
const DOOR_AT = { paid: 0, in_production: 1, printed: 2, awaiting_courier_pickup: 3, shipped: 4, delivered: 5 };
const PICKUP_AT = { paid: 0, in_production: 1, printed: 2, ready_for_dropoff: 3, dropped_off: 4 };
const isDoorToDoor = (id) => id === "door_to_door_economy" || id === "door_to_door_express";

const formatDate = (date) => date.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });

function Progress({ order }) {
  const status = order.deliveryStatus || "paid";
  if (status === "cancelled") {
    return <p className="ac-note"><b>Cancelled and refunded.</b> Your bank shows the money in 5 to 10 business days.</p>;
  }
  if (status === "refund_requested") {
    return <p className="ac-note"><b>We are looking at your refund request.</b> The order is on hold, and someone will be in touch soon.</p>;
  }
  const door = isDoorToDoor(order.deliveryOptionId);
  const steps = door ? DOOR : PICKUP;
  const at = (door ? DOOR_AT : PICKUP_AT)[status] ?? 0;
  return (
    <div className="ac-track">
      <b className="mc-h mc-h3">{steps[at]}</b>
      <ol aria-label={`Step ${at + 1} of ${steps.length}`}>{steps.map((s, i) => <li key={s} className={i <= at ? "on" : ""} title={s} />)}</ol>
      {at < steps.length - 1 && <span>Next: {steps[at + 1].toLowerCase()}</span>}
    </div>
  );
}

function Order({ order }) {
  const { gift, shipping = {}, delivery } = order;
  const [open, setOpen] = useState(false);
  const [priceShown, setPriceShown] = useState(false);
  const priceHidden = !!gift?.hidePrice && !priceShown;
  const buyer = shipping.name || `${shipping.firstName || ""} ${shipping.lastName || ""}`.trim();
  const to = (gift?.sendTo === "recipient" && gift.recipientName) || buyer;
  const street = shipping.address || [shipping.address1, shipping.address2].filter(Boolean).join(", ");
  const template = TEMPLATES.find((t) => t.id === Number(order.templateId));
  return (
    <article className="ac-order" style={lookVars(order.category)}>
      <div className="ac-cover">
        <MagPage templateId={order.templateId} page={0} data={order} poster={template && coverOf(template)} label={`Cover of ${order.template}`} />
      </div>
      <div className="ac-body">
        <div>
          <h2 className="mc-h mc-h2">{order.template}</h2>
          <p>Ordered {formatDate(order.createdAt)}. {order.pageCount} pages{gift ? `, a gift for ${gift.recipientName || "someone special"}` : ""}.</p>
        </div>
        <Progress order={order} />
        <button type="button" className="mc-btn line small" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide details" : "Order details"}<ChevronDown size={18} strokeWidth={3} style={{ transform: open ? "rotate(180deg)" : "" }} /></button>
        {open && (
          <dl className="ac-more">
            <div><dt>Order number</dt><dd>{order.orderId || order.paystackReference || order.id}</dd></div>
            <div>
              <dt>{isDoorToDoor(order.deliveryOptionId) ? "Going to" : "Pickup point"}</dt>
              <dd>{!isDoorToDoor(order.deliveryOptionId) && delivery?.pickupPoint
                ? <>{delivery.pickupPoint.name}<br />{delivery.pickupPoint.address}</>
                : <>{to}<br />{street}<br />{shipping.city}, {shipping.province} {shipping.postalCode}</>}</dd>
            </div>
            {gift?.arriveBy && <div><dt>Arriving by</dt><dd>{formatGiftDate(gift.arriveBy)}</dd></div>}
            {gift?.note && <div><dt>Your note</dt><dd className="ac-pre">{gift.note}</dd></div>}
            <div>
              <dt>Paid</dt>
              {priceHidden ? <dd><button type="button" className="mc-link" onClick={() => setPriceShown(true)}>Show the price</button></dd> : (
                <dd>R{order.total}. Magazine R{order.price}, delivery R{order.deliveryPrice || 0}{order.nfc ? `, video chip ${order.nfcPrice > 0 ? `R${order.nfcPrice}` : "free"}` : ""}.</dd>
              )}
            </div>
            {order.nfc && order.videoLink && <div><dt>Video</dt><dd><a href={order.videoLink} target="_blank" rel="noreferrer">Watch it</a></dd></div>}
          </dl>
        )}
      </div>
    </article>
  );
}

export default function CustomerDashboard() {
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => onAuthStateChanged(auth, (current) => (current ? setUser(current) : navigate("/"))), [navigate]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "orders"), where("userId", "==", user.uid), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate() || new Date() })));
      setLoading(false);
    }, (err) => { console.error("Could not load orders:", err); setLoading(false); });
  }, [user]);

  return (
    <div className="mc ac">
      <SiteNav />
      <main>
        <header className="ac-head">
          <h1 className="mc-h mc-h1">{orders.length || loading ? "My orders" : "Nothing printed yet"}</h1>
          {loading && <BookLoader text="Getting your orders" />}
          {!loading && !orders.length && (
            <>
              <p className="mc-lead">Your first magazine takes about a minute to design.</p>
              <div className="mc-chips"><Link className="mc-btn" to="/templates">Make a magazine</Link><Link className="mc-btn line" to="/drafts">My drafts</Link></div>
            </>
          )}
        </header>
        {orders.map((order) => <Order key={order.id} order={order} />)}
      </main>
      <SiteFooter />
    </div>
  );
}
