import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import Barcode from "../design/Barcode";
import Parcel from "../design/Parcel";
import { coverOf } from "../design/covers";
import { applyLook } from "../design/looks";
import { TEMPLATES } from "../data/templates";
import { formatGiftDate } from "../data/gift";
import "./checkout.css";

const isDoor = (id) => id === "door_to_door_economy" || id === "door_to_door_express";

export default function ConfirmationPage() {
  const order = useLocation().state;
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (order?.category) applyLook(order.category); window.scrollTo(0, 0); }, [order]);

  if (!order?.templateId) {
    return (
      <div className="mc">
        <SiteNav />
        <main className="mc-page mc-empty">
          <h1 className="mc-h mc-h1">Your orders live here</h1>
          <p className="mc-lead">You can follow every magazine from the printer to the door.</p>
          <Link className="mc-btn" to="/dashboard">My orders</Link>
        </main>
      </div>
    );
  }

  const { shipping, gift, delivery, pickupPoint } = order;
  const door = isDoor(delivery?.id);
  const toThem = gift && gift.sendTo === "recipient";
  const name = toThem ? gift.recipientName : `${shipping.firstName} ${shipping.lastName}`;
  const place = door ? `${shipping.address1}${shipping.address2 ? `, ${shipping.address2}` : ""}, ${shipping.city} ${shipping.postalCode}` : pickupPoint ? `${pickupPoint.name}, ${pickupPoint.address}` : "";
  const steps = [
    ["We have your order", "Paid, and in the queue for the printer."],
    ["We print it", "1 to 2 business days."],
    [door ? "The courier has it" : "On its way to your pickup point", delivery ? `${delivery.label}. ${delivery.eta}` : ""],
    [door ? "At the door" : "Ready to collect", gift ? `We are aiming for ${formatGiftDate(gift.arriveBy)}.` : "We email you at every step."],
  ];

  const copy = () => {
    navigator.clipboard?.writeText(order.orderId).then(() => setCopied(true)).catch(() => {});
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="mc cf">
      <SiteNav />
      <main>
        <section className="cf-top">
          <Parcel state="pack" templateId={order.templateId} data={order.cover} poster={coverOf(TEMPLATES.find((t) => t.id === order.templateId))} gift={!!gift} to={name} line={place} />
          <h1 className="mc-h mc-h1">{toThem ? "They have no idea" : "It’s happening"}</h1>
          <p className="mc-lead">{toThem ? `We print it and send it to ${gift.recipientName}. Updates only come to you, at ${shipping.email}.` : `We print it and send it to you. Updates come to ${shipping.email}.`}</p>
          {order.orderId && <button type="button" className="mc-btn line" onClick={copy}>{copied ? "Copied" : `Copy order number ${order.orderId}`}</button>}
        </section>
        <section className="cf-grid mc-paper">
          <div>
            <h2 className="mc-h mc-h2">What happens now</h2>
            <ol className="cf-steps">
              {steps.map(([title, text], i) => <li key={title} className={i === 0 ? "on" : ""}><b>{title}</b>{text}</li>)}
            </ol>
            <div className="mc-chips">
              <Link className="mc-btn" to="/dashboard">Follow this order</Link>
              <Link className="mc-btn line" to="/templates">Make another one</Link>
            </div>
          </div>
          <div className="mc-slipwrap">
            <div className="mc-slip">
              <dl>
                <dt>{order.title}, {order.pageCount} pages</dt><dd>R{order.magazinePrice}</dd>
                {order.discount > 0 && <><dt>Code {order.promo}</dt><dd>−R{order.discount}</dd></>}
                {(order.extras || []).map((x) => <div key={x.label} style={{ display: "contents" }}><dt>{x.label}{x.detail && <small>{x.detail}</small>}</dt><dd>Free</dd></div>)}
                {delivery && <><dt>{delivery.label}</dt><dd>R{delivery.price}</dd></>}
              </dl>
              <hr />
              <div className="ck-total"><span>Paid</span><b className="mc-h">R{order.total}</b></div>
              <p className="mc-small">Going to {name}{place && `, ${place}`}.</p>
              <Barcode seed={order.templateId + 40} />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
