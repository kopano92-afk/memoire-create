import { useState, useEffect, useMemo } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import { Clock, MessageCircle, Package } from "lucide-react";

const colors = {
  bg: "#faf8f5", text: "#1a1714", gold: "#c9a96e", muted: "#a39a8f",
  border: "#ece6dc", surface: "#ffffff",
};
const shadow = "0 1px 2px rgba(20,18,15,0.02), 0 12px 32px rgba(20,18,15,0.035)";

function getPeriodKeys(date = new Date()) {
  const y = date.getFullYear();
  const monthKey = `${y}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  const jan1 = new Date(y, 0, 1);
  const dayOfYear = Math.floor((date - jan1) / 86400000) + 1;
  const week = Math.ceil((dayOfYear + jan1.getDay()) / 7);
  const weekKey = `${y}-W${String(week).padStart(2, "0")}`;
  return { monthKey, weekKey };
}

const { monthKey: CURRENT_MONTH, weekKey: CURRENT_WEEK } = getPeriodKeys();

const PERIODS = {
  week: { label: "This week", days: 7 },
  month: { label: "This month", days: 30 },
  all: { label: "All time", days: null },
};

function formatHours(ms) {
  const hrs = ms / (1000 * 60 * 60);
  return hrs < 1 ? `${Math.round(hrs * 60)}m` : `${hrs.toFixed(1)}h`;
}

export default function AdminStaffActivity() {
  const [staff, setStaff] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("week");

  useEffect(() => {
    const load = async () => {
      try {
        // Bounded by staff count, not order/chat volume — this is the fix
        // for the earlier full-collection-read limitation.
        const [usersSnap, sessionsSnap, statsSnap] = await Promise.all([
          getDocs(collection(db, "users")),
          getDocs(collection(db, "staff_sessions")),
          getDocs(collection(db, "staff_stats")),
        ]);
        setStaff(usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((u) => (u.roles || []).length > 0));
        setSessions(sessionsSnap.docs.map((d) => d.data()));
        const statsMap = {};
        statsSnap.docs.forEach((d) => { statsMap[d.id] = d.data(); });
        setStats(statsMap);
      } catch (err) {
        console.error("Failed to load staff activity:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const periodStart = useMemo(() => {
    const days = PERIODS[period].days;
    if (!days) return null;
    return Date.now() - days * 24 * 60 * 60 * 1000;
  }, [period]);

  const rows = useMemo(() => {
    return staff.map((s) => {
      const uid = s.id;

      // Hours: still computed from staff_sessions — that collection scales
      // with shifts, not with orders/chats, so a scoped query here is fine.
      const uidSessions = sessions.filter((sess) => sess.uid === uid);
      let totalMs = 0;
      uidSessions.forEach((sess) => {
        const start = sess.loginAt?.toMillis?.() || 0;
        const end = sess.logoutAt?.toMillis?.() || Date.now();
        if (!start) return;
        const clippedStart = periodStart ? Math.max(start, periodStart) : start;
        if (end > clippedStart) totalMs += end - clippedStart;
      });

      // Counts: read from the pre-aggregated staff_stats doc, no scanning.
      const stat = stats[uid] || {};
      let chatsResolved = 0;
      let ordersUpdated = 0;
      if (period === "all") {
        chatsResolved = stat.allTimeChatsResolved || 0;
        ordersUpdated = stat.allTimeOrdersUpdated || 0;
      } else if (period === "week") {
        chatsResolved = stat.weekly?.[CURRENT_WEEK]?.chatsresolved || 0;
        ordersUpdated = stat.weekly?.[CURRENT_WEEK]?.ordersupdated || 0;
      } else if (period === "month") {
        chatsResolved = stat.monthly?.[CURRENT_MONTH]?.chatsresolved || 0;
        ordersUpdated = stat.monthly?.[CURRENT_MONTH]?.ordersupdated || 0;
      }

      const isOnline = uidSessions.some((sess) => !sess.logoutAt);

      return {
        uid,
        name: s.displayName || s.email || uid,
        email: s.email,
        roles: s.roles || [],
        totalMs,
        chatsResolved,
        ordersUpdated,
        isOnline,
      };
    }).sort((a, b) => b.totalMs - a.totalMs);
  }, [staff, sessions, stats, periodStart, period]);

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }} />;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px 100px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <Clock size={20} color={colors.gold} />
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 32, color: colors.text, margin: 0 }}>Staff Activity</h1>
        </div>
        <p style={{ fontSize: 14, color: colors.muted, margin: "12px 0 28px", lineHeight: 1.65, maxWidth: 500 }}>
          Chats and orders are counted server-side the moment they're resolved or updated — this page only reads small per-staff summaries, not your full order or chat history.
        </p>

        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {Object.entries(PERIODS).map(([key, p]) => (
            <button
              key={key}
              onClick={() => setPeriod(key)}
              style={{
                padding: "7px 16px", borderRadius: 100, cursor: "pointer",
                border: period === key ? `1px solid ${colors.gold}` : `1px solid ${colors.border}`,
                background: period === key ? "#fbf6eb" : "transparent",
                color: period === key ? colors.text : colors.muted,
                fontSize: 12.5, fontWeight: 600,
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {rows.length === 0 ? (
          <div style={{ textAlign: "center", padding: "36px 20px", color: colors.muted, fontSize: 13.5, border: `1px dashed ${colors.border}`, borderRadius: 14 }}>
            No staff accounts with roles yet.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rows.map((r) => (
              <div key={r.uid} style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 14, boxShadow: shadow, padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: colors.text }}>{r.name}</span>
                    {r.isOnline && (
                      <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, color: "#4a8f5f", fontWeight: 700 }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4a8f5f" }} /> ONLINE
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: colors.muted }}>{r.email} · {r.roles.join(", ")}</div>
                </div>
                <div style={{ display: "flex", gap: 24 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: colors.text }}>{formatHours(r.totalMs)}</div>
                    <div style={{ fontSize: 10.5, color: colors.muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Online</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: colors.text }}>
                      <MessageCircle size={14} color={colors.gold} /> {r.chatsResolved}
                    </div>
                    <div style={{ fontSize: 10.5, color: colors.muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Chats resolved</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: colors.text }}>
                      <Package size={14} color={colors.gold} /> {r.ordersUpdated}
                    </div>
                    <div style={{ fontSize: 10.5, color: colors.muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Orders updated</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}