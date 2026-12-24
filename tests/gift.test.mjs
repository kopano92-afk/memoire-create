import test from "node:test";
import assert from "node:assert/strict";
import * as web from "../src/data/gift.js";
import server from "../functions/gift.js";

const OPTIONS = ["door_to_door_economy", "door_to_door_express", "courier_guy_locker", "pargo", "paxi"];

test("earliest date skips weekends and South African public holidays", () => {
  // Thu 24 Dec 2026: 25 Dec and 1 Jan are holidays. Express needs 2 print days + 1.
  assert.equal(web.earliestGiftDate("door_to_door_express", "2026-12-24"), "2026-12-30");
  assert.equal(web.earliestGiftDate("door_to_door_economy", "2026-12-24"), "2027-01-05");
  // Easter 2027: Good Friday 26 March, Family Day 29 March. 21 March is a Sunday, so 22 March is off.
  assert.equal(web.earliestGiftDate("door_to_door_express", "2027-03-19"), "2027-03-25");
  assert.equal(web.earliestGiftDate("door_to_door_express", "2027-03-24"), "2027-03-31");
});

test("schedule works back from the arrival date", () => {
  assert.deepEqual(web.giftSchedule("2027-02-14", "door_to_door_express"), { sendBy: "2027-02-11", printBy: "2027-02-09" });
});

test("the earliest date always leaves enough time to print", () => {
  for (let i = 0; i < 400; i++) {
    const today = new Date(Date.UTC(2026, 11, 24 + i)).toISOString().slice(0, 10);
    for (const id of OPTIONS) {
      const { printBy } = web.giftSchedule(web.earliestGiftDate(id, today), id);
      assert.ok(printBy >= today || web.earliestGiftDate(id, printBy) === web.earliestGiftDate(id, today));
    }
  }
});

test("browser and server rules match", () => {
  assert.equal(web.GIFT_NOTE_MAX, server.GIFT_NOTE_MAX);
  assert.equal(web.GIFT_NAME_MAX, server.GIFT_NAME_MAX);
  for (let i = 0; i < 800; i++) {
    const day = new Date(Date.UTC(2026, 11, 24 + i)).toISOString().slice(0, 10);
    assert.equal(web.latestGiftDate(day), server.latestGiftDate(day));
    for (const id of OPTIONS) {
      assert.equal(web.earliestGiftDate(id, day), server.earliestGiftDate(id, day));
      assert.deepEqual(web.giftSchedule(day, id), server.giftSchedule(day, id));
    }
  }
});

test("today follows South African time", () => {
  assert.equal(web.todayInSouthAfrica(Date.parse("2026-12-24T22:30:00Z")), "2026-12-25");
});

test("server tidies gift details without rejecting a paid order", () => {
  const clean = (raw) => server.cleanGift(raw, "door_to_door_express", "2026-12-24");
  assert.equal(clean(undefined), null);
  assert.equal(clean({ arriveBy: "2027-02-30" }).arriveBy, null);
  assert.equal(clean({ arriveBy: "2026-12-29" }).dateAtRisk, true);
  assert.equal(clean({ arriveBy: "2026-12-30" }).dateAtRisk, false);
  assert.equal(clean({ note: "x".repeat(999) }).note.length, server.GIFT_NOTE_MAX);
  assert.equal(clean({ note: { a: 1 }, recipientName: 5 }).note, "");
});
