import { GIFT_NAME_MAX, GIFT_NOTE_MAX, formatGiftDate } from "../data/gift";

const SEND_TO = [
  { id: "recipient", label: "Straight to them" },
  { id: "buyer", label: "To me first" },
];

export default function GiftOptions({ enabled, onToggle, gift, onChange, errors, earliestDate, latestDate, dateTooSoon, deliveryLabel }) {
  return (
    <div className="ck-gift">
      <label className="mc-opt">
        <input type="checkbox" checked={enabled} onChange={(e) => onToggle(e.target.checked)} />
        <span><b>This is a gift</b><small>Pick the day, add a note and keep the price a secret.</small></span>
        <b>Free</b>
      </label>

      {enabled && (
        <>
          <div>
            <label className="mc-label" htmlFor="gift-recipient">Who is it for?</label>
            <input id="gift-recipient" className="mc-input" value={gift.recipientName} maxLength={GIFT_NAME_MAX} autoComplete="off"
              onChange={(e) => onChange({ recipientName: e.target.value })} placeholder="Their name and surname" aria-invalid={!!errors.recipientName} />
            {errors.recipientName && <p className="mc-bad">{errors.recipientName}</p>}
          </div>

          <fieldset>
            <legend className="mc-label">Where should it go?</legend>
            <div className="ck-two">
              {SEND_TO.map((option) => (
                <label key={option.id} className="mc-opt">
                  <input type="radio" name="giftSendTo" checked={gift.sendTo === option.id} onChange={() => onChange({ sendTo: option.id })} />
                  <b>{option.label}</b>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label className="mc-label" htmlFor="gift-date">When should it arrive?</label>
            <input id="gift-date" type="date" className="mc-input" value={gift.arriveBy} min={earliestDate} max={latestDate}
              onChange={(e) => onChange({ arriveBy: e.target.value })} aria-invalid={!!errors.arriveBy || dateTooSoon} />
            {dateTooSoon ? (
              <p className="mc-bad">
                {deliveryLabel ? `With ${deliveryLabel}, the` : "The"} earliest we can do is {formatGiftDate(earliestDate)}.
                {deliveryLabel ? " Pick a later date or a faster delivery method." : ""}
              </p>
            ) : errors.arriveBy ? (
              <p className="mc-bad">{errors.arriveBy}</p>
            ) : (
              <p className="mc-small">We aim to have it there by this day, and it may arrive a day or two earlier. Couriers can’t guarantee an exact day.</p>
            )}
          </div>

          <div>
            <label className="mc-label" htmlFor="gift-note">Your note, if you like</label>
            <textarea id="gift-note" className="mc-input ck-note" rows={4} value={gift.note} maxLength={GIFT_NOTE_MAX}
              onChange={(e) => onChange({ note: e.target.value })} placeholder="Happy birthday, Gogo! Love, Thabo" />
            <p className="mc-small">We print this on a card and put it in the parcel. {gift.note.length} of {GIFT_NOTE_MAX} letters.</p>
          </div>

          <label className="mc-opt">
            <input type="checkbox" checked={gift.hidePrice} onChange={(e) => onChange({ hidePrice: e.target.checked })} />
            <span><b>Hide the price</b><small>Nothing in the parcel shows what you paid. Only you get the receipt.</small></span>
          </label>
        </>
      )}
    </div>
  );
}
