import { GIFT_NAME_MAX, GIFT_NOTE_MAX, formatGiftDate } from "../data/gift";

const GOLD = "#c9a96e";
const TEXT = "#1a1714";
const MUTED = "#8a8178";
const BORDER = "#d6cfc7";
const RED = "#c0392b";
const FONT = "'DM Sans', sans-serif";

const labelStyle = { display: "block", fontFamily: FONT, fontSize: "13px", fontWeight: 500, color: TEXT, marginBottom: "5px" };
const hintStyle = { fontFamily: FONT, fontSize: "12px", color: MUTED, marginTop: "5px", lineHeight: 1.5 };
const errorStyle = { ...hintStyle, color: RED };

const fieldStyle = (hasError) => ({
  width: "100%", padding: "11px 12px", fontFamily: FONT, fontSize: "15px", color: TEXT,
  background: "#fff", border: `1.5px solid ${hasError ? RED : BORDER}`, borderRadius: "7px",
  outline: "none", boxSizing: "border-box",
});

const SEND_TO = [
  { id: "recipient", label: "Straight to them" },
  { id: "buyer", label: "To me first" },
];

export default function GiftOptions({
  enabled, onToggle, gift, onChange, errors, earliestDate, latestDate, dateTooSoon, deliveryLabel,
}) {
  return (
    <div>
      <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          style={{ width: 18, height: 18, accentColor: GOLD, flexShrink: 0 }}
        />
        <span>
          <span style={{ display: "block", fontFamily: FONT, fontSize: "14.5px", fontWeight: 600, color: TEXT }}>This is a gift</span>
          <span style={{ display: "block", fontFamily: FONT, fontSize: "12.5px", color: MUTED, marginTop: 2 }}>
            Pick the day, add a note and keep the price a secret. Free.
          </span>
        </span>
      </label>

      {enabled && (
        <div style={{ marginTop: "18px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={labelStyle} htmlFor="gift-recipient">Who is it for?</label>
            <input
              id="gift-recipient"
              value={gift.recipientName}
              maxLength={GIFT_NAME_MAX}
              onChange={(e) => onChange({ recipientName: e.target.value })}
              placeholder="Their name and surname"
              style={fieldStyle(errors.recipientName)}
            />
            {errors.recipientName && <p style={errorStyle}>{errors.recipientName}</p>}
          </div>

          <fieldset style={{ border: "none" }}>
            <legend style={labelStyle}>Where should it go?</legend>
            <div style={{ display: "flex", gap: "10px" }}>
              {SEND_TO.map((option) => (
                <label key={option.id} style={{
                  flex: 1, display: "flex", alignItems: "center", gap: "8px", padding: "11px 12px", borderRadius: "8px",
                  border: `1.5px solid ${gift.sendTo === option.id ? GOLD : BORDER}`, cursor: "pointer",
                  fontFamily: FONT, fontSize: "13.5px", color: TEXT,
                }}>
                  <input
                    type="radio"
                    name="giftSendTo"
                    checked={gift.sendTo === option.id}
                    onChange={() => onChange({ sendTo: option.id })}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label style={labelStyle} htmlFor="gift-date">When should it arrive?</label>
            <input
              id="gift-date"
              type="date"
              value={gift.arriveBy}
              min={earliestDate}
              max={latestDate}
              onChange={(e) => onChange({ arriveBy: e.target.value })}
              style={fieldStyle(errors.arriveBy || dateTooSoon)}
            />
            {dateTooSoon ? (
              <p style={errorStyle}>
                {deliveryLabel ? `With ${deliveryLabel}, the` : "The"} earliest we can do is {formatGiftDate(earliestDate)}.
                {deliveryLabel ? " Pick a later date or a faster delivery method." : ""}
              </p>
            ) : errors.arriveBy ? (
              <p style={errorStyle}>{errors.arriveBy}</p>
            ) : (
              <p style={hintStyle}>
                We aim to have it there by this day, and it may arrive a day or two earlier. Couriers can’t guarantee an exact day.
              </p>
            )}
          </div>

          <div>
            <label style={labelStyle} htmlFor="gift-note">Personal note (optional)</label>
            <textarea
              id="gift-note"
              rows={4}
              value={gift.note}
              maxLength={GIFT_NOTE_MAX}
              onChange={(e) => onChange({ note: e.target.value })}
              placeholder="Happy birthday, Gogo! Love, Thabo"
              style={{ ...fieldStyle(false), resize: "vertical", lineHeight: 1.5 }}
            />
            <p style={hintStyle}>We print this on a card and put it in the parcel. {gift.note.length}/{GIFT_NOTE_MAX}</p>
          </div>

          <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={gift.hidePrice}
              onChange={(e) => onChange({ hidePrice: e.target.checked })}
              style={{ width: 16, height: 16, marginTop: 2, accentColor: GOLD, flexShrink: 0 }}
            />
            <span style={{ fontFamily: FONT, fontSize: "13.5px", color: TEXT, lineHeight: 1.5 }}>
              Hide the price
              <span style={{ display: "block", fontSize: "12px", color: MUTED }}>
                Nothing in the parcel shows what you paid. Only you get the receipt.
              </span>
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
