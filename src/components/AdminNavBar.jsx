import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from '../firebase/config';
import { signOut } from 'firebase/auth';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import useUserRole from '../hooks/useUserRole';

import {
  LogOut, Shield, Package, LayoutTemplate, Settings, DollarSign, BookOpen,
  MessageSquare, Users, BarChart3, Tag, ExternalLink, PackageX, Ticket, Clock,
  Menu, X, ScrollText, Image, Star, Smartphone
} from 'lucide-react';

const colors = {
  bg: '#faf8f5',
  text: '#1a1714',
  gold: '#c9a96e',
  muted: '#8a8178',
  border: '#d6cfc7',
  surface: '#ffffff',
};

export default function AdminNavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { roles, isOwner, canOrders, canTemplates } = useUserRole();
  const [menuOpen, setMenuOpen] = useState(false);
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

  // Close the dropdown on outside click, so it behaves like a normal menu.
  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  // Close on route change so it doesn't stay open after navigating.
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    if (sessionIdRef.current) {
      updateDoc(doc(db, 'staff_sessions', sessionIdRef.current), { logoutAt: serverTimestamp() }).catch(() => {});
    }
    signOut(auth).then(() => navigate('/'));
  };

  // Nav items grouped by what they're for, not just by role — this is what
  // actually fixes "not organised": a staff member with two roles previously
  // saw one long undifferentiated row of buttons. Now they see labelled
  // sections and only the ones relevant to them.
  const groups = [
    canOrders && {
      label: 'Orders & Support',
      items: [
        { path: '/admin', label: 'Dashboard', icon: Package },
        { path: '/admin/support', label: 'Support', icon: MessageSquare },
        { path: '/admin/support/analytics', label: 'Analytics', icon: BarChart3 },
      ],
    },
    canTemplates && {
      label: 'Content',
      items: [
        { path: '/admin/templates', label: 'Templates', icon: LayoutTemplate },
        { path: '/admin/defaults', label: 'Defaults', icon: Settings },
        { path: '/admin/homepage', label: 'Homepage', icon: Smartphone },
        { path: '/admin/gallery', label: 'Gallery', icon: Image },
        { path: '/admin/reviews', label: 'Reviews', icon: Star },
      ],
    },
    (canTemplates || canOrders) && {
      label: 'Operations',
      items: [
        { path: '/admin/availability', label: 'Availability', icon: PackageX },
      ],
    },
    isOwner && {
      label: 'Owner',
      items: [
        { path: '/admin/costs', label: 'Costs', icon: DollarSign },
        { path: '/admin/pricing', label: 'Pricing', icon: Tag },
        { path: '/admin/promo-codes', label: 'Promo Codes', icon: Ticket },
        { path: '/admin/bookkeeping', label: 'Books', icon: BookOpen },
        { path: '/admin/team', label: 'Team', icon: Users },
        { path: '/admin/activity', label: 'Activity', icon: Clock },
        { path: '/admin/legal', label: 'Legal (Terms)', icon: ScrollText },
        { path: '/admin/waitlist', label: 'Launch Waitlist', icon: Users }, 
      ],
    },
  ].filter(Boolean);

  const badgeLabel = isOwner ? 'OWNER' : (roles.length ? roles.join(' / ').toUpperCase() : 'STAFF');

  // Flatten to find the current page's label for the collapsed-state title.
  const activeItem = groups.flatMap((g) => g.items).find((i) => i.path === location.pathname);

  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 900, background: colors.bg }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }} ref={menuRef}>
          <span
            style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 600, fontSize: 22, color: colors.text, cursor: 'pointer' }}
            onClick={() => navigate('/admin')}
          >
            Mémoire Create
          </span>

          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: menuOpen ? colors.text : colors.surface,
                color: menuOpen ? '#ffffff' : colors.text,
                border: `1px solid ${menuOpen ? colors.text : colors.border}`,
                borderRadius: 8, padding: '8px 14px', cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, fontWeight: 600,
                transition: 'all 0.15s ease',
              }}
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
              {activeItem ? activeItem.label : 'Menu'}
            </button>

            {menuOpen && (
              <div
                style={{
                  position: 'absolute', top: 'calc(100% + 8px)', left: 0,
                  background: colors.surface, border: `1px solid ${colors.border}`,
                  borderRadius: 12, boxShadow: '0 12px 32px rgba(26,23,20,0.14)',
                  padding: '14px', minWidth: 560,
                  display: 'grid', gridTemplateColumns: `repeat(${Math.min(groups.length, 4)}, 1fr)`, gap: 20,
                  zIndex: 950,
                }}
              >
                {groups.map((group) => (
                  <div key={group.label}>
                    <div style={{
                      fontFamily: "'DM Sans', sans-serif", fontSize: 10.5, fontWeight: 700,
                      letterSpacing: '0.08em', textTransform: 'uppercase', color: colors.gold,
                      marginBottom: 8, paddingLeft: 4,
                    }}>
                      {group.label}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                          <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 8,
                              background: isActive ? colors.bg : 'transparent',
                              border: 'none', borderRadius: 6, padding: '8px 8px',
                              cursor: 'pointer', textAlign: 'left',
                              fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, fontWeight: 600,
                              color: isActive ? colors.gold : colors.text,
                            }}
                          >
                            <Icon size={15} /> {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => navigate('/')}
            style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', color: colors.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, cursor: 'pointer' }}
          >
            <ExternalLink size={13} /> View site
          </button>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, border: `1px solid ${colors.gold}`, color: colors.gold, fontFamily: "'DM Sans', sans-serif", fontSize: 11.5, fontWeight: 600, letterSpacing: '0.04em' }}>
            <Shield size={12} strokeWidth={2.5} /> {badgeLabel}
          </span>
          <button
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', color: colors.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, cursor: 'pointer' }}
          >
            <LogOut size={13} /> Log out
          </button>
        </div>
      </div>
    </div>
  );
}