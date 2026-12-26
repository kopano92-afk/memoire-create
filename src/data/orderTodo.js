import { giftSchedule, todayInSouthAfrica } from "./gift.js";

export const statusOf = (order) => order.deliveryStatus || "paid";

// Paid for and still with us: not sent, not on hold, not cancelled.
export const isUnsent = (order) => ["paid", "in_production", "printed", "awaiting_courier_pickup", "ready_for_dropoff"].includes(statusOf(order));

// The last day to send a gift so that it arrives on the day the customer chose.
export const sendByOf = (order) => (order.gift?.arriveBy ? giftSchedule(order.gift.arriveBy, order.deliveryOptionId).sendBy : null);

const tagTarget = (order) => Object.values(order.textValues || {}).some((v) => {
  if (typeof v !== "string" || !v.startsWith("{")) return false;
  try { return ["link", "media"].includes(JSON.parse(v)?.type); } catch { return false; }
});

export const SPECIAL = {
  gifts: { label: "Gifts to send", test: (o) => isUnsent(o) && !!sendByOf(o) },
  tags: { label: "Tags to write", test: (o) => isUnsent(o) && !o.nfcProgrammed && tagTarget(o) },
};

// The road of an order, in the order it is walked.
export const STEPS = [
  { key: "paid", label: "New", has: ["paid"] },
  { key: "in_production", label: "Being printed", has: ["in_production"] },
  { key: "printed", label: "Printed", has: ["printed"] },
  { key: "waiting", label: "Ready to go", has: ["awaiting_courier_pickup", "ready_for_dropoff"] },
  { key: "shipped", label: "On the way", has: ["shipped"] },
  { key: "done", label: "Finished", has: ["delivered", "dropped_off"] },
];

export const matchesStatus = (order, filter) => {
  if (SPECIAL[filter]) return SPECIAL[filter].test(order);
  const step = STEPS.find((s) => s.key === filter);
  return filter === "all" || (step ? step.has.includes(statusOf(order)) : statusOf(order) === filter);
};

// What came in on each of the last days, oldest first: { date, orders, rand }.
export function lastDays(orders, timeOf, now = new Date(), count = 14) {
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Array.from({ length: count }, (_, i) => ({ date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - count + 1 + i), orders: 0, rand: 0 }));
  const at = new Map(days.map((d) => [d.date.getTime(), d]));
  for (const order of orders) {
    const day = statusOf(order) !== "cancelled" && at.get(start(new Date(timeOf(order))));
    if (day) { day.orders += 1; day.rand += Number(order.total) || 0; }
  }
  return days;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// What an order person should do next, most urgent first: { key, urgent, title, what, to }.
export function orderJobs(orders, today = todayInSouthAfrica()) {
  const jobs = [];
  const add = (filter, urgent, title, what) => {
    const count = orders.filter((o) => matchesStatus(o, filter)).length;
    if (count) jobs.push({ key: filter, urgent, title: title(count), what, to: `/admin/orders?show=${filter}` });
  };
  add("refund_requested", true, (n) => `${plural(n, "customer wants", "customers want")} a refund`, "Read why, then cancel the order or keep it going");
  const soon = new Date(Date.parse(`${today}T00:00:00Z`) + 3 * 86400000).toISOString().slice(0, 10);
  const gifts = orders.filter(SPECIAL.gifts.test).map(sendByOf);
  const late = gifts.filter((d) => d < today).length;
  const due = gifts.filter((d) => d >= today && d <= soon).length;
  if (late) jobs.push({ key: "late", urgent: true, title: `${plural(late, "gift is", "gifts are")} late to send`, what: "Send today, or tell the customer", to: "/admin/orders?show=gifts" });
  if (due) jobs.push({ key: "gifts", urgent: true, title: `${plural(due, "gift", "gifts")} to send in the next 3 days`, what: "The earliest one is on top", to: "/admin/orders?show=gifts" });
  add("paid", false, (n) => `${plural(n, "new order", "new orders")} to print`, "Open the print view, then mark it as in production");
  add("tags", false, (n) => `${plural(n, "NFC tag", "NFC tags")} to write`, "Copy the address onto the tag");
  add("in_production", false, (n) => `${plural(n, "order is", "orders are")} being printed`, "Mark each one when it is printed");
  add("printed", false, (n) => `${plural(n, "printed magazine", "printed magazines")} to send`, "Book the courier or drop it off");
  add("awaiting_courier_pickup", false, (n) => `${plural(n, "parcel is", "parcels are")} waiting for the courier`, "Mark each one when it leaves");
  add("ready_for_dropoff", false, (n) => `${plural(n, "parcel", "parcels")} to drop off`, "Mark each one when it is dropped off");
  return jobs;
}
