import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from '../firebase/config';
import { signOut } from 'firebase/auth';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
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
export function AdminSearch({ role, children }) {
  const [text, setText] = useState('');
  const navigate = useNavigate();
  const found = findPages(role, text).slice(0, 5);
  return (
    <div>
      <form className="an-search" role="search" onSubmit={(e) => { e.preventDefault(); if (found[0]) navigate(found[0].path); }}>
        <Search size={18} aria-hidden="true" />
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="What do you want to do?" aria-label="Search the admin pages" />
      </form>
      {text.trim()
        ? <div className="an-found" aria-live="polite">{found.length ? found.map((page) => <AdminLink key={page.path} page={page} />) : <p>Nothing found. Try one word, like “price” or “photo”.</p>}</div>
        : children}
    </div>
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

export default function AdminNavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = useUserRole();
  const { roles, isOwner } = role;
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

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
    <div className="an" ref={menuRef}>
      <div className="an-bar">
        <Link className="an-logo" to="/admin" aria-label="Admin home">Mém<em>oire<span className="an-long"> Create</span></em></Link>
        <button type="button" className="an-menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}<span>{open ? 'Close' : adminPage(location.pathname)?.label || 'Menu'}</span>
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
