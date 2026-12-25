import { useState, useEffect, useMemo } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import AdminHead from "../../components/AdminHead";
import { TrendingUp, Clock, CheckCircle2, Bot, User } from "lucide-react";
import { calculateSupportAnalytics, formatDuration } from "../../utils/supportAnalytics";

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
};

const shadow = "none";

function SectionTitle({ children, action }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 24 }}>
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

function StatCard({ label, value, icon: Icon, tone = "default" }) {
  const color = tone === "green" ? colors.green : tone === "red" ? colors.red : colors.text;
  return (
    <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, padding: "16px 18px", boxShadow: shadow }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
        {Icon && <Icon size={13} color={colors.gold} />}
        <span style={{ fontSize: 10.5, letterSpacing: "0.08em", textTransform: "uppercase", color: colors.muted, fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 24, color, letterSpacing: "-0.01em" }}>{value}</div>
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
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function AdminSupportAnalytics() {
  const [chats, setChats] = useState([]);
  const [period, setPeriod] = useState("month");
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "chats"), (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
          firstResponseAt: data.firstResponseAt?.toDate ? data.firstResponseAt.toDate() : null,
          resolvedAt: data.resolvedAt?.toDate ? data.resolvedAt.toDate() : null,
        };
      });
      setChats(list);
      setLoading(false);
    }, (err) => {
      console.error("Failed to load chats for analytics:", err);
      setProblem(true);
      setLoading(false);
    });
    return unsub;
  }, []);

  const stats = useMemo(() => calculateSupportAnalytics({ chats, period }), [chats, period]);

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }}><AdminNavBar /></div>;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />

      <div style={{ maxWidth: 1000, padding: "44px max(18px, 4.4vw) 100px" }}>
        <AdminHead title="Message" gold="numbers" help="How fast questions are answered, and what people ask about most." />
        {problem && <p role="alert" style={{ margin: "0 0 20px", color: "#b3301e", fontSize: 15 }}>This did not load. Check your internet and refresh the page.</p>}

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
          Overview
        </SectionTitle>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 40 }}>
          <StatCard label="Conversations" value={stats.total} icon={TrendingUp} />
          <StatCard label="Resolution rate" value={`${stats.resolutionRate.toFixed(0)}%`} icon={CheckCircle2} tone={stats.resolutionRate >= 70 ? "green" : "default"} />
          <StatCard label="Avg. response time" value={formatDuration(stats.avgResponseMs)} icon={Clock} />
          <StatCard label="Avg. resolution time" value={formatDuration(stats.avgResolutionMs)} icon={Clock} />
        </div>

        {/* ── FIRST RESPONSE SOURCE ── */}
        <div style={{ marginBottom: 40 }}>
          <SectionTitle>Who responds first</SectionTitle>
          <Card style={{ padding: "22px 28px" }}>
            <div style={{ display: "flex", gap: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Bot size={18} color={colors.gold} />
                <div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 400, color: colors.text }}>{stats.aiFirstCount}</div>
                  <div style={{ fontSize: 12.5, color: colors.muted }}>AI first</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <User size={18} color={colors.gold} />
                <div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 400, color: colors.text }}>{stats.humanFirstCount}</div>
                  <div style={{ fontSize: 12.5, color: colors.muted }}>Human first</div>
                </div>
              </div>
              {stats.noResponseCount > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Clock size={18} color={colors.red} />
                  <div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 400, color: colors.red }}>{stats.noResponseCount}</div>
                    <div style={{ fontSize: 12.5, color: colors.muted }}>Never replied to</div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* ── CATEGORY BREAKDOWN ── */}
        <div>
          <SectionTitle>Busiest categories</SectionTitle>
          {stats.categoryBreakdown.length === 0 ? (
            <div style={{ textAlign: "center", padding: "36px 20px", color: colors.muted, fontSize: 14.5, border: `1px dashed ${colors.border}`, borderRadius: 2 }}>
              No conversations in this period.
            </div>
          ) : (
            <Card style={{ padding: "8px 28px" }}>
              {stats.categoryBreakdown.map((c, i) => (
                <div key={c.category} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 0", borderTop: i > 0 ? `1px solid ${colors.border}` : "none" }}>
                  <span style={{ fontSize: 14.5, color: colors.text }}>{c.category}</span>
                  <span style={{ fontSize: 14.5, color: colors.text, fontWeight: 500 }}>{c.count}</span>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}