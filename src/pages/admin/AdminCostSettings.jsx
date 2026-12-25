import { useState, useEffect, useMemo } from "react";
import { doc, getDoc, setDoc, serverTimestamp, collection, query, orderBy, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import AdminHead from "../../components/AdminHead";
import { Printer, Box, Truck, Server, HardDrive, Users, Check, AlertCircle } from "lucide-react";
import { calculateOrderCost, calculateRevenueSummary, isWithinPeriod, calculatePriceForMargin, calculateProjection } from "../../utils/costCalculator";

const colors = {
  bg: "#faf8f5",
  text: "#1a1714",
  gold: "#c9a96e",
  muted: "#756c63",
  border: "#d6cfc7",
  surface: "#ffffff",
  green: "#4a8f5f",
  red: "#c0392b",
  softGold: "#f7f0e3",
  softGreen: "#eaf4ed",
};

const shadow = "none";

const FIELDS = [
  { key: "printingCostPerMagazine", label: "Printing", hint: "Flat cost per magazine, from your printer", icon: Printer },
  { key: "packagingCost", label: "Packaging", hint: "Box, wrap, inserts, etc.", icon: Box },
  { key: "courierToPrinterCost", label: "Transport to printer", hint: "Getting files/materials to the print shop", icon: Truck },
  { key: "deliveryCost", label: "Delivery", hint: "What you pay the courier, not what the customer paid", icon: Truck },
  { key: "monthlyHostingCost", label: "Hosting", hint: "Monthly — e.g. Firebase, Vercel", icon: Server },
  { key: "monthlyStorageCost", label: "Storage", hint: "Monthly — e.g. Firebase Storage bill", icon: HardDrive },
  { key: "expectedMonthlyOrders", label: "Expected orders / month", hint: "Splits hosting & storage across each order", icon: Users },
];

// ── Shared primitives ──────────────────────────────────────────────

function Eyebrow({ children }) {
  return (
    <div style={{ fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 4 }}>
      {children}
    </div>
  );
}

function SectionTitle({ children, action }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 28 }}>
      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 400, color: colors.text, letterSpacing: "-0.01em" }}>
        {children}
      </span>
      {action}
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, boxShadow: shadow, overflow: "hidden", ...style }}>
      {children}
    </div>
  );
}

function Row({ label, value, muted, indent, bold, negative, divider }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: indent ? "9px 0 9px 18px" : "13px 0",
      borderTop: divider ? `1px solid ${colors.border}` : "none",
    }}>
      <span style={{ fontSize: indent ? 12.5 : 13.5, color: muted || indent ? colors.muted : colors.text, fontWeight: bold ? 600 : 400 }}>
        {label}
      </span>
      <span style={{ fontSize: indent ? 12.5 : 13.5, color: negative ? colors.red : (muted || indent ? colors.muted : colors.text), fontWeight: bold ? 600 : 500 }}>
        R{value.toFixed(2)}
      </span>
    </div>
  );
}

function HeroStat({ eyebrow, value, badge, badgeTone }) {
  return (
    <div style={{ padding: "40px 36px 32px", textAlign: "center", borderBottom: `1px solid ${colors.border}` }}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 46, color: colors.text, marginTop: 10, letterSpacing: "-0.02em" }}>
        {value}
      </div>
      {badge && (
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 5, marginTop: 14, padding: "5px 14px",
          borderRadius: 2, background: badgeTone === "green" ? colors.softGreen : "rgba(192,57,43,0.08)",
          color: badgeTone === "green" ? colors.green : colors.red, fontSize: 13.5, fontWeight: 500,
        }}>
          {badge}
        </div>
      )}
    </div>
  );
}

function TwoColStat({ left, right }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: `1px solid ${colors.border}` }}>
      <div style={{ padding: "24px 36px", borderRight: `1px solid ${colors.border}` }}>
        <Eyebrow>{left.label}</Eyebrow>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 400, color: left.color || colors.text, marginTop: 6 }}>
          {left.value}
        </div>
      </div>
      <div style={{ padding: "24px 36px" }}>
        <Eyebrow>{right.label}</Eyebrow>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 400, color: right.color || colors.text, marginTop: 6 }}>
          {right.value}
        </div>
      </div>
    </div>
  );
}

