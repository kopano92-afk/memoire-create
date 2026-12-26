const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { setGlobalOptions } = require("firebase-functions/v2");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const axios = require("axios");
const nodemailer = require("nodemailer");
const { cleanGift, giftSchedule, formatGiftDate } = require("./gift");
const safety = require("./safety");
const { escapeHtml, escapeAll, cleanLine, cleanText, cleanEmail, isId, requireTurn, takeTurn } = safety;
const ai = require("./ai");
const moderation = require("./moderation");

// A ceiling on how many copies of each function can run at once, so a flood of
// requests slows down instead of running up a bill.
setGlobalOptions({ maxInstances: 10 });

admin.initializeApp();
const db = admin.firestore();

const GROQ_API_KEY = defineSecret("GROQ_API_KEY");
const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");

const paystackSecretKey = defineSecret("PAYSTACK_SECRET_KEY");

const courierGuyApiKey = defineSecret("COURIER_GUY_API_KEY");
const googleMapsApiKey = defineSecret("GOOGLE_PLACES_API_KEY");
const PURELYMAIL_APP_PASSWORD = defineSecret("PURELYMAIL_APP_PASSWORD");
const { onSchedule } = require("firebase-functions/v2/scheduler");

const DEFAULT_DELIVERY_PRICES = {
  door_to_door_economy: 120,
  door_to_door_express: 200,
  courier_guy_locker: 60,
  pargo: 60,
  paxi: 60,
};
const DEFAULT_STANDARD_PRICES = { 12: 259, 24: 459 };

async function getPricing() {
  try {
    const snap = await admin.firestore().collection("settings").doc("pricing").get();
    if (!snap.exists) return { standardPrices: DEFAULT_STANDARD_PRICES, deliveryPrices: DEFAULT_DELIVERY_PRICES };
    const data = snap.data();
    return {
      standardPrices: data.standardPrices || DEFAULT_STANDARD_PRICES,
      deliveryPrices: data.deliveryPrices || DEFAULT_DELIVERY_PRICES,
    };
  } catch (err) {
    console.error("Failed to load pricing settings, using defaults:", err.message);
    return { standardPrices: DEFAULT_STANDARD_PRICES, deliveryPrices: DEFAULT_DELIVERY_PRICES };
  }
}

async function getDiscounts() {
  try {
    const snap = await admin.firestore().collection("settings").doc("discounts").get();
    return snap.exists ? (snap.data() || {}) : {};
  } catch (err) {
    console.error("Failed to load discount settings:", err.message);
    return {};
  }
}

function applyDiscount(basePrice, pageCount, discounts) {
  const d = discounts[String(pageCount)];
  if (!d || !d.active) return { finalPrice: basePrice, discountAmount: 0 };

  let discountAmount = 0;
  if (d.type === "percentage" && typeof d.value === "number") {
    discountAmount = Math.round(basePrice * (d.value / 100));
  } else if (d.type === "flat" && typeof d.value === "number") {
    discountAmount = Math.round(d.value);
  }
  discountAmount = Math.max(0, Math.min(discountAmount, basePrice));

  return { finalPrice: basePrice - discountAmount, discountAmount };
}

function normalizePromoCode(code) {
  const id = typeof code === "string" ? code.trim().toUpperCase() : "";
  return id.length <= 60 && !/[/\s]/.test(id) && !/^\.+$/.test(id) ? id : "";
}

async function getPromoCode(code) {
  const id = normalizePromoCode(code);
  if (!id) return null;
  const snap = await admin.firestore().collection("promoCodes").doc(id).get();
  return snap.exists ? { id, ...snap.data() } : null;
}

function validatePromo(promo, pageCount) {
  if (!promo) return { valid: false, reason: "Promo code not found." };
  if (!promo.active) return { valid: false, reason: "This promo code is no longer active." };
  if (promo.pageCount !== "any" && String(promo.pageCount) !== String(pageCount)) {
    return { valid: false, reason: `This code only applies to ${promo.pageCount}-page magazines.` };
  }
  const now = Date.now();
  if (promo.validFrom && now < promo.validFrom.toMillis()) {
    return { valid: false, reason: "This promo code isn't active yet." };
  }
  if (promo.validUntil && now > promo.validUntil.toMillis()) {
    return { valid: false, reason: "This promo code has expired." };
  }
  if (typeof promo.usageLimit === "number" && promo.usageCount >= promo.usageLimit) {
    return { valid: false, reason: "This promo code has reached its usage limit." };
  }
  return { valid: true };
}

function applyPromoDiscount(price, promo) {
  let discountAmount = 0;
  if (promo.discountType === "percentage" && typeof promo.discountValue === "number") {
    discountAmount = Math.round(price * (promo.discountValue / 100));
  } else if (promo.discountType === "flat" && typeof promo.discountValue === "number") {
    discountAmount = Math.round(promo.discountValue);
  }
  discountAmount = Math.max(0, Math.min(discountAmount, price));
  return { finalPrice: price - discountAmount, discountAmount };
}

async function checkAvailability(templateId, pageCount) {
  try {
    const snap = await admin.firestore().collection("template_availability").doc(String(templateId)).get();
    if (!snap.exists) return { available: true };
    const entry = snap.data().pageCounts?.[String(pageCount)];
    if (entry && entry.available === false) {
      return { available: false, reason: entry.reason || null };
    }
    return { available: true };
  } catch (err) {
    console.error("Availability check failed, defaulting to available:", err.message);
    return { available: true };
  }
}

