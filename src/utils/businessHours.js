// Business hours for live human support. AI keeps responding 24/7 regardless —
// this only controls whether a "talk to a human" request gets routed to a
// staff member now or logged as a ticket for the next business day.

const BUSINESS_HOURS = {
  timezone: "Africa/Johannesburg", // SAST, no DST
  weekdayStart: 9,  // 9:00am
  weekdayEnd: 17,   // 5:00pm
  // Sat/Sun: closed entirely — no open window
};

export function isWithinBusinessHours(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: BUSINESS_HOURS.timezone,
    weekday: "short",
    hour: "numeric",
    hour12: false,
  }).formatToParts(date);

  const weekday = parts.find((p) => p.type === "weekday")?.value;
  const hour = Number(parts.find((p) => p.type === "hour")?.value);

  const isWeekday = !["Sat", "Sun"].includes(weekday);
  if (!isWeekday) return false;

  return hour >= BUSINESS_HOURS.weekdayStart && hour < BUSINESS_HOURS.weekdayEnd;
}

export const BUSINESS_HOURS_LABEL = "Human support: Mon–Fri, 9am–5pm SAST";