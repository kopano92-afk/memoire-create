import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const GOLD = "#c9a96e";
const BG = "#faf8f5";
const TEXT = "#1a1714";
const MUTED = "#8a8178";
const BORDER = "#d6cfc7";
const SURFACE = "#f2ede7";

const layoutCss = `
  .cp-wrapper {
    width: 100%;
    max-width: 1120px;
    margin: 0 auto;
    padding: 24px 20px;
    box-sizing: border-box;
  }
  .cp-hero {
    text-align: center;
    padding: 24px 20px 40px;
  }
  .cp-grid {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  @media (min-width: 900px) {
    .cp-wrapper {
      padding: 40px 40px;
    }
    .cp-grid {
      display: grid;
      grid-template-columns: 1fr 400px;
      align-items: start;
      gap: 48px;
    }
    .cp-sticky-col {
      position: sticky;
      top: 88px;
    }
  }
`;

const isDoorToDoor = (optionId) =>
  optionId === "door_to_door_economy" || optionId === "door_to_door_express";

const DOOR_STEPS = [
  { key: "paid", label: "Order received", sub: "Payment confirmed" },
  { key: "in_production", label: "In production", sub: "Printing takes 1–2 business days" },
  { key: "printed", label: "Printed", sub: "Ready to leave production" },
  { key: "awaiting_courier_pickup", label: "Awaiting courier pickup", sub: "Courier collection scheduled" },
  { key: "shipped", label: "Shipped", sub: "On its way to you" },
  { key: "delivered", label: "Delivered", sub: "At your door" },
];

const PICKUP_STEPS = [
  { key: "paid", label: "Order received", sub: "Payment confirmed" },
  { key: "in_production", label: "In production", sub: "Printing takes 1–2 business days" },
  { key: "printed", label: "Printed", sub: "Ready to leave production" },
  { key: "ready_for_dropoff", label: "Ready to drop off", sub: "Heading to your pickup point" },
  { key: "dropped_off", label: "Dropped off", sub: "Ready for collection" },
];

function Divider() {
  return <div style={{ borderTop: `1px solid ${BORDER}`, margin: "20px 0" }} />;
}

function Card({ children, mb = 14 }) {
  return (
    <div style={{
      background: "#fff",
      border: `1px solid ${BORDER}`,
      borderRadius: "10px",
      padding: "20px",
      marginBottom: mb,
    }}>
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <p style={{
      fontFamily: "'DM Sans', sans-serif",
      fontSize: "10px", fontWeight: 600,
      letterSpacing: "0.12em", textTransform: "uppercase",
      color: MUTED, marginBottom: "14px", marginTop: 0,
    }}>
      {children}
    </p>
  );
}

