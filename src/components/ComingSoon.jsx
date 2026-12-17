import { useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

const styles = `
  :root {
    --bg:      #faf8f5;
    --ink:     #1a1714;
    --gold:    #c9a96e;
    --muted:   #8a8178;
    --border:  #d6cfc7;
    --white:   #ffffff;
  }
  .cs-overlay {
    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
    background-color: var(--bg); color: var(--ink); display: flex;
    justify-content: center; align-items: center; font-family: 'DM Sans', sans-serif;
    z-index: 999999; text-align: center;
  }
  .cs-container { max-width: 520px; width: 90%; padding: 40px; }
  .cs-logo { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 500; color: var(--ink); margin-bottom: 32px; }
  .cs-logo em { font-style: italic; color: var(--gold); }
  .cs-eyebrow { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); margin-bottom: 16px; display: block; }
  .cs-title { font-family: 'Playfair Display', serif; font-size: clamp(34px, 4vw, 48px); font-weight: 400; line-height: 1.15; color: var(--ink); margin-bottom: 20px; }
  .cs-title em { font-style: italic; color: var(--gold); }
  .cs-desc { font-size: 15.5px; line-height: 1.8; color: var(--muted); margin-bottom: 40px; }
  .cs-form { display: flex; flex-direction: column; gap: 12px; align-items: center; }
  .cs-input-group { display: flex; width: 100%; gap: 12px; }
  @media (max-width: 480px) { .cs-input-group { flex-direction: column; } }
  .cs-input { flex-grow: 1; padding: 14px 20px; border: 1px solid var(--border); border-radius: 2px; background: var(--white); font-family: 'DM Sans', sans-serif; font-size: 13.5px; color: var(--ink); outline: none; transition: border-color 0.2s; }
  .cs-input:focus { border-color: var(--gold); }
  .cs-btn { background: var(--ink); color: var(--white); padding: 14px 32px; border-radius: 2px; border: none; font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 500; cursor: pointer; letter-spacing: 0.04em; transition: opacity 0.18s; white-space: nowrap; }
  .cs-btn:hover:not(:disabled) { opacity: 0.82; }
  .cs-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .cs-success { padding: 20px; border: 1px solid var(--gold); background: rgba(201,169,110,0.05); color: var(--ink); border-radius: 4px; font-size: 14px; font-weight: 500; }
  .cs-error { color: #c0392b; font-size: 13px; margin-top: 8px; }
`;

export default function ComingSoon() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const docRef = doc(db, "waitlist", normalizedEmail);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setError("You are already on the list! We will notify you soon.");
        setLoading(false);
        return;
      }

      await setDoc(docRef, {
        email: normalizedEmail,
        createdAt: serverTimestamp(),
        emailsSent: 0 // Track how many times they've been emailed
      });

      setSuccess(true);
      setEmail("");
    } catch (err) {
      console.error("Error adding to waitlist:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="cs-overlay">
        <div className="cs-container">
          <div className="cs-logo">Mém<em>oire</em></div>
          <span className="cs-eyebrow">Coming Soon</span>
          <h1 className="cs-title">Your memories,<br />printed as a <em>magazine.</em></h1>
          <p className="cs-desc">We are putting the finishing touches on our platform. Leave your email below to be the first to know when we launch.</p>
          
          {success ? (
            <div className="cs-success">
              Thank you! You're on the list. We'll be in touch soon.
            </div>
          ) : (
            <form className="cs-form" onSubmit={handleSubmit}>
              <div className="cs-input-group">
                <input 
                  type="email" 
                  className="cs-input" 
                  placeholder="Enter your email address" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required 
                />
                <button type="submit" className="cs-btn" disabled={loading}>
                  {loading ? "Saving..." : "Notify Me"}
                </button>
              </div>
              {error && <div className="cs-error">{error}</div>}
            </form>
          )}
        </div>
      </div>
    </>
  );
}