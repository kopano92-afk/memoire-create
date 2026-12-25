import { useState } from "react";
import { Gift, Printer } from "lucide-react";
import { formatGiftDate, giftSchedule } from "../data/gift";

const TEXT = "#1a1714";
const GOLD = "#c9a96e";
const RED = "#c0392b";
const FONT = "'DM Sans', sans-serif";

const CARD_CSS = `
  @page { size: A6 landscape; margin: 0; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 148mm; height: 105mm; padding: 12mm; display: flex; flex-direction: column;
    align-items: center; justify-content: center; text-align: center; color: ${TEXT};
    font-family: Georgia, serif; overflow: hidden; }
  h1 { font-size: 15pt; font-weight: 400; margin-bottom: 6mm; }
  p { font-size: 12pt; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
  footer { margin-top: 7mm; font-size: 8pt; letter-spacing: 0.08em; color: ${GOLD}; }
`;

// Opens a print-ready A6 card. textContent keeps whatever the customer typed as plain text.
function printGiftCard(gift) {
  const win = window.open("", "_blank", "width=720,height=560");
  if (!win) return false;
  const page = win.document;
  page.title = `Gift note for ${gift.recipientName}`;
  const add = (parent, tag, text) => {
    const el = page.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  add(page.head, "style", CARD_CSS);
  if (gift.recipientName) add(page.body, "h1", `For ${gift.recipientName}`);
  const note = add(page.body, "p", gift.note);
  const footer = add(page.body, "footer", "Mémoire Create");

  // Shrink a note with many short lines until the whole card fits.
  const edge = page.body.getBoundingClientRect();
  for (let size = 12; size > 4 && footer.getBoundingClientRect().bottom > edge.bottom - 20; size -= 0.5) {
    note.style.fontSize = `${size}pt`;
  }
  win.focus();
  win.setTimeout(() => win.print(), 150);
  return true;
}

export default function GiftDetails({ order }) {
  const { gift } = order;
  const [blocked, setBlocked] = useState(false);
  const schedule = gift.arriveBy ? giftSchedule(gift.arriveBy, order.deliveryOptionId) : null;
  const row = { fontFamily: FONT, fontSize: 13.5, color: TEXT, lineHeight: 1.7 };

  return (
    <div style={{ marginBottom: 24, padding: "16px 20px", background: "#fff8ee", border: "1px solid #e8d8b0", borderRadius: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, fontFamily: FONT, fontSize: 11, letterSpacing: "0.07em", textTransform: "uppercase", fontWeight: 600, color: GOLD }}>
        <Gift size={14} /> Gift order
      </div>
      <div style={row}>
        <strong>For:</strong> {gift.recipientName || "—"} ({gift.sendTo === "recipient" ? "send straight to them" : "send to the customer"})
      </div>
      {schedule ? (
        <>
          <div style={row}><strong>Start printing by:</strong> {formatGiftDate(schedule.printBy)}</div>
          <div style={row}><strong>Send by:</strong> {formatGiftDate(schedule.sendBy)}</div>
          <div style={row}><strong>Must arrive by:</strong> {formatGiftDate(gift.arriveBy)}</div>
        </>
      ) : (
        <div style={{ ...row, color: RED }}>No valid arrival date. Please contact the customer.</div>
      )}
      {schedule && gift.dateAtRisk && (
        <div style={{ ...row, color: RED }}>This date is tighter than our normal times. Prioritise it or contact the customer.</div>
      )}
      {gift.hidePrice && (
        <div style={{ ...row, color: RED, fontWeight: 600 }}>Do not put any prices or invoices in the parcel.</div>
      )}
      {gift.note && (
        <>
          <p style={{ ...row, fontStyle: "italic", whiteSpace: "pre-wrap", overflowWrap: "anywhere", background: "#fff", border: "1px solid #e8d8b0", borderRadius: 8, padding: "10px 14px", margin: "10px 0" }}>
            {gift.note}
          </p>
          <button
            onClick={() => setBlocked(!printGiftCard(gift))}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 16px", background: TEXT, color: "#fff", border: "none", borderRadius: 6, fontFamily: FONT, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
          >
            <Printer size={14} /> Print note card
          </button>
          {blocked && <div style={{ ...row, color: RED }}>Your browser blocked the print window. Allow pop-ups for this site and try again.</div>}
        </>
      )}
    </div>
  );
}
