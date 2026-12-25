import { useState, useEffect } from "react";
import { doc, setDoc, writeBatch, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import { PackageX, Check, AlertCircle, Layers } from "lucide-react";
import { fetchAllTemplates } from "../../data/templates";
import { fetchAllAvailability } from "../../data/availability";
import { DEFAULT_PAGE_OPTIONS } from "../../data/pricing";

const colors = {
  bg: "#faf8f5", text: "#1a1714", gold: "#c9a96e", muted: "#a39a8f",
  border: "#ece6dc", surface: "#ffffff", green: "#4a8f5f", red: "#c0392b",
};
const shadow = "0 1px 2px rgba(20,18,15,0.02), 0 12px 32px rgba(20,18,15,0.035)";

// Preset reasons shown in the dropdown. "Custom reason…" reveals a free-text
// field — this covers "coming soon" (not out of stock, just not launched
// yet) as its own distinct case from stock-outages.
const REASON_PRESETS = [
  "Out of paper stock",
  "Temporarily out of stock",
  "Printer / production issue",
  "High demand — restocking soon",
  "Coming soon",
  "Discontinued",
  "Custom reason…",
];

export default function AdminAvailability() {
  const [templates, setTemplates] = useState([]);
  const [availability, setAvailability] = useState({}); // { [templateId]: { "12": {available,reason}, "24": {...} } }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null); // templateId currently saving, or 'bulk'
  const [statusMsg, setStatusMsg] = useState("");
  const [statusTone, setStatusTone] = useState("neutral");

  useEffect(() => {
    Promise.all([fetchAllTemplates(), fetchAllAvailability()]).then(([tmpls, avail]) => {
      setTemplates(tmpls.filter((t) => !t.baseId)); // studio designs follow the design their cover comes from
      setAvailability(avail);
      setLoading(false);
    });
  }, []);

  const setPageCountState = (templateId, pages, field, value) => {
    setAvailability((prev) => {
      const tmpl = prev[templateId] || {};
      const entry = tmpl[String(pages)] || { available: true, reason: "" };
      return { ...prev, [templateId]: { ...tmpl, [String(pages)]: { ...entry, [field]: value } } };
    });
  };

  const saveTemplate = async (templateId) => {
    setSaving(templateId);
    setStatusMsg("");
    try {
      const pageCounts = availability[templateId] || {};
      await setDoc(doc(db, "template_availability", String(templateId)), {
        pageCounts,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      setStatusMsg("Saved");
      setStatusTone("green");
      setTimeout(() => setStatusMsg(""), 2000);
    } catch (err) {
      console.error("Failed to save availability:", err);
      setStatusMsg(`Save failed — ${err.code || err.message}`);
      setStatusTone("red");
    } finally {
      setSaving(null);
    }
  };

  // Bulk action: set every template's given page count to available/unavailable
  // in one atomic batch, then save immediately (no per-card confirmation needed
  // — this is the "we're out of ALL our 24pg paper" emergency button).
  const bulkSetPageCount = async (pages, available, reason) => {
    setSaving("bulk");
    setStatusMsg("");
    try {
      const batch = writeBatch(db);
      const nextAvailability = { ...availability };

      templates.forEach((t) => {
        const tmpl = nextAvailability[t.id] || {};
        const nextEntry = available ? { available: true, reason: "" } : { available: false, reason: reason || "Out of paper stock" };
        const nextTmpl = { ...tmpl, [String(pages)]: nextEntry };
        nextAvailability[t.id] = nextTmpl;
        batch.set(doc(db, "template_availability", String(t.id)), {
          pageCounts: nextTmpl,
          updatedAt: serverTimestamp(),
        }, { merge: true });
      });

      await batch.commit();
      setAvailability(nextAvailability);
      setStatusMsg(`All templates: ${pages}pg marked ${available ? "available" : "unavailable"}`);
      setStatusTone("green");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error("Bulk availability update failed:", err);
      setStatusMsg(`Bulk update failed — ${err.code || err.message}`);
      setStatusTone("red");
    } finally {
      setSaving(null);
    }
  };

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }} />;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px 100px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <PackageX size={20} color={colors.gold} />
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 32, color: colors.text, margin: 0 }}>On or off</h1>
        </div>
        <p style={{ fontSize: 14, color: colors.muted, margin: "12px 0 28px", lineHeight: 1.65, maxWidth: 480 }}>
          Untick a design, or just one size of it, and customers can’t order it. They see the reason you pick.
        </p>

        {/* BULK ACTIONS */}
        <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, boxShadow: shadow, padding: "20px 22px", marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 14 }}>
            <Layers size={14} color={colors.gold} />
            <span style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: colors.muted, fontWeight: 600 }}>
              Every design at once
            </span>
          </div>
          {DEFAULT_PAGE_OPTIONS.map((p) => (
            <div key={p.pages} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: colors.text, minWidth: 70 }}>{p.pages}pg:</span>
              <button
                disabled={saving === "bulk"}
                onClick={() => {
                  const reason = window.prompt(`Reason for marking ALL templates' ${p.pages}pg option unavailable? (shown to customers)`, "Out of paper stock");
                  if (reason === null) return; // cancelled
                  bulkSetPageCount(p.pages, false, reason);
                }}
                style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${colors.red}`, background: "transparent", color: colors.red, fontSize: 12.5, fontWeight: 600, cursor: saving === "bulk" ? "not-allowed" : "pointer" }}
              >
                Mark all unavailable
              </button>
              <button
                disabled={saving === "bulk"}
                onClick={() => bulkSetPageCount(p.pages, true, "")}
                style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${colors.green}`, background: "transparent", color: colors.green, fontSize: 12.5, fontWeight: 600, cursor: saving === "bulk" ? "not-allowed" : "pointer" }}
              >
                Mark all available
              </button>
            </div>
          ))}
        </div>

        {statusMsg && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 500, marginBottom: 16, color: statusTone === "red" ? colors.red : colors.green }}>
            {statusTone === "green" ? <Check size={13} strokeWidth={2.5} /> : <AlertCircle size={13} strokeWidth={2.5} />}
            {statusMsg}
          </div>
        )}

        {templates.map((t) => (
          <div key={t.id} style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, boxShadow: shadow, padding: "22px 24px", marginBottom: 18 }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 600, color: colors.text, marginBottom: 2 }}>{t.name}</div>
            <div style={{ fontSize: 12, color: colors.muted, marginBottom: 16 }}>{t.category}</div>

            {DEFAULT_PAGE_OPTIONS.map((p) => {
              const entry = availability[t.id]?.[String(p.pages)] || { available: true, reason: "" };
              const isCustom = entry.reason && !REASON_PRESETS.slice(0, -1).includes(entry.reason);
              return (
                <div key={p.pages} style={{ padding: "12px 0", borderTop: `1px solid ${colors.border}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 110, cursor: "pointer", fontSize: 13, fontWeight: 600, color: entry.available !== false ? colors.green : colors.red }}>
                      <input
                        type="checkbox"
                        checked={entry.available !== false}
                        onChange={(e) => setPageCountState(t.id, p.pages, "available", e.target.checked)}
                        style={{ accentColor: colors.gold, width: 15, height: 15, cursor: "pointer" }}
                      />
                      {p.pages}pg {entry.available !== false ? "available" : "unavailable"}
                    </label>

                    {entry.available === false && (
                      <select
                        value={isCustom ? "Custom reason…" : (entry.reason || "")}
                        onChange={(e) => setPageCountState(t.id, p.pages, "reason", e.target.value === "Custom reason…" ? "" : e.target.value)}
                        style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: 13, cursor: "pointer" }}
                      >
                        <option value="" disabled>Select a reason…</option>
                        {REASON_PRESETS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    )}
                  </div>

                  {entry.available === false && isCustom && (
                    <input
                      placeholder="Custom reason shown to customer"
                      value={entry.reason || ""}
                      onChange={(e) => setPageCountState(t.id, p.pages, "reason", e.target.value)}
                      style={{ width: "100%", marginTop: 8, padding: "8px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: 13 }}
                    />
                  )}
                </div>
              );
            })}

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
              <button
                onClick={() => saveTemplate(t.id)}
                disabled={saving === t.id}
                style={{ padding: "9px 20px", background: colors.text, color: "white", border: "none", borderRadius: 10, cursor: saving === t.id ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 12.5, opacity: saving === t.id ? 0.6 : 1 }}
              >
                {saving === t.id ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}