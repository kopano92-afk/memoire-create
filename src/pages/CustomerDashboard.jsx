import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Check, LogOut, Radio, PlayCircle, BookOpen, X, Gift } from 'lucide-react';
import { auth, db } from '../firebase/config';
import { formatGiftDate } from '../data/gift';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';

// ── Mémoire Create · Step 10 — Customer Dashboard ───────────────────────────────

const colors = {
  bg: '#faf8f5',
  text: '#1a1714',
  gold: '#c9a96e',
  muted: '#8a8178',
  border: '#d6cfc7',
  surface: '#f2ede7',
  green: '#5f8d6b',
};

const DOOR_STAGES = ['Order received', 'In production', 'Printed', 'Awaiting courier pickup', 'Shipped', 'Delivered'];
const PICKUP_STAGES = ['Order received', 'In production', 'Printed', 'Ready to drop off', 'Dropped off'];

const DOOR_INDEX = { paid: 0, in_production: 1, printed: 2, awaiting_courier_pickup: 3, shipped: 4, delivered: 5 };
const PICKUP_INDEX = { paid: 0, in_production: 1, printed: 2, ready_for_dropoff: 3, dropped_off: 4 };

const isDoorToDoor = (optionId) =>
  optionId === 'door_to_door_economy' || optionId === 'door_to_door_express';

const sectionLabelStyle = {
  fontFamily: "'DM Sans', sans-serif",
  fontSize: 11,
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color: colors.muted,
  fontWeight: 600,
};

function formatDate(date) {
  return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

function StatusStepper({ status, deliveryOptionId }) {
  if (status === 'cancelled') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 9, height: 9, borderRadius: '50%', background: '#c0392b' }} />
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: '#c0392b' }}>
          Cancelled & Refunded
        </span>
      </div>
    );
  }
  if (status === 'refund_requested') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 9, height: 9, borderRadius: '50%', background: colors.gold, boxShadow: '0 0 0 4px rgba(201,169,110,0.22)' }} />
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: colors.gold }}>
          Refund Request Under Review
        </span>
      </div>
    );
  }

  const doorToDoor = isDoorToDoor(deliveryOptionId);
  const STAGES = doorToDoor ? DOOR_STAGES : PICKUP_STAGES;
  const idx = (doorToDoor ? DOOR_INDEX : PICKUP_INDEX)[status] ?? 0;
  const delivered = status === 'delivered' || status === 'dropped_off';
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {STAGES.map((stage, i) => (
          <React.Fragment key={stage}>
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                flexShrink: 0,
                background: delivered ? colors.green : i <= idx ? colors.gold : colors.bg,
                border: delivered || i <= idx ? 'none' : `1.5px solid ${colors.muted}`,
                boxShadow: !delivered && i === idx ? '0 0 0 4px rgba(201,169,110,0.22)' : 'none',
              }}
            />
            {i < STAGES.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: 1.5,
                  background: delivered ? colors.green : i < idx ? colors.gold : colors.border,
                }}
              />
            )}
          </React.Fragment>
        ))}
      </div>
      <div style={{ marginTop: 9, display: 'flex', alignItems: 'center', gap: 6 }}>
        {delivered && <Check size={14} color={colors.green} strokeWidth={2.5} />}
        <span
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 13,
            fontWeight: 600,
            color: delivered ? colors.green : colors.gold,
          }}
        >
          {STAGES[idx]}
        </span>
      </div>
    </div>
  );
}

function FullTracker({ status, deliveryOptionId }) {
  if (status === 'cancelled') {
    return (
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#c0392b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <X size={12} color="#ffffff" strokeWidth={3} />
          </div>
        </div>
        <div style={{ paddingBottom: 2 }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, fontWeight: 600, color: '#c0392b' }}>
            Order Cancelled & Refunded
          </span>
          <p style={{ margin: '6px 0 0', fontSize: 12.5, color: colors.muted, lineHeight: 1.6 }}>
            Your order has been successfully cancelled. We have allocated your refund to Paystack — please allow 5 to 10 business days for the funds to reflect in your original payment account.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'refund_requested') {
    return (
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 18, height: 18, borderRadius: '50%', background: colors.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffffff' }} />
          </div>
        </div>
        <div style={{ paddingBottom: 2 }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, fontWeight: 600, color: colors.gold }}>
            Refund Request Under Review
          </span>
          <p style={{ margin: '6px 0 0', fontSize: 12.5, color: colors.muted, lineHeight: 1.6 }}>
            We have paused your order and are currently reviewing your refund request. A team member will be in touch shortly.
          </p>
        </div>
      </div>
    );
  }

  const doorToDoor = isDoorToDoor(deliveryOptionId);
  const STAGES = doorToDoor ? DOOR_STAGES : PICKUP_STAGES;
  const idx = (doorToDoor ? DOOR_INDEX : PICKUP_INDEX)[status] ?? 0;
  const delivered = status === 'delivered' || status === 'dropped_off';
  return (
    <div>
      {STAGES.map((stage, i) => {
        const isDone = delivered ? true : i < idx;
        const isCurrent = !delivered && i === idx;
        const isLast = i === STAGES.length - 1;
        return (
          <div key={stage} style={{ display: 'flex', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  background: isDone ? colors.green : isCurrent ? colors.gold : colors.bg,
                  border: isDone || isCurrent ? 'none' : `1.5px solid ${colors.border}`,
                }}
              >
                {isDone && <Check size={11} color="#ffffff" strokeWidth={3} />}
                {isCurrent && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffffff' }} />}
              </div>
              {!isLast && (
                <div
                  style={{
                    width: 1.5,
                    flex: 1,
                    minHeight: 22,
                    background: isDone ? colors.green : colors.border,
                  }}
                />
              )}
            </div>
            <div style={{ paddingBottom: isLast ? 2 : 18 }}>
              <span
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13.5,
                  fontWeight: isCurrent ? 600 : 500,
                  color: isCurrent ? colors.gold : isDone ? colors.text : colors.muted,
                }}
              >
                {stage}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function NfcBadge() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 9px',
        borderRadius: 20,
        border: `1px solid ${colors.gold}`,
        color: colors.gold,
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.05em',
      }}
    >
      <Radio size={11} strokeWidth={2.5} />
      NFC
    </span>
  );
}

function PriceRow({ label, value, bold }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '8px 0',
        borderTop: bold ? `1px solid ${colors.border}` : 'none',
        marginTop: bold ? 6 : 0,
      }}
    >
      <span
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 13.5,
          color: bold ? colors.text : colors.muted,
          fontWeight: bold ? 600 : 400,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 13.5,
          color: colors.text,
          fontWeight: bold ? 700 : 500,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function OrderCard({ order, expanded, onToggle }) {
  const { gift } = order;
  const [priceShown, setPriceShown] = useState(false);
  const priceHidden = !!gift?.hidePrice && !priceShown;
  const buyerName = order.shipping?.name || `${order.shipping?.firstName || ''} ${order.shipping?.lastName || ''}`.trim();
  const parcelName = (gift?.sendTo === 'recipient' && gift.recipientName) || buyerName;
  const streetAddress = order.shipping?.address || [order.shipping?.address1, order.shipping?.address2].filter(Boolean).join(', ');
  return (
    <div
      onClick={onToggle}
      className="mem-order-card"
      style={{
        background: colors.surface,
        border: `1px solid ${order.deliveryStatus === 'refund_requested' || order.deliveryStatus === 'cancelled' ? '#c0392b' : colors.border}`,
        borderRadius: 14,
        marginBottom: 16,
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'box-shadow 0.2s ease',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '11px 20px',
          borderBottom: `1px dashed ${colors.border}`,
        }}
      >
        <div style={{ position: 'absolute', left: -9, top: '50%', transform: 'translateY(-50%)', width: 18, height: 18, borderRadius: '50%', background: colors.bg }} />
        <div style={{ position: 'absolute', right: -9, top: '50%', transform: 'translateY(-50%)', width: 18, height: 18, borderRadius: '50%', background: colors.bg }} />
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: colors.muted }}>
          {order.orderId || order.paystackReference || order.id}
        </span>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11.5, color: colors.muted }}>
          {formatDate(order.createdAt)}
        </span>
      </div>

      <div style={{ padding: '16px 20px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: '0.07em', textTransform: 'uppercase', color: colors.gold, marginBottom: 4 }}>
              {order.category}
            </div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 20, color: colors.text, lineHeight: 1.25 }}>
              {order.template}
            </div>
          </div>
          <ChevronDown
            size={18}
            color={colors.muted}
            style={{
              flexShrink: 0,
              marginTop: 4,
              transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.25s ease',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: colors.muted }}>
            {order.pageCount} pages
          </span>
          <span style={{ color: colors.border }}>·</span>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: colors.text, fontWeight: 600 }}>
            {priceHidden ? 'Price hidden' : `R${order.total}`}
          </span>
          {order.nfc && <NfcBadge />}
          {gift && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 20, border: `1px solid ${colors.gold}`, color: colors.gold, fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 600 }}>
              <Gift size={11} strokeWidth={2.5} /> Gift
            </span>
          )}
        </div>

        <div style={{ marginTop: 16 }}>
          <StatusStepper status={order.deliveryStatus || 'paid'} deliveryOptionId={order.deliveryOptionId} />
        </div>
      </div>

      {expanded && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ borderTop: `1px dashed ${colors.border}`, padding: '20px 20px 22px', background: colors.bg, cursor: 'default' }}
        >
          {gift && (
            <div style={{ marginBottom: 20 }}>
              <div style={sectionLabelStyle}>Your gift</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, color: colors.text, lineHeight: 1.6, marginTop: 6 }}>
                For {gift.recipientName || 'someone special'}
                {gift.arriveBy && <><br />Arriving by {formatGiftDate(gift.arriveBy)}</>}
                {gift.note && <p style={{ margin: '6px 0 0', fontStyle: 'italic', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{gift.note}</p>}
              </div>
            </div>
          )}

          <div style={{ marginBottom: 20 }}>
            <div style={sectionLabelStyle}>Delivery address</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, color: colors.text, lineHeight: 1.6, marginTop: 6 }}>
              {parcelName}<br />
              {streetAddress}<br />
              {order.shipping?.city}, {order.shipping?.province} {order.shipping?.postalCode}
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={sectionLabelStyle}>Price breakdown</div>
            {priceHidden ? (
              <button
                onClick={() => setPriceShown(true)}
                style={{ marginTop: 8, padding: '8px 14px', borderRadius: 20, border: `1px solid ${colors.border}`, background: 'transparent', color: colors.text, fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
              >
                Show price
              </button>
            ) : (
              <div style={{ marginTop: 6 }}>
                <PriceRow label={`${order.pageCount}-page magazine`} value={`R${order.price}`} />
                {/* Explicitly showing 'Free' instead of 'R0' for the NFC add-on */}
                {order.nfc && <PriceRow label="NFC video add-on" value={order.nfcPrice > 0 ? `R${order.nfcPrice}` : 'Free'} />}
                <PriceRow label="Delivery" value={`R${order.deliveryPrice || 0}`} />
                <PriceRow label="Total paid" value={`R${order.total}`} bold />
              </div>
            )}
          </div>

          {order.nfc && order.videoLink && (
            <div style={{ marginBottom: 20 }}>
              <div style={sectionLabelStyle}>Personal video message</div>
              <a
                href={order.videoLink}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  marginTop: 8,
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: colors.gold,
                  textDecoration: 'none',
                }}
              >
                <PlayCircle size={16} strokeWidth={2} />
                View video message
              </a>
            </div>
          )}

          <div>
            {!isDoorToDoor(order.deliveryOptionId) && order.delivery?.pickupPoint && (
              <div style={{ marginBottom: 20 }}>
                <div style={sectionLabelStyle}>Pickup point</div>
                <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, color: colors.text, lineHeight: 1.6, marginTop: 6 }}>
                  {order.delivery.pickupPoint.name}<br />
                  {order.delivery.pickupPoint.address}
                </div>
              </div>
            )}
            <div style={sectionLabelStyle}>Order status</div>
            <div style={{ marginTop: 12 }}>
              <FullTracker status={order.deliveryStatus || 'paid'} deliveryOptionId={order.deliveryOptionId} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        textAlign: 'center',
        padding: '56px 26px',
        border: `1px dashed ${colors.border}`,
        borderRadius: 16,
        background: colors.surface,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: colors.bg,
          border: `1px solid ${colors.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 18px',
        }}
      >
        <BookOpen size={22} color={colors.gold} strokeWidth={1.6} />
      </div>
      <div style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 600, fontSize: 22, color: colors.text }}>
        Your story hasn't been printed yet
      </div>
      <p
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 14,
          color: colors.muted,
          lineHeight: 1.65,
          margin: '12px 0 26px',
          maxWidth: 380,
          marginLeft: 'auto',
          marginRight: 'auto',
        }}
      >
        Every Mémoire Create starts with a single photo. Choose a template, add your memories, and we'll print something you can hold.
      </p>
      <button
        onClick={() => navigate('/templates')}
        className="mem-cta-button"
        style={{
          background: colors.gold,
          color: '#ffffff',
          border: 'none',
          padding: '14px 30px',
          borderRadius: 30,
          fontFamily: "'DM Sans', sans-serif",
          fontWeight: 600,
          fontSize: 14,
          cursor: 'pointer',
        }}
      >
        Create your first Mémoire Create
      </button>
    </div>
  );
}

function NavBar({ user }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const initials = user?.email ? user.email.substring(0, 2).toUpperCase() : 'ME';

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '18px 20px',
        borderBottom: `1px solid ${colors.border}`,
        background: colors.bg,
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      <span
        onClick={() => navigate('/')}
        style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 600, fontSize: 22, color: colors.text, cursor: 'pointer' }}
      >
        Mémoire Create
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button
          onClick={() => navigate('/')}
          aria-label="Home"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 34, height: 34, borderRadius: '50%',
            background: colors.surface, border: `1px solid ${colors.border}`,
            cursor: 'pointer', padding: 0,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <path d="M9 22V12h6v10" />
          </svg>
        </button>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12,
            fontWeight: 700,
            color: colors.text,
          }}
        >
          {initials}
        </div>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            background: 'none',
            border: 'none',
            color: colors.muted,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12.5,
            letterSpacing: '0.03em',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <LogOut size={13} />
          Log out
        </button>
      </div>
    </div>
  );
}

export default function CustomerDashboard() {
  const [expandedId, setExpandedId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        navigate('/'); 
      }
    });
    return () => unsubscribeAuth();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeOrders = onSnapshot(q, (snapshot) => {
      const liveOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      }));
      setOrders(liveOrders);
      setLoading(false);
    });

    return () => unsubscribeOrders();
  }, [user]);

  if (loading) {
    return <div style={{ minHeight: '100vh', background: colors.bg }} />;
  }

  return (
    <div style={{ minHeight: '100vh', background: colors.bg }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,500;1,600&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        .mem-order-card:hover { box-shadow: 0 4px 18px rgba(26,23,20,0.06); }
        .mem-cta-button:hover { opacity: 0.92; }
      `}</style>

      <NavBar user={user} />

      <div style={{ maxWidth: 560, margin: '0 auto', padding: '0 20px 60px' }}>
        <div style={{ padding: '32px 0 10px' }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 32, color: colors.text, margin: 0 }}>
            My Orders
          </h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: colors.muted, margin: '8px 0 0' }}>
            Every Mémoire Create you've printed, from first proof to your door.
          </p>
        </div>

        <div style={{ marginTop: 24 }}>
          {orders.length === 0 ? (
            <EmptyState />
          ) : (
            orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                expanded={expandedId === (order.orderId || order.id)}
                onToggle={() => setExpandedId((prev) => (prev === (order.orderId || order.id) ? null : (order.orderId || order.id)))}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}