export default function ConfirmationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const state = location.state || {};
  const templateName = state.templateName || "Cap & Glory";
  const category = state.category || "Graduation";
  const pageCount = state.pageCount || 12;
  const nfc = state.nfc || false;
  const total = state.total || 399;
  const basePrice = state.basePrice || 399;
  const originalBasePrice = state.originalBasePrice || null;
  const discountAmount = state.discountAmount || 0;
  const promoCode = state.promoCode || null;
  const orderId = state.orderId || "Unknown";
  const shipping = state.shipping || { 
    firstName: "Lebo", lastName: "Dlamini", address1: "12 Acacia Avenue", address2: "Unit 4", city: "Sandton", province: "Gauteng", postalCode: "2196" 
  };
  const deliveryOptionId = state.deliveryOptionId || "door_to_door_economy";
  const deliveryPrice = state.deliveryPrice ?? 0;
  const pickupPoint = state.pickupPoint || null;
  const deliveryStatus = state.deliveryStatus || "paid";

  const doorToDoor = isDoorToDoor(deliveryOptionId);
  const RAW_STEPS = doorToDoor ? DOOR_STEPS : PICKUP_STEPS;
  const currentIdx = Math.max(0, RAW_STEPS.findIndex((s) => s.key === deliveryStatus));
  const STEPS = RAW_STEPS.map((s, i) => ({ ...s, done: i <= currentIdx }));

  const [copied, setCopied] = useState(false);

  function copyRef() {
    navigator.clipboard?.writeText(orderId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{ background: BG, minHeight: "100vh", paddingBottom: "60px", display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        /* THIS IS THE FIX: Ensures the body always spans 100% of the viewport */
        #root { 
  min-height: 100vh; 
}

        ${layoutCss}
      `}</style>

      {/* Nav */}
      <nav style={{
        background: BG, borderBottom: `1px solid ${BORDER}`,
        padding: "0 20px", height: "56px", width: "100%",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span 
          onClick={() => navigate('/')}
          style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", color: TEXT, letterSpacing: "0.04em", cursor: "pointer" }}
        >
          Mémoire Create
        </span>
        <span 
          onClick={() => navigate('/dashboard')}
          style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: "13px",
            color: MUTED, textDecoration: "none", cursor: "pointer"
          }}
        >
          My orders →
        </span>
      </nav>

      <div className="cp-wrapper">
        <div className="cp-hero">
          <div style={{
            width: "64px", height: "64px",
            borderRadius: "50%",
            background: `${GOLD}18`,
            border: `1.5px solid ${GOLD}55`,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px",
          }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M6 14l6 6 10-10" stroke={GOLD} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "10px", fontWeight: 600,
            letterSpacing: "0.14em", textTransform: "uppercase",
            color: GOLD, marginBottom: "10px",
          }}>
            Payment confirmed
          </p>

          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "28px", fontWeight: 400,
            color: TEXT, marginBottom: "10px",
            lineHeight: 1.25,
          }}>
            Your custom edition of {templateName} is<br />
            <em>being curated!</em>
          </h1>

          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "14px", color: MUTED,
            lineHeight: 1.6, marginBottom: "20px",
          }}>
            We'll send updates to your email as it moves through production and shipping.
          </p>

          <button
            onClick={copyRef}
            style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              padding: "9px 16px",
              background: SURFACE, border: `1px solid ${BORDER}`,
              borderRadius: "100px",
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "13px", fontWeight: 600,
              color: TEXT, cursor: "pointer",
              letterSpacing: "0.03em",
            }}
          >
            {orderId}
            <span style={{ fontSize: "11px", color: copied ? "#4caf70" : MUTED, fontWeight: 400 }}>
              {copied ? "Copied ✓" : "Copy"}
            </span>
          </button>
        </div>

        <div className="cp-grid">
          <div>
            <Card>
              <SectionLabel>Order status</SectionLabel>
              <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
                {STEPS.map((step, i) => {
                  const isLast = i === STEPS.length - 1;
                  const active = !step.done && (i === 0 || STEPS[i - 1].done);
                  return (
                    <div key={step.label} style={{ display: "flex", gap: "14px" }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                        <div style={{
                          width: "20px", height: "20px",
                          borderRadius: "50%",
                          background: step.done ? GOLD : active ? `${GOLD}22` : "transparent",
                          border: step.done ? "none" : `1.5px solid ${active ? GOLD : BORDER}`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0,
                        }}>
                          {step.done ? (
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                              <path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          ) : active ? (
                            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: GOLD }} />
                          ) : null}
                        </div>
                        {!isLast && (
                          <div style={{
                            width: "1.5px", flex: 1, minHeight: "28px",
                            background: step.done ? GOLD : BORDER,
                            margin: "3px 0",
                          }} />
                        )}
                      </div>
                      <div style={{ paddingBottom: isLast ? 0 : "20px" }}>
                        <p style={{
                          fontFamily: "'DM Sans', sans-serif",
                          fontSize: "14px", fontWeight: step.done || active ? 600 : 400,
                          color: step.done || active ? TEXT : MUTED,
                          marginBottom: "2px",
                        }}>
                          {step.label}
                        </p>
                        <p style={{
                          fontFamily: "'DM Sans', sans-serif",
                          fontSize: "12px",
                          color: MUTED,
                        }}>
                          {step.sub}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <SectionLabel>{doorToDoor ? "Delivering to" : "Pickup point"}</SectionLabel>
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <span style={{ fontSize: "18px", marginTop: "1px" }}>📦</span>
                {doorToDoor ? (
                  <div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: TEXT, marginBottom: "4px" }}>
                      {shipping.firstName} {shipping.lastName}
                    </p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED, lineHeight: 1.6 }}>
                      {shipping.address1}{shipping.address2 ? `, ${shipping.address2}` : ''}<br />
                      {shipping.city}, {shipping.province} {shipping.postalCode}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "14px", fontWeight: 600, color: TEXT, marginBottom: "4px" }}>
                      {pickupPoint?.name || "Pickup point"}
                    </p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED, lineHeight: 1.6 }}>
                      {pickupPoint?.address}
                    </p>
                  </div>
                )}
              </div>
              <div style={{
                marginTop: "14px", padding: "10px 12px",
                background: SURFACE, borderRadius: "6px",
                display: "flex", alignItems: "center", gap: "8px",
              }}>
                <span style={{ fontSize: "13px" }}>🗓️</span>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: MUTED }}>
                  Printing takes 1–2 business days, then delivery within{" "}
                  <strong style={{ color: TEXT }}>{doorToDoor ? "2–4 business days" : "2–5 business days"}</strong>
                </p>
              </div>
            </Card>
          </div>

          <div className="cp-sticky-col">
            <Card>
              <SectionLabel>What you ordered</SectionLabel>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                <div>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "17px", color: TEXT, marginBottom: "3px" }}>
                    {templateName}
                  </p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED }}>
                    {category} · {pageCount} pages
                  </p>
                </div>
                <span style={{
                  background: SURFACE, border: `1px solid ${BORDER}`,
                  borderRadius: "4px", padding: "2px 9px",
                  fontFamily: "'DM Sans', sans-serif", fontSize: "11px", color: MUTED,
                }}>
                  {pageCount}pg
                </span>
              </div>

              {nfc && (
                <div style={{
                  padding: "10px 12px",
                  background: "#fff8ee", border: "1px solid #e8d8b0",
                  borderRadius: "7px", display: "flex", alignItems: "center", gap: "8px",
                  marginBottom: "14px",
                }}>
                  <span style={{ fontSize: "15px" }}>📱</span>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: TEXT }}>
                    NFC chip add-on included
                  </p>
                </div>
              )}

              <Divider />

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED }}>Magazine</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: TEXT }}>R{originalBasePrice || basePrice}</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: GOLD }}>
                      Discount{promoCode ? ` (${promoCode})` : ""}
                    </span>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: GOLD }}>−R{discountAmount}</span>
                  </div>
                )}
                {nfc && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED }}>NFC chip</span>
                    <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: TEXT }}>+R39</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED }}>Delivery</span>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: TEXT }}>R{deliveryPrice}</span>
                </div>
                <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: "10px", marginTop: "2px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: MUTED }}>Total paid</span>
                  <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", color: TEXT }}>R{total}</span>
                </div>
              </div>
            </Card>

            <div 
              onClick={() => navigate('/dashboard')}
              style={{
                width: "100%", padding: "15px",
                background: TEXT,
                borderRadius: "8px",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "15px", fontWeight: 600,
                color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                marginBottom: "12px",
                cursor: "pointer",
              }}
            >
              View my orders
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div 
              onClick={() => navigate('/templates')}
              style={{
                width: "100%", padding: "13px",
                background: "transparent",
                border: `1px solid ${BORDER}`,
                borderRadius: "8px",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "14px", fontWeight: 500,
                color: MUTED,
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                cursor: "pointer",
              }}
            >
              Create another Mémoire Create
            </div>

            <p style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "11px", color: MUTED,
              textAlign: "center", marginTop: "24px",
              lineHeight: 1.6,
            }}>
              Questions? Email us at <span style={{ color: TEXT }}>support@memoirecreate.co.za</span><br />
              Quote your order reference <strong>{orderId}</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}