import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import AdminNavBar from '../../components/AdminNavBar';
import AdminHead from "../../components/AdminHead";

const colors = {
  bg: '#faf8f5',
  text: '#1a1714',
  gold: '#c9a96e',
  muted: '#756c63',
  border: '#d6cfc7',
  surface: '#ffffff',
  green: '#5f8d6b',
};

export default function AdminLegal() {
  const [terms, setTerms] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false); // never save over terms that did not load

  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', 'legal'));
        if (snap.exists()) {
          setTerms(snap.data().termsAndConditions || "");
        }
        setReady(true);
      } catch (error) {
        console.error("Failed to load terms:", error);
        setStatusMsg("⚠ The terms did not load. Refresh the page.");
      } finally {
        setLoading(false);
      }
    };
    fetchTerms();
  }, []);

  const saveTerms = async () => {
    setSaving(true);
    setStatusMsg("Saving...");
    try {
      await setDoc(doc(db, 'settings', 'legal'), { 
        termsAndConditions: terms,
        updatedAt: serverTimestamp() 
      }, { merge: true });
      setStatusMsg("Saved. People see the new terms now.");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (error) {
      console.error(error);
      setStatusMsg("⚠ Not saved. Check your internet and try again.");
    }
    setSaving(false);
  };

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      
      <div style={{ maxWidth: 1000, padding: "44px max(18px, 4.4vw) 100px" }}>
        <AdminHead title="The" gold="terms" help={"What people agree to when they make an account, and your refund policy."}>
            <span style={{ fontSize: 14, color: statusMsg.includes("⚠") ? "#c0392b" : colors.green, fontWeight: 500 }}>
              {statusMsg}
            </span>
            <button 
              onClick={saveTerms} 
              disabled={saving || !ready || !terms.trim()} 
              style={{ 
                padding: "10px 24px", background: colors.text, color: "white", 
                border: "none", borderRadius: 2, cursor: (saving || loading) ? "not-allowed" : "pointer", 
                fontWeight: 500, fontSize: 14 
              }}
            >
              {saving ? "Saving..." : "Save"}
            </button>
        </AdminHead>

        <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, padding: 24 }}>
          <label style={{ display: "block", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 500, marginBottom: 12 }}>
            Terms and refund policy
          </label>
          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: colors.muted, fontSize: 15 }}>Loading current terms...</div>
          ) : (
            <textarea 
              value={terms} 
              onChange={(e) => setTerms(e.target.value)}
              placeholder="Type or paste your terms here"
              style={{ 
                width: '100%', minHeight: '60vh', padding: 20, 
                fontFamily: "'DM Sans', sans-serif", fontSize: 15, lineHeight: 1.6, 
                color: colors.text, border: `1px solid ${colors.border}`, borderRadius: 2,
                outline: "none", resize: "vertical"
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}