import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { X } from "lucide-react";
import { auth } from "../firebase/config";
import { isPractice } from "../utils/practice";

export const STEPS = ["Design", "Photos and words", "Order"];

export function useUser() {
  const [user, setUser] = useState(auth.currentUser);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  return user;
}

export function CloseButton({ onClick, label = "Close", autoFocus }) {
  return <button type="button" className="mc-round" onClick={onClick} aria-label={label} autoFocus={autoFocus}><X size={22} strokeWidth={3} /></button>;
}

// Opens as a real modal, and closes on Escape or a click outside.
export function Dialog({ onClose, className = "", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = before; };
  }, []);
  return (
    <dialog ref={ref} className={`mc-dialog mc ${className}`} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} {...rest}>
      {children}
    </dialog>
  );
}

export default function SiteNav({ step, over = false, solid = false, style }) {
  const user = useUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const account = user
    ? [["My orders", "/dashboard"], ["Drafts", "/drafts"]]
    : [["Sign in", "/auth"]];
  const links = [["Designs", "/templates"], ["Printed gallery", "/gallery"], ["Questions", "/faq"], ...account];
  const leave = () => signOut(auth).then(() => navigate("/"));

  return (
    <header className={`mc-nav ${over ? "over" : ""} ${solid ? "solid" : ""}`} style={style}>
      <Link className="mc-logo" to="/">Mémoire Create</Link>
      {step !== undefined ? (
        <ol className="mc-steps" aria-label="Your order, step by step">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined}>{s}</li>
          ))}
        </ol>
      ) : (
        <nav aria-label="Main">
          <ul className="mc-links">
            {links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            {user && !isPractice && <li><button type="button" onClick={leave}>Sign out</button></li>}
          </ul>
        </nav>
      )}
      <button type="button" className="mc-menu" aria-haspopup="dialog" onClick={() => setOpen(true)}>Menu</button>
      {open && (
        <Dialog className="mc-menusheet" aria-label="Menu" onClose={() => setOpen(false)}>
          <div>
            <CloseButton label="Close menu" onClick={() => setOpen(false)} />
            <nav onClick={() => setOpen(false)}>
              {links.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}
              {user && !isPractice && <button type="button" onClick={leave}>Sign out</button>}
            </nav>
            <Link className="mc-btn flip" to="/templates" onClick={() => setOpen(false)}>Make a magazine</Link>
          </div>
        </Dialog>
      )}
    </header>
  );
}

export function SiteFooter() {
  const user = useUser();
  const links = [
    ["Designs", "/templates"], ["Printed gallery", "/gallery"], ["Questions", "/faq"],
    ...(user ? [["My orders", "/dashboard"], ["Drafts", "/drafts"], ["Write a review", "/review"]] : [["Sign in", "/auth"]]),
    ["Terms", "/terms"], ["Privacy", "/privacy"],
  ];
  return (
    <footer className="mc-foot">
      <ul>{links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
      <p><a href="mailto:support@memoirecreate.co.za">support@memoirecreate.co.za</a><br />Made in South Africa. © {new Date().getFullYear()} Mémoire Create.</p>
    </footer>
  );
}
