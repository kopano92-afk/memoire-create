import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import { Tag, Truck, Check, AlertCircle, Percent } from "lucide-react";
import { DEFAULT_PAGE_OPTIONS, DEFAULT_DELIVERY_OPTIONS } from "../../data/pricing";

const colors = {
  bg: "#faf8f5", text: "#1a1714", gold: "#c9a96e", muted: "#a39a8f",
  border: "#ece6dc", surface: "#ffffff", green: "#4a8f5f", red: "#c0392b", softGold: "#f7f0e3",
};
const shadow = "0 1px 2px rgba(20,18,15,0.02), 0 12px 32px rgba(20,18,15,0.035)";

function Eyebrow({ children }) {
  return <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 600, marginBottom: 4 }}>{children}</div>;
}
function SectionTitle({ children, icon: Icon }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
      {Icon && <Icon size={16} color={colors.gold} />}
      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 600, color: colors.text }}>{children}</span>
    </div>
  );
}
function Card({ children, style }) {
  return <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 18, boxShadow: shadow, overflow: "hidden", ...style }}>{children}</div>;
}

export default function AdminPricing() {
  const [standardPrices, setStandardPrices] = useState({});
  const [deliveryPrices, setDeliveryPrices] = useState({});
  const [discounts, setDiscounts] = useState({});
  const [loading, setLoading] = useState(true);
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
      } catch (err) {
        console.error("Failed to load pricing:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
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
      setStatusMsg("Saved — live everywhere immediately");
      setStatusTone("green");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error("Failed to save pricing:", err);
      setStatusMsg(`Save failed — ${err.code || err.message}`);
      setStatusTone("red");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%", padding: "10px 12px 10px 28px", borderRadius: 9, border: `1px solid ${colors.border}`,
    background: colors.bg, color: colors.text, fontSize: 14, fontWeight: 500, outline: "none",
  };

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }} />;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px 100px" }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 32, color: colors.text, margin: 0 }}>Pricing</h1>
        <p style={{ fontSize: 14, color: colors.muted, margin: "12px 0 40px", lineHeight: 1.65, maxWidth: 480 }}>
          These are the real prices customers pay — changes take effect immediately across the whole site, with no deploy needed.
        </p>

        <SectionTitle icon={Tag}>Magazine price</SectionTitle>
        <Card style={{ marginBottom: 40 }}>
          {DEFAULT_PAGE_OPTIONS.map((p, i) => (
            <div key={p.pages} style={{ padding: "18px 24px", borderBottom: i < DEFAULT_PAGE_OPTIONS.length - 1 ? `1px solid ${colors.border}` : "none" }}>
              <Eyebrow>{p.pages} pages{p.popular ? " · Popular" : ""}</Eyebrow>
              <div style={{ position: "relative", maxWidth: 220, marginTop: 6 }}>
                <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: colors.muted }}>R</span>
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
                <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: colors.muted }}>R</span>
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
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 12.5, fontWeight: 600, color: d.active ? colors.green : colors.muted }}>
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
                        fontSize: 12.5, fontWeight: 600,
                      }}
                    >
                      {t === "percentage" ? "% Percentage" : "R Flat amount"}
                    </button>
                  ))}
                </div>

                <div style={{ position: "relative", maxWidth: 220 }}>
                  <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 14, color: colors.muted }}>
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
                  <div style={{ marginTop: 10, fontSize: 12.5, color: colors.muted }}>
                    R{basePrice} → <strong style={{ color: colors.green }}>R{basePrice - clampedPreview}</strong> (−R{clampedPreview})
                  </div>
                )}
              </div>
            );
          })}
        </Card>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {statusMsg && (
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 500, color: statusTone === "red" ? colors.red : statusTone === "green" ? colors.green : colors.muted }}>
              {statusTone === "green" && <Check size={13} strokeWidth={2.5} />}
              {statusTone === "red" && <AlertCircle size={13} strokeWidth={2.5} />}
              {statusMsg}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            style={{ marginLeft: "auto", padding: "12px 26px", background: colors.text, color: "white", border: "none", borderRadius: 12, cursor: saving ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 13, opacity: saving ? 0.6 : 1 }}
          >
            {saving ? "Saving…" : "Save Pricing"}
          </button>
        </div>
      </div>
    </div>
  );
}