function SegmentedControl({ options, value, onChange }) {
  return (
    <div style={{ display: "inline-flex", background: colors.softGold, borderRadius: 2, padding: 3, gap: 2 }}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              padding: "6px 13px", borderRadius: 2, border: "none", cursor: "pointer",
              background: active ? colors.surface : "transparent",
              color: active ? colors.text : colors.muted,
              fontSize: 13.5, fontWeight: active ? 600 : 500,
              boxShadow: active ? "0 1px 3px rgba(20,18,15,0.08)" : "none",
              transition: "all 0.15s",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function IconChip({ Icon }) {
  return (
    <div style={{ width: 32, height: 32, borderRadius: 2, background: colors.softGold, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <Icon size={15} color={colors.gold} strokeWidth={2} />
    </div>
  );
}

function CostField({ field, value, onChange }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{
      padding: "18px 20px",
      borderBottom: `1px solid ${colors.border}`,
      transition: "background 0.15s",
      background: focused ? colors.softGold : "transparent",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
        <IconChip Icon={field.icon} />
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 500, color: colors.text }}>{field.label}</div>
          <div style={{ fontSize: 12.5, color: colors.muted, marginTop: 1 }}>{field.hint}</div>
        </div>
      </div>
      <div style={{ position: "relative", maxWidth: 220 }}>
        {field.key !== "expectedMonthlyOrders" && (
          <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 15, color: colors.muted }}>R</span>
        )}
        <input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: "100%",
            padding: field.key !== "expectedMonthlyOrders" ? "10px 12px 10px 28px" : "10px 12px",
            borderRadius: 2, border: `1px solid ${colors.border}`, background: colors.bg,
            color: colors.text, fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500,
            outline: "none",
          }}
        />
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────

