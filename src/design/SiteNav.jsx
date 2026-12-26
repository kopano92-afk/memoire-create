import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { X } from "lucide-react";
import { auth } from "../firebase/config";
import { T, useSite } from "../data/site";
import { isPractice } from "../utils/practice";

export const STEPS = ["Design", "Photos and words", "Order"];

export const Logo = () => <>Mém<em>oire Create</em></>;

export function useUser() {
  const [user, setUser] = useState(auth.currentUser);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  return user;
}

export function CloseButton({ onClick, label = "Close", autoFocus }) {
  return <button type="button" className="mc-round" onClick={onClick} aria-label={label} autoFocus={autoFocus}><X size={22} strokeWidth={1.75} /></button>;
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

// A line above the menu on every page, switched on in the admin site.
function Notice() {
  const { notice } = useSite();
  if (!notice?.on || !notice.text) return null;
  const { text, link } = notice;
  if (!/^(https?:\/\/|\/(?!\/))/.test(link || "")) return <p className="mc-notice">{text}</p>;
  return link[0] === "/" ? <Link className="mc-notice" to={link}>{text}</Link> : <a className="mc-notice" href={link}>{text}</a>;
}

export default function SiteNav({ step }) {
  const user = useUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const account = user
    ? [["My orders", "/dashboard"], ["My drafts", "/drafts"]]
    : [["Sign in", "/auth"]];
  // These sit on the homepage itself.
  const here = useLocation().pathname === "/" ? [["How it works", "#how"], ["Pricing", "#pricing"]] : [];
  const links = [["Templates", "/templates"], ["Gallery", "/gallery"], ...here, ["FAQ", "/faq"], ...account];
  const item = ([label, to]) => (to[0] === "#" ? <a key={to} href={to}>{label}</a> : <Link key={to} to={to}>{label}</Link>);
  const leave = () => signOut(auth).then(() => navigate("/"));

  return (<>
    {step === undefined && <Notice />}
    <header className="mc-nav">
      <Link className="mc-logo" to="/"><Logo /></Link>
      {step !== undefined ? (
        <ol className="mc-steps" aria-label="Your order, step by step">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined}>{s}</li>
          ))}
        </ol>
      ) : (
        <nav aria-label="Main">
          <ul className="mc-links">
            {links.map((l) => <li key={l[1]}>{item(l)}</li>)}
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
              {links.map(item)}
              {user && !isPractice && <button type="button" onClick={leave}>Sign out</button>}
            </nav>
            <Link className="mc-btn" to="/templates" onClick={() => setOpen(false)}>Make a magazine</Link>
          </div>
        </Dialog>
      )}
    </header>
  </>);
}

export function SiteFooter() {
  const user = useUser();
  const links = [
    ["Templates", "/templates"], ["Gallery", "/gallery"], ["FAQ", "/faq"],
    ...(user ? [["My orders", "/dashboard"], ["My drafts", "/drafts"], ["Write a review", "/review"]] : [["Sign in", "/auth"]]),
    ["Terms of service", "/terms"], ["Privacy policy", "/privacy"],
  ];
  return (
    <footer className="mc-foot">
      <div>
        <Link className="mc-logo" to="/"><Logo /></Link>
        <p><T k="foot.text" /></p>
      </div>
      <ul>{links.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
      <p><a href="mailto:support@memoirecreate.co.za">support@memoirecreate.co.za</a><br />Made in South Africa. © {new Date().getFullYear()} Mémoire Create.</p>
    </footer>
  );
}
