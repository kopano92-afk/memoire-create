import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, functions } from '../../firebase/config';
import { httpsCallable } from 'firebase/functions';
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

export default function AdminWaitlist() {
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState("");
  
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
    }, (err) => {
      console.error("Failed to load the waiting list:", err);
      setProblem("The list did not load. Check your internet and refresh the page.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCopyEmails = () => {
    const emails = waitlist.map(entry => entry.email).join(', ');
    navigator.clipboard.writeText(emails).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, () => setProblem("Your browser did not allow copying."));
  };

  const handleSendBlast = async () => {
    if (!subject || !message) {
      setBlastResult("Fill in the subject and the message first.");
      return;
    }
    
    setSending(true);
    setBlastResult("");
    
    try {
      const result = await sendWaitlistBlast({ subject, messageHtml: message });
      setBlastResult(`Sent to ${result.data.sentCount} ${result.data.sentCount === 1 ? "person" : "people"}.`);
      setTimeout(() => {
        setShowBlastModal(false);
        setBlastResult("");
      }, 4000);
    } catch (err) {
      console.error(err);
      setBlastResult("The email was not sent to everyone. Wait a minute, then check your Sent folder before you try again.");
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
      
      <div style={{ maxWidth: 1000, padding: "44px max(18px, 4.4vw) 100px" }}>
        <AdminHead title="Waiting" gold="list" help={`${waitlist.length} ${waitlist.length === 1 ? "person" : "people"} left an email address.`}>
            <button 
              onClick={handleCopyEmails} 
              disabled={waitlist.length === 0}
              style={{ padding: "10px 20px", background: "transparent", color: colors.text, border: `1px solid ${colors.border}`, borderRadius: 2, cursor: waitlist.length === 0 ? "not-allowed" : "pointer", fontWeight: 500, fontSize: 14 }}
            >
              {copied ? "Copied" : "Copy the emails"}
            </button>
            <button 
              onClick={() => setShowBlastModal(true)} 
              disabled={waitlist.length === 0}
              style={{ padding: "10px 20px", background: colors.text, color: "white", border: "none", borderRadius: 2, cursor: waitlist.length === 0 ? "not-allowed" : "pointer", fontWeight: 500, fontSize: 14 }}
            >
              Write to everyone
            </button>
        </AdminHead>
        {problem && <p role="alert" style={{ margin: "0 0 20px", color: "#b3301e", fontSize: 15 }}>{problem}</p>}

        <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 2, overflow: "hidden" }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: "center", color: colors.muted, fontSize: 15 }}>Opening the list…</div>
          ) : waitlist.length === 0 ? (
            <div style={{ padding: 40, textAlign: "center", color: colors.muted, fontSize: 15 }}>Nobody is on the list yet.</div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: colors.bg, borderBottom: `1px solid ${colors.border}`, textAlign: "left" }}>
                  <th style={{ padding: "16px 24px", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 500 }}>Email Address</th>
                  <th style={{ padding: "16px 24px", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 500 }}>Emails Sent</th>
                  <th style={{ padding: "16px 24px", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: colors.muted, fontWeight: 500 }}>Sign Up Date</th>
                </tr>
              </thead>
              <tbody>
                {waitlist.map((entry, index) => (
                  <tr key={entry.id} style={{ borderBottom: index === waitlist.length - 1 ? "none" : `1px solid ${colors.border}` }}>
                    <td style={{ padding: "16px 24px", fontSize: 15, color: colors.text, fontWeight: 500 }}>{entry.email}</td>
                    <td style={{ padding: "16px 24px", fontSize: 15, color: "#96733a", fontWeight: 500 }}>{entry.emailsSent || 0} / 3</td>
                    <td style={{ padding: "16px 24px", fontSize: 14, color: colors.muted }}>{formatDate(entry.createdAt)}</td>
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
          <div style={{ background: '#ffffff', padding: "32px", width: '100%', maxWidth: 560, borderRadius: 2, position: 'relative', boxShadow: "0 24px 64px rgba(0,0,0,0.4)" }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, marginBottom: 8, color: '#1a1714' }}>Write to everyone</h2>
            <p style={{ fontSize: 14, color: colors.muted, marginBottom: 24, lineHeight: 1.5 }}>
              Everyone on the list gets this email. After 3 emails, a person comes off the list by itself, so nobody feels spammed.
            </p>

            <label style={{ fontSize: 13, fontWeight: 500, color: colors.text, marginBottom: 6, display: "block" }}>Subject</label>
            <input 
              value={subject} 
              onChange={e => setSubject(e.target.value)} 
              style={{ width: "100%", padding: "12px", border: `1px solid ${colors.border}`, borderRadius: 2, marginBottom: 20, fontSize: 15, fontFamily: "'DM Sans', sans-serif" }} 
            />

            <label style={{ fontSize: 13, fontWeight: 500, color: colors.text, marginBottom: 6, display: "block" }}>Message</label>
            <textarea 
              value={message} 
              onChange={e => setMessage(e.target.value)} 
              rows={6}
              style={{ width: "100%", padding: "12px", border: `1px solid ${colors.border}`, borderRadius: 2, marginBottom: 20, fontSize: 15, fontFamily: "'DM Sans', sans-serif", resize: "vertical" }} 
            />

            {blastResult && (
              <div style={{ padding: 12, background: colors.bg, border: `1px solid ${colors.gold}`, color: "#96733a", fontSize: 14, fontWeight: 500, marginBottom: 20, borderRadius: 2 }}>
                {blastResult}
              </div>
            )}

            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button 
                onClick={() => setShowBlastModal(false)} 
                disabled={sending}
                style={{ padding: "10px 24px", background: "transparent", color: colors.muted, border: "none", cursor: "pointer", fontWeight: 500, fontSize: 14 }}
              >
                Cancel
              </button>
              <button 
                onClick={handleSendBlast} 
                disabled={sending}
                style={{ padding: "10px 32px", background: colors.text, color: "white", border: "none", borderRadius: 2, cursor: sending ? "not-allowed" : "pointer", fontWeight: 500, fontSize: 14 }}
              >
                {sending ? "Sending…" : `Send to ${waitlist.length} ${waitlist.length === 1 ? "person" : "people"}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}