import assert from "node:assert/strict";
import test from "node:test";
import { matchesStatus, orderJobs, sendByOf } from "../src/data/orderTodo.js";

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
