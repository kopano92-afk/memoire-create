import assert from "node:assert/strict";
import test from "node:test";
import { lastDays, matchesStatus, orderJobs, sendByOf } from "../src/data/orderTodo.js";

const today = "2027-02-10"; // a Wednesday
const gift = (arriveBy, deliveryStatus = "paid") => ({ deliveryStatus, deliveryOptionId: "door_to_door_express", gift: { arriveBy } });
const keys = (orders) => orderJobs(orders, today).map((j) => j.key);

test("an order without a status counts as new", () => {
  assert.deepEqual(keys([{}]), ["paid"]);
});

test("gifts are late, due or not yet due by the day to send them", () => {
  assert.equal(sendByOf(gift("2027-02-10")), "2027-02-09");
  assert.ok(keys([gift("2027-02-10")]).includes("late"));
  assert.ok(keys([gift("2027-02-12")]).includes("gifts"));
  assert.ok(!keys([gift("2027-03-30")]).some((k) => k === "late" || k === "gifts"));
});

test("a gift on hold, cancelled or already sent is not chased", () => {
  for (const status of ["refund_requested", "cancelled", "shipped", "delivered", "dropped_off"]) assert.equal(matchesStatus(gift("2027-02-10", status), "gifts"), false);
});

test("tags to write: only orders with something behind the tag", () => {
  const order = (v, more) => ({ textValues: { "p10-nfc-circle": v, title: "{odd" }, ...more });
  assert.equal(matchesStatus(order('{"type":"link","url":"https://a.b"}'), "tags"), true);
  assert.equal(matchesStatus(order(""), "tags"), false);
  assert.equal(matchesStatus(order('{"type":"media","mediaUrl":"x"}', { nfcProgrammed: true }), "tags"), false);
});

test("a step can hold more than one status", () => {
  assert.equal(matchesStatus({ deliveryStatus: "ready_for_dropoff" }, "waiting"), true);
  assert.equal(matchesStatus({ deliveryStatus: "dropped_off" }, "done"), true);
  assert.equal(matchesStatus({ deliveryStatus: "shipped" }, "done"), false);
  assert.equal(matchesStatus({}, "paid"), true);
});

test("the last days count each order on its own day and leave out cancelled ones", () => {
  const now = new Date(2027, 1, 10, 9);
  const order = (day, total, deliveryStatus) => ({ at: new Date(2027, 1, day, 23, 50).getTime(), total, deliveryStatus });
  const days = lastDays([order(10, 300), order(10, 200), order(9, 100), order(9, 999, "cancelled"), order(1, 5)], (o) => o.at, now, 3);
  assert.deepEqual(days.map((d) => [d.date.getDate(), d.orders, d.rand]), [[8, 0, 0], [9, 1, 100], [10, 2, 500]]);
});