function getPeriodKeys(date = new Date()) {
  const y = date.getFullYear();
  const monthKey = `${y}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  const jan1 = new Date(y, 0, 1);
  const dayOfYear = Math.floor((date - jan1) / 86400000) + 1;
  const week = Math.ceil((dayOfYear + jan1.getDay()) / 7);
  const weekKey = `${y}-W${String(week).padStart(2, "0")}`;
  return { monthKey, weekKey };
}

async function bumpStaffStat(uid, field) {
  if (!uid) return;
  const { monthKey, weekKey } = getPeriodKeys();
  const ref = admin.firestore().collection("staff_stats").doc(uid);
  const inc = admin.firestore.FieldValue.increment(1);
  try {
    await ref.set({
      [`allTime${field}`]: inc,
      weekly: { [weekKey]: { [field.toLowerCase()]: inc } },
      monthly: { [monthKey]: { [field.toLowerCase()]: inc } },
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  } catch (err) {
    console.error(`Failed to bump staff stat ${field} for ${uid}:`, err.message);
  }
}

const isDoorToDoor = (optionId) =>
  optionId === "door_to_door_economy" || optionId === "door_to_door_express";


const STATUS_LABELS = {
  paid: "Order received",
  refund_requested: "On Hold (Refund Requested)",
  cancelled: "Cancelled & Refunded",
  in_production: "In production",
  printed: "Finished printing",
  awaiting_courier_pickup: "Waiting for courier pickup",
  shipped: "Shipped",
  delivered: "Delivered",
  ready_for_dropoff: "Ready to drop off at pickup point",
  dropped_off: "Dropped off at your pickup point",
};

const STATUS_COPY = {
  paid: { title: "Order received", detail: "We've got your order and payment — production starts shortly." },
  refund_requested: { title: "Refund Request Under Review", detail: "We have paused your order and are currently reviewing your refund request. A team member will be in touch shortly." },
  cancelled: { title: "Order Cancelled & Refunded", detail: "Your order has been successfully cancelled. We have allocated your refund to Paystack — please allow 3 to 12 business days for the funds to reflect in your original payment account." },
  in_production: { title: "In production", detail: "Your magazine is being printed. This usually takes 1–2 business days." },
  printed: { title: "Finished printing", detail: "Your magazine is printed and ready to move to delivery." },
  awaiting_courier_pickup: { title: "Waiting for courier pickup", detail: "Your order is packed and waiting for the courier to collect it." },
  shipped: { title: "Shipped", detail: "Your order is on its way to you." },
  delivered: { title: "Delivered", detail: "Your order has arrived. We hope you love it!" },
  ready_for_dropoff: { title: "Ready to drop off", detail: "Your order is on its way to your chosen pickup point." },
  dropped_off: { title: "Dropped off at your pickup point", detail: "Your order is ready for collection." },
};

// Used instead when the parcel goes straight to the person receiving the gift.
const GIFT_STATUS_COPY = {
  shipped: { title: "Your gift is on its way", detail: "It has been shipped to the address you gave us." },
  delivered: { title: "Your gift has arrived", detail: "It has been delivered. We hope they love it!" },
};

async function sendEmail({ appPassword, to, subject, html }) {
  
  // ── TEMPORARY FREE GMAIL SETUP ──
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'memoirecreate12@gmail.com',
      pass: appPassword 
    }
  });

  // ── Purelymail setup (for later) ──
  /* To switch back, just delete the /* and */ /* comments around this block, and comment out the Gmail block above!
  const transporter = nodemailer.createTransport({
    host: 'smtp.purelymail.com',
    port: 465,
    secure: true, 
    auth: {
      user: 'orders@memoirecreate.co.za',
      pass: appPassword
    }
  });
  */

  const recipients = Array.isArray(to) ? to.join(", ") : to;

  return transporter.sendMail({
    from: '"Mémoire Create" <memoirecreate12@gmail.com>',
    replyTo: 'support@memoirecreate.co.za',
    to: recipients,
    subject: subject,
    html: html,
  });
}

const EMAIL_GOLD = "#c9a96e";
const EMAIL_TEXT = "#1a1714";
const EMAIL_MUTED = "#8a8178";
const EMAIL_BORDER = "#d6cfc7";
const EMAIL_SURFACE = "#f2ede7";

function emailShell({ preheader, bodyHtml }) {
  return `
  <div style="background:#faf8f5;padding:32px 16px;font-family:Georgia,serif;">
    <div style="display:none;max-height:0;overflow:hidden;">${preheader || ""}</div>
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid ${EMAIL_BORDER};border-radius:12px;overflow:hidden;">
      <div style="background:${EMAIL_TEXT};padding:22px 28px;">
        <span style="font-family:Georgia,serif;font-size:22px;color:#ffffff;letter-spacing:0.04em;">Mémoire Create</span>
      </div>
      <div style="padding:28px;font-family:Helvetica,Arial,sans-serif;color:${EMAIL_TEXT};">
        ${bodyHtml}
      </div>
      <div style="padding:18px 28px;border-top:1px solid ${EMAIL_BORDER};background:${EMAIL_SURFACE};">
        <p style="font-family:Helvetica,Arial,sans-serif;font-size:11px;color:${EMAIL_MUTED};margin:0;">
          Questions? Email us at <strong>support@memoirecreate.co.za</strong>
        </p>
      </div>
    </div>
  </div>`;
}

function emailButton(text, url) {
  return `
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top:24px; margin-bottom:10px;">
      <tr>
        <td align="center">
          <table border="0" cellspacing="0" cellpadding="0">
            <tr>
              <td align="center" bgcolor="${EMAIL_TEXT}" style="border-radius:4px;">
                <a href="${url}" target="_blank" style="font-size:13px;font-family:Helvetica,Arial,sans-serif;color:#ffffff;text-decoration:none;padding:14px 32px;border:1px solid ${EMAIL_TEXT};display:inline-block;font-weight:bold;border-radius:4px;">${text}</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
}

function priceRow(label, value, bold) {
  return `
    <tr>
      <td style="padding:6px 0;font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${bold ? EMAIL_TEXT : EMAIL_MUTED};font-weight:${bold ? 700 : 400};${bold ? `border-top:1px solid ${EMAIL_BORDER};padding-top:12px;` : ""}">${label}</td>
      <td style="padding:6px 0;text-align:right;font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_TEXT};font-weight:${bold ? 700 : 500};${bold ? `border-top:1px solid ${EMAIL_BORDER};padding-top:12px;` : ""}">${value}</td>
    </tr>`;
}

const giftGoesToRecipient = (order) => order.gift?.sendTo === "recipient";

