import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";

export const DEFAULT_PAGE_OPTIONS = [
  { pages: 12, price: 259 },
  { pages: 24, price: 459, popular: true },
];

export const DEFAULT_DELIVERY_OPTIONS = [
  { id: "door_to_door_economy", label: "Door-to-door — Economy", price: 120, eta: "2–4 business days" },
  { id: "door_to_door_express", label: "Door-to-door — Express", price: 200, eta: "Next business day" },
  { id: "courier_guy_locker", label: "Courier Guy — Locker pickup", price: 60, eta: "1–3 business days" },
  { id: "pargo", label: "Pargo — Pickup point", price: 60, eta: "2–5 business days" },
  { id: "paxi", label: "PEP Paxi — Store pickup", price: 60, eta: "Coming soon", disabled: true },
];

// Applies an active discount (flat or percentage) to a base price for a given
// page count. Mirrors verifyPaystackPayment's server-side logic exactly, but
// this copy is DISPLAY-ONLY — the Cloud Function is what actually decides
// what gets charged, so a stale value here can never cost the business
// money, only show a momentarily wrong preview price.
export function applyDiscountToPrice(basePrice, pageCount, discounts) {
  const d = discounts?.[String(pageCount)];
  if (!d || !d.active) return { price: basePrice, originalPrice: null };

  let discountAmount = 0;
  if (d.type === "percentage" && typeof d.value === "number") {
    discountAmount = Math.round(basePrice * (d.value / 100));
  } else if (d.type === "flat" && typeof d.value === "number") {
    discountAmount = Math.round(d.value);
  }
  discountAmount = Math.max(0, Math.min(discountAmount, basePrice));

  if (discountAmount <= 0) return { price: basePrice, originalPrice: null };
  return { price: basePrice - discountAmount, originalPrice: basePrice };
}

// Fetches live prices from Firestore and merges them onto the default
// option shapes (labels, eta, disabled flags stay code-defined — only
// the price numbers are ever overridden from Firestore).
export async function fetchPricing() {
try {
const [pricingSnap, discountsSnap] = await Promise.all([
  getDoc(doc(db, "settings", "pricing")),
  getDoc(doc(db, "settings", "discounts")),
]);

const data = pricingSnap.exists() ? pricingSnap.data() : {};
const discounts = discountsSnap.exists() ? (discountsSnap.data() || {}) : {};

const basePageOptions = data.standardPrices
? DEFAULT_PAGE_OPTIONS.map((p) => ({ ...p, price: data.standardPrices[p.pages] ?? p.price }))
: DEFAULT_PAGE_OPTIONS;

// originalPrice is only set when a discount actually reduced the price —
// components use its presence to decide whether to render a strikethrough.
const pageOptions = basePageOptions.map((p) => {
  const { price, originalPrice } = applyDiscountToPrice(p.price, p.pages, discounts);
  return { ...p, price, originalPrice };
});

const deliveryOptions = data.deliveryPrices
? DEFAULT_DELIVERY_OPTIONS.map((d) => ({ ...d, price: data.deliveryPrices[d.id] ?? d.price }))
: DEFAULT_DELIVERY_OPTIONS;

return { pageOptions, deliveryOptions, discounts };
  } catch (err) {
console.error("Failed to load live pricing, using defaults:", err.message);
return { pageOptions: DEFAULT_PAGE_OPTIONS, deliveryOptions: DEFAULT_DELIVERY_OPTIONS, discounts: {} };
  }
}