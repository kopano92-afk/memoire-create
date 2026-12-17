import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, functions } from '../../firebase/config';
import { httpsCallable } from 'firebase/functions';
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

export default function AdminWaitlist() {
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  
  // Blast State
  const [showBlastModal, setShowBlastModal] = useState(false);
  const [subject, setSubject] = useState("Mémoire Create is Live!");
  const [message, setMessage] = useState("We are thrilled to announce that Mémoire Create is officially live. Come build your first personalized magazine today.");
  const [sending, setSending] = useState(false);
  const [blastResult, setBlastResult] = useState("");

  const sendWaitlistBlast = httpsCallable(functions, 'sendWaitlistBlast');

  useEffect(() => {
    const q = query(collection(db, 'waitlist'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const entries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      }));
      setWaitlist(entries);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCopyEmails = () => {
    const emails = waitlist.map(entry => entry.email).join(', ');
    navigator.clipboard.writeText(emails);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendBlast = async () => {
    if (!subject || !message) {
      alert("Please fill in a subject and message.");
      return;
    }
    
    setSending(true);
    setBlastResult("");
    
    try {
      const result = await sendWaitlistBlast({ subject, messageHtml: message });
      setBlastResult(`Successfully sent to ${result.data.sentCount} people! Accounts at 3/3 emails were auto-deleted.`);
      setTimeout(() => {
        setShowBlastModal(false);
        setBlastResult("");
      }, 4000);
    } catch (err) {
      console.error(err);
      setBlastResult("Error sending blast. Check console.");
    } finally {
      setSending(false);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
      <AdminNavBar />
      
      <div style={{ maxWidth: 1040, margin: '0 auto', padding: '40px 32px 80px' }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 32, color: colors.text, margin: 0 }}>
              Launch Waitlist
            </h1>
            <p style={{ fontSize: 14, color: colors.muted, margin: '8px 0 0' }}>
              {waitlist.length} people waiting for Mémoire Create to launch.
            </p>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button 
              onClick={handleCopyEmails} 
              disabled={waitlist.length === 0}
              style={{ padding: "10px 20px", background: "transparent", color: colors.text, border: `1px solid ${colors.border}`, borderRadius: 4, cursor: waitlist.length === 0 ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 13 }}
            >
              {copied ? "✓ Copied" : "Copy Emails"}
            </button>
            <button 
              onClick={() => setShowBlastModal(true)} 
              disabled={waitlist.length === 0}
              style={{ padding: "10px 20px", background: colors.text, color: "white", border: "none", borderRadius: 4, cursor: waitlist.length === 0 ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 13 }}
            >
              Send Blast Email
            </button>
          </div>
        </div>

        <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 12, overflow: "hidden" }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: colors.muted, fontSize: 14 }}>Loading waitlist...</div>
          ) : waitlist.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: colors.muted, fontSize: 14 }}>No one is on the waitlist yet.</div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: colors.bg, borderBottom: `1px solid ${colors.border}`, textAlign: "left" }}>
                  <th style={{ padding: "16px 24px", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 600 }}>Email Address</th>
                  <th style={{ padding: "16px 24px", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 600 }}>Emails Sent</th>
                  <th style={{ padding: "16px 24px", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 600 }}>Sign Up Date</th>
                </tr>
              </thead>
              <tbody>
                {waitlist.map((entry, index) => (
                  <tr key={entry.id} style={{ borderBottom: index === waitlist.length - 1 ? "none" : `1px solid ${colors.border}` }}>
                    <td style={{ padding: "16px 24px", fontSize: 14, color: colors.text, fontWeight: 500 }}>{entry.email}</td>
                    <td style={{ padding: "16px 24px", fontSize: 14, color: colors.gold, fontWeight: 600 }}>{entry.emailsSent || 0} / 3</td>
                    <td style={{ padding: "16px 24px", fontSize: 13, color: colors.muted }}>{formatDate(entry.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── BLAST MODAL ── */}
      {showBlastModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,23,20,0.85)', backdropFilter: "blur(4px)", display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: 20 }}>
          <div style={{ background: '#ffffff', padding: "32px", width: '100%', maxWidth: 560, borderRadius: 8, position: 'relative', boxShadow: "0 24px 64px rgba(0,0,0,0.4)" }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, marginBottom: 8, color: '#1a1714' }}>Compose Launch Blast</h2>
            <p style={{ fontSize: 13, color: colors.muted, marginBottom: 24, lineHeight: 1.5 }}>
              This will email everyone on the waitlist. If a user hits 3 sent emails, they will be auto-deleted from the list to prevent spam.
            </p>

            <label style={{ fontSize: 12, fontWeight: 600, color: colors.text, marginBottom: 6, display: "block" }}>Subject Line</label>
            <input 
              value={subject} 
              onChange={e => setSubject(e.target.value)} 
              style={{ width: "100%", padding: "12px", border: `1px solid ${colors.border}`, borderRadius: 4, marginBottom: 20, fontSize: 14, fontFamily: "'DM Sans', sans-serif" }} 
            />

            <label style={{ fontSize: 12, fontWeight: 600, color: colors.text, marginBottom: 6, display: "block" }}>Email Body</label>
            <textarea 
              value={message} 
              onChange={e => setMessage(e.target.value)} 
              rows={6}
              style={{ width: "100%", padding: "12px", border: `1px solid ${colors.border}`, borderRadius: 4, marginBottom: 20, fontSize: 14, fontFamily: "'DM Sans', sans-serif", resize: "vertical" }} 
            />

            {blastResult && (
              <div style={{ padding: 12, background: colors.bg, border: `1px solid ${colors.gold}`, color: colors.gold, fontSize: 13, fontWeight: 600, marginBottom: 20, borderRadius: 4 }}>
                {blastResult}
              </div>
            )}

            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button 
                onClick={() => setShowBlastModal(false)} 
                disabled={sending}
                style={{ padding: "10px 24px", background: "transparent", color: colors.muted, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 13 }}
              >
                Cancel
              </button>
              <button 
                onClick={handleSendBlast} 
                disabled={sending}
                style={{ padding: "10px 32px", background: colors.text, color: "white", border: "none", borderRadius: 4, cursor: sending ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 13 }}
              >
                {sending ? "Sending Blast..." : `Send to ${waitlist.length} users`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}