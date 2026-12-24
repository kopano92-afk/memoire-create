import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PAGE_OPTIONS } from "../data/templates";

const GOLD = "#c9a96e";
const INK = "#1a1714";
const MUTED = "#8a8178";
const BORDER = "#d6cfc7";
const BG = "#faf8f5";
const SURFACE = "#f2ede7";

const FAQS = [
  {
    category: "Ordering & Templates",
    items: [
      {
        q: "How do I create my magazine?",
        a: "Choose a template from our gallery, personalise every page with your own photos and text, choose 12 or 24 pages, then check out. You can preview your magazine before paying.",
      },
      {
        q: "Can I use my own photos?",
        a: "Yes — every photo in your magazine is yours. Upload directly from your device on the personalisation page, in any common format (JPG, PNG, HEIC).",
      },
      {
        q: "Can I design my own layout?",
        a: "Each template comes with a fixed but fully personalisable design — you control every photo and every word, and can drag, resize, and rotate elements on templates that support it. We don't currently accept pre-made PDF designs.",
      },
      {
        q: "How many pages can my magazine have?",
        a: "Every magazine is available in " + PAGE_OPTIONS.map(function (p) { return p.pages + " pages"; }).join(" or ") + ", shown as options on the template and personalisation pages.",
      },
      {
        q: "Can I preview my magazine before I pay?",
        a: "Yes. While personalising, click \"Preview magazine\" at any time to see exactly how your pages will look before you continue to checkout.",
      },
    ],
  },
  {
    category: "Pricing & Payment",
    items: [
      {
        q: "How much does a magazine cost?",
        a: "Pricing depends on page count: " + PAGE_OPTIONS.map(function (p) { return "R" + p.price + " for " + p.pages + " pages"; }).join(", ") + ". Delivery is calculated separately at checkout based on the method you choose.",
      },
      {
        q: "Does the NFC video add-on cost extra?",
        a: "No — adding a tap-to-play video via NFC chip is included at no extra cost.",
      },
      {
        q: "How do I pay?",
        a: "Payment is handled securely through Paystack — card, EFT, or bank transfer are all supported.",
      },
      {
        q: "Is there a design fee?",
        a: "No separate design fee. The template price already includes full personalisation of every page.",
      },
    ],
  },
  {
    category: "Printing & Delivery",
    items: [
      {
        q: "How long does printing take?",
        a: "Printing takes 1–2 business days after your order is placed, before it moves into delivery.",
      },
      {
        q: "What delivery options are available?",
        a: "Door-to-door (economy or express), Courier Guy locker pickup, or Pargo pickup point — pricing and estimated delivery time are shown for each option at checkout.",
      },
      {
        q: "Can I send a magazine as a gift?",
        a: "Yes. Tick \"This is a gift\" at checkout to choose an arrival date, add a personal note and keep prices out of the parcel. We can send it straight to them, at no extra cost. We aim for your date, but couriers can't guarantee it.",
      },
      {
        q: "Do you deliver outside South Africa?",
        a: "Not currently — we only deliver within South Africa.",
      },
      {
        q: "Can I track my order?",
        a: "Yes. Your order status updates automatically as it moves through production and delivery, visible any time on your dashboard under \"My Orders.\" We also email you at each step.",
      },
    ],
  },
  {
    category: "Your Design & Privacy",
    items: [
      {
        q: "Can I download or screenshot my magazine before it's printed?",
        a: "No — Mémoire Create magazines are print-only. Your design can be previewed on-screen but isn't available as a downloadable file, so every copy stays exclusive to your printed order.",
      },
      {
        q: "Can I make changes after I've paid?",
        a: "Once an order is placed, your design is locked in and sent to production, so we can't guarantee changes after checkout. If you need to update something urgently, contact us as soon as possible at support@memoirecreate.co.za.",
      },
      {
        q: "Is my design saved if I don't finish it?",
        a: "Yes — your personalisation progress is autosaved as you work, so you can return and pick up where you left off before checking out.",
      },
      {
        q: "Do I need an account to order?",
        a: "Yes, a free account lets us save your design, show your order history, and keep you updated on delivery status.",
      },
    ],
  },
];

function ChevronIcon(props) {
  var open = props.open;
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, transition: "transform 0.22s", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}>
      <path d="M4 6l4 4 4-4" stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FaqItem(props) {
  var q = props.q;
  var a = props.a;
  var open = props.open;
  var onClick = props.onClick;
  return (
    <div onClick={onClick} style={{ background: "#fff", border: "1px solid " + BORDER, borderRadius: "4px", marginBottom: "12px", cursor: "pointer", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 22px", gap: "16px" }}>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14.5px", fontWeight: 500, color: INK }}>{q}</span>
        <ChevronIcon open={open} />
      </div>
      {open ? (
        <div style={{ padding: "0 22px 20px" }}>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13.5px", color: MUTED, lineHeight: 1.7, margin: 0 }}>{a}</p>
        </div>
      ) : null}
    </div>
  );
}

export default function Faq() {
  var navigate = useNavigate();
  var state = useState(null);
  var openKey = state[0];
  var setOpenKey = state[1];

  return (
    <div style={{ background: BG, minHeight: "100vh" }}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; } body { background: " + BG + " !important; }"}</style>

      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(250,248,245,0.94)", backdropFilter: "blur(14px)", borderBottom: "1px solid " + BORDER, height: "68px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span onClick={function () { navigate("/"); }} style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", color: INK, cursor: "pointer" }}>
            Mém<em style={{ color: GOLD, fontStyle: "italic" }}>oire</em>
          </span>
          <button onClick={function () { navigate("/"); }} style={{ background: "none", border: "1px solid " + BORDER, borderRadius: "2px", padding: "9px 18px", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED, cursor: "pointer" }}>
            Back to home
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "56px 24px 12px" }}>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: GOLD }}>Support</span>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(30px, 4vw, 44px)", fontWeight: 400, color: INK, margin: "12px 0 10px" }}>
          Frequently asked <em style={{ color: GOLD, fontStyle: "italic" }}>questions</em>
        </h1>
        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", color: MUTED, lineHeight: 1.7, maxWidth: 520 }}>
          Everything you need to know about designing, ordering, and receiving your Mémoire Create.
        </p>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "20px 24px 80px" }}>
        {FAQS.map(function (group) {
          return (
            <div key={group.category} style={{ marginBottom: "40px" }}>
              <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: INK, marginBottom: "16px", paddingBottom: "10px", borderBottom: "1px solid " + BORDER }}>
                {group.category}
              </h2>
              {group.items.map(function (item) {
                var key = group.category + "-" + item.q;
                return (
                  <FaqItem
                    key={key}
                    q={item.q}
                    a={item.a}
                    open={openKey === key}
                    onClick={function () { setOpenKey(openKey === key ? null : key); }}
                  />
                );
              })}
            </div>
          );
        })}

        <div style={{ background: SURFACE, border: "1px solid " + BORDER, borderRadius: "8px", padding: "32px", textAlign: "center", marginTop: "24px" }}>
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", color: INK, marginBottom: "8px" }}>Still have a question?</p>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13.5px", color: MUTED, marginBottom: "20px" }}>We're happy to help — reach out any time.</p>
          <a href="mailto:support@memoirecreate.co.za" style={{ display: "inline-block", padding: "12px 28px", background: INK, color: "#fff", borderRadius: "2px", fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 500, textDecoration: "none", letterSpacing: "0.03em" }}>
            Email support@memoirecreate.co.za
          </a>
        </div>
      </div>
    </div>
  );
}