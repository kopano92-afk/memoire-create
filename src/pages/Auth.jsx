import { useState, useEffect } from "react";
import { AlertTriangle, Eye, EyeOff } from "lucide-react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { loginUser, registerUser, resetPassword } from "../firebase/auth";
import { auth, db } from "../firebase/config";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut } from "firebase/auth";
import SiteNav from "../design/SiteNav";
import MagPage, { useDefaults } from "../design/MagPage";
import { useIssue } from "../design/issue";
import "./auth.css";

// Bump this string whenever the Terms & Conditions content changes materially.
// It gets stored on the user's record so you always know which version they accepted.
const TERMS_VERSION = "2026-08-17";

const googleProvider = new GoogleAuthProvider();

// The page beside a turning magazine, in the colour of the visitor's occasion.
export function AuthPage({ children, onSubmit, title, lead }) {
  return (
    <div className="mc au">
      <SiteNav />
      <main className="au-main">
        <form className="au-form" onSubmit={onSubmit} noValidate>
          <h1 className="mc-h mc-h1">{title}</h1>
          {lead && <p className="mc-lead">{lead}</p>}
          {children}
        </form>
        <AuthMagazine />
      </main>
    </div>
  );
}

const DESIGNS = { "Birthdays": 30, "Matric Dance": 43, "Graduation": 1, "Wedding": 52 };
function AuthMagazine() {
  const issue = useIssue();
  const id = DESIGNS[issue.category] || 30;
  const data = useDefaults(id);
  return (
    <div className="au-stage" aria-hidden="true">
      <div className="au-mag">
        <div className="au-side"><MagPage templateId={id} page={0} data={data} poster={`/site/covers/${id}.webp`} /></div>
        <div className="au-side back"><MagPage templateId={id} page={1} data={data} /></div>
      </div>
    </div>
  );
}

export function Field({ label, error, hint, ...input }) {
  const [shown, setShown] = useState(false);
  const secret = input.type === "password";
  return (
    <label className={`mc-field${error ? " bad" : ""}`}>
      <b>{label}</b>
      <span className="au-in">
        <input className="mc-input" {...input} type={secret && shown ? "text" : input.type || "text"} aria-invalid={!!error} />
        {secret && <button type="button" className="mc-round" onClick={() => setShown(!shown)} aria-label={shown ? "Hide the password" : "Show the password"}>{shown ? <EyeOff size={20} strokeWidth={1.75} /> : <Eye size={20} strokeWidth={1.75} />}</button>}
      </span>
      {hint && !error && <small>{hint}</small>}
      {error && <em role="alert">{error}</em>}
    </label>
  );
}

export const Problem = ({ children }) => (children ? <p className="au-problem" role="alert"><AlertTriangle size={20} strokeWidth={1.75} />{children}</p> : null);

function Agree({ agreed, setAgreed }) {
  return (
    <label className="au-agree">
      <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
      <span>I agree to the <Link to="/terms" target="_blank" rel="noopener noreferrer">terms and conditions</Link> and the <Link to="/privacy" target="_blank" rel="noopener noreferrer">privacy policy</Link>. You get emails about your orders.</span>
    </label>
  );
}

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
    <button type="button" className="mc-btn au-google" onClick={handleClick} disabled={loading}>
      <svg width="22" height="22" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6.5 29.6 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5 44.5 36.3 44.5 25c0-1.6-.2-3.1-.5-4.5z"/>
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34.6 6.5 29.6 4.5 24 4.5c-7.5 0-14 4.2-17.3 10.3z"/>
        <path fill="#4CAF50" d="M24 45.5c5.5 0 10.4-1.9 14.2-5.1l-6.6-5.4c-2 1.4-4.6 2.3-7.6 2.3-5.3 0-9.7-3.1-11.3-7.6l-6.6 5.1C9.9 41.2 16.4 45.5 24 45.5z"/>
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.7l6.6 5.4C41.5 36.5 44.5 31.2 44.5 25c0-1.6-.2-3.1-.5-4.5z"/>
      </svg>
      {loading ? "One moment..." : label}
    </button>
  );
}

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
    <AuthPage title={<>Welcome, <em>{(user.displayName || "").split(" ")[0] || "friend"}</em></>} lead="One last thing before your account opens." onSubmit={(e) => { e.preventDefault(); confirm(); }}>
      <Agree agreed={agreed} setAgreed={setAgreed} />
      <Problem>{error}</Problem>
      <button className="mc-btn wide" disabled={loading}>{loading ? "Opening it..." : "Open my account"}</button>
      <button type="button" className="mc-link" onClick={cancel}>Cancel and sign out</button>
    </AuthPage>
  );
}

function RegisterPage({ switchTo, onGoogleSuccess, fallbackRedirect }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirm: "" });
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Add your first name";
    if (!form.lastName.trim()) e.lastName = "Add your last name";
    if (!form.email.includes("@")) e.email = "That email address does not look right";
    if (form.password.length < 8) e.password = "Use at least 8 characters";
    if (form.password !== form.confirm) e.confirm = "The two passwords are different";
    if (!agreed) e.agreed = "Tick the box to carry on";
    return e;
  };

  const submit = async (event) => {
    event.preventDefault();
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
      setErrors({ ...e, agreed: "We could not create the account. That email may already have one, so try signing in." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage title={<>Start your <em>story</em></>} lead="Your magazines are saved here, so you can start on your phone and finish on a computer." onSubmit={submit}>
      <GoogleButton onSuccess={onGoogleSuccess} fallbackRedirect={fallbackRedirect} label="Sign up with Google" />
      <p className="au-or">or use your email</p>
      <div className="au-two">
        <Field label="First name" autoComplete="given-name" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} error={errors.firstName} />
        <Field label="Last name" autoComplete="family-name" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} error={errors.lastName} />
      </div>
      <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} error={errors.email} />
      <Field label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" value={form.password} onChange={(e) => set("password", e.target.value)} error={errors.password} />
      <Field label="Password again" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} error={errors.confirm} />
      <Agree agreed={agreed} setAgreed={setAgreed} />
      <Problem>{errors.agreed}</Problem>
      <button className="mc-btn wide" disabled={loading}>{loading ? "Making your account..." : "Make my account"}</button>
      <p>Already have one? <button type="button" className="mc-link" onClick={() => switchTo("login")}>Sign in</button></p>
    </AuthPage>
  );
}

function LoginPage({ switchTo, onGoogleSuccess, fallbackRedirect }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password) { setError("Fill in your email and password."); return; }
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
        setError("No connection. Check your internet and try again.");
      } else if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(err.code)) {
        setError("That email and password do not match.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage title={<>Sign <em>in</em></>} lead="Your magazines are where you left them." onSubmit={submit}>
      <GoogleButton onSuccess={onGoogleSuccess} fallbackRedirect={fallbackRedirect} />
      <p className="au-or">or use your email</p>
      <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
      <Field label="Password" type="password" autoComplete="current-password" value={form.password} onChange={(e) => set("password", e.target.value)} />
      <Problem>{error}</Problem>
      <button className="mc-btn wide" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
      <p>New here? <button type="button" className="mc-link" onClick={() => switchTo("register")}>Make a free account</button></p>
      <p><button type="button" className="mc-link" onClick={() => switchTo("forgot")}>I forgot my password</button></p>
    </AuthPage>
  );
}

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

  const submit = async (event) => {
    event.preventDefault();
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

  if (sent) {
    return (
      <AuthPage title={<>Check your <em>email</em></>} lead={`If ${email} has an account, the link to set a new password is on its way. Look in your spam folder too.`} onSubmit={(e) => e.preventDefault()}>
        <button type="button" className="mc-btn wide" onClick={() => switchTo("login")}>Back to sign in</button>
        <button type="button" className="mc-link" onClick={() => { setSent(false); setEmail(""); }}>Try a different email</button>
      </AuthPage>
    );
  }

  return (
    <AuthPage title={<>Forgot your <em>password?</em></>} lead="We will email you a link to set a new one." onSubmit={submit}>
      <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Problem>{error}</Problem>
      <button className="mc-btn wide" disabled={loading || cooldown > 0}>{cooldown > 0 ? `You can ask again in ${cooldown} seconds` : loading ? "Sending it..." : "Send the link"}</button>
      <button type="button" className="mc-link" onClick={() => switchTo("login")}>Back to sign in</button>
    </AuthPage>
  );
}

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

  if (page === "register") return <RegisterPage switchTo={setPage} onGoogleSuccess={handleGoogleSuccess} fallbackRedirect={fallbackRedirect} />;
  if (page === "forgot") return <ForgotPage switchTo={setPage} />;
  return <LoginPage switchTo={setPage} onGoogleSuccess={handleGoogleSuccess} fallbackRedirect={fallbackRedirect} />;
}