export default function AdminCostSettings() {
  const [costs, setCosts] = useState({
    printingCostPerMagazine: 0,
    packagingCost: 0,
    courierToPrinterCost: 0,
    deliveryCost: 0,
    monthlyHostingCost: 0,
    monthlyStorageCost: 0,
    expectedMonthlyOrders: 1,
  });
  const [orders, setOrders] = useState([]);
  const [period, setPeriod] = useState("month");
  const [targetMargin, setTargetMargin] = useState(50);
  const [projOrders, setProjOrders] = useState(20);
  const [projPrice, setProjPrice] = useState(399);
  const [projDelivery, setProjDelivery] = useState(0);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false); // never save over costs that did not load
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusTone, setStatusTone] = useState("neutral");

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "costs"));
        if (snap.exists()) setCosts((prev) => ({ ...prev, ...snap.data() }));
        setReady(true);

        const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
        const ordersSnap = await getDocs(q);
        const live = ordersSnap.docs.map((d) => {
          const data = d.data();
          return { id: d.id, ...data, createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null };
        });
        setOrders(live.filter((o) => o.deliveryStatus !== "cancelled")); // cancelled orders are paid back
      } catch (err) {
        console.error("Failed to load cost settings or orders:", err);
        setStatusMsg("This did not load completely. Check your internet and refresh the page.");
        setStatusTone("red");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (key, value) => {
    setCosts((prev) => ({ ...prev, [key]: value === "" ? "" : Number(value) }));
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg("Saving…");
    setStatusTone("neutral");
    try {
      await setDoc(doc(db, "settings", "costs"), { ...Object.fromEntries(FIELDS.map((f) => [f.key, Number(costs[f.key]) || 0])), updatedAt: serverTimestamp() }, { merge: true });
      setStatusMsg("Saved");
      setStatusTone("green");
      setTimeout(() => setStatusMsg(""), 2500);
    } catch (err) {
      console.error("Failed to save cost settings:", err);
      setStatusMsg("That was not saved. Check your internet and try again.");
      setStatusTone("red");
    } finally {
      setSaving(false);
    }
  };

  const preview = calculateOrderCost({ costs });

  const filteredOrders = useMemo(() => orders.filter((o) => isWithinPeriod(o.createdAt, period)), [orders, period]);
  const summary = useMemo(() => calculateRevenueSummary({ orders: filteredOrders, costs }), [filteredOrders, costs]);
  const pricing = useMemo(() => preview && calculatePriceForMargin({ totalCost: preview.totalCost, marginPct: targetMargin }), [preview, targetMargin]);
  const projectionCosts = useMemo(() => ({ ...costs, deliveryCost: projDelivery }), [costs, projDelivery]);
  const projection = useMemo(() => calculateProjection({ ordersPerMonth: projOrders, pricePerOrder: projPrice, costs: projectionCosts }), [projOrders, projPrice, projectionCosts]);

useEffect(() => {
    setProjDelivery(costs.deliveryCost || 0);
  }, [costs.deliveryCost]);

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }}><AdminNavBar /></div>;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />

      <div style={{ maxWidth: 1000, padding: "44px max(18px, 4.4vw) 100px" }}>
        <AdminHead title="Your" gold="costs" help="Fill these in once, and see what every magazine costs you and what you keep." />

        {/* ── COST INPUTS ── */}
        <Card>
          {FIELDS.map((f) => (
            <CostField key={f.key} field={f} value={costs[f.key]} onChange={handleChange} />
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 20px" }}>
            {statusMsg && (
              <span style={{
                display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 500,
                color: statusTone === "red" ? colors.red : statusTone === "green" ? colors.green : colors.muted,
              }}>
                {statusTone === "green" && <Check size={13} strokeWidth={2.5} />}
                {statusTone === "red" && <AlertCircle size={13} strokeWidth={2.5} />}
                {statusMsg}
              </span>
            )}
            <button
              onClick={handleSave}
              disabled={saving || !ready}
              style={{
                marginLeft: "auto", padding: "11px 24px", background: colors.text, color: "white", border: "none",
                borderRadius: 2, cursor: saving ? "not-allowed" : "pointer", fontWeight: 500, fontSize: 14,
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </Card>

        {/* ── COST PER MAGAZINE ── */}
        <div style={{ marginTop: 56 }}>
          <SectionTitle>Cost per magazine</SectionTitle>
          {preview && (
            <Card style={{ padding: "8px 32px 20px" }}>
              <Row label="Printing" value={preview.printingCost} divider={false} />
              <Row label="Packaging" value={preview.packagingCost} />
              <Row label="Transport to printer" value={preview.courierToPrinterCost} />
              <Row label="Delivery" value={preview.deliveryCost} />
              <Row label="Overhead (allocated)" value={preview.overheadPerOrder} />
              <Row label="Total" value={preview.totalCost} bold divider />
            </Card>
          )}
        </div>

        {/* ── PRICING CALCULATOR ── */}
        <div style={{ marginTop: 56 }}>
          <SectionTitle>Pricing calculator</SectionTitle>
          <Card>
            <div style={{ padding: "28px 32px" }}>
              <div style={{ fontSize: 13.5, color: colors.muted, marginBottom: 18 }}>
                Target profit margin — % of what the customer pays
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <input
                  type="range" min="0" max="90" step="1" value={targetMargin}
                  onChange={(e) => setTargetMargin(Number(e.target.value))}
                  style={{ flex: 1, accentColor: colors.gold, cursor: "pointer" }}
                />
                <div style={{ minWidth: 60, textAlign: "center", padding: "7px 4px", borderRadius: 2, background: colors.softGold, fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 16, color: colors.text }}>
                  {targetMargin}%
                </div>
              </div>
            </div>

            {pricing && (
              <div style={{ padding: "28px 32px", borderTop: `1px solid ${colors.border}`, textAlign: "center" }}>
                <Eyebrow>Suggested price</Eyebrow>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 40, color: colors.green, marginTop: 8, letterSpacing: "-0.02em" }}>
                  R{pricing.suggestedPrice.toFixed(2)}
                </div>
                <div style={{ fontSize: 13.5, color: colors.muted, marginTop: 10 }}>
                  R{pricing.profitPerOrder.toFixed(2)} profit per order
                </div>
              </div>
            )}
          </Card>
          <p style={{ fontSize: 12.5, color: colors.muted, marginTop: 12, lineHeight: 1.6, maxWidth: 480 }}>
            Margin = profit ÷ price (the standard retail definition), not markup on cost.
          </p>
        </div>

        {/* ── REVENUE PROJECTOR ── */}
        <div style={{ marginTop: 56 }}>
          <SectionTitle>Revenue projector</SectionTitle>
          <Card>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", padding: "28px 32px 20px", gap: 20 }}>
              <div>
                <Eyebrow>Orders / month</Eyebrow>
                <input
                  type="number" min="0" value={projOrders}
                  onChange={(e) => setProjOrders(Number(e.target.value) || 0)}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 2, border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: 15, fontWeight: 500, outline: "none", marginTop: 6 }}
                />
              </div>
              <div>
                <Eyebrow>Avg. price / order (R)</Eyebrow>
                <input
                  type="number" min="0" step="0.01" value={projPrice}
                  onChange={(e) => setProjPrice(Number(e.target.value) || 0)}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 2, border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: 15, fontWeight: 500, outline: "none", marginTop: 6 }}
                />
              </div>
              <div>
                <Eyebrow>Delivery / order (R)</Eyebrow>
                <input
                  type="number" min="0" step="0.01" value={projDelivery}
                  onChange={(e) => setProjDelivery(Number(e.target.value) || 0)}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 2, border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: 15, fontWeight: 500, outline: "none", marginTop: 6 }}
                />
              </div>
            </div>

            {pricing && (
              <div style={{ padding: "0 32px 24px" }}>
                <button
                  onClick={() => setProjPrice(Number(pricing.suggestedPrice.toFixed(2)))}
                  style={{ background: "none", border: "none", color: "#96733a", fontSize: 13, fontWeight: 500, cursor: "pointer", padding: 0 }}
                >
                  Use suggested price (R{pricing.suggestedPrice.toFixed(2)}) →
                </button>
              </div>
            )}

            {projection && (
              <>
                <TwoColStat
                  left={{ label: "Monthly net profit", value: `R${projection.monthlyNet.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}`, color: projection.monthlyNet >= 0 ? colors.text : colors.red }}
                  right={{ label: "Annual net profit", value: `R${projection.annualNet.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}`, color: projection.annualNet >= 0 ? colors.text : colors.red }}
                />
                <div style={{ padding: "8px 32px 24px" }}>
                  <Row label="Gross revenue (monthly)" value={projection.monthlyGross} />
                  <Row label="Total costs (monthly)" value={projection.monthlyTotalCosts} negative />
                  <div style={{ height: 8 }} />
                  <Row label="Avg. printing / order" value={costs.printingCostPerMagazine || 0} indent />
                  <Row label="Avg. packaging / order" value={costs.packagingCost || 0} indent />
                  <Row label="Avg. transport to printer / order" value={costs.courierToPrinterCost || 0} indent />
                  <Row label="Avg. delivery / order" value={projDelivery} indent />
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${colors.border}`, fontSize: 13.5, color: colors.muted, display: "flex", alignItems: "center", gap: 6 }}>
                    Projected margin
                    <strong style={{ color: projection.marginPct >= 0 ? colors.green : colors.red, fontSize: 14.5 }}>
                      {projection.marginPct.toFixed(1)}%
                    </strong>
                  </div>
                </div>
              </>
            )}
          </Card>
          <p style={{ fontSize: 12.5, color: colors.muted, marginTop: 12, lineHeight: 1.6, maxWidth: 480 }}>
            A forward-looking "what if" based on assumed volume and price — not your real revenue.
          </p>
        </div>

        {/* ── REVENUE ── */}
        <div style={{ marginTop: 56 }}>
          <SectionTitle action={
            <SegmentedControl
              value={period}
              onChange={setPeriod}
              options={[
                { value: "month", label: "This month" },
                { value: "30d", label: "30 days" },
                { value: "all", label: "All time" },
              ]}
            />
          }>
            Revenue
          </SectionTitle>

          {summary && (
            <Card>
              <HeroStat
                eyebrow={`Net revenue · ${summary.orderCount} order${summary.orderCount === 1 ? "" : "s"}`}
                value={`R${summary.netRevenue.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}`}
                badge={`${summary.marginPct.toFixed(1)}% margin`}
                badgeTone={summary.marginPct >= 0 ? "green" : "red"}
              />
              <TwoColStat
                left={{ label: "Gross revenue", value: `R${summary.grossRevenue.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}` }}
                right={{ label: "Total costs", value: `R${summary.totalCosts.toLocaleString("en-ZA", { minimumFractionDigits: 2 })}`, color: colors.red }}
              />
              <div style={{ padding: "8px 32px 24px" }}>
                <Row label="Variable costs" value={summary.totalVariableCosts} negative />
                <Row label="Fixed overhead" value={summary.fixedOverhead} negative />
                <div style={{ height: 8 }} />
                <Row label="Avg. printing / order" value={summary.avgPrintingPerOrder} indent />
                <Row label="Avg. packaging / order" value={summary.avgPackagingPerOrder} indent />
                <Row label="Avg. transport to printer / order" value={summary.avgCourierPerOrder} indent />
                <Row label="Avg. delivery / order" value={summary.avgDeliveryPerOrder} indent />
              </div>
            </Card>
          )}

          <p style={{ fontSize: 12.5, color: colors.muted, marginTop: 12, lineHeight: 1.6, maxWidth: 480 }}>
            Fixed overhead is shown as one full month's hosting + storage cost regardless of the period selected — an approximation, not a precise pro-rated figure.
          </p>
        </div>
      </div>
    </div>
  );
}