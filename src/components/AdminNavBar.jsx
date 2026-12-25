import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from '../firebase/config';
import { signOut } from 'firebase/auth';
import { collection, addDoc, updateDoc, doc, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore';
import { ExternalLink, LogOut, Menu, Search, X } from 'lucide-react';
import useUserRole from '../hooks/useUserRole';
import { adminPage, findPages, groupsFor } from '../data/adminPages';
import './admin-nav.css';

const ROLE_NAMES = { orders: 'orders', support: 'support', templates: 'designs' };

export function AdminLink({ page, current }) {
  const Icon = page.icon;
  return <Link className="an-item" to={page.path} aria-current={current ? 'page' : undefined}><Icon size={18} aria-hidden="true" /><b>{page.label}</b><small>{page.what}</small></Link>;
}

// A search over the admin pages. `children` shows while nothing is typed.
export function AdminSearch({ role, hint = 'What do you want to do?', children }) {
  const [text, setText] = useState('');
  const navigate = useNavigate();
  const found = findPages(role, text).slice(0, 5);
  return (
    <div>
      <form className="an-search" role="search" onSubmit={(e) => { e.preventDefault(); if (found[0]) navigate(found[0].path); }}>
        <Search size={18} aria-hidden="true" />
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={hint} aria-label="Search the admin pages" />
      </form>
      {text.trim()
        ? <div className="an-found" aria-live="polite">{found.length ? found.map((page) => <AdminLink key={page.path} page={page} />) : <p>Nothing found. Try one word, like “price” or “photo”.</p>}</div>
        : children}
    </div>
  );
}

// How many new orders and unread messages wait, for the marks in the menu.
function useWaiting(on) {
  const [waiting, setWaiting] = useState({});
  useEffect(() => {
    if (!on) return;
    const count = (path, q, test = () => true) => onSnapshot(q, (snap) => {
      const n = snap.docs.filter((d) => test(d.data())).length;
      setWaiting((w) => ({ ...w, [path]: n }));
    }, (err) => console.error('Could not count for the menu:', err));
    const stop = [
      count('/admin/orders', query(collection(db, 'orders'), where('deliveryStatus', 'in', ['paid', 'refund_requested']))),
      count('/admin/support', query(collection(db, 'chats'), where('hasUnreadAdmin', '==', true)), (c) => c.status !== 'resolved'),
    ];
    return () => stop.forEach((f) => f());
  }, [on]);
  return waiting;
}

const Count = ({ n }) => (n > 0 ? <i className="an-count" aria-label={`${n} waiting`}>{n > 99 ? '99+' : n}</i> : null);

// The dark menu that stays on the left of a computer screen.
function Side({ role, pathname, waiting, onLogout }) {
  // The page that is open is always in sight, also far down the menu.
  const list = useRef(null);
  const loaded = !role.loading;
  useEffect(() => {
    const box = list.current;
    const row = box.querySelector('[aria-current]');
    if (row && row.offsetTop + row.offsetHeight > box.scrollTop + box.offsetTop + box.clientHeight) box.scrollTop = row.offsetTop - box.offsetTop - box.clientHeight / 2;
  }, [pathname, loaded]);
  return (
    <nav className="an-side" aria-label="Admin menu">
      <Link className="an-logo" to="/admin" aria-label="Admin home">Mém<em>oire Create</em></Link>
      <p className="an-tag">Studio</p>
      <div className="an-scroll" ref={list}>
        <AdminSearch role={role} hint="Search">
          {groupsFor(role).map((g) => (
            <section key={g.label}>
              <h2>{g.label}</h2>
              {g.pages.map((page) => {
                const Icon = page.icon;
                return <Link key={page.path} className="an-row" to={page.path} aria-current={page.path === pathname ? 'page' : undefined}><Icon size={17} strokeWidth={1.7} aria-hidden="true" /><b>{page.label}</b><Count n={waiting[page.path]} /></Link>;
              })}
            </section>
          ))}
        </AdminSearch>
      </div>
      <div className="an-foot">
        <Link className="an-row" to="/"><ExternalLink size={17} strokeWidth={1.7} aria-hidden="true" /><b>View the website</b></Link>
        <button type="button" className="an-row" onClick={onLogout}><LogOut size={17} strokeWidth={1.7} aria-hidden="true" /><b>Log out</b></button>
      </div>
    </nav>
  );
}

function Panel({ role, pathname, onLogout, children }) {
  return (
    <nav className="an-panel" aria-label="Admin pages">
      <AdminSearch role={role}>
        <div className="an-groups">{groupsFor(role).map((g) => <section key={g.label}><h2>{g.label}</h2>{g.pages.map((page) => <AdminLink key={page.path} page={page} current={page.path === pathname} />)}</section>)}</div>
      </AdminSearch>
      <div className="an-out"><span>{children}</span><button type="button" onClick={onLogout}><LogOut size={17} aria-hidden="true" /> Log out</button></div>
    </nav>
  );
}

// `wide` leaves the whole width to the page: a bar on top instead of the menu on the left.
export default function AdminNavBar({ wide }) {
  const navigate = useNavigate();
  const location = useLocation();
  const role = useUserRole();
  const { roles, isOwner } = role;
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const waiting = useWaiting(role.canOrders);
  const total = Object.values(waiting).reduce((a, b) => a + b, 0);

  // Session tracking for the staff activity dashboard: create a session doc
  // on mount, heartbeat every 2 minutes so closeStaleStaffSessions can tell a
  // live tab from an abandoned one, and close it cleanly on unmount/logout.
  const sessionIdRef = useRef(null);
  useEffect(() => {
    if (!auth.currentUser || roles.length === 0) return;
    let cancelled = false;

    const startSession = async () => {
      try {
        const ref = await addDoc(collection(db, 'staff_sessions'), {
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          loginAt: serverTimestamp(),
          lastHeartbeat: serverTimestamp(),
          logoutAt: null,
        });
        if (!cancelled) sessionIdRef.current = ref.id;
      } catch (err) {
        console.error('Failed to start staff session:', err);
      }
    };
    startSession();

    const heartbeat = setInterval(() => {
      if (sessionIdRef.current) {
        updateDoc(doc(db, 'staff_sessions', sessionIdRef.current), { lastHeartbeat: serverTimestamp() }).catch(() => {});
      }
    }, 120000);

    return () => {
      cancelled = true;
      clearInterval(heartbeat);
      if (sessionIdRef.current) {
        updateDoc(doc(db, 'staff_sessions', sessionIdRef.current), { logoutAt: serverTimestamp() }).catch(() => {});
      }
    };
  }, [roles.length]);

  // Close on a tap outside, on Escape and after going to a page.
  useEffect(() => {
    if (!open) return;
    const outside = (e) => { if (!menuRef.current?.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  const [shownFor, setShownFor] = useState(location.pathname);
  if (shownFor !== location.pathname) { setShownFor(location.pathname); setOpen(false); }

  const handleLogout = () => {
    if (sessionIdRef.current) {
      updateDoc(doc(db, 'staff_sessions', sessionIdRef.current), { logoutAt: serverTimestamp() }).catch(() => {});
    }
    signOut(auth).then(() => navigate('/'));
  };

  return (
    <div className={`an ${wide ? 'wide' : 'framed'}`} ref={menuRef}>
      {!wide && <Side role={role} pathname={location.pathname} waiting={waiting} onLogout={handleLogout} />}
      <div className="an-bar">
        <Link className="an-logo" to="/admin" aria-label="Admin home">Mém<em>oire<span className="an-long"> Create</span></em></Link>
        <button type="button" className="an-menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}<span>{open ? 'Close' : adminPage(location.pathname)?.label || 'Menu'}</span>{!open && <Count n={total} />}
        </button>
        <Link className="an-view" to="/"><ExternalLink size={17} aria-hidden="true" /><span>View the website</span></Link>
      </div>
      {open && (
        <Panel role={role} pathname={location.pathname} onLogout={handleLogout}>
          {isOwner ? 'You are the owner, so you see everything.' : `You can use: ${roles.map((r) => ROLE_NAMES[r] || r).join(', ')}.`}
        </Panel>
      )}
    </div>
  );
}