// Gift summary for the buyer's confirmation email.
function giftBlockHtml(gift) {
  if (!gift) return "";
  const line = (html) => `<p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_TEXT};line-height:1.6;margin:0 0 6px;">${html}</p>`;
  return `
    <div style="background:#fff8ee;border:1px solid #e8d8b0;border-radius:10px;padding:16px 20px;margin-bottom:20px;">
      <p style="font-family:Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${EMAIL_GOLD};margin:0 0 8px;">A gift for ${escapeHtml(gift.recipientName || "someone special")}</p>
      ${gift.arriveBy ? line(`We're aiming for it to arrive by <strong>${formatGiftDate(gift.arriveBy)}</strong>. It may arrive a day or two earlier.`) : ""}
      ${gift.note ? line(`Your note: <em>${escapeHtml(gift.note).replace(/\n/g, "<br/>")}</em>`) : ""}
      ${gift.hidePrice ? line("No prices will be included in the parcel. The receipt in this email is only for you.") : ""}
    </div>`;
}

// ── BULLETPROOF HTML GENERATORS ──

// Customers type their own names, addresses and design titles, so all of it is
// made safe before it goes into an email. The gift is left as it is, because
// the gift blocks do that themselves.
const forEmail = (order) => ({
  ...order,
  ...Object.fromEntries(["shipping", "delivery", "template", "category", "pageCount", "promoCode", "accountEmail", "paystackReference"]
    .map((key) => [key, escapeAll(order[key])])),
});

function orderConfirmationHtml(rawOrder) {
  const order = forEmail(rawOrder);
  const s = order.shipping || {};
  const p = order.delivery?.pickupPoint || {};
  const doorToDoor = isDoorToDoor(order.delivery?.optionId);
  const parcelName = giftGoesToRecipient(order) && order.gift.recipientName
    ? escapeHtml(order.gift.recipientName)
    : `${s.firstName || ""} ${s.lastName || ""}`;

  const deliveryBlock = !doorToDoor && order.delivery?.pickupPoint
    ? `<p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_TEXT};line-height:1.6;margin:0;">
         <strong>${p.name || "Pickup Point"}</strong><br/>${p.address || ""}
       </p>`
    : `<p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_TEXT};line-height:1.6;margin:0;">
         ${parcelName}<br/>
         ${s.address1 || ""}${s.address2 ? `, ${s.address2}` : ""}<br/>
         ${s.city || ""}, ${s.province || ""} ${s.postalCode || ""}
       </p>`;

  const body = `
    <div style="text-align:center;margin-bottom:24px;">
      <div style="width:52px;height:52px;border-radius:50%;background:${EMAIL_GOLD}22;border:1.5px solid ${EMAIL_GOLD}66;display:inline-flex;align-items:center;justify-content:center;font-size:22px;">✓</div>
      <p style="font-family:Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${EMAIL_GOLD};margin:14px 0 6px;">Payment confirmed</p>
      <h1 style="font-family:Georgia,serif;font-size:22px;font-weight:400;color:${EMAIL_TEXT};margin:0;">Thanks, ${s.firstName || "there"}!</h1>
      <p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_MUTED};margin:10px 0 0;">Your order is confirmed and heading into production.</p>
    </div>

    <div style="background:${EMAIL_SURFACE};border-radius:10px;padding:18px 20px;margin-bottom:20px;">
      <p style="font-family:Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${EMAIL_MUTED};margin:0 0 8px;">Your magazine</p>
      <p style="font-family:Georgia,serif;font-size:17px;color:${EMAIL_TEXT};margin:0 0 2px;">${order.template || "Magazine"}</p>
      <p style="font-family:Helvetica,Arial,sans-serif;font-size:12.5px;color:${EMAIL_MUTED};margin:0;">${order.category || "Custom"} · ${order.pageCount || 12} pages</p>
    </div>

    ${giftBlockHtml(order.gift)}

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:22px;">
      ${priceRow("Magazine", order.originalPrice ? `R${order.originalPrice}` : `R${order.price}`)}
      ${order.discountAmount ? priceRow("Discount", `-R${order.discountAmount}${order.promoCode ? ` (code ${order.promoCode})` : ""}`) : ""}
      ${order.nfc ? priceRow("NFC video add-on", `+R${order.nfcPrice || 0}`) : ""}
      ${priceRow("Delivery", `R${order.deliveryPrice}`)}
      ${priceRow("Total paid", `R${order.total}`, true)}
    </table>

    <div style="background:${EMAIL_SURFACE};border-radius:10px;padding:16px 20px;margin-bottom:20px;">
      <p style="font-family:Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${EMAIL_MUTED};margin:0 0 8px;">
        ${!doorToDoor && order.delivery?.pickupPoint ? "Delivering to pickup point" : "Delivering to"}
      </p>
      ${deliveryBlock}
    </div>

    <p style="font-family:Helvetica,Arial,sans-serif;font-size:12.5px;color:${EMAIL_MUTED};text-align:center;line-height:1.6;margin:0 0 4px;">
      Printing takes 1–2 business days, then your order enters delivery. We'll email you at each step.
    </p>

    ${emailButton("Track Your Order", "https://memoirecreate.co.za/dashboard")}

    <p style="font-family:Helvetica,Arial,sans-serif;font-size:11.5px;color:${EMAIL_MUTED};text-align:center;margin:16px 0 0;">
      Order reference: <strong style="color:${EMAIL_TEXT};">${order.paystackReference || "N/A"}</strong>
    </p>
  `;

  return emailShell({ preheader: order.gift?.hidePrice ? "Your Mémoire Create order is confirmed" : `Your Mémoire Create order — R${order.total}`, bodyHtml: body });
}

function adminGiftRows(order) {
  const gift = order.gift;
  if (!gift) return "";
  const schedule = gift.arriveBy ? giftSchedule(gift.arriveBy, order.deliveryOptionId) : null;
  return [
    priceRow("Gift for", escapeHtml(gift.recipientName || "—")),
    priceRow("Arrive by", gift.arriveBy ? formatGiftDate(gift.arriveBy) : "No valid date, please contact the customer"),
    schedule ? priceRow("Send by", formatGiftDate(schedule.sendBy)) : "",
    gift.arriveBy && gift.dateAtRisk ? priceRow("Warning", "This date is tighter than our normal times") : "",
    gift.hidePrice ? priceRow("Parcel", "Do not include any prices") : "",
    gift.note ? priceRow("Gift note", "Print it from the admin panel") : "",
  ].join("");
}

function safetyRows({ safety: found }) {
  return [
    found?.testPayment ? priceRow("Warning", "Test payment. No money was received.") : "",
    found?.photos === "flagged" ? priceRow("Warning", "The photo check found something that should not be printed") : "",
    found?.photos === "unchecked" ? priceRow("Please check", "Some photos could not be checked. Look at them before printing.") : "",
    found?.removed ? priceRow("Please check", "Links or photos that were not safe were left out") : "",
  ].join("");
}

function adminNotificationHtml(rawOrder, orderId) {
  const order = forEmail(rawOrder);
  const s = order.shipping || {};
  const body = `
    <h2 style="font-family:Georgia,serif;font-size:19px;color:${EMAIL_TEXT};margin:0 0 16px;">New order received</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${priceRow("Order ID", orderId)}
      ${priceRow("Customer", `${s.firstName || ""} ${s.lastName || ""}`)}
      ${priceRow("Account Email", order.accountEmail || "Guest")}
      ${priceRow("Checkout Email", s.email || "—")}
      ${priceRow("Phone", s.phone || "—")}
      ${priceRow("Template", `${order.template || "Magazine"} (${order.pageCount || "?"}pg)`)}
      ${priceRow("Delivery method", order.delivery?.optionId || "—")}
      ${adminGiftRows(order)}
      ${safetyRows(rawOrder)}
      ${priceRow("Total", `R${order.total}`, true)}
    </table>
    ${emailButton("View in Admin Panel", "https://memoirecreate.co.za/admin")}
  `;
  return emailShell({ preheader: `New order — R${order.total}`, bodyHtml: body });
}

function staffInviteHtml({ email, roles, resetLink, isNewAccount }) {
  const roleLabels = { owner: "Owner", orders: "Order Management", templates: "Template Management", support: "Customer Support" };
  const rolesText = roles.map((r) => roleLabels[r] || r).join(", ");
  const body = `
    <h1 style="font-family:Georgia,serif;font-size:21px;font-weight:400;color:${EMAIL_TEXT};margin:0 0 12px;text-align:center;">
      ${isNewAccount ? "Welcome to the team" : "Your access has been updated"}
    </h1>
    <p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_MUTED};text-align:center;margin:0 0 20px;">
      You've been given access to: <strong style="color:${EMAIL_TEXT};">${rolesText}</strong>
    </p>
    
    ${emailButton(isNewAccount ? "Set your password" : "Reset your password", resetLink)}
    
    <p style="font-family:Helvetica,Arial,sans-serif;font-size:11.5px;color:${EMAIL_MUTED};text-align:center;">
      Log in with ${escapeHtml(email)}
    </p>
  `;
  return emailShell({ preheader: "Your Mémoire Create staff access", bodyHtml: body });
}

function statusUpdateHtml(rawOrder, status) {
  const order = forEmail(rawOrder);
  const s = order.shipping || {};
  const p = order.delivery?.pickupPoint || {};
  const doorToDoor = isDoorToDoor(order.delivery?.optionId);
  const copy = (giftGoesToRecipient(order) && GIFT_STATUS_COPY[status])
    || STATUS_COPY[status] || { title: status, detail: "" };

  const pickupBlock = !doorToDoor && (status === "ready_for_dropoff" || status === "dropped_off") && order.delivery?.pickupPoint
    ? `<div style="background:${EMAIL_SURFACE};border-radius:10px;padding:16px 20px;margin-top:18px;">
         <p style="font-family:Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${EMAIL_MUTED};margin:0 0 8px;">Pickup point</p>
         <p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_TEXT};line-height:1.6;margin:0;"><strong>${p.name || ""}</strong><br/>${p.address || ""}</p>
       </div>`
    : "";

  const addressBlock = doorToDoor && order.shipping
    ? `<div style="background:${EMAIL_SURFACE};border-radius:10px;padding:16px 20px;margin-top:18px;">
         <p style="font-family:Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${EMAIL_MUTED};margin:0 0 8px;">Delivering to</p>
         <p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_TEXT};line-height:1.6;margin:0;">
           ${s.address1 || ""}${s.address2 ? `, ${s.address2}` : ""}<br/>
           ${s.city || ""}, ${s.province || ""} ${s.postalCode || ""}
         </p>
       </div>`
    : "";

  let digitalDownloadBlock = "";
  if (status === "printed" && order.id) {
    digitalDownloadBlock = `
      <div style="background:${EMAIL_SURFACE};border-radius:10px;padding:22px;margin-top:24px;text-align:center;border:1px solid ${EMAIL_GOLD};">
        <h3 style="font-family:Georgia,serif;font-size:18px;color:${EMAIL_TEXT};margin:0 0 8px;">Your Digital Copy is Ready</h3>
        <p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_MUTED};margin:0 0 16px;line-height:1.5;">
          While you wait for your physical magazine to arrive, you can view and download your beautiful digital copy right now!
        </p>
        ${emailButton("View & Download Digital Copy", `https://memoirecreate.co.za/digital/${order.id}`)}
      </div>
    `;
  }

  const body = `
    <p style="font-family:Helvetica,Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${EMAIL_GOLD};margin:0 0 8px;text-align:center;">Order update</p>
    <h1 style="font-family:Georgia,serif;font-size:21px;font-weight:400;color:${EMAIL_TEXT};margin:0 0 8px;text-align:center;">${copy.title}</h1>
    <p style="font-family:Helvetica,Arial,sans-serif;font-size:13.5px;color:${EMAIL_MUTED};margin:0 0 4px;text-align:center;">${copy.detail}</p>
    <p style="font-family:Georgia,serif;font-size:15px;color:${EMAIL_TEXT};margin:20px 0 0;text-align:center;">${order.template || "Magazine"}</p>
    
    ${digitalDownloadBlock}
    
    ${pickupBlock}
    ${addressBlock}
    
    ${status !== "printed" ? emailButton("View Your Dashboard", "https://memoirecreate.co.za/dashboard") : ""}

    <p style="font-family:Helvetica,Arial,sans-serif;font-size:11.5px;color:${EMAIL_MUTED};text-align:center;margin:22px 0 0;">
      Order reference: <strong style="color:${EMAIL_TEXT};">${order.paystackReference || "N/A"}</strong>
    </p>
  `;

  return emailShell({ preheader: copy.title, bodyHtml: body });
}

exports.searchCourierGuyPickupPoints = onCall(
  { secrets: [courierGuyApiKey, googleMapsApiKey], region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be signed in.");
    }

    const address = cleanLine(request.data?.address, 250);
    const type = request.data?.type === "counter" ? "counter" : "locker";
    if (!address) {
      throw new HttpsError("invalid-argument", "Address is required.");
    }
    await requireTurn([
      { key: `lockers:${request.auth.uid}`, max: 40, per: "day" },
      { key: "lockers", max: 1000, per: "day" },
    ], "You've searched a lot of addresses today. Please try again tomorrow.");

    let geoRes;
    try {
      geoRes = await axios.get(
        "https://maps.googleapis.com/maps/api/geocode/json",
        { params: { address, key: googleMapsApiKey.value(), region: "za" } }
      );
    } catch (err) {
      console.error("Geocoding request failed:", err.message);
      throw new HttpsError("internal", "Could not reach the address lookup service.");
    }

    const result = geoRes.data.results?.[0];
    if (!result) {
      throw new HttpsError("not-found", "Could not find that address. Try including suburb and city.");
    }
    const lat = result.geometry.location.lat;
    const lng = result.geometry.location.lng;

    try {
      const cgRes = await axios.get(
        "https://api.portal.thecourierguy.co.za/pickup-points",
        {
          params: { lat, lng, order_closest: true, type },
          headers: { Authorization: `Bearer ${courierGuyApiKey.value()}` },
        }
      );

      const points = (cgRes.data.pickup_points || [])
        .slice(0, 5)
        .map((p) => ({
          id: p.pickup_point_id,
          name: p.name,
          type: p.type,
          address: p.address?.street_address || "",
          city: p.address?.city || "",
          tradingHours: p.trading_hours || "",
          lat: p.lat,
          lng: p.lng,
        }));
      return { points, searchedLat: lat, searchedLng: lng };
    } catch (err) {
      console.error("Courier Guy pickup point search failed:", err.response?.data || err.message);
      throw new HttpsError("internal", "Could not search Courier Guy pickup points.");
    }
  }
);

exports.verifyPaystackPayment = onCall(
  { secrets: [paystackSecretKey, PURELYMAIL_APP_PASSWORD], region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be signed in to complete an order.");
    }
    const uid = request.auth.uid;

    const { reference, orderData } = request.data || {};
    if (typeof reference !== "string" || !/^[A-Za-z0-9=-][A-Za-z0-9.=-]{0,99}$/.test(reference) || !orderData || typeof orderData !== "object") {
      throw new HttpsError("invalid-argument", "Missing payment reference or order data.");
    }
    if (!isId(String(orderData.templateId)) || !Number.isInteger(Number(orderData.pageCount))) {
      throw new HttpsError("invalid-argument", "Invalid magazine.");
    }
    await requireTurn([{ key: `pay:${uid}`, max: 30, per: "hour" }], "Too many tries. Please wait an hour, or email support@memoirecreate.co.za.");

    let paystackRes;
    try {
      paystackRes = await axios.get(
        `https://api.paystack.co/transaction/verify/${reference}`,
        { headers: { Authorization: `Bearer ${paystackSecretKey.value()}` } }
      );
    } catch (err) {
      console.error("Paystack verification request failed:", err.message);
      throw new HttpsError("internal", "Could not verify payment with Paystack.");
    }

    const data = paystackRes.data?.data;
    if (!data || data.status !== "success") {
      throw new HttpsError("failed-precondition", "Payment was not successful.");
    }
    // The browser picks the currency, and 319 of another one is not R319.
    if (data.currency !== "ZAR") {
      throw new HttpsError("failed-precondition", "Payment was not made in rand.");
    }

    const { standardPrices, deliveryPrices } = await getPricing();

    let expectedTotal;

    const customTemplateSnap = await admin.firestore()
      .collection("templates")
      .doc(String(orderData.templateId))
      .get();

    if (customTemplateSnap.exists) {
      expectedTotal = customTemplateSnap.data().basePrice;
      if (typeof expectedTotal !== "number") {
        throw new HttpsError("failed-precondition", "This template has no valid price set.");
      }
    } else {
      expectedTotal = standardPrices[orderData.pageCount];
      if (!expectedTotal) {
        throw new HttpsError("invalid-argument", "Invalid page count for a standard template.");
      }
    }

    const availability = await checkAvailability(orderData.templateId, orderData.pageCount);
    if (!availability.available) {
      throw new HttpsError(
        "failed-precondition",
        availability.reason ? `This option is currently unavailable: ${availability.reason}` : "This option is currently unavailable."
      );
    }

    const discounts = await getDiscounts();
    const { finalPrice: priceAfterPageDiscount, discountAmount: pageDiscountAmount } = applyDiscount(expectedTotal, orderData.pageCount, discounts);

    let promo = null;
    let promoDiscountAmount = 0;
    let finalPrice = priceAfterPageDiscount;
    if (orderData.promoCode) {
      promo = await getPromoCode(orderData.promoCode);
      const promoCheck = validatePromo(promo, orderData.pageCount);
      if (!promoCheck.valid) {
        throw new HttpsError("failed-precondition", promoCheck.reason);
      }
      const applied = applyPromoDiscount(priceAfterPageDiscount, promo);
      finalPrice = applied.finalPrice;
      promoDiscountAmount = applied.discountAmount;
    }

    const deliveryOptionId = orderData.delivery?.optionId;
    const deliveryPrice = deliveryPrices[deliveryOptionId];
    if (deliveryPrice === undefined) {
      throw new HttpsError("invalid-argument", "Invalid delivery option.");
    }

    const expectedGrandTotal = finalPrice + deliveryPrice;
    const expectedAmount = Math.round(expectedGrandTotal * 100);

    if (data.amount !== expectedAmount) {
      throw new HttpsError(
        "failed-precondition",
        `Payment amount does not match. Expected R${expectedGrandTotal}, got R${data.amount / 100}.`
      );
    }

    const existing = await admin.firestore()
      .collection("orders")
      .where("paystackReference", "==", reference)
      .limit(1)
      .get();
    if (!existing.empty) {
      throw new HttpsError("already-exists", "This payment has already been recorded.");
    }

    const draftId = isId(orderData.draftId) ? orderData.draftId : null;
    let draft = {};
    if (draftId) {
      try {
        const draftSnap = await admin.firestore().collection("drafts").doc(draftId).get();
        if (!draftSnap.exists) console.warn("No draft found for id:", draftId);
        else if (draftSnap.data().userId === uid) draft = draftSnap.data();
        else console.warn("Draft userId mismatch — skipping design copy for draft", draftId);
      } catch (err) {
        console.error("Failed to load draft for order:", err.message);
      }
    }
    // The customer has paid, so nothing here blocks the order. What isn't safe is
    // left out, and `safety` tells the team what to look at before printing.
    const { design: designData, removed } = safety.cleanDesign(draft, uid);
    const orderSafety = {
      photos: draftId ? await moderation.photoStatus(draftId, designData, uid) : "ok",
      removed,
      testPayment: data.domain === "test",
    };

    const orderRef = admin.firestore().collection("orders").doc();
    const gift = cleanGift(orderData.gift, deliveryOptionId);
    const totalDiscountAmount = pageDiscountAmount + promoDiscountAmount;

    let accountEmail = null;
    try {
      const userRecord = await admin.auth().getUser(uid);
      accountEmail = userRecord.email || null;
    } catch (e) {
      console.warn("Could not fetch user account email", e);
    }

    const samePayment = admin.firestore().collection("orders").where("paystackReference", "==", reference).limit(1);
    await admin.firestore().runTransaction(async (tx) => {
      // Checked again here, so sending one payment twice at once can't make two orders.
      if (!(await tx.get(samePayment)).empty) {
        throw new HttpsError("already-exists", "This payment has already been recorded.");
      }
      if (promo) {
        const promoRef = admin.firestore().collection("promoCodes").doc(promo.id);
        const promoSnap = await tx.get(promoRef);
        if (!promoSnap.exists) {
          throw new HttpsError("failed-precondition", "This promo code no longer exists.");
        }
        const recheck = validatePromo({ id: promo.id, ...promoSnap.data() }, orderData.pageCount);
        if (!recheck.valid) {
          throw new HttpsError("failed-precondition", recheck.reason);
        }
        tx.update(promoRef, { usageCount: admin.firestore.FieldValue.increment(1) });
      }

      tx.set(orderRef, {
        userId: uid,
        accountEmail: accountEmail,
        templateId: orderData.templateId,
        template: cleanLine(orderData.template, 100) || "Magazine",
        category: cleanLine(orderData.category, 60) || "Custom",
        pageCount: orderData.pageCount,
        nfc: orderData.nfc === true,
        price: finalPrice,
        originalPrice: totalDiscountAmount > 0 ? expectedTotal : null,
        discountAmount: totalDiscountAmount,
        promoCode: promo ? promo.id : null,
        deliveryOptionId,
        deliveryPrice,
        nfcPrice: 0,
        total: expectedGrandTotal,
        shipping: safety.cleanShipping(orderData.shipping, accountEmail),
        delivery: safety.cleanDelivery(orderData.delivery, deliveryOptionId),
        gift,
        ...designData,
        safety: orderSafety,
        status: "paid",
        deliveryStatus: "paid",
        paystackReference: reference,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    const order = (await orderRef.get()).data();

    // ── STOP FRIENDS ADDING TO A MAGAZINE THAT IS NOW BEING PRINTED ──
    try {
      await friends.closeInvitesForDraft(uid, draftId);
    } catch (err) {
      console.error(`Closing the friends link failed for ${orderRef.id}:`, err.message);
    }

    // ── ISOLATED CUSTOMER EMAIL ──
    try {
      if (order.shipping && order.shipping.email) {
        await sendEmail({
          appPassword: PURELYMAIL_APP_PASSWORD.value(),
          to: order.shipping.email,
          subject: "Your Mémoire Create order is confirmed",
          html: orderConfirmationHtml(order),
        });
        console.log(`Order confirmation email sent to customer: ${order.shipping.email}`);
      }
    } catch (err) {
      console.error(`Customer order email failed for ${orderRef.id}:`, err.message);
    }

    // ── ISOLATED ADMIN EMAIL ──
    try {
      const ownerEmail = await getNotificationEmail();
      if (ownerEmail) {
        await sendEmail({
          appPassword: PURELYMAIL_APP_PASSWORD.value(),
          to: ownerEmail,
          subject: `New order — ${order.template}`,
          html: adminNotificationHtml(order, orderRef.id),
        });
        console.log(`Order notification email sent to admin: ${ownerEmail}`);
      }
    } catch (err) {
      console.error(`Admin order email failed for ${orderRef.id}:`, err.message);
    }

    return {
      orderId: orderRef.id,
      price: finalPrice,
      originalPrice: totalDiscountAmount > 0 ? expectedTotal : null,
      discountAmount: totalDiscountAmount,
      deliveryPrice,
      total: expectedGrandTotal,
    };
  }
);

exports.updateOrderStatus = onCall(
  { secrets: [PURELYMAIL_APP_PASSWORD], region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be signed in.");
    }
    const userSnap = await admin.firestore().collection("users").doc(request.auth.uid).get();
    const roles = userSnap.exists ? (userSnap.data().roles || []) : [];
    const canUpdateOrders = roles.includes("owner") || roles.includes("orders") || roles.includes("support");
    if (!canUpdateOrders) {
      throw new HttpsError("permission-denied", "You don't have permission to update orders.");
    }
    const { orderId, status } = request.data || {};
    if (!isId(orderId) || !Object.hasOwn(STATUS_LABELS, status)) {
      throw new HttpsError("invalid-argument", "Invalid order or status.");
    }

    const orderRef = admin.firestore().collection("orders").doc(orderId);
    const snap = await orderRef.get();
    if (!snap.exists) throw new HttpsError("not-found", "Order not found.");

    await orderRef.update({
      deliveryStatus: status,
      statusUpdatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastUpdatedBy: request.auth.uid,
      lastUpdatedByEmail: userSnap.exists ? (userSnap.data().email || null) : null,
    });

    bumpStaffStat(request.auth.uid, "OrdersUpdated").catch(() => {});

    const order = { id: orderId, ...snap.data(), deliveryStatus: status };
    
    // Safety check: if no email address exists, skip email but return success for the database update
    if (!order.shipping || !order.shipping.email) {
      console.error(`Status email aborted for order ${orderId}: Missing customer email address.`);
      return { success: true };
    }

    try {
      await sendEmail({
        appPassword: PURELYMAIL_APP_PASSWORD.value(),
        to: order.shipping.email,
        subject: status === "printed" ? "Your digital magazine is ready!" : "Update on your Mémoire Create order",
        html: statusUpdateHtml(order, status),
      });
      console.log(`Successfully sent ${status} status update email to ${order.shipping.email}`);
    } catch (err) {
      console.error(`Status email failed to send for order ${orderId}. Error:`, err.message);
    }

    return { success: true };
  }
);

async function getNotificationEmail() {
  try {
    const snap = await admin.firestore().collection("settings").doc("notifications").get();
    return snap.exists ? snap.data().ownerEmail || null : null;
  } catch (err) {
    console.error("Failed to load notification email setting:", err.message);
    return null;
  }
}

exports.nfcRedirect = require("./nfcRedirect").nfcRedirect;

const aiKeys = () => ({ groq: GROQ_API_KEY.value(), gemini: GEMINI_API_KEY.value() });

exports.generateAiText = onCall(
  { secrets: [GROQ_API_KEY, GEMINI_API_KEY], maxInstances: 5 },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) {
      throw new HttpsError("unauthenticated", "You must be logged in to use AI text generation.");
    }

    const wanted = ai.readWritingRequest(request.data);
    if (!wanted.prompt) {
      throw new HttpsError("invalid-argument", "Tell us what to write first.");
    }
    if (wanted.prompt.length > ai.MAX_PROMPT_CHARS || ai.wordCount(wanted.prompt) > ai.MAX_PROMPT_WORDS) {
      throw new HttpsError("invalid-argument", `Please describe it in under ${ai.MAX_PROMPT_WORDS} words.`);
    }

    const { writePerUserMinute, writePerUserDay, writePerSiteDay } = ai.LIMITS;
    const turn = await takeTurn([
      { key: `ai-write:${uid}`, max: writePerUserDay, per: "day" },
      { key: `ai-write-minute:${uid}`, max: writePerUserMinute, per: "minute" },
      { key: "ai-write", max: writePerSiteDay, per: "day" },
    ]);
    if (!turn.ok) {
      throw new HttpsError("resource-exhausted",
        turn.full === `ai-write:${uid}` ? `You've used all ${writePerUserDay} AI texts for today. You can write your own, or come back tomorrow.`
          : turn.full === "ai-write" ? "Our AI writer has had a very busy day. You can write your own words, or try again tomorrow."
            : "One moment, that was quick. Try again in a minute.");
    }

    const result = await ai.write(wanted, aiKeys());
    if (result.declined) {
      throw new HttpsError("failed-precondition", "The AI only writes words for your magazine. Tell it who it's for and a memory or two.");
    }
    if (result.failed) {
      throw new HttpsError("unavailable", "The AI writer isn't available right now. Please try again in a little while.");
    }
    return { text: result.text, remaining: turn.left[0], limit: writePerUserDay };
  }
);

