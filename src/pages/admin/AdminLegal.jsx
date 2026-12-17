import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';
import AdminNavBar from '../../components/AdminNavBar';

const colors = {
  bg: '#faf8f5',
  text: '#1a1714',
  gold: '#c9a96e',
  muted: '#8a8178',
  border: '#d6cfc7',
  surface: '#ffffff',
  green: '#5f8d6b',
};

export default function AdminLegal() {
  const [terms, setTerms] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', 'legal'));
        if (snap.exists()) {
          setTerms(snap.data().termsAndConditions || "");
        }
      } catch (error) {
        console.error("Failed to load terms:", error);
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
      setStatusMsg("✓ Legal terms updated securely.");
      setTimeout(() => setStatusMsg(""), 3000);
    } catch (error) {
      console.error(error);
      setStatusMsg("⚠ Failed to save terms.");
    }
    setSaving(false);
  };

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      
      <div style={{ maxWidth: 1040, margin: '0 auto', padding: '40px 32px 80px' }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 32, color: colors.text, margin: 0 }}>
              Legal & Compliance
            </h1>
            <p style={{ fontSize: 14, color: colors.muted, margin: '8px 0 0' }}>
              Update the Terms & Conditions and Refund Policy that users must agree to during account creation.
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 13, color: statusMsg.includes("⚠") ? "#c0392b" : colors.green, fontWeight: 500 }}>
              {statusMsg}
            </span>
            <button 
              onClick={saveTerms} 
              disabled={saving || loading} 
              style={{ 
                padding: "10px 24px", background: colors.text, color: "white", 
                border: "none", borderRadius: 4, cursor: (saving || loading) ? "not-allowed" : "pointer", 
                fontWeight: 600, fontSize: 13 
              }}
            >
              {saving ? "Saving..." : "Save Live"}
            </button>
          </div>
        </div>

        <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 24 }}>
          <label style={{ display: "block", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 600, marginBottom: 12 }}>
            Terms & Conditions Content
          </label>
          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: colors.muted, fontSize: 14 }}>Loading current terms...</div>
          ) : (
            <textarea 
              value={terms} 
              onChange={(e) => setTerms(e.target.value)}
              placeholder="Paste your ironclad Terms & Conditions here..."
              style={{ 
                width: '100%', minHeight: '60vh', padding: 20, 
                fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 1.6, 
                color: colors.text, border: `1px solid ${colors.border}`, borderRadius: 6,
                outline: "none", resize: "vertical"
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}