// Gift mode: server copy of the rules in src/data/gift.js. Change both together
// (tests/gift.test.mjs fails if they drift apart).

const GIFT_NOTE_MAX = 300;
const GIFT_NAME_MAX = 60;

const PRINT_DAYS = 2; // "Printing takes 1–2 business days"
const MAX_DAYS_AHEAD = 180;
const DAY_MS = 86400000;

// Slowest quoted time for each delivery option, in business days (see pricing.js).
const TRANSIT_DAYS = {
  door_to_door_economy: 4,
  door_to_door_express: 1,
  courier_guy_locker: 3,
  pargo: 5,
  paxi: 5,
};

// Dates are handled as "YYYY-MM-DD" text so they never shift between time zones.
const toMs = (iso) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms) => new Date(ms).toISOString().slice(0, 10);
const shift = (iso, days) => toIso(toMs(iso) + days * DAY_MS);

function isIsoDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(toMs(value)) && toIso(toMs(value)) === value;
}

function todayInSouthAfrica(now = Date.now()) {
  return toIso(now + 2 * 60 * 60 * 1000); // UTC+2 all year, no daylight saving
}

function easterSunday(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return toIso(Date.UTC(y, month - 1, day));
}

const holidayCache = {};
function publicHolidays(year) {
  if (!holidayCache[year]) {
    const set = new Set();
    ["01-01", "03-21", "04-27", "05-01", "06-16", "08-09", "09-24", "12-16", "12-25", "12-26"].forEach((md) => {
      const iso = `${year}-${md}`;
      set.add(iso);
      // A holiday that falls on a Sunday is also observed on the Monday.
      if (new Date(toMs(iso)).getUTCDay() === 0) set.add(shift(iso, 1));
    });
    const easter = easterSunday(year);
    set.add(shift(easter, -2)); // Good Friday
    set.add(shift(easter, 1)); // Family Day
    holidayCache[year] = set;
  }
  return holidayCache[year];
}

function isBusinessDay(iso) {
  const day = new Date(toMs(iso)).getUTCDay();
  return day !== 0 && day !== 6 && !publicHolidays(Number(iso.slice(0, 4))).has(iso);
}

function moveBusinessDays(iso, count) {
  const step = count < 0 ? -1 : 1;
  let left = Math.abs(count);
  let date = iso;
  while (left > 0) {
    date = shift(date, step);
    if (isBusinessDay(date)) left -= 1;
  }
  return date;
}

const transitDays = (optionId) => TRANSIT_DAYS[optionId] ?? 5;

// Earliest arrival date we can offer, allowing for the slowest quoted times.
function earliestGiftDate(optionId, today = todayInSouthAfrica()) {
  return moveBusinessDays(today, PRINT_DAYS + transitDays(optionId));
}

function latestGiftDate(today = todayInSouthAfrica()) {
  return shift(today, MAX_DAYS_AHEAD);
}

// Working back from the arrival date: when to send it, and when to start printing.
function giftSchedule(arriveBy, optionId) {
  let lastDeliveryDay = arriveBy;
  while (!isBusinessDay(lastDeliveryDay)) lastDeliveryDay = shift(lastDeliveryDay, -1);
  const sendBy = moveBusinessDays(lastDeliveryDay, -transitDays(optionId));
  return { sendBy, printBy: moveBusinessDays(sendBy, -PRINT_DAYS) };
}

function formatGiftDate(iso) {
  if (!isIsoDate(iso)) return "";
  return new Date(toMs(iso)).toLocaleDateString("en-ZA", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}

const cleanText = (value, max) =>
  (typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim().slice(0, max) : "");

// Tidies the gift details sent by the browser. By the time this runs the customer
// has already paid, so bad details are dropped or flagged and never block the order.
function cleanGift(raw, optionId, today = todayInSouthAfrica()) {
  if (!raw || typeof raw !== "object") return null;
  const arriveBy = isIsoDate(raw.arriveBy) && raw.arriveBy >= today && raw.arriveBy <= latestGiftDate(today)
    ? raw.arriveBy
    : null;
  return {
    recipientName: cleanText(raw.recipientName, GIFT_NAME_MAX).replace(/\s+/g, " "),
    sendTo: raw.sendTo === "buyer" ? "buyer" : "recipient",
    arriveBy,
    dateAtRisk: !arriveBy || arriveBy < earliestGiftDate(optionId, today),
    note: cleanText(raw.note, GIFT_NOTE_MAX),
    hidePrice: raw.hidePrice !== false,
  };
}

module.exports = {
  GIFT_NOTE_MAX, GIFT_NAME_MAX, isIsoDate, todayInSouthAfrica,
  earliestGiftDate, latestGiftDate, giftSchedule, formatGiftDate, cleanGift,
};