const HUMAN_ACTIVE_MS = 15 * 60 * 1000;

exports.supportAiResponder = onDocumentCreated(
  {
    document: "chats/{customerUid}/messages/{messageId}",
    region: "africa-south1",
    secrets: [GROQ_API_KEY, GEMINI_API_KEY, PURELYMAIL_APP_PASSWORD],
    maxInstances: 5,
  },
  async (event) => {
    const message = event.data.data();
    const customerUid = event.params.customerUid;

    // Only the customer's own messages get an automatic answer.
    if (message.isAdmin || message.isSystem || message.isBot || message.senderId !== customerUid) return;
    const question = cleanText(message.text, 2000);
    if (!question) return;

    const dedupeRef = db.collection("_processedEvents").doc(event.id);
    const alreadyHandled = await db.runTransaction(async (tx) => {
      const snap = await tx.get(dedupeRef);
      if (snap.exists) return true;
      tx.set(dedupeRef, { processedAt: admin.firestore.FieldValue.serverTimestamp() });
      return false;
    });
    if (alreadyHandled) {
      console.log("Duplicate event detected, skipping:", event.id);
      return;
    }

    const chatRef = db.collection("chats").doc(customerUid);
    const [chatSnap, recentSnap] = await Promise.all([
      chatRef.get(),
      chatRef.collection("messages").orderBy("createdAt", "desc").limit(8).get(),
    ]);
    const chatData = chatSnap.data() || {};
    const recent = recentSnap.docs.filter((d) => d.id !== event.params.messageId).map((d) => d.data());

    // A person on the team is already talking to this customer.
    if (recent.some((m) => m.isAdmin && !m.isBot && !m.isSystem && Date.now() - (m.createdAt?.toMillis?.() || 0) < HUMAN_ACTIVE_MS)) return;

    let orders;
    try {
      const ordersSnap = await db.collection("orders")
        .where("userId", "==", customerUid)
        .orderBy("createdAt", "desc")
        .limit(5)
        .get();
      orders = ordersSnap.docs.map((d) => ({ ref: d.ref, ...d.data() }));
    } catch (err) {
      console.error("Order lookup for the support chat failed:", err.message);
      orders = null;
    }

    let replyText;
    let refundRequested = false;
    const step = ai.refundStep(question);
    if (!orders) {
      replyText = ai.HANDOFF; // Without the orders an answer could be wrong.
    } else if (step) {
      replyText = ai.refundAnswer(step, orders);
      refundRequested = step === "hold" && await holdForRefund(orders.filter((o) => o.deliveryStatus === "paid"));
      if (step === "hold" && !refundRequested && orders.some((o) => o.deliveryStatus === "paid")) replyText = ai.HANDOFF;
    } else {
      const pricing = await getPricing();
      replyText = ai.quickAnswer(question, { orders, pricing, statusCopy: STATUS_COPY });

      const aiCategories = ["Printing & Quality", "General Support", "Order Status", "Refund Request"];
      if (!replyText && aiCategories.includes(chatData.category)) {
        const { chatPerUserDay, chatPerSiteDay } = ai.LIMITS;
        const turn = await takeTurn([
          { key: `ai-chat:${customerUid}`, max: chatPerUserDay, per: "day" },
          { key: "ai-chat", max: chatPerSiteDay, per: "day" },
        ]);
        if (turn.ok) {
          await chatRef.set({ adminTyping: true }, { merge: true });
          try {
            const legalSnap = await db.collection("settings").doc("legal").get();
            replyText = await ai.answerSupport({
              question,
              history: recent.filter((m) => !m.isSystem && typeof m.text === "string").reverse()
                .map((m) => ({ fromCustomer: !m.isAdmin, text: m.text })),
              orders, pricing, statusCopy: STATUS_COPY,
              terms: legalSnap.exists ? legalSnap.data().termsAndConditions : "",
            }, aiKeys());
          } catch (err) {
            console.error("Support AI failed:", err.message);
          }
        }
        replyText ||= ai.HANDOFF;
      }
    }
    if (!replyText) return; // Left for the team.

    // The same hand-over line twice in a row helps nobody.
    if (replyText === ai.HANDOFF && recent[0]?.isBot && recent[0].text === ai.HANDOFF) {
      await chatRef.set({ adminTyping: false }, { merge: true });
      return;
    }

    await chatRef.collection("messages").add({
      text: replyText,
      senderId: "ai_bot",
      isAdmin: true,
      isBot: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const finalUpdate = {
      adminTyping: false,
      lastMessage: replyText,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    if (refundRequested) finalUpdate.category = "Refund Request";
    if (!chatData.createdAt) finalUpdate.createdAt = admin.firestore.FieldValue.serverTimestamp();
    if (!chatData.firstResponseAt) {
      finalUpdate.firstResponseAt = admin.firestore.FieldValue.serverTimestamp();
      finalUpdate.firstResponseBy = "ai";
    }
    await chatRef.set(finalUpdate, { merge: true });
  }
);

// Puts orders that have not gone to print on hold and emails the customer. The
// status is read again inside the transaction, in case printing just started.
async function holdForRefund(orders) {
  const held = [];
  for (const { ref } of orders) {
    try {
      const order = await db.runTransaction(async (tx) => {
        const data = (await tx.get(ref)).data();
        if (data?.deliveryStatus !== "paid") return null;
        tx.update(ref, { deliveryStatus: "refund_requested", statusUpdatedAt: admin.firestore.FieldValue.serverTimestamp() });
        return data;
      });
      if (order) held.push(order);
    } catch (err) {
      console.error("Could not put an order on hold:", err.message);
    }
  }
  await Promise.allSettled(held.filter((o) => o.shipping?.email).map((order) => sendEmail({
    appPassword: PURELYMAIL_APP_PASSWORD.value(),
    to: order.shipping.email,
    subject: "Update on your Mémoire Create order",
    html: statusUpdateHtml(order, "refund_requested"),
  })));
  return held.length > 0;
}

exports.sendChatMessage = onCall(
  { region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be signed in.");
    }
    
    const uid = request.auth.uid;
    const { text, customerUid } = request.data || {};
    const isAdmin = request.data?.isAdmin === true;

    if (typeof text !== 'string' || cleanText(text, 2000).length === 0 || text.length > 2000) {
      throw new HttpsError('invalid-argument', 'Invalid message payload.');
    }

    if (isAdmin) {
      const userDoc = await admin.firestore().collection("users").doc(uid).get();
      const roles = userDoc.data()?.roles || [];
      const isStaff = roles.includes("support") || roles.includes("owner") || roles.includes("orders");
      
      if (!isStaff) {
        throw new HttpsError("permission-denied", "Only verified staff can send admin messages.");
      }
    }

    const targetChatUid = isAdmin ? customerUid : uid;
    if (!isId(targetChatUid)) {
      throw new HttpsError("invalid-argument", "Missing chat destination.");
    }

    const rateKey = `rate:${uid}`;
    const rateDoc = admin.firestore().doc(`_rateLimits/${rateKey}`);
    
    await admin.firestore().runTransaction(async (tx) => {
      const snap = await tx.get(rateDoc);
      const now = Date.now();
      const recent = (snap.exists ? snap.data().timestamps : []).filter(t => now - t < 10000);
      
      if (recent.length >= 15) {
        throw new HttpsError('resource-exhausted', 'Spam detected. Slow down.');
      }
      tx.set(rateDoc, { timestamps: [...recent, now] });
    });

    if (!isAdmin) {
      await requireTurn([{ key: `chat:${uid}`, max: 60, per: "hour" }], "That's a lot of messages. Please wait a while, or email support@memoirecreate.co.za.");
    }

    const chatRef = admin.firestore().collection("chats").doc(targetChatUid);

    let senderName = null;
    if (isAdmin) {
      const senderSnap = await admin.firestore().collection("users").doc(uid).get();
      const senderData = senderSnap.exists ? senderSnap.data() : {};
      senderName = senderData.displayName || (senderData.email ? senderData.email.split("@")[0] : "Support");
    }

    await chatRef.collection("messages").add({
      text: cleanText(text, 2000),
      senderId: uid,
      senderName,
      isAdmin: isAdmin === true,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const chatSnap = await chatRef.get();
    const chatData = chatSnap.exists ? chatSnap.data() : {};

    const updateData = {
      lastMessage: cleanText(text, 2000),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    if (!chatData.createdAt) {
      updateData.createdAt = admin.firestore.FieldValue.serverTimestamp();
    }

    if (isAdmin) {
      updateData.adminTyping = false;
      updateData.hasUnreadCustomer = true;
      if (!chatData.firstResponseAt) {
        updateData.firstResponseAt = admin.firestore.FieldValue.serverTimestamp();
        updateData.firstResponseBy = "human";
      }
    } else {
      updateData.customerTyping = false;
      updateData.hasUnreadAdmin = true;
      updateData.status = "open";
    }

    await chatRef.set(updateData, { merge: true });

    return { success: true };
  }
);

const INACTIVITY_MINUTES = 10;

exports.closeInactiveChats = onSchedule(
  { schedule: "every 10 minutes", region: "us-central1" },
  async () => {
    const cutoff = admin.firestore.Timestamp.fromMillis(Date.now() - INACTIVITY_MINUTES * 60 * 1000);

    const candidatesSnap = await db.collection("chats")
      .where("status", "==", "open")
      .where("updatedAt", "<=", cutoff)
      .get();

    if (candidatesSnap.empty) {
      console.log("No candidate chats to check.");
      return;
    }

    const closeOne = async (chatDoc) => {
      const chatRef = chatDoc.ref;

      const lastMsgSnap = await chatRef.collection("messages")
        .orderBy("createdAt", "desc")
        .limit(1)
        .get();

      if (lastMsgSnap.empty) return;

      const lastMsg = lastMsgSnap.docs[0].data();

      if (!lastMsg.isAdmin) return;

      const lastMsgTime = lastMsg.createdAt?.toMillis?.() || 0;
      if (lastMsgTime > cutoff.toMillis()) return;

      await chatRef.collection("messages").add({
        text: "This conversation was automatically marked as resolved due to inactivity. Send a new message any time to reopen it.",
        senderId: "system",
        isAdmin: true,
        isSystem: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await chatRef.update({
        status: "resolved",
        autoClosed: true,
        resolvedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    };

    await Promise.all(candidatesSnap.docs.map(closeOne));
    console.log(`Checked ${candidatesSnap.docs.length} candidate(s) for auto-close.`);
  }
);

exports.closeStaleStaffSessions = onSchedule(
  { schedule: "every 15 minutes", region: "us-central1" },
  async () => {
    const cutoff = admin.firestore.Timestamp.fromMillis(Date.now() - 15 * 60 * 1000);
    const snap = await db.collection("staff_sessions")
      .where("logoutAt", "==", null)
      .where("lastHeartbeat", "<=", cutoff)
      .get();

    if (snap.empty) {
      console.log("No stale staff sessions to close.");
      return;
    }

    const batch = db.batch();
    snap.docs.forEach((d) => {
      batch.update(d.ref, { logoutAt: d.data().lastHeartbeat, autoClosed: true });
    });
    await batch.commit();
    console.log(`Closed ${snap.docs.length} stale staff session(s).`);
  }
);

exports.onChatResolved = onDocumentUpdated(
  { document: "chats/{customerUid}", region: "us-central1" },
  async (event) => {
    const before = event.data.before.data();
    const after = event.data.after.data();
    const justResolved = before.status !== "resolved" && after.status === "resolved";
    if (!justResolved || after.autoClosed || !after.resolvedBy) return;
    await bumpStaffStat(after.resolvedBy, "ChatsResolved");
  }
);

exports.inviteStaffMember = onCall(
  { secrets: [PURELYMAIL_APP_PASSWORD], region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be signed in.");
    }

    const callerSnap = await admin.firestore().collection("users").doc(request.auth.uid).get();
    const callerRoles = callerSnap.exists ? (callerSnap.data().roles || []) : [];
    if (!callerRoles.includes("owner")) {
      throw new HttpsError("permission-denied", "Only the business owner can invite staff.");
    }

    const { email, roles } = request.data;
    const ALLOWED_ROLES = ["orders", "templates", "support"];

    if (!email || typeof email !== "string" || !email.includes("@")) {
      throw new HttpsError("invalid-argument", "A valid email is required.");
    }
    if (!Array.isArray(roles) || roles.length === 0 || !roles.every((r) => ALLOWED_ROLES.includes(r))) {
      throw new HttpsError("invalid-argument", "Select at least one valid role.");
    }

    const normalizedEmail = cleanEmail(email);
    if (!normalizedEmail) throw new HttpsError("invalid-argument", "A valid email is required.");

    let userRecord;
    let isNewAccount = false;
    try {
      userRecord = await admin.auth().getUserByEmail(normalizedEmail);
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        userRecord = await admin.auth().createUser({ email: normalizedEmail, emailVerified: false });
        isNewAccount = true;
      } else {
        console.error("Failed to look up user:", err.message);
        throw new HttpsError("internal", "Could not look up this email.");
      }
    }

    await admin.firestore().collection("users").doc(userRecord.uid).set({
      email: normalizedEmail,
      roles,
      isStaff: true,
      invitedBy: request.auth.uid,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      ...(isNewAccount ? { createdAt: admin.firestore.FieldValue.serverTimestamp() } : {}),
    }, { merge: true });

    try {
      const actionCodeSettings = {
        url: "https://memoirecreate.co.za/reset-password",
        handleCodeInApp: false,
      };
      const resetLink = await admin.auth().generatePasswordResetLink(normalizedEmail, actionCodeSettings);
      await sendEmail({
        appPassword: PURELYMAIL_APP_PASSWORD.value(),
        to: normalizedEmail,
        subject: isNewAccount ? "You've been added to the Mémoire Create team" : "Your Mémoire Create staff access has been updated",
        html: staffInviteHtml({ email: normalizedEmail, roles, resetLink, isNewAccount }),
      });
    } catch (err) {
      console.error("Failed to send staff invite email (account/roles still saved):", err.message);
    }

    return { uid: userRecord.uid, isNewAccount };
  }
);

exports.removeStaffMember = onCall(
  { region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be signed in.");
    }

    const callerSnap = await admin.firestore().collection("users").doc(request.auth.uid).get();
    const callerRoles = callerSnap.exists ? (callerSnap.data().roles || []) : [];
    if (!callerRoles.includes("owner")) {
      throw new HttpsError("permission-denied", "Only the business owner can remove staff.");
    }

    const { uid } = request.data || {};
    if (!isId(uid)) {
      throw new HttpsError("invalid-argument", "A staff member UID is required.");
    }
    if (uid === request.auth.uid) {
      throw new HttpsError("failed-precondition", "You can't remove your own access.");
    }

    const targetSnap = await admin.firestore().collection("users").doc(uid).get();
    if (targetSnap.exists && (targetSnap.data().roles || []).includes("owner")) {
      throw new HttpsError("failed-precondition", "Owner accounts can't be removed here — use the Firebase Console.");
    }

    try {
      await admin.auth().updateUser(uid, { disabled: true });
      await admin.auth().revokeRefreshTokens(uid);
    } catch (err) {
      console.error("Failed to disable auth user:", err.message);
    }

    await admin.firestore().collection("users").doc(uid).set({
      roles: [],
      isStaff: false,
      removedBy: request.auth.uid,
      removedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    return { success: true };
  }
);

exports.validatePromoCode = onCall(
  { region: "us-central1" },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be signed in.");
    }
    const { code, pageCount } = request.data || {};
    if (!code || !pageCount) {
      throw new HttpsError("invalid-argument", "Missing code or page count.");
    }
    await requireTurn([{ key: `promo:${request.auth.uid}`, max: 20, per: "hour" }], "Too many codes tried. Please wait an hour.");
    const promo = await getPromoCode(code);
    const result = validatePromo(promo, pageCount);
    if (!result.valid) {
      throw new HttpsError("failed-precondition", result.reason);
    }
    return { valid: true, discountType: promo.discountType, discountValue: promo.discountValue };
  }
);

// Reviews go through here so that only people with an order can leave one, and
// none shows on the homepage before the owner picks it.
exports.submitReview = onCall({ region: "us-central1" }, async (request) => {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError("unauthenticated", "You must be signed in.");
  await requireTurn([{ key: `review:${uid}`, max: 5, per: "day" }], "Please try again tomorrow.");

  const name = cleanLine(request.data?.name, 60);
  const text = cleanText(request.data?.text, 1000);
  const rating = Number(request.data?.rating);
  if (!name || !text) throw new HttpsError("invalid-argument", "Add your name and a few words.");
  if (![1, 2, 3, 4, 5].includes(rating)) throw new HttpsError("invalid-argument", "Pick a rating from 1 to 5.");
  if (safety.hasLink(name) || safety.hasLink(text)) throw new HttpsError("invalid-argument", "Please leave out web links.");

  const orders = await db.collection("orders").where("userId", "==", uid).limit(1).get();
  if (orders.empty) throw new HttpsError("permission-denied", "Only people who have ordered a magazine can review it.");

  // One review per customer: sending another replaces the first.
  await db.collection("reviews").doc(`customer-${uid}`).set({
    userId: uid, name, text, rating, featured: false, createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return { saved: true };
});

exports.moderateMagazinePhotos = moderation.moderateMagazinePhotos;

const friends = require("./friends");
exports.saveFriendInvite = friends.saveFriendInvite;
exports.listFriendContributions = friends.listFriendContributions;
exports.getFriendPhoto = friends.getFriendPhoto;
exports.removeFriendContribution = friends.removeFriendContribution;
exports.getFriendInvite = friends.getFriendInvite;
exports.addFriendContribution = friends.addFriendContribution;
exports.purgeFriendInvites = friends.purgeFriendInvites;

exports.purgeExpiredDrafts = onSchedule(
  { schedule: "every 24 hours", region: "us-central1", timeoutSeconds: 300 },
  async () => {
    await moderation.purgePhotoChecks().catch((err) => console.error("Old photo checks were not removed:", err.message));

    const TWO_MONTHS_AGO = admin.firestore.Timestamp.fromMillis(Date.now() - (60 * 24 * 60 * 60 * 1000));
    const storageBucket = admin.storage().bucket();
    
    const expiredOrdersSnap = await db.collection("orders")
      .where("statusUpdatedAt", "<=", TWO_MONTHS_AGO)
      .where("deliveryStatus", "in", ["delivered", "dropped_off"])
      .limit(50)
      .get();
      
    if (expiredOrdersSnap.empty) {
      console.log("No expired orders to clean up today.");
    } else {
      for (const orderDoc of expiredOrdersSnap.docs) {
        const orderData = orderDoc.data();
        
        if (orderData.draftId) {
          try {
            await db.collection("drafts").doc(orderData.draftId).delete();
            const folderPath = `user-uploads/${orderData.draftId}/`;
            await storageBucket.deleteFiles({ prefix: folderPath });
          } catch (e) {
            console.error(`Failed to delete draft/images for order ${orderDoc.id}:`, e);
          }
        }
        
        await orderDoc.ref.update({
          isArchived: true,
          photos: admin.firestore.FieldValue.delete(),
          textValues: admin.firestore.FieldValue.delete(),
        });
      }
      console.log(`Archived ${expiredOrdersSnap.size} old orders and deleted their print files.`);
    }
  }
);

exports.purgeExpiredNFC = onSchedule(
  { schedule: "every 24 hours", region: "us-central1", timeoutSeconds: 300 },
  async () => {
    const ONE_YEAR_AGO = admin.firestore.Timestamp.fromMillis(Date.now() - (365 * 24 * 60 * 60 * 1000));
    const storageBucket = admin.storage().bucket();
    
    const expiredNfcOrders = await db.collection("orders")
      .where("nfc", "==", true)
      .where("createdAt", "<=", ONE_YEAR_AGO)
      .where("nfcPurged", "!=", true)
      .limit(50)
      .get();
      
    if (expiredNfcOrders.empty) {
      console.log("No expired NFC media to clean up today.");
      return;
    }
    
    for (const orderDoc of expiredNfcOrders.docs) {
      const orderData = orderDoc.data();
      let purgedCount = 0;
      
      for (const [key, value] of Object.entries(orderData.textValues || {})) {
        if (key.includes("nfc")) {
          try {
            const parsed = JSON.parse(value);
            // Only this customer's own uploads, whatever path the order holds.
            if (parsed.type === "media" && safety.isTagFileOf(parsed.mediaPath, orderData.userId)) {
              await storageBucket.file(parsed.mediaPath).delete();
              purgedCount++;
            }
          } catch {
            // Not a JSON media message, or already deleted: nothing to purge.
          }
        }
      }
      
      await orderDoc.ref.update({ nfcPurged: true });
      if (purgedCount > 0) {
        console.log(`Purged ${purgedCount} expired NFC media files for order ${orderDoc.id}`);
      }
    }
  }
);

exports.sendWaitlistBlast = onCall(
  { secrets: [PURELYMAIL_APP_PASSWORD], region: "us-central1", timeoutSeconds: 540 },
  async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Must be signed in.");

    const userSnap = await admin.firestore().collection("users").doc(request.auth.uid).get();
    const roles = userSnap.exists ? (userSnap.data().roles || []) : [];
    if (!roles.includes("owner")) throw new HttpsError("permission-denied", "Owner only.");

    const { subject, messageHtml } = request.data;
    if (!subject || !messageHtml) throw new HttpsError("invalid-argument", "Missing subject or message.");

    const waitlistSnap = await db.collection("waitlist").get();
    if (waitlistSnap.empty) return { success: true, sentCount: 0 };

    let sentCount = 0;
    const batch = db.batch();

    for (const doc of waitlistSnap.docs) {
      const data = doc.data();
      const email = cleanEmail(data.email);
      if (!email) continue;
      const currentSent = data.emailsSent || 0;

      try {
        const fullHtml = emailShell({
          preheader: "An update from Mémoire Create",
          bodyHtml: `
            <h1 style="font-family:Georgia,serif;font-size:24px;color:#1a1714;text-align:center;margin-bottom:24px;">An Update From Mémoire Create</h1>
            <div style="font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#1a1714;line-height:1.6;text-align:center;">
              ${messageHtml.replace(/\n/g, '<br/>')}
            </div>
            ${emailButton("Visit Mémoire", "https://memoirecreate.co.za")}
          `
        });

        await sendEmail({
          appPassword: PURELYMAIL_APP_PASSWORD.value(),
          to: email,
          subject: subject,
          html: fullHtml
        });

        sentCount++;
        const newSentCount = currentSent + 1;

        if (newSentCount >= 3) {
          batch.delete(doc.ref);
        } else {
          batch.update(doc.ref, { 
            emailsSent: newSentCount,
            lastSentAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      } catch (err) {
        console.error(`Failed to send waitlist email to ${email}:`, err);
      }
    }

    await batch.commit();

    return { success: true, sentCount };
  }
);