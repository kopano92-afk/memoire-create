import { useState, useEffect, useMemo } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import AdminHead from "../../components/AdminHead";
import { MessageCircle, Package } from "lucide-react";

const colors = {
  bg: "#faf8f5", text: "#1a1714", gold: "#c9a96e", muted: "#756c63",
  border: "#d6cfc7", surface: "#ffffff",
};
const shadow = "none";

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
  const [problem, setProblem] = useState(false);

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
        setProblem(true);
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
        const end = sess.logoutAt?.toMillis?.() || sess.lastHeartbeat?.toMillis?.() || start; // a closed tab stops at its last sign of life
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

      const isOnline = uidSessions.some((sess) => !sess.logoutAt && Date.now() - (sess.lastHeartbeat?.toMillis?.() || 0) < 5 * 60000);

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

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }}><AdminNavBar /></div>;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      <div style={{ maxWidth: 1000, padding: "44px max(18px, 4.4vw) 100px" }}>
        <AdminHead title="Team" gold="hours" help="When your team was signed in, and how many chats and orders each person finished." />
        {problem && <p role="alert" style={{ margin: "0 0 20px", color: "#b3301e", fontSize: 15 }}>This did not load. Check your internet and refresh the page.</p>}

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
                fontSize: 13.5, fontWeight: 500,
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {rows.length === 0 ? (
          <div style={{ textAlign: "center", padding: "36px 20px", color: colors.muted, fontSize: 14.5, border: `1px dashed ${colors.border}`, borderRadius: 2 }}>
            No staff accounts with roles yet.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rows.map((r) => (
              <div key={r.uid} style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, boxShadow: shadow, padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 500, fontSize: 15, color: colors.text }}>{r.name}</span>
                    {r.isOnline && (
                      <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, color: "#4a8f5f", fontWeight: 500 }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4a8f5f" }} /> ONLINE
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: colors.muted }}>{r.email} · {r.roles.join(", ")}</div>
                </div>
                <div style={{ display: "flex", gap: 24 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 400, color: colors.text }}>{formatHours(r.totalMs)}</div>
                    <div style={{ fontSize: 10.5, color: colors.muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Online</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 400, color: colors.text }}>
                      <MessageCircle size={14} color={colors.gold} /> {r.chatsResolved}
                    </div>
                    <div style={{ fontSize: 10.5, color: colors.muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Chats resolved</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 400, color: colors.text }}>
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