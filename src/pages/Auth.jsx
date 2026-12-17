import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { loginUser, registerUser, resetPassword } from "../firebase/auth";
import { auth, db } from "../firebase/config";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut } from "firebase/auth";

// Bump this string whenever the Terms & Conditions content changes materially.
// It gets stored on the user's record so you always know which version they accepted.
const TERMS_VERSION = "2026-08-17";

const googleProvider = new GoogleAuthProvider();

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html, body, #root { 
    background: #faf8f5 !important; 
    color: #1a1714; 
    font-family: 'DM Sans', sans-serif;
    -webkit-font-smoothing: antialiased;
    min-height: 100vh;
  }

  /* ── NAV ── */
  .auth-nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    background: rgba(250,248,245,0.94);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid #d6cfc7;
    height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 48px;
  }
  .auth-nav-logo {
    font-family: 'Playfair Display', serif;
    font-size: 20px; font-weight: 500; color: #1a1714; text-decoration: none;
  }
  .auth-nav-logo em { font-style: italic; color: #c9a96e; }
  .auth-nav-back {
    font-size: 13px; color: #8a8178; text-decoration: none;
    display: flex; align-items: center; gap: 6px; transition: color 0.18s;
    background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif;
  }
  .auth-nav-back:hover { color: #1a1714; }

  /* ── PAGE LAYOUT ── */
  .auth-page {
    min-height: 100vh;
    background: #faf8f5;
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  /* ── LEFT PANEL (decorative) ── */
  .auth-left {
    background: #1a1714;
    display: flex; flex-direction: column;
    justify-content: flex-end;
    padding: 64px;
    position: relative; overflow: hidden;
    min-height: 100vh;
  }
  .auth-left-pattern {
    position: absolute; inset: 0;
    background-image: 
      repeating-linear-gradient(0deg, transparent, transparent 48px, rgba(201,169,110,0.06) 48px, rgba(201,169,110,0.06) 49px),
      repeating-linear-gradient(90deg, transparent, transparent 48px, rgba(201,169,110,0.06) 48px, rgba(201,169,110,0.06) 49px);
  }
  .auth-left-cover {
    position: absolute;
    top: 64px; left: 50%; transform: translateX(-50%);
    width: 180px;
    background: linear-gradient(160deg, #1a2240 0%, #0d1528 100%);
    border-radius: 3px;
    aspect-ratio: 3/4;
    display: flex; flex-direction: column;
    justify-content: flex-end; padding: 18px;
    box-shadow: 0 24px 64px rgba(0,0,0,0.4);
    border: 1px solid rgba(201,169,110,0.15);
  }
  .alc-vol {
    font-size: 8px; letter-spacing: 0.18em; text-transform: uppercase;
    color: rgba(255,255,255,0.4); margin-bottom: 14px; text-align: right;
  }
  .alc-tag {
    display: inline-block;
    border: 1px solid rgba(201,169,110,0.6);
    color: #c9a96e; font-size: 8px; letter-spacing: 0.14em;
    text-transform: uppercase; padding: 2px 7px; border-radius: 1px;
    margin-bottom: 8px;
  }
  .alc-title {
    font-family: 'Playfair Display', serif;
    font-size: 18px; color: white; font-weight: 700; line-height: 1.1;
  }
  .alc-sub {
    font-size: 8.5px; letter-spacing: 0.12em; text-transform: uppercase;
    color: rgba(255,255,255,0.4); margin-top: 5px;
  }
  .auth-left-content { position: relative; z-index: 1; }
  .auth-left-quote {
    font-family: 'Playfair Display', serif;
    font-size: 22px; font-style: italic; font-weight: 400;
    color: #ffffff; line-height: 1.4; margin-bottom: 20px;
  }
  .auth-left-quote em { color: #c9a96e; font-style: normal; }
  .auth-left-sub {
    font-size: 13px; color: rgba(255,255,255,0.4); line-height: 1.6;
  }

  /* ── RIGHT PANEL (form) ── */
  .auth-right {
    background: #faf8f5;
    display: flex; align-items: center; justify-content: center;
    padding: 96px 64px 64px;
    min-height: 100vh;
  }
  .auth-form-wrap {
    width: 100%; 
    max-width: 400px;
    padding-bottom: 100px; /* FIX: Buffer for mobile floating menu */
  }
  .auth-eyebrow {
    font-size: 11px; font-weight: 500; letter-spacing: 0.2em;
    text-transform: uppercase; color: #c9a96e; margin-bottom: 12px;
  }
  .auth-title {
    font-family: 'Playfair Display', serif;
    font-size: 32px; font-weight: 400; color: #1a1714;
    line-height: 1.15; margin-bottom: 8px;
  }
  .auth-title em { font-style: italic; color: #c9a96e; }
  .auth-subtitle {
    font-size: 14px; color: #8a8178; line-height: 1.65; margin-bottom: 40px;
  }

  /* ── FORM FIELDS ── */
  .auth-field { margin-bottom: 20px; }
  .auth-label {
    display: block; font-size: 12px; font-weight: 500;
    color: #1a1714; letter-spacing: 0.04em; margin-bottom: 7px;
  }
  .auth-input {
    width: 100%; padding: 13px 16px;
    border: 1px solid #d6cfc7; border-radius: 2px;
    background: #ffffff; color: #1a1714;
    font-family: 'DM Sans', sans-serif; font-size: 14px;
    transition: border-color 0.18s, box-shadow 0.18s;
    outline: none;
  }
  .auth-input::placeholder { color: #b8b0a8; }
  .auth-input:focus {
    border-color: #c9a96e;
    box-shadow: 0 0 0 3px rgba(201,169,110,0.1);
  }
  .auth-input-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

  /* password wrapper */
  .auth-pw-wrap { position: relative; }
  .auth-pw-wrap .auth-input { padding-right: 44px; }
  .auth-pw-toggle {
    position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer;
    font-size: 14px; color: #8a8178; padding: 0;
    transition: color 0.18s;
  }
  .auth-pw-toggle:hover { color: #1a1714; }

  /* strength bar */
  .pw-strength { margin-top: 8px; }
  .pw-strength-bar {
    height: 3px; border-radius: 2px; background: #d6cfc7;
    overflow: hidden; margin-bottom: 5px;
  }
  .pw-strength-fill {
    height: 100%; border-radius: 2px; transition: width 0.3s, background 0.3s;
  }
  .pw-strength-label { font-size: 11px; color: #8a8178; }

  /* helper & error */
  .auth-helper { font-size: 11.5px; color: #8a8178; margin-top: 6px; }
  .auth-error {
    font-size: 12px; color: #c0392b; margin-top: 6px;
    display: flex; align-items: center; gap: 5px;
  }

  /* divider */
  .auth-divider {
    display: flex; align-items: center; gap: 12px; margin: 28px 0;
  }
  .auth-divider-line { flex: 1; height: 1px; background: #d6cfc7; }
  .auth-divider-text { font-size: 11px; color: #8a8178; letter-spacing: 0.05em; }

  /* submit */
  .auth-submit {
    width: 100%; padding: 14px;
    background: #1a1714; color: #faf8f5;
    border: none; border-radius: 2px;
    font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500;
    letter-spacing: 0.05em; cursor: pointer;
    transition: opacity 0.18s; margin-top: 8px;
  }
  .auth-submit:hover { opacity: 0.82; }
  .auth-submit:disabled { opacity: 0.4; cursor: not-allowed; }
  .auth-submit.loading { opacity: 0.6; }

  /* links */
  .auth-links {
    margin-top: 24px; text-align: center;
    font-size: 13px; color: #8a8178;
  }
  .auth-link {
    color: #c9a96e; text-decoration: none; font-weight: 500;
    transition: opacity 0.18s; background: none; border: none;
    cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 13px;
  }
  .auth-link:hover { opacity: 0.72; }
  .auth-forgot {
    display: block; text-align: right; margin-top: 6px;
    font-size: 12px; color: #8a8178; text-decoration: none;
    background: none; border: none; cursor: pointer;
    font-family: 'DM Sans', sans-serif; transition: color 0.18s;
  }
  .auth-forgot:hover { color: #1a1714; }

  /* terms */
  .auth-terms {
    font-size: 11.5px; color: #8a8178; line-height: 1.6;
    margin-top: 16px; text-align: center;
  }
  .auth-terms a { color: #c9a96e; text-decoration: none; }

  /* success state */
  .auth-success {
    text-align: center; padding: 32px 0;
  }
  .auth-success-icon {
    width: 64px; height: 64px; border-radius: 50%;
    border: 1px solid #d6cfc7; background: #f2ede7;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 24px; font-size: 24px;
  }
  .auth-success-title {
    font-family: 'Playfair Display', serif;
    font-size: 24px; color: #1a1714; margin-bottom: 12px;
  }
  .auth-success-body { font-size: 14px; color: #8a8178; line-height: 1.7; }

  /* checkbox */
  .auth-check-row {
    display: flex; align-items: flex-start; gap: 10px; margin-bottom: 20px;
  }
  .auth-checkbox {
    width: 16px; height: 16px; border: 1px solid #d6cfc7;
    border-radius: 2px; background: white; cursor: pointer;
    flex-shrink: 0; margin-top: 2px; accent-color: #c9a96e;
  }
  .auth-check-label { font-size: 13px; color: #8a8178; line-height: 1.5; }
  .auth-check-label a { color: #c9a96e; text-decoration: none; }

  /* demo switcher */
  .demo-switcher {
    position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
    display: flex; gap: 8px; z-index: 200;
    background: rgba(250,248,245,0.94); backdrop-filter: blur(12px);
    padding: 8px; border-radius: 100px; border: 1px solid #d6cfc7;
    box-shadow: 0 4px 24px rgba(26,23,20,0.08);
  }
  .demo-tab {
    padding: 8px 20px; border-radius: 100px; border: none;
    font-family: 'DM Sans', sans-serif; font-size: 12.5px;
    cursor: pointer; transition: all 0.18s; background: transparent; color: #8a8178;
  }
  .demo-tab.active { background: #1a1714; color: white; }

  /* ── RESPONSIVE ── */
  @media (max-width: 800px) {
    .auth-page { grid-template-columns: 1fr; }
    .auth-left { display: none; }
    .auth-right { padding: 96px 28px 100px; min-height: 100vh; }
    .auth-nav { padding: 0 24px; }
    .auth-input-row { grid-template-columns: 1fr; }
  }
`;

function PwStrength({ password }) {
  const score = !password ? 0
    : password.length < 6 ? 1
    : password.length < 10 && !/[^a-zA-Z0-9]/.test(password) ? 2
    : password.length >= 10 && /[^a-zA-Z0-9]/.test(password) ? 4
    : 3;
  const labels = ["", "Too short", "Weak", "Good", "Strong"];
  const colors = ["", "#e74c3c", "#e67e22", "#2ecc71", "#27ae60"];
  const widths = ["0%", "25%", "50%", "75%", "100%"];
  if (!password) return null;
  return (
    <div className="pw-strength">
      <div className="pw-strength-bar">
        <div className="pw-strength-fill" style={{ width: widths[score], background: colors[score] }} />
      </div>
      <span className="pw-strength-label" style={{ color: colors[score] }}>{labels[score]}</span>
    </div>
  );
}

function AuthLeft({ quote, sub }) {
  return (
    <div className="auth-left">
      <div className="auth-left-pattern" />
      <div className="auth-left-cover">
        <div className="alc-vol" style={{ textAlign: "right" }}>VOL. 01 · 2025</div>
        <div style={{ flex: 1 }} />
        <div className="alc-tag">Memories</div>
        <div className="alc-title">Us,<br /><em style={{ fontStyle: "italic" }}>Always</em></div>
        <div className="alc-sub">THE LOVE EDITION</div>
      </div>
      <div className="auth-left-content">
        <div className="auth-left-quote">"{quote} <em>✦</em>"</div>
        <div className="auth-left-sub">{sub}</div>
      </div>
    </div>
  );
}

// ── FIX: Synchronous Popup + Safari Redirect Fallback ──
function GoogleButton({ onSuccess, fallbackRedirect, label = "Continue with Google" }) {
  const [loading, setLoading] = useState(false);

  const handleClick = (e) => {
    e.preventDefault();
    
    // Call Popup instantly, with ZERO delays or React state updates beforehand.
    signInWithPopup(auth, googleProvider)
      .then(async (result) => {
        setLoading(true);
        if (onSuccess) await onSuccess(result);
      })
      .catch((err) => {
        if (err.code === 'auth/popup-blocked') {
          // If Safari blocked it, instantly fall back to a full-page redirect!
          sessionStorage.setItem("memoire_auth_redirect", fallbackRedirect || "/dashboard");
          signInWithRedirect(auth, googleProvider).catch((redirectErr) => {
            console.error("Redirect auth failed:", redirectErr);
            setLoading(false);
          });
        } else {
          console.error(err);
          setLoading(false);
        }
      });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      style={{
        width: "100%", padding: 13,
        background: "#ffffff", color: "#1a1714",
        border: "1px solid #d6cfc7", borderRadius: 2,
        fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500,
        cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center",
        justifyContent: "center", gap: 10, transition: "background 0.18s",
        opacity: loading ? 0.7 : 1
      }}
      onMouseEnter={(e) => !loading && (e.currentTarget.style.background = "#f2ede7")}
      onMouseLeave={(e) => !loading && (e.currentTarget.style.background = "#ffffff")}
    >
      <svg width="16" height="16" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6.5 29.6 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5 44.5 36.3 44.5 25c0-1.6-.2-3.1-.5-4.5z"/>
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6.5 29.6 4.5 24 4.5c-7.5 0-14 4.2-17.3 10.3z"/>
        <path fill="#4CAF50" d="M24 45.5c5.5 0 10.4-1.9 14.2-5.1l-6.6-5.4c-2 1.4-4.6 2.3-7.6 2.3-5.3 0-9.7-3.1-11.3-7.6l-6.6 5.1C9.9 41.2 16.4 45.5 24 45.5z"/>
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.7l6.6 5.4C41.5 36.5 44.5 31.2 44.5 25c0-1.6-.2-3.1-.5-4.5z"/>
      </svg>
      {loading ? "Connecting..." : label}
    </button>
  );
}

/* ── GOOGLE CONSENT GATE ── */
function GoogleConsentGate({ user, onDone }) {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    if (!agreed) { setError("Please agree to the terms to continue."); return; }
    setLoading(true);
    setError("");
    try {
      const [firstName, ...rest] = (user.displayName || "").split(" ");
      await setDoc(doc(db, "users", user.uid), {
        firstName: firstName || "",
        lastName: rest.join(" ") || "",
        email: user.email,
        createdAt: new Date(),
        acceptedTerms: true,
        acceptedTermsVersion: TERMS_VERSION,
        acceptedTermsAt: new Date(),
        authProvider: "google",
      });
      onDone(true);
    } catch (err) {
      console.error(err);
      setError("Something went wrong creating your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const cancel = async () => {
    await signOut(auth);
    onDone(false);
  };

  return (
    <div className="auth-page">
      <AuthLeft
        quote="One last thing before we begin"
        sub="We just need you to agree to how Mémoire Create works before your account is created."
      />
      <div className="auth-right">
        <div className="auth-form-wrap">
          <div className="auth-eyebrow">Almost there</div>
          <h1 className="auth-title">Welcome, <em>{(user.displayName || "").split(" ")[0] || "there"}</em></h1>
          <p className="auth-subtitle">
            You're signing up with {user.email}. Before we create your account, please review and accept our terms.
          </p>

          {error && (
            <div style={{ background: "#fdf2f2", border: "1px solid #f5c6c6", borderRadius: 2, padding: "12px 16px", marginBottom: 20, fontSize: 13, color: "#c0392b" }}>
              {error}
            </div>
          )}

          <div className="auth-check-row">
            <input type="checkbox" className="auth-checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span className="auth-check-label">
              I agree to the{" "}
              <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</Link>
              {" "}and{" "}
              <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>
            </span>
          </div>

          <button className={`auth-submit ${loading ? "loading" : ""}`} onClick={confirm} disabled={loading}>
            {loading ? "Creating your account…" : "Create account"}
          </button>

          <div className="auth-links">
            <button className="auth-link" onClick={cancel}>Cancel and sign out</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── REGISTER ── */
function RegisterPage({ switchTo, onGoogleSuccess, fallbackRedirect }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim()) e.lastName = "Last name is required";
    if (!form.email.includes("@")) e.email = "Enter a valid email address";
    if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    if (form.password !== form.confirm) e.confirm = "Passwords don't match";
    if (!agreed) e.agreed = "Please agree to the terms to continue";
    return e;
  };

  const submit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    
    setLoading(true);
    
    try {
      const userCredential = await registerUser(form.email, form.password);
      
      await setDoc(doc(db, "users", userCredential.user.uid), {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        createdAt: new Date(),
        acceptedTerms: true,
        acceptedTermsVersion: TERMS_VERSION,
        acceptedTermsAt: new Date()
      });

      navigate(fallbackRedirect || "/dashboard");
    } catch (err) {
      console.error(err);
      setErrors({ ...e, agreed: "Failed to create account. Email might already be in use." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthLeft
        quote="Every story deserves to be told beautifully"
        sub="Join thousands of South Africans preserving their most meaningful moments in print."
      />
      <div className="auth-right">
        <div className="auth-form-wrap">
          <div className="auth-eyebrow">Create account</div>
          <h1 className="auth-title">Start your <em>story</em></h1>
          <p className="auth-subtitle">Create your free Mémoire Create account and begin building your first personalised magazine.</p>

          <div className="auth-input-row">
            <div className="auth-field">
              <label className="auth-label">First name</label>
              <input className="auth-input" placeholder="Amahle" value={form.firstName} onChange={e => set("firstName", e.target.value)} />
              {errors.firstName && <div className="auth-error">⚠ {errors.firstName}</div>}
            </div>
            <div className="auth-field">
              <label className="auth-label">Last name</label>
              <input className="auth-input" placeholder="Dlamini" value={form.lastName} onChange={e => set("lastName", e.target.value)} />
              {errors.lastName && <div className="auth-error">⚠ {errors.lastName}</div>}
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-label">Email address</label>
            <input className="auth-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)} />
            {errors.email && <div className="auth-error">⚠ {errors.email}</div>}
          </div>

          <div className="auth-field">
            <label className="auth-label">Password</label>
            <div className="auth-pw-wrap">
              <input className="auth-input" type={showPw ? "text" : "password"} placeholder="Min. 8 characters" value={form.password} onChange={e => set("password", e.target.value)} />
              <button className="auth-pw-toggle" onClick={() => setShowPw(s => !s)}>{showPw ? "🙈" : "👁"}</button>
            </div>
            <PwStrength password={form.password} />
            {errors.password && <div className="auth-error">⚠ {errors.password}</div>}
          </div>

          <div className="auth-field">
            <label className="auth-label">Confirm password</label>
            <input className="auth-input" type="password" placeholder="Repeat your password" value={form.confirm} onChange={e => set("confirm", e.target.value)} />
            {errors.confirm && <div className="auth-error">⚠ {errors.confirm}</div>}
          </div>

          <div className="auth-check-row">
            <input type="checkbox" className="auth-checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
            <span className="auth-check-label">
              I agree to the{" "}
              <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</Link>
              {" "}and{" "}
              <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>
            </span>
          </div>
          {errors.agreed && <div className="auth-error" style={{ marginTop: -12, marginBottom: 12 }}>⚠ {errors.agreed}</div>}

          <button className={`auth-submit ${loading ? "loading" : ""}`} onClick={submit} disabled={loading}>
            {loading ? "Creating your account…" : "Create account"}
          </button>

          <div className="auth-terms">
            By signing up you agree to receive order and delivery updates by email.
          </div>

          <div className="auth-divider">
            <div className="auth-divider-line" />
            <span className="auth-divider-text">or</span>
            <div className="auth-divider-line" />
          </div>

          <GoogleButton onSuccess={onGoogleSuccess} fallbackRedirect={fallbackRedirect} label="Sign up with Google" />

          <div className="auth-links">
            Already have an account?{" "}
            <button className="auth-link" onClick={() => switchTo("login")}>Sign in</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── LOGIN ── */
function LoginPage({ switchTo, onGoogleSuccess, fallbackRedirect }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.email || !form.password) { setError("Please fill in all fields."); return; }
    setError("");
    setLoading(true);

    try {
      const cred = await loginUser(form.email, form.password);
      const snap = await getDoc(doc(db, "users", cred.user.uid));
      const roles = snap.exists() ? (snap.data().roles || []) : [];
      const isStaff = roles.length > 0;

      if (isStaff) {
        navigate("/admin");
      } else {
        navigate(fallbackRedirect || "/dashboard", { replace: true });
      }
    } catch (err) {
      console.error(err);
      if (err.code === "auth/network-request-failed") {
        setError("Network issue — please check your connection and try again.");
      } else if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(err.code)) {
        setError("Invalid email or password.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthLeft
        quote="Your memories are waiting to be printed"
        sub="Sign in to continue building your personalised magazine."
      />
      <div className="auth-right">
        <div className="auth-form-wrap">
          <div className="auth-eyebrow">Welcome back</div>
          <h1 className="auth-title">Sign <em>in</em></h1>
          <p className="auth-subtitle">Enter your email and password to access your Mémoire Create account.</p>

          {error && (
            <div style={{ background: "#fdf2f2", border: "1px solid #f5c6c6", borderRadius: 2, padding: "12px 16px", marginBottom: 20, fontSize: 13, color: "#c0392b" }}>
              {error}
            </div>
          )}

          <div className="auth-field">
            <label className="auth-label">Email address</label>
            <input className="auth-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)} />
          </div>

          <div className="auth-field">
            <label className="auth-label">Password</label>
            <div className="auth-pw-wrap">
              <input className="auth-input" type={showPw ? "text" : "password"} placeholder="Your password" value={form.password} onChange={e => set("password", e.target.value)} />
              <button className="auth-pw-toggle" onClick={() => setShowPw(s => !s)}>{showPw ? "🙈" : "👁"}</button>
            </div>
            <button className="auth-forgot" onClick={() => switchTo("forgot")}>Forgot your password?</button>
          </div>

          <button className={`auth-submit ${loading ? "loading" : ""}`} onClick={submit} disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <div className="auth-divider">
            <div className="auth-divider-line" />
            <span className="auth-divider-text">or</span>
            <div className="auth-divider-line" />
          </div>

          <GoogleButton onSuccess={onGoogleSuccess} fallbackRedirect={fallbackRedirect} label="Continue with Google" />

          <div className="auth-links">
            Don't have an account?{" "}
            <button className="auth-link" onClick={() => switchTo("register")}>Create one — it's free</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── FORGOT PASSWORD ── */
function ForgotPage({ switchTo }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    const lastRequest = localStorage.getItem('lastPasswordReset');
    if (lastRequest) {
      const timePassed = Math.floor((Date.now() - parseInt(lastRequest)) / 1000);
      if (timePassed < 60) {
        setCooldown(60 - timePassed);
      }
    }
  }, []);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const submit = async () => {
    if (cooldown > 0) return;

    if (!email.includes("@")) { 
      setError("Enter a valid email address."); 
      return; 
    }
    setError("");
    setLoading(true);
    
    try {
      await resetPassword(email);
      setSent(true);

      setCooldown(60);
      localStorage.setItem('lastPasswordReset', Date.now().toString());
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/too-many-requests') {
        setError("You have requested too many emails. Please try again later.");
      } else {
        setError("Failed to send reset link. Please check the email and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthLeft
        quote="Every story has a way back"
        sub="Reset your password and pick up right where you left off."
      />
      <div className="auth-right">
        <div className="auth-form-wrap">
          {!sent ? (
            <>
              <div className="auth-eyebrow">Password reset</div>
              <h1 className="auth-title">Forgot your <em>password?</em></h1>
              <p className="auth-subtitle">No problem. Enter your email address and we'll send you a link to reset it.</p>

              {error && (
                <div style={{ background: "#fdf2f2", border: "1px solid #f5c6c6", borderRadius: 2, padding: "12px 16px", marginBottom: 20, fontSize: 13, color: "#c0392b" }}>
                  {error}
                </div>
              )}

              <div className="auth-field">
                <label className="auth-label">Email address</label>
                <input className="auth-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
                <div className="auth-helper">We'll send a reset link to this address if it's registered.</div>
              </div>

              <button 
                className={`auth-submit ${loading || cooldown > 0 ? "loading" : ""}`} 
                onClick={submit} 
                disabled={loading || cooldown > 0}
                style={cooldown > 0 ? { backgroundColor: '#9ca3af', cursor: 'not-allowed' } : {}}
              >
                {cooldown > 0 
                  ? `Wait ${cooldown}s to resend` 
                  : loading 
                    ? "Sending reset link…" 
                    : "Send reset link"
                }
              </button>

              <div className="auth-links" style={{ marginTop: 20 }}>
                <button className="auth-link" onClick={() => switchTo("login")}>← Back to sign in</button>
              </div>
            </>
          ) : (
            <div className="auth-success">
              <div className="auth-success-icon">✉️</div>
              <div className="auth-success-title">Check your inbox</div>
              <p className="auth-success-body">
                We've sent a password reset link to <strong>{email}</strong>.<br /><br />
                Check your spam folder if it doesn't arrive within a few minutes.
              </p>
              <div style={{ marginTop: 32 }}>
                <button className="auth-submit" style={{ maxWidth: 240, margin: "0 auto", display: "block" }} onClick={() => switchTo("login")}>
                  Back to sign in
                </button>
              </div>
              <div style={{ marginTop: 16 }}>
                <button className="auth-link" onClick={() => { setSent(false); setEmail(""); }}>
                  Try a different email
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── ROOT ── */
export default function MemoireAuth() {
  const [page, setPage] = useState("login");
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const fallbackRedirect = location.state?.from?.pathname || "/dashboard";

  // Check for returning users from Safari Redirect fallback
  useEffect(() => {
    const checkRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          const snap = await getDoc(doc(db, "users", result.user.uid));
          const isNewUser = !snap.exists();
          const existingData = snap.exists() ? snap.data() : null;
          
          const savedRedirect = sessionStorage.getItem("memoire_auth_redirect") || "/dashboard";
          sessionStorage.removeItem("memoire_auth_redirect");

          if (isNewUser) {
            setPendingGoogleUser(result.user);
          } else {
            const roles = existingData?.roles || [];
            if (roles.length > 0) {
              navigate("/admin", { replace: true });
            } else {
              navigate(savedRedirect, { replace: true });
            }
          }
        }
      } catch (err) {
        console.error("Redirect auth failed:", err);
      }
    };
    checkRedirect();
  }, [navigate]);

  const handleGoogleSuccess = async (result) => {
    try {
      const snap = await getDoc(doc(db, "users", result.user.uid));
      const isNewUser = !snap.exists();
      const existingData = snap.exists() ? snap.data() : null;
      
      if (isNewUser) {
        setPendingGoogleUser(result.user);
      } else {
        const roles = existingData?.roles || [];
        if (roles.length > 0) {
          navigate("/admin");
        } else {
          navigate(fallbackRedirect, { replace: true });
        }
      }
    } catch (err) {
      console.error("Failed to check user in Firestore:", err);
    }
  };

  const handleConsentDone = (success) => {
    if (success) {
       navigate("/dashboard");
    } else {
       setPendingGoogleUser(null);
    }
  }

  if (pendingGoogleUser) {
    return <GoogleConsentGate user={pendingGoogleUser} onDone={handleConsentDone} />;
  }

  return (
    <div style={{ background: "#faf8f5", minHeight: "100vh" }}>
      <nav className="auth-nav" style={{ display: "none" }}>
        <style>{css}</style>
      </nav>
      <style>{css}</style>

      {page === "register" && <RegisterPage switchTo={setPage} onGoogleSuccess={handleGoogleSuccess} fallbackRedirect={fallbackRedirect} />}
      {page === "login" && <LoginPage switchTo={setPage} onGoogleSuccess={handleGoogleSuccess} fallbackRedirect={fallbackRedirect} />}
      {page === "forgot" && <ForgotPage switchTo={setPage} />}

      {/* Demo switcher */}
      <div className="demo-switcher">
        <button className={`demo-tab ${page === "login" ? "active" : ""}`} onClick={() => setPage("login")}>Login</button>
        <button className={`demo-tab ${page === "register" ? "active" : ""}`} onClick={() => setPage("register")}>Register</button>
        <button className={`demo-tab ${page === "forgot" ? "active" : ""}`} onClick={() => setPage("forgot")}>Forgot PW</button>
      </div>
    </div>
  );
}