import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import AdminHead from "../../components/AdminHead";
import { Tag, Truck, Check, AlertCircle, Percent } from "lucide-react";
import { DEFAULT_PAGE_OPTIONS, DEFAULT_DELIVERY_OPTIONS } from "../../data/pricing";

const colors = {
  bg: "#faf8f5", text: "#1a1714", gold: "#c9a96e", muted: "#756c63",
  border: "#d6cfc7", surface: "#ffffff", green: "#4a8f5f", red: "#c0392b", softGold: "#f7f0e3",
};
const shadow = "none";

function Eyebrow({ children }) {
  return <div style={{ fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 4 }}>{children}</div>;
}
function SectionTitle({ children, icon: Icon }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
      {Icon && <Icon size={16} color={colors.gold} />}
      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 400, color: colors.text }}>{children}</span>
    </div>
  );
}
function Card({ children, style }) {
  return <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, boxShadow: shadow, overflow: "hidden", ...style }}>{children}</div>;
}

export default function AdminPricing() {
  const [standardPrices, setStandardPrices] = useState({});
  const [deliveryPrices, setDeliveryPrices] = useState({});
  const [discounts, setDiscounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false); // never save over prices that did not load
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusTone, setStatusTone] = useState("neutral");

  useEffect(() => {
    const load = async () => {
      try {
        const [pricingSnap, discountsSnap] = await Promise.all([
          getDoc(doc(db, "settings", "pricing")),
          getDoc(doc(db, "settings", "discounts")),
        ]);
        const data = pricingSnap.exists() ? pricingSnap.data() : {};
        setStandardPrices({
          ...Object.fromEntries(DEFAULT_PAGE_OPTIONS.map((p) => [p.pages, p.price])),
          ...(data.standardPrices || {}),
        });
        setDeliveryPrices({
          ...Object.fromEntries(DEFAULT_DELIVERY_OPTIONS.map((d) => [d.id, d.price])),
          ...(data.deliveryPrices || {}),
        });

        const discountData = discountsSnap.exists() ? discountsSnap.data() : {};
        setDiscounts({
          ...Object.fromEntries(DEFAULT_PAGE_OPTIONS.map((p) => [p.pages, { type: "percentage", value: 0, active: false }])),
          ...discountData,
        });
        setReady(true);
      } catch (err) {
        console.error("Failed to load pricing:", err);
        setStatusMsg("Your prices did not load, so they can’t be changed now. Refresh the page.");
        setStatusTone("red");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    const wrong = DEFAULT_PAGE_OPTIONS.find((p) => !(standardPrices[p.pages] > 0));
    const off = DEFAULT_PAGE_OPTIONS.find((p) => { const d = discounts[p.pages]; return d?.active && (d.type === "percentage" ? d.value >= 100 : d.value >= standardPrices[p.pages]); });
    if (wrong || off) {
      setStatusMsg(wrong ? `Give ${wrong.pages} pages a price above R0.` : `The discount on ${off.pages} pages makes it free. Make it smaller.`);
      setStatusTone("red");
      return;
    }
    setSaving(true);
    setStatusMsg("Saving…");
    setStatusTone("neutral");
    try {
      await Promise.all([
        setDoc(doc(db, "settings", "pricing"), {
          standardPrices,
          deliveryPrices,
          updatedAt: serverTimestamp(),
        }, { merge: true }),
        setDoc(doc(db, "settings", "discounts"), {
          ...discounts,
          updatedAt: serverTimestamp(),
        }, { merge: true }),
      ]);
      setStatusMsg("Saved. Customers pay these prices now.");
      setStatusTone("green");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error("Failed to save pricing:", err);
      setStatusMsg("That was not saved. Check your internet and try again.");
      setStatusTone("red");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%", padding: "10px 12px 10px 28px", borderRadius: 2, border: `1px solid ${colors.border}`,
    background: colors.bg, color: colors.text, fontSize: 15, fontWeight: 500, outline: "none",
  };

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }}><AdminNavBar /></div>;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      <div style={{ maxWidth: 1000, padding: "44px max(18px, 4.4vw) 100px" }}>
        <AdminHead title="Your" gold="prices" help="This is what customers pay. A change shows on the whole site as soon as you save it." />

        <SectionTitle icon={Tag}>Magazine price</SectionTitle>
        <Card style={{ marginBottom: 40 }}>
          {DEFAULT_PAGE_OPTIONS.map((p, i) => (
            <div key={p.pages} style={{ padding: "18px 24px", borderBottom: i < DEFAULT_PAGE_OPTIONS.length - 1 ? `1px solid ${colors.border}` : "none" }}>
              <Eyebrow>{p.pages} pages{p.popular ? " · Popular" : ""}</Eyebrow>
              <div style={{ position: "relative", maxWidth: 220, marginTop: 6 }}>
                <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 15, color: colors.muted }}>R</span>
                <input
                  type="number" min="0"
                  value={standardPrices[p.pages] ?? p.price}
                  onChange={(e) => setStandardPrices((s) => ({ ...s, [p.pages]: Number(e.target.value) }))}
                  style={inputStyle}
                />
              </div>
            </div>
          ))}
        </Card>

        <SectionTitle icon={Truck}>Delivery price</SectionTitle>
        <Card style={{ marginBottom: 40 }}>
          {DEFAULT_DELIVERY_OPTIONS.map((d, i) => (
            <div key={d.id} style={{ padding: "18px 24px", borderBottom: i < DEFAULT_DELIVERY_OPTIONS.length - 1 ? `1px solid ${colors.border}` : "none" }}>
              <Eyebrow>{d.label}{d.disabled ? " · Currently disabled in checkout" : ""}</Eyebrow>
              <div style={{ position: "relative", maxWidth: 220, marginTop: 6 }}>
                <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 15, color: colors.muted }}>R</span>
                <input
                  type="number" min="0"
                  value={deliveryPrices[d.id] ?? d.price}
                  onChange={(e) => setDeliveryPrices((s) => ({ ...s, [d.id]: Number(e.target.value) }))}
                  style={inputStyle}
                />
              </div>
            </div>
          ))}
        </Card>

        <SectionTitle icon={Percent}>Discounts</SectionTitle>
        <Card style={{ marginBottom: 32 }}>
          {DEFAULT_PAGE_OPTIONS.map((p, i) => {
            const d = discounts[p.pages] || { type: "percentage", value: 0, active: false };
            const basePrice = standardPrices[p.pages] ?? p.price;
            const previewAmount = d.type === "percentage"
              ? Math.round(basePrice * ((Number(d.value) || 0) / 100))
              : Math.round(Number(d.value) || 0);
            const clampedPreview = Math.max(0, Math.min(previewAmount, basePrice));

            return (
              <div key={p.pages} style={{ padding: "20px 24px", borderBottom: i < DEFAULT_PAGE_OPTIONS.length - 1 ? `1px solid ${colors.border}` : "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <Eyebrow>{p.pages} pages</Eyebrow>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13.5, fontWeight: 500, color: d.active ? colors.green : colors.muted }}>
                    <input
                      type="checkbox"
                      checked={!!d.active}
                      onChange={(e) => setDiscounts((s) => ({ ...s, [p.pages]: { ...d, active: e.target.checked } }))}
                      style={{ accentColor: colors.gold, width: 15, height: 15, cursor: "pointer" }}
                    />
                    {d.active ? "Active" : "Inactive"}
                  </label>
                </div>

                <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
                  {["percentage", "flat"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setDiscounts((s) => ({ ...s, [p.pages]: { ...d, type: t } }))}
                      style={{
                        padding: "7px 16px", borderRadius: 100, cursor: "pointer",
                        border: d.type === t ? `1px solid ${colors.gold}` : `1px solid ${colors.border}`,
                        background: d.type === t ? colors.softGold : "transparent",
                        color: d.type === t ? colors.text : colors.muted,
                        fontSize: 13.5, fontWeight: 500,
                      }}
                    >
                      {t === "percentage" ? "% Percentage" : "R Flat amount"}
                    </button>
                  ))}
                </div>

                <div style={{ position: "relative", maxWidth: 220 }}>
                  <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 15, color: colors.muted }}>
                    {d.type === "percentage" ? "%" : "R"}
                  </span>
                  <input
                    type="number" min="0"
                    value={d.value ?? 0}
                    onChange={(e) => setDiscounts((s) => ({ ...s, [p.pages]: { ...d, value: Number(e.target.value) } }))}
                    style={inputStyle}
                  />
                </div>

                {d.active && clampedPreview > 0 && (
                  <div style={{ marginTop: 10, fontSize: 13.5, color: colors.muted }}>
                    R{basePrice} → <strong style={{ color: colors.green }}>R{basePrice - clampedPreview}</strong> (−R{clampedPreview})
                  </div>
                )}
              </div>
            );
          })}
        </Card>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {statusMsg && (
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 500, color: statusTone === "red" ? colors.red : statusTone === "green" ? colors.green : colors.muted }}>
              {statusTone === "green" && <Check size={13} strokeWidth={2.5} />}
              {statusTone === "red" && <AlertCircle size={13} strokeWidth={2.5} />}
              {statusMsg}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving || !ready}
            style={{ marginLeft: "auto", padding: "12px 26px", background: colors.text, color: "white", border: "none", borderRadius: 2, cursor: saving ? "not-allowed" : "pointer", fontWeight: 500, fontSize: 14, opacity: saving ? 0.6 : 1 }}
          >
            {saving ? "Saving…" : "Save Pricing"}
          </button>
        </div>
      </div>
    </div>
  );
}