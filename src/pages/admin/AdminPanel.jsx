import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronDown, Check, Radio, Search, ArrowUpDown, 
  Package, Users, LayoutTemplate, Copy, CheckCircle, 
  ExternalLink, Video, Image as ImageIcon, Filter, Gift
} from 'lucide-react';
import AdminNavBar from '../../components/AdminNavBar';
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db, functions } from '../../firebase/config';
import { httpsCallable } from 'firebase/functions';
import GiftDetails from '../../components/GiftDetails';
import { cleanLink } from '../../magazine/scan';
import { formatGiftDate, giftSchedule } from '../../data/gift';
import useUserRole from '../../hooks/useUserRole';

const colors = {
  bg: '#faf8f5',
  text: '#1a1714',
  gold: '#c9a96e',
  muted: '#8a8178',
  border: '#d6cfc7',
  surface: '#f2ede7',
  green: '#5f8d6b',
};

const DOOR_FLOW = {
  paid: { label: 'Paid', next: 'in_production', nextLabel: 'Mark as In Production' },
  refund_requested: { label: 'Refund Requested', next: 'cancelled', nextLabel: 'Cancel & Archive Order' },
  cancelled: { label: 'Cancelled & Refunded', next: null, nextLabel: null },
  in_production: { label: 'In Production', next: 'printed', nextLabel: 'Mark as Printed' },
  printed: { label: 'Printed', next: 'awaiting_courier_pickup', nextLabel: 'Waiting for Courier Pickup' },
  awaiting_courier_pickup: { label: 'Awaiting Courier Pickup', next: 'shipped', nextLabel: 'Mark as Shipped' },
  shipped: { label: 'Shipped', next: 'delivered', nextLabel: 'Mark as Delivered' },
  delivered: { label: 'Delivered', next: null, nextLabel: null },
};

const PICKUP_FLOW = {
  paid: { label: 'Paid', next: 'in_production', nextLabel: 'Mark as In Production' },
  refund_requested: { label: 'Refund Requested', next: 'cancelled', nextLabel: 'Cancel & Archive Order' },
  cancelled: { label: 'Cancelled & Refunded', next: null, nextLabel: null },
  in_production: { label: 'In Production', next: 'printed', nextLabel: 'Mark as Printed' },
  printed: { label: 'Printed', next: 'ready_for_dropoff', nextLabel: 'Ready to Drop Off' },
  ready_for_dropoff: { label: 'Ready to Drop Off', next: 'dropped_off', nextLabel: 'Mark as Dropped Off' },
  dropped_off: { label: 'Dropped Off', next: null, nextLabel: null },
};

const ALL_STATUSES = Array.from(
  new Set([...Object.keys(DOOR_FLOW), ...Object.keys(PICKUP_FLOW)])
);
const ALL_STATUS_LABELS = { ...PICKUP_FLOW, ...DOOR_FLOW };

const isDoorToDoor = (optionId) =>
  optionId === 'door_to_door_economy' || optionId === 'door_to_door_express';

const flowFor = (order) => (isDoorToDoor(order.deliveryOptionId) ? DOOR_FLOW : PICKUP_FLOW);

const updateOrderStatusFn = httpsCallable(functions, 'updateOrderStatus');

const sectionLabelStyle = {
  fontFamily: "'DM Sans', sans-serif",
  fontSize: 11,
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color: colors.muted,
  fontWeight: 600,
};

function formatDate(date) {
  if (!date) return '—';
  return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

function initials(name) {
  if (!name) return '??';
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

function StatusBadge({ status, flow }) {
  const meta = flow[status] || { label: status };
  const delivered = status === 'delivered' || status === 'dropped_off';
  const isRefund = status === 'refund_requested';
  const isCancelled = status === 'cancelled';
  
  let bg = 'rgba(201,169,110,0.14)';
  let color = colors.gold;
  let border = 'none';

  if (delivered) { bg = 'rgba(95,141,107,0.12)'; color = colors.green; }
  else if (isRefund) { bg = '#fdf2f2'; color = '#c0392b'; border = '1px solid #f5c6c6'; }
  else if (isCancelled) { bg = '#f4f1ea'; color = '#8a8178'; border = '1px solid #d6cfc7'; }

  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20,
        background: bg, border: border, fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, color: color,
      }}
    >
      {delivered && <Check size={12} strokeWidth={3} />}
      {meta.label || status}
    </span>
  );
}

function StatCard({ label, value }) {
  return (
    <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 12, padding: '14px 16px' }}>
      <div style={sectionLabelStyle}>{label}</div>
      <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 24, color: colors.text, marginTop: 6 }}>
        {value}
      </div>
    </div>
  );
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '6px 14px',
        borderRadius: 20,
        border: active ? 'none' : `1px solid ${colors.border}`,
        background: active ? colors.gold : colors.surface,
        color: active ? '#ffffff' : colors.text,
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 12.5,
        fontWeight: 600,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease'
      }}
    >
      {label}
    </button>
  );
}

function NoResults({ text }) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '36px 20px',
        color: colors.muted,
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 13.5,
        border: `1px dashed ${colors.border}`,
        borderRadius: 14,
      }}
    >
      {text}
    </div>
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
      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, color: bold ? colors.text : colors.muted, fontWeight: bold ? 600 : 400 }}>
        {label}
      </span>
      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, color: colors.text, fontWeight: bold ? 700 : 500 }}>
        {value}
      </span>
    </div>
  );
}

// What the server noticed when the order was paid (functions/index.js).
function OrderSafety({ safety }) {
  const notes = [
    safety?.testPayment && 'This was a test payment. No money was received, so do not print it.',
    safety?.photos === 'flagged' && 'The photo check found nudity, graphic violence or a hate symbol. Look at the photos before printing.',
    safety?.photos === 'unchecked' && 'Some photos could not be checked automatically. Look at them before printing.',
    safety?.removed > 0 && 'A link or picture that was not safe was left out of this order.',
  ].filter(Boolean);
  if (!notes.length) return null;
  return (
    <div role="alert" style={{ marginBottom: 24, padding: '16px 20px', background: '#fdf2f2', border: '1px solid #f5c6c6', borderRadius: 12, color: '#c0392b', fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, lineHeight: 1.6 }}>
      {notes.map((note) => <div key={note}>{note}</div>)}
    </div>
  );
}

function AdminOrderCard({ order, expanded, onToggle, onAdvance, onManualSet, onPrint }) {
  const flow = flowFor(order);
  const status = order.deliveryStatus || 'paid';
  const meta = flow[status] || flow.paid;
  const customerName = `${order.shipping?.firstName || ''} ${order.shipping?.lastName || ''}`.trim() || 'Unknown customer';
  const checkoutEmail = order.shipping?.email || '—';
  const accountEmail = order.accountEmail || '—';
  const pickup = order.delivery?.pickupPoint;

  const nfcKey = Object.keys(order.textValues || {}).find((k) => {
    const val = order.textValues[k];
    if (!val) return false;
    try {
      const parsed = JSON.parse(val);
      return parsed && typeof parsed === 'object' && (parsed.type === 'link' || parsed.type === 'media');
    } catch {
      return false;
    }
  });
  const rawNfc = nfcKey ? order.textValues[nfcKey] : null;
  let nfcData = null;
  if (rawNfc) {
    try { nfcData = JSON.parse(rawNfc); }
    catch { nfcData = null; }
  }

  const hasNfc = order.nfc === true || !!nfcData;
  const nfcRedirectUrl = `https://memoirecreate.co.za/n/${order.id}`;
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(nfcRedirectUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMarkProgrammed = async (e) => {
    e.stopPropagation();
    if (!nfcKey || !nfcData) return;
    
    const updatedNfc = { ...nfcData, status: 'ready' };
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        [`textValues.${nfcKey}`]: JSON.stringify(updatedNfc),
        nfcProgrammed: true
      });
    } catch (err) {
      console.error("Failed to update NFC status", err);
    }
  };

  return (
    <div
      onClick={onToggle}
      className="mem-order-card"
      style={{
        background: colors.surface,
        border: `1px solid ${status === 'refund_requested' ? '#c0392b' : colors.border}`,
        borderRadius: 14,
        marginBottom: 14,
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
          {order.paystackReference || order.id}
        </span>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11.5, color: colors.muted }}>{formatDate(order.createdAt)}</span>
      </div>

      <div style={{ padding: '16px 20px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 700, color: colors.text }}>{customerName}</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: colors.muted, marginTop: 1 }}>{checkoutEmail}</div>
          </div>
          <ChevronDown
            size={18}
            color={colors.muted}
            style={{ flexShrink: 0, marginTop: 3, transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease' }}
          />
        </div>

        <div style={{ marginTop: 12 }}>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: '0.07em', textTransform: 'uppercase', color: colors.gold, marginBottom: 4 }}>
            {order.category}
          </div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 18, color: colors.text }}>{order.template}</div>
        </div>

        {status === 'refund_requested' && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#c0392b', color: 'white', borderRadius: 8, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            ⚠️ ON HOLD: Customer requested a refund
          </div>
        )}
        {status === 'cancelled' && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#8a8178', color: 'white', borderRadius: 8, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            ✕ ORDER CANCELLED
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 9, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: colors.muted }}>{order.pageCount} pages</span>
          <span style={{ color: colors.border }}>·</span>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: colors.text, fontWeight: 600 }}>R{order.total}</span>
          {hasNfc && (
            <span
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 20,
                border: `1px solid ${colors.gold}`, fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 600,
                background: order.nfcProgrammed ? colors.gold : 'transparent',
                color: order.nfcProgrammed ? '#fff' : colors.gold
              }}
            >
              <Radio size={11} strokeWidth={2.5} /> {order.nfcProgrammed ? 'NFC Ready' : 'NFC'}
            </span>
          )}
          {order.gift && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 20, border: `1px solid ${colors.gold}`, color: colors.gold, fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 600 }}>
              <Gift size={11} strokeWidth={2.5} />
              {order.gift.arriveBy ? `Gift · send by ${formatGiftDate(giftSchedule(order.gift.arriveBy, order.deliveryOptionId).sendBy)}` : 'Gift · no date'}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <StatusBadge status={status} flow={flow} />
            <button
              onClick={(e) => { e.stopPropagation(); onPrint(order.id); }}
              style={{
                background: 'transparent', color: colors.text, border: `1px solid ${colors.border}`, padding: '6px 12px', borderRadius: 20,
                fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, cursor: 'pointer',
              }}
            >
              Preview & Print →
            </button>
          </div>
          {meta.next ? (
            <button
              onClick={(e) => { e.stopPropagation(); onAdvance(order.id, order); }}
              style={{
                background: status === 'refund_requested' ? '#c0392b' : colors.gold, 
                color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: 20,
                fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
              }}
            >
              {meta.nextLabel}
            </button>
          ) : (
            status === 'cancelled' ? (
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, color: colors.muted, fontWeight: 600 }}>Archived</span>
            ) : (
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, color: colors.green, fontWeight: 600 }}>Fulfilled ✓</span>
            )
          )}
        </div>
      </div>

      {expanded && (
        <div onClick={(e) => e.stopPropagation()} style={{ borderTop: `1px dashed ${colors.border}`, padding: '20px 20px 22px', background: colors.bg, cursor: 'default' }}>
          
          <OrderSafety safety={order.safety} />

          {order.gift && <GiftDetails order={order} />}

          {hasNfc && nfcData && (
            <div style={{ marginBottom: 24, padding: '16px 20px', background: '#fff8ee', border: `1px solid #e8d8b0`, borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ ...sectionLabelStyle, color: colors.gold, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Radio size={14} /> NFC Tag Management
                </div>
                {order.nfcProgrammed && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: colors.green, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle size={12} /> Programmed
                  </span>
                )}
              </div>

              <div style={{ marginBottom: 16 }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: colors.muted, display: 'block', marginBottom: 6 }}>
                  Customer Target:
                </span>
                {nfcData.type === 'media' ? (
                  <a href={nfcData.mediaUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: colors.text, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, background: 'white', padding: '8px 14px', borderRadius: 6, border: `1px solid ${colors.border}` }}>
                    {nfcData.mediaType === 'video' ? <Video size={16} color={colors.gold} /> : <ImageIcon size={16} color={colors.gold} />}
                    Watch Uploaded {nfcData.mediaType === 'video' ? 'Video' : 'Photo'} <ExternalLink size={14} color={colors.muted} />
                  </a>
                ) : (
                  <a href={cleanLink(nfcData.url) || undefined} target="_blank" rel="noreferrer" style={{ overflowWrap: 'anywhere', display: 'inline-flex', alignItems: 'center', gap: 6, color: colors.text, textDecoration: 'none', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, background: 'white', padding: '8px 14px', borderRadius: 6, border: `1px solid ${colors.border}` }}>
                    <ExternalLink size={16} color={colors.gold} />
                    Open {nfcData.url}
                  </a>
                )}
              </div>

              <div style={{ marginBottom: 16 }}>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: colors.muted, display: 'block', marginBottom: 4 }}>
                  Write this URL to the physical NFC tag:
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input 
                    readOnly 
                    value={nfcRedirectUrl} 
                    style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: `1px solid ${colors.border}`, background: 'white', color: colors.text, fontFamily: "'DM Sans', sans-serif", fontSize: 13, outline: 'none' }}
                  />
                  <button 
                    onClick={handleCopy}
                    style={{ padding: '0 14px', background: colors.text, color: 'white', border: 'none', borderRadius: 6, fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {!order.nfcProgrammed && (
                <button 
                  onClick={handleMarkProgrammed}
                  style={{ width: '100%', padding: '10px 0', background: 'transparent', border: `1px dashed ${colors.gold}`, color: colors.gold, borderRadius: 6, fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                >
                  <CheckCircle size={15} /> Mark Tag as Programmed
                </button>
              )}
            </div>
          )}

          <div style={{ marginBottom: 18 }}>
            <div style={sectionLabelStyle}>Customer Details</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, color: colors.text, lineHeight: 1.6, marginTop: 6 }}>
              <strong>Account Email:</strong> {accountEmail}<br />
              <strong>Checkout Email:</strong> {checkoutEmail}
            </div>
          </div>

          <div style={{ marginBottom: 18 }}>
            <div style={sectionLabelStyle}>Delivery address</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, color: colors.text, lineHeight: 1.6, marginTop: 6 }}>
              {(order.gift?.sendTo === 'recipient' && order.gift.recipientName) || customerName}<br />
              {order.shipping?.address1}{order.shipping?.address2 ? `, ${order.shipping.address2}` : ''}<br />
              {order.shipping?.city}, {order.shipping?.province} {order.shipping?.postalCode}
            </div>
          </div>

          {!isDoorToDoor(order.deliveryOptionId) && pickup && (
            <div style={{ marginBottom: 18 }}>
              <div style={sectionLabelStyle}>Pickup point</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, color: colors.text, lineHeight: 1.6, marginTop: 6 }}>
                {pickup.name}<br />
                {pickup.address}
              </div>
            </div>
          )}

          <div style={{ marginBottom: 18 }}>
            <div style={sectionLabelStyle}>Price breakdown</div>
            <div style={{ marginTop: 6 }}>
              <PriceRow label={`${order.pageCount}-page magazine`} value={`R${order.price}`} />
              {hasNfc && <PriceRow label="NFC video add-on" value={`R${order.nfcPrice || 0}`} />}
              <PriceRow label="Delivery" value={`R${order.deliveryPrice || 0}`} />
              <PriceRow label="Total paid" value={`R${order.total}`} bold />
            </div>
          </div>

          <div>
            <div style={sectionLabelStyle}>Set status manually</div>
            <select
              value={status}
              onChange={(e) => onManualSet(order.id, e.target.value)}
              style={{
                marginTop: 8, width: '100%', padding: '10px 12px', borderRadius: 10, border: `1px solid ${colors.border}`,
                background: colors.surface, color: colors.text, fontFamily: "'DM Sans', sans-serif", fontSize: 13.5, cursor: 'pointer',
                outline: 'none'
              }}
            >
              {Object.keys(flow).map((s) => (
                <option key={s} value={s}>{flow[s].label}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

function CustomerRow({ customer, onViewOrders }) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 14, padding: '14px 18px', marginBottom: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div
          style={{
            width: 36, height: 36, borderRadius: '50%', background: colors.bg, border: `1px solid ${colors.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            fontFamily: "'DM Sans', sans-serif", fontSize: 12.5, fontWeight: 700, color: colors.text,
          }}
        >
          {initials(customer.name)}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 700, color: colors.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {customer.name}
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: colors.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {customer.email}
          </div>
        </div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: colors.text, fontWeight: 600 }}>
          {customer.orderCount} order{customer.orderCount === 1 ? '' : 's'}
        </div>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: colors.muted, marginTop: 1 }}>
          R{customer.totalSpent.toLocaleString('en-ZA')} spent
        </div>
        <button
          onClick={() => onViewOrders(customer.email)}
          style={{ background: 'none', border: 'none', color: colors.gold, fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, cursor: 'pointer', padding: 0, marginTop: 4 }}
        >
          View orders →
        </button>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const { isOwner } = useUserRole();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [templateFilter, setTemplateFilter] = useState('all');
  const [nfcFilter, setNfcFilter] = useState('all');
  const [sortDir, setSortDir] = useState('newest');
  
  const [expandedId, setExpandedId] = useState(null);
  const [templateStats, setTemplateStats] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const live = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
          };
        });
        setOrders(live);
        setLoading(false);
      },
      (err) => {
        console.error('Failed to load orders:', err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'template_analytics'), (snap) => {
      setTemplateStats(snap.docs.map(d => d.data()).sort((a,b) => (b.opens || 0) - (a.opens || 0)));
    });
    return unsub;
  }, []);

  const advanceStatus = async (orderId, currentOrder) => {
    const flow = flowFor(currentOrder);
    const currentStatus = currentOrder.deliveryStatus || 'paid';
    const next = flow[currentStatus]?.next;
    if (!next) return;
    try {
      await updateOrderStatusFn({ orderId, status: next });
    } catch (err) {
      console.error('Failed to advance order status:', err);
    }
  };

  const setStatusManually = async (orderId, newStatus) => {
    try {
      await updateOrderStatusFn({ orderId, status: newStatus });
    } catch (err) {
      console.error('Failed to set order status:', err);
    }
  };

  const totalRevenue = useMemo(() => orders.reduce((sum, o) => sum + (o.total || 0), 0), [orders]);
  const deliveredCount = useMemo(
    () => orders.filter((o) => o.deliveryStatus === 'delivered' || o.deliveryStatus === 'dropped_off').length,
    [orders]
  );
  const inProgressCount = useMemo(() => orders.length - deliveredCount, [orders, deliveredCount]);

  const templates = useMemo(() => ['all', ...Array.from(new Set(orders.map((o) => o.template).filter(Boolean)))], [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = orders.filter((o) => {
      const customerName = `${o.shipping?.firstName || ''} ${o.shipping?.lastName || ''}`.toLowerCase();
      const customerEmail = (o.shipping?.email || '').toLowerCase();
      const accountEmail = (o.accountEmail || '').toLowerCase(); 
      
      const matchesSearch =
        !q ||
        (o.paystackReference || '').toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        customerName.includes(q) ||
        customerEmail.includes(q) ||
        accountEmail.includes(q) ||
        (o.template || '').toLowerCase().includes(q);
      
      const status = o.deliveryStatus || 'paid';
      const matchesStatus = statusFilter === 'all' || status === statusFilter;
      const matchesTemplate = templateFilter === 'all' || o.template === templateFilter;
      
      const hasNfc = o.nfc === true || Object.keys(o.textValues || {}).some(k => k.endsWith('-nfc-circle') && o.textValues[k]);
      const matchesNfc = 
        nfcFilter === 'all' ? true : 
        nfcFilter === 'nfc' ? hasNfc === true : 
        hasNfc === false;

      return matchesSearch && matchesStatus && matchesTemplate && matchesNfc;
    });
    
    list = [...list].sort((a, b) => {
      const at = a.createdAt?.getTime?.() || 0;
      const bt = b.createdAt?.getTime?.() || 0;
      return sortDir === 'newest' ? bt - at : at - bt;
    });
    return list;
  }, [orders, search, statusFilter, templateFilter, nfcFilter, sortDir]);

  const customers = useMemo(() => {
    const byEmail = new Map();
    orders.forEach((o) => {
      const email = o.accountEmail || o.shipping?.email; 
      if (!email) return;
      const name = `${o.shipping?.firstName || ''} ${o.shipping?.lastName || ''}`.trim() || 'Unknown';
      if (!byEmail.has(email)) {
        byEmail.set(email, { name, email, orderCount: 0, totalSpent: 0 });
      }
      const c = byEmail.get(email);
      c.orderCount += 1;
      c.totalSpent += o.total || 0;
    });
    return Array.from(byEmail.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }, [customers, search]);

  const handleViewOrders = (email) => {
    setActiveTab('orders');
    setSearch(email);
    setStatusFilter('all');
    setTemplateFilter('all');
    setNfcFilter('all');
  };

  if (loading) {
    return <div style={{ minHeight: '100vh', background: colors.bg }} />;
  }

  return (
    <div style={{ minHeight: '100vh', background: colors.bg }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,500;1,600&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        .mem-order-card:hover { box-shadow: 0 4px 18px rgba(26,23,20,0.06); }
        .mem-tab-btn { background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; }
        
        .admin-select {
          appearance: none;
          background-color: transparent;
          border: none;
          width: 100%;
          font-family: 'DM Sans', sans-serif;
          font-size: 13.5px;
          color: ${colors.text};
          cursor: pointer;
          outline: none;
        }

        .admin-divider { display: none; }
        @media (min-width: 768px) { .admin-divider { display: block; } }
      `}</style>

      <AdminNavBar />

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 32px 80px' }}>
        <div style={{ padding: '32px 0 10px' }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 32, color: colors.text, margin: 0 }}>
            Admin Panel
          </h1>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: colors.muted, margin: '8px 0 0' }}>
            Manage orders, track revenue, and keep every Mémoire moving.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginTop: 22 }}>
          {isOwner && <StatCard label="Total Revenue" value={`R${totalRevenue.toLocaleString('en-ZA')}`} />}
          <StatCard label="Total Orders" value={orders.length} />
          <StatCard label="In Progress" value={inProgressCount} />
          <StatCard label="Delivered" value={deliveredCount} />
        </div>

        <div style={{ display: 'flex', gap: 24, marginTop: 30, borderBottom: `1px solid ${colors.border}` }}>
          {[
            { key: 'orders', label: 'Orders', icon: Package },
            { key: 'customers', label: 'Customers', icon: Users },
            { key: 'templates', label: 'Templates', icon: LayoutTemplate },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                className="mem-tab-btn"
                onClick={() => setActiveTab(tab.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '0 0 12px',
                  borderBottom: active ? `2px solid ${colors.gold}` : '2px solid transparent',
                  color: active ? colors.text : colors.muted, fontSize: 14, fontWeight: 600,
                }}
              >
                <Icon size={15} /> {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 20, padding: '12px 16px', border: `1px solid ${colors.border}`, borderRadius: 12, background: colors.surface }}>
          <Search size={16} color={colors.muted} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={activeTab === 'orders' ? 'Search order ref, customer, or template…' : 'Search by name or email…'}
            style={{ border: 'none', background: 'none', width: '100%', fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: colors.text, outline: 'none' }}
          />
        </div>

        {activeTab === 'orders' && (
          <>
            <div style={{ display: 'flex', gap: 8, marginTop: 20, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
              <FilterChip label="All Statuses" active={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
              {ALL_STATUSES.map((s) => (
                <FilterChip key={s} label={ALL_STATUS_LABELS[s]?.label || s} active={statusFilter === s} onClick={() => setStatusFilter(s)} />
              ))}
            </div>

            <div style={{ 
              display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', 
              marginTop: 16, padding: '10px 16px', background: colors.surface, 
              border: `1px solid ${colors.border}`, borderRadius: 12 
            }}>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 200 }}>
                <LayoutTemplate size={16} color={colors.muted} />
                <select value={templateFilter} onChange={(e) => setTemplateFilter(e.target.value)} className="admin-select">
                  {templates.map((t) => (
                    <option key={t} value={t}>{t === 'all' ? 'All Templates' : t}</option>
                  ))}
                </select>
              </div>

              <div className="admin-divider" style={{ width: 1, height: 24, background: colors.border }} />

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 180 }}>
                <Filter size={16} color={colors.muted} />
                <select value={nfcFilter} onChange={(e) => setNfcFilter(e.target.value)} className="admin-select">
                  <option value="all">Any NFC Status</option>
                  <option value="nfc">With NFC Add-on Only</option>
                  <option value="no-nfc">Without NFC</option>
                </select>
              </div>

              <div className="admin-divider" style={{ width: 1, height: 24, background: colors.border }} />

              <button
                onClick={() => setSortDir((d) => (d === 'newest' ? 'oldest' : 'newest'))}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', 
                  borderRadius: 8, border: `1px solid ${colors.border}`, background: 'white', 
                  color: colors.text, fontFamily: "'DM Sans', sans-serif", fontSize: 13, 
                  fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' 
                }}
              >
                <ArrowUpDown size={14} color={colors.muted} /> 
                {sortDir === 'newest' ? 'Newest first' : 'Oldest first'}
              </button>
            </div>

            <div style={{ marginTop: 24 }}>
              {filteredOrders.length === 0 ? (
                <NoResults text={orders.length === 0 ? "No orders yet." : "No orders match these filters."} />
              ) : (
                filteredOrders.map((order) => (
                  <AdminOrderCard
                    key={order.id}
                    order={order}
                    expanded={expandedId === order.id}
                    onToggle={() => setExpandedId((prev) => (prev === order.id ? null : order.id))}
                    onAdvance={advanceStatus}
                    onManualSet={setStatusManually}
                    onPrint={(orderId) => navigate(`/admin/print/${orderId}`)}
                  />
                ))
              )}
            </div>
          </>
        )}

        {activeTab === 'customers' && (
          <div style={{ marginTop: 24 }}>
            {filteredCustomers.length === 0 ? (
              <NoResults text="No customers yet." />
            ) : (
              filteredCustomers.map((c) => <CustomerRow key={c.email} customer={c} onViewOrders={handleViewOrders} />)
            )}
          </div>
        )}
        
        {activeTab === 'templates' && (
          <div style={{ marginTop: 24 }}>
            {templateStats.length === 0 ? (
              <NoResults text="No template analytics yet." />
            ) : (
              templateStats.map(stat => (
                <div key={stat.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 20px', background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 14, marginBottom: 12 }}>
                  <span style={{ fontWeight: 600, color: colors.text, fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>{stat.name}</span>
                  <span style={{ color: colors.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{stat.opens || 0} opens</span>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  );
}