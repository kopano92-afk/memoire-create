import { useState, useEffect } from "react";
import { deleteDoc, doc, getDoc, setDoc, onSnapshot, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import AdminHead from "../../components/AdminHead";
import { Check, AlertCircle } from "lucide-react";

const colors = {
  bg: "#faf8f5", text: "#1a1714", gold: "#c9a96e", muted: "#756c63",
  border: "#d6cfc7", surface: "#ffffff", green: "#4a8f5f", red: "#c0392b",
};
const shadow = "none";
const inputStyle = { width: "100%", padding: "10px 12px", borderRadius: 2, border: `1px solid ${colors.border}`, background: colors.bg, color: colors.text, fontSize: 15, outline: "none", boxSizing: "border-box" };
const labelStyle = { fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 6, display: "block" };

const REASON_ROW = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 };

export default function AdminPromoCodes() {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusTone, setStatusTone] = useState("neutral");

  const [form, setForm] = useState({
    code: "", pageCount: "any", discountType: "percentage", discountValue: 10,
    usageLimit: "", validFrom: "", validUntil: "",
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "promoCodes"), (snap) => {
      setCodes(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)));
      setLoading(false);
    }, (err) => {
      console.error("Failed to load the promo codes:", err);
      setStatusMsg("The codes did not load. Check your internet and refresh the page.");
      setStatusTone("red");
      setLoading(false);
    });
    return unsub;
  }, []);

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const createCode = async () => {
    const id = form.code.trim().toUpperCase();
    const value = Number(form.discountValue);
    const problem = !/^[A-Z0-9_-]{3,30}$/.test(id) ? "Give the code 3 to 30 letters or numbers, without spaces."
      : !(value > 0) ? "Fill in how much people save."
      : form.discountType === "percentage" && value > 100 ? "A percentage can’t be more than 100."
      : form.validFrom && form.validUntil && form.validUntil < form.validFrom ? "The last day is before the first day."
      : "";
    if (problem) { setStatusMsg(problem); setStatusTone("red"); return; }
    setSaving(true);
    setStatusMsg("");
    try {
      if ((await getDoc(doc(db, "promoCodes", id))).exists()) {
        setStatusMsg(`${id} already exists. Pick another name, or switch the old one on again.`);
        setStatusTone("red");
        return;
      }
      await setDoc(doc(db, "promoCodes", id), {
        pageCount: form.pageCount,
        discountType: form.discountType,
        discountValue: value,
        usageLimit: form.usageLimit === "" ? null : Number(form.usageLimit),
        usageCount: 0,
        validFrom: form.validFrom ? Timestamp.fromDate(new Date(form.validFrom + "T00:00:00")) : null,
        validUntil: form.validUntil ? Timestamp.fromDate(new Date(form.validUntil + "T23:59:59")) : null,
        active: true,
        createdAt: serverTimestamp(),
      });
      setStatusMsg(`${id} works now. Share it with your customers.`);
      setStatusTone("green");
      setForm({ code: "", pageCount: "any", discountType: "percentage", discountValue: 10, usageLimit: "", validFrom: "", validUntil: "" });
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (err) {
      console.error("Failed to create promo code:", err);
      setStatusMsg("That was not saved. Check your internet and try again.");
      setStatusTone("red");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (code) => {
    try {
      await setDoc(doc(db, "promoCodes", code.id), { active: !code.active }, { merge: true });
    } catch (err) {
      console.error("Failed to toggle code:", err);
      setStatusMsg("That was not saved. Check your internet and try again.");
      setStatusTone("red");
    }
  };

  const remove = async (code) => {
    if (!window.confirm(`Remove ${code.id} for good? To stop it for a while, switch it off instead.`)) return;
    try {
      await deleteDoc(doc(db, "promoCodes", code.id));
    } catch (err) {
      console.error("Failed to remove the code:", err);
      setStatusMsg("The code was not removed. Check your internet and try again.");
      setStatusTone("red");
    }
  };

  if (loading) return <div style={{ minHeight: "100vh", background: colors.bg }}><AdminNavBar /></div>;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      <div style={{ maxWidth: 1000, padding: "44px max(18px, 4.4vw) 100px" }}>
        <AdminHead title="Promo" gold="codes" help="Make a code, then share it. Customers type it in when they pay." />

        {/* CREATE FORM */}
        <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, boxShadow: shadow, padding: 28, marginBottom: 36 }}>
          <div style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: "#96733a", fontWeight: 500, marginBottom: 18 }}>
            New code
          </div>

          {/* Section 1: identity */}
          <div style={{ ...REASON_ROW, marginBottom: 20 }}>
            <div>
              <label style={labelStyle}>Code</label>
              <input style={{ ...inputStyle, textTransform: "uppercase", fontWeight: 500, letterSpacing: "0.02em" }} placeholder="SAVE20" value={form.code} onChange={(e) => setF("code", e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>For which size</label>
              <select style={inputStyle} value={form.pageCount} onChange={(e) => setF("pageCount", e.target.value)}>
                <option value="any">Any size</option>
                <option value="12">12 pages only</option>
                <option value="24">24 pages only</option>
              </select>
            </div>
          </div>

          <div style={{ borderTop: `1px solid ${colors.border}`, margin: "0 0 20px" }} />

          {/* Section 2: discount */}
          <div style={{ fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 14 }}>
            Discount
          </div>
          <div style={{ ...REASON_ROW, marginBottom: 24 }}>
            <div>
              <label style={labelStyle}>Type</label>
              <select style={inputStyle} value={form.discountType} onChange={(e) => setF("discountType", e.target.value)}>
                <option value="percentage">Percentage</option>
                <option value="flat">Flat amount (R)</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Value {form.discountType === "percentage" ? "(%)" : "(R)"}</label>
              <input type="number" min="0" style={inputStyle} value={form.discountValue} onChange={(e) => setF("discountValue", e.target.value)} />
            </div>
          </div>

          <div style={{ borderTop: `1px solid ${colors.border}`, margin: "0 0 20px" }} />

          {/* Section 3: limits */}
          <div style={{ fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 14 }}>
            Limits <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>— all optional</span>
          </div>
          <div className="an-limits" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 28 }}>
            <div>
              <label style={labelStyle}>How many times</label>
              <input type="number" min="0" placeholder="Unlimited" style={inputStyle} value={form.usageLimit} onChange={(e) => setF("usageLimit", e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Valid from</label>
              <input type="date" style={inputStyle} value={form.validFrom} onChange={(e) => setF("validFrom", e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Valid until</label>
              <input type="date" style={inputStyle} value={form.validUntil} onChange={(e) => setF("validUntil", e.target.value)} />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {statusMsg && (
              <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, fontWeight: 500, color: statusTone === "red" ? colors.red : colors.green }}>
                {statusTone === "green" ? <Check size={13} strokeWidth={2.5} /> : <AlertCircle size={13} strokeWidth={2.5} />}
                {statusMsg}
              </span>
            )}
            <button
              onClick={createCode}
              disabled={saving}
              style={{ marginLeft: "auto", padding: "12px 26px", background: colors.text, color: "white", border: "none", borderRadius: 2, cursor: saving ? "not-allowed" : "pointer", fontWeight: 500, fontSize: 14, opacity: saving ? 0.6 : 1 }}
            >
              {saving ? "Creating…" : "Make the code"}
            </button>
          </div>
        </div>

        {/* LIST */}
        <div style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 14 }}>
          Your codes {codes.length > 0 && `(${codes.length})`}
        </div>

        {codes.length === 0 ? (
          <div style={{ textAlign: "center", padding: "36px 20px", color: colors.muted, fontSize: 14.5, border: `1px dashed ${colors.border}`, borderRadius: 2 }}>
            No promo codes yet.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {codes.map((c) => {
              const capped = typeof c.usageLimit === "number" && c.usageCount >= c.usageLimit;
              const expired = c.validUntil && Date.now() > c.validUntil.toMillis();
              const isLive = c.active && !capped && !expired;
              return (
                <div key={c.id} style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, padding: "16px 20px", boxShadow: shadow, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                    <div style={{
                      width: 6, height: 40, borderRadius: 2, flexShrink: 0,
                      background: isLive ? colors.green : colors.red,
                    }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                        <span style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 500, color: colors.text, letterSpacing: "0.03em" }}>{c.id}</span>
                        <span style={{ fontSize: 10.5, padding: "2px 9px", borderRadius: 100, fontWeight: 500, letterSpacing: "0.04em", textTransform: "uppercase", background: isLive ? "rgba(74,143,95,0.12)" : "rgba(192,57,43,0.1)", color: isLive ? colors.green : colors.red }}>
                          {!c.active ? "Off" : capped ? "Used up" : expired ? "Expired" : "Live"}
                        </span>
                      </div>
                      <div style={{ fontSize: 13.5, color: colors.muted }}>
                        {c.discountType === "percentage" ? `${c.discountValue}% off` : `R${c.discountValue} off`}
                        {" · "}{c.pageCount === "any" ? "any size" : `${c.pageCount} pages only`}
                        {" · "}used {c.usageCount || 0}{typeof c.usageLimit === "number" ? `/${c.usageLimit}` : " times"}
                        {c.validUntil ? ` · until ${c.validUntil.toDate().toLocaleDateString('en-ZA')}` : ""}
                      </div>
                    </div>
                  </div>
                  <span style={{ display: "flex", gap: 10 }}><button
                    onClick={() => toggleActive(c)}
                    style={{ flexShrink: 0, padding: "8px 16px", borderRadius: 2, border: `1px solid ${c.active ? colors.red : colors.green}`, background: "transparent", color: c.active ? colors.red : colors.green, fontSize: 13.5, fontWeight: 500, cursor: "pointer" }}
                  >
                    {c.active ? "Switch off" : "Switch on"}
                  </button>
                  <button type="button" aria-label={`Remove ${c.id}`} onClick={() => remove(c)} style={{ minHeight: 38, padding: "8px 12px", borderRadius: 2, border: `1px solid ${colors.border}`, background: "transparent", color: colors.muted, fontSize: 13.5, cursor: "pointer" }}>Remove</button></span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}