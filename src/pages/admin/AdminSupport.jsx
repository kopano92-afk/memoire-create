import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AdminNavBar from '../../components/AdminNavBar';
import AdminHead from '../../components/AdminHead';
import './support.css';
import { db, auth } from '../../firebase/config';
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc, serverTimestamp, deleteField } from 'firebase/firestore';
import { Send, MessageCircle, Search, CheckCircle2, RotateCcw, Zap } from 'lucide-react';
import { getFunctions, httpsCallable } from 'firebase/functions';

function formatTime(ts) {
  if (!ts?.toDate) return '';
  return ts.toDate().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
}

const CANNED_REPLIES = [
  { label: "Delay apology", text: "We're sorry for the delay — your order is currently being prioritised and we'll update you as soon as it moves." },
  { label: "Printing timeline", text: "Printing takes 1–2 business days after your order is placed, before it moves into delivery." },
  { label: "Delivery options", text: "We offer Door-to-Door (Economy R120, Express R200) or pickup via Courier Guy locker / Pargo (R60)." },
  { label: "Ask for order ref", text: "Could you share your order reference number so I can look into this for you?" },
  { label: "Closing", text: "Glad we could help! Feel free to reach out any time if you have more questions." },
];

export default function AdminSupport() {
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") === "tickets" ? "tickets" : "open"); // "open" | "resolved"
  const [showCanned, setShowCanned] = useState(false);
  const [dbError, setDbError] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const sendLockRef = useRef(false);

  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [problem, setProblem] = useState('');
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const functions = getFunctions();
  const sendChatMessage = httpsCallable(functions, 'sendChatMessage');

  // 1. Chat list
  useEffect(() => {
    const q = query(collection(db, 'chats'));
    const unsub = onSnapshot(q, (snapshot) => {
      const chatList = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      chatList.sort((a, b) => (b.updatedAt?.toMillis() || 0) - (a.updatedAt?.toMillis() || 0));
      setChats(chatList);
      setDbError(null);
    }, (error) => {
      console.error("Firebase Error:", error);
      setDbError(error.message);
    });
    return unsub;
  }, []);

  // 1b. Tickets
  useEffect(() => {
    const q = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setTickets(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    }, (error) => {
      console.error("Ticket fetch error:", error);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!selectedTicket) return;
    const updated = tickets.find((t) => t.id === selectedTicket.id);
    if (updated) setSelectedTicket(updated);
  }, [tickets]);

  useEffect(() => {
    if (!selectedChat) return;
    const updated = chats.find((c) => c.id === selectedChat.id);
    if (updated) setSelectedChat(updated);
  }, [chats]);

  // 2. Messages for selected chat
  useEffect(() => {
    if (!selectedChat) return;
    const q = query(collection(db, `chats/${selectedChat.id}/messages`));
    const unsub = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      msgs.sort((a, b) => (a.createdAt?.toMillis() || 0) - (b.createdAt?.toMillis() || 0));
      setMessages(msgs);
    }, (error) => {
      console.error("Message Fetch Error:", error);
    });

    if (selectedChat.hasUnreadAdmin) {
      updateDoc(doc(db, 'chats', selectedChat.id), { hasUnreadAdmin: false }).catch(console.error);
    }

    return unsub;
  }, [selectedChat?.id]);

  // 3. Customer orders for right panel
  useEffect(() => {
    if (!selectedChat) {
      setCustomerOrders([]);
      return;
    }
    setLoadingOrders(true);
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', selectedChat.id),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snapshot) => {
      setCustomerOrders(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoadingOrders(false);
    }, (error) => {
      console.error("Error fetching customer orders:", error);
      setLoadingOrders(false);
    });
    return unsub;
  }, [selectedChat?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTyping = (e) => {
    setReplyText(e.target.value);
    if (!selectedChat) return;

    updateDoc(doc(db, 'chats', selectedChat.id), { adminTyping: true }).catch(console.error);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      updateDoc(doc(db, 'chats', selectedChat.id), { adminTyping: false }).catch(console.error);
    }, 2000);
  };

  const doSend = async (text) => {
    if (!text.trim() || !selectedChat || sendLockRef.current) return;
    sendLockRef.current = true;
    setSending(true);
    setProblem('');
    try {
      await sendChatMessage({ text: text.trim(), customerUid: selectedChat.id, isAdmin: true });
      updateDoc(doc(db, 'chats', selectedChat.id), { adminTyping: false }).catch(console.error);
    } catch (error) {
      console.error("Admin reply failed:", error);
      setProblem("Your reply was not sent. Check your internet and try again.");
      throw error;
    } finally {
      setSending(false);
      sendLockRef.current = false;
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    const textToSend = replyText;
    setReplyText("");
    try {
      await doSend(textToSend);
    } catch {
      setReplyText(textToSend);
    }
  };

  const handleCannedReply = async (text) => {
    setShowCanned(false);
    try {
      await doSend(text);
    } catch {
      // error already alerted in doSend
    }
  };

  const handleResolve = async () => {
    if (!selectedChat) return;
    try {
      await updateDoc(doc(db, 'chats', selectedChat.id), {
        status: 'resolved',
        resolvedAt: serverTimestamp(),
        resolvedBy: auth.currentUser?.uid || null,
        resolvedByEmail: auth.currentUser?.email || null,
        autoClosed: false,
      });
    } catch (err) {
      console.error("Failed to resolve chat:", err);
      setProblem("That was not saved. Check your internet and try again.");
    }
  };

  const handleReopen = async () => {
    if (!selectedChat) return;
    try {
      await updateDoc(doc(db, 'chats', selectedChat.id), { status: 'open', resolvedAt: deleteField() });
    } catch (err) {
      console.error("Failed to reopen chat:", err);
      setProblem("That was not saved. Check your internet and try again.");
    }
  };

  const handleAssignToMe = async () => {
    if (!selectedChat) return;
    try {
      await updateDoc(doc(db, 'chats', selectedChat.id), {
        assignedTo: auth.currentUser.uid,
        assignedToEmail: auth.currentUser.email,
      });
    } catch (err) {
      console.error("Failed to assign chat:", err);
      setProblem("That was not saved. Check your internet and try again.");
    }
  };

  const handleUpdateCategory = async (newCategory) => {
    if (!selectedChat) return;
    try {
      await updateDoc(doc(db, 'chats', selectedChat.id), { category: newCategory });
    } catch (err) {
      console.error("Failed to update category:", err);
      setProblem("That was not saved. Check your internet and try again.");
    }
  };

  const handleResolveTicket = async () => {
    if (!selectedTicket) return;
    try {
      await updateDoc(doc(db, 'tickets', selectedTicket.id), { status: 'resolved', resolvedAt: serverTimestamp() });
    } catch (err) {
      console.error("Failed to resolve ticket:", err);
      setProblem("That was not saved. Check your internet and try again.");
    }
  };

  const handleReopenTicket = async () => {
    if (!selectedTicket) return;
    try {
      await updateDoc(doc(db, 'tickets', selectedTicket.id), { status: 'open', resolvedAt: deleteField() });
    } catch (err) {
      console.error("Failed to reopen ticket:", err);
      setProblem("That was not saved. Check your internet and try again.");
    }
  };

  const chatsInTab = chats.filter((c) => (tab === "open" ? (c.status || "open") !== "resolved" : c.status === "resolved"));

  const filteredChats = chatsInTab.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (c.customerName || '').toLowerCase().includes(q) || (c.customerEmail || '').toLowerCase().includes(q);
  });

  const unreadCount = chats.filter((c) => c.hasUnreadAdmin && (c.status || "open") !== "resolved").length;
  const isResolved = selectedChat?.status === "resolved";

  const openTicketCount = tickets.filter((t) => (t.status || "open") !== "resolved").length;
  const filteredTickets = tickets.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (t.customerName || '').toLowerCase().includes(q) || (t.customerEmail || '').toLowerCase().includes(q);
  });

  return (
    <div style={{ minHeight: '100vh', background: '#faf8f5' }}>
    <AdminNavBar />
    <div className="as" style={{ padding: '44px max(16px, 4.4vw) 60px', fontFamily: "'DM Sans', sans-serif" }}>
      <AdminHead title="Your" gold="messages" help="Answer chats and tickets. Customers see your answer straight away.">
        {unreadCount > 0 && <p>{unreadCount} unread</p>}
      </AdminHead>
      {problem && <p role="alert" style={{ margin: '0 0 16px', color: '#b3301e', fontSize: 15 }}>{problem}</p>}

      <div className={`as-cols ${selectedChat || selectedTicket ? 'open' : ''}`} style={{ display: 'flex', height: '75vh', backgroundColor: '#fff', borderRadius: 2, border: '1px solid #d6cfc7', overflow: 'hidden' }}>

        {/* --- COLUMN 1: CHAT LIST --- */}
        <div className="as-list" style={{ width: 300, borderRight: '1px solid #d6cfc7', backgroundColor: '#faf8f5', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e8e3dc', background: '#fff' }}>
            {['open', 'resolved', 'tickets'].map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setSelectedChat(null); setSelectedTicket(null); }}
                style={{
                  flex: 1, padding: '10px 0', border: 'none', background: 'none', cursor: 'pointer',
                  fontSize: 13.5, fontWeight: 500, textTransform: 'capitalize',
                  color: tab === t ? '#1a1714' : '#a39a8f',
                  borderBottom: tab === t ? '2px solid #c9a96e' : '2px solid transparent',
                }}
              >
                {t}{t === 'tickets' && openTicketCount > 0 ? ` (${openTicketCount})` : ''}
              </button>
            ))}
          </div>

          <div style={{ padding: 12, borderBottom: '1px solid #e8e3dc', display: 'flex', alignItems: 'center', gap: 8, background: '#fff' }}>
            <Search size={14} color="#8a8178" />
            <input
              value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer…"
              style={{ border: 'none', outline: 'none', fontSize: 14, width: '100%', fontFamily: "'DM Sans', sans-serif" }}
            />
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>
            {dbError && (
              <div style={{ padding: 16, backgroundColor: '#fbe9e7', color: '#d32f2f', fontSize: 14, borderBottom: '1px solid #ffcdd2' }}>
                <b>Database Error:</b> {dbError}
              </div>
            )}

            {tab === 'tickets' ? (
              filteredTickets.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: '#756c63', fontSize: 15 }}>
                  No tickets yet.
                </div>
              ) : (
                filteredTickets.map(ticket => (
                  <div
                    key={ticket.id}
                    onClick={() => setSelectedTicket(ticket)}
                    style={{
                      padding: 16, borderBottom: '1px solid #e8e3dc', cursor: 'pointer',
                      backgroundColor: selectedTicket?.id === ticket.id ? '#fff' : 'transparent',
                      borderLeft: selectedTicket?.id === ticket.id ? '4px solid #c9a96e' : '4px solid transparent'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 500, color: '#1a1714', fontSize: 15 }}>
                        {ticket.customerName || "Customer"}
                      </span>
                      <span style={{
                        fontSize: 10.5, fontWeight: 500, padding: '2px 8px', borderRadius: 2,
                        color: ticket.status === 'resolved' ? '#4a8f5f' : '#c9a96e',
                        background: ticket.status === 'resolved' ? 'rgba(74,143,95,0.12)' : 'rgba(201,169,110,0.14)',
                      }}>
                        {ticket.status === 'resolved' ? 'Resolved' : 'Open'}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, marginBottom: 2, display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{ color: ticket.category === 'Refund Request' ? '#c0392b' : '#a39a8f', fontWeight: ticket.category === 'Refund Request' ? 700 : 400 }}>
                        {ticket.category || 'General Support'}
                      </span>
                      <span style={{ color: '#a39a8f' }}>· Prefers {ticket.preferredMethod || 'email'}</span>
                    </div>
                    <div style={{ fontSize: 14, color: '#756c63', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ticket.details || '—'}
                    </div>
                  </div>
                ))
              )
            ) : (
              !dbError && filteredChats.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: '#756c63', fontSize: 15 }}>
                  {chatsInTab.length === 0 ? `No ${tab} chats.` : 'No matches.'}
                </div>
              ) : (
                filteredChats.map(chat => (
                  <div
                    key={chat.id}
                    onClick={() => setSelectedChat(chat)}
                    style={{
                      padding: 16, borderBottom: '1px solid #e8e3dc', cursor: 'pointer',
                      backgroundColor: selectedChat?.id === chat.id ? '#fff' : 'transparent',
                      borderLeft: selectedChat?.id === chat.id ? '4px solid #c9a96e' : '4px solid transparent'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontWeight: 500, color: '#1a1714', fontSize: 15 }}>
                        {chat.customerName || "Customer"}
                      </span>
                      {chat.hasUnreadAdmin && (
                        <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#c9a96e', flexShrink: 0 }} />
                      )}
                    </div>
                    <div style={{ fontSize: 13, marginBottom: 2, display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{ color: chat.category === 'Refund Request' ? '#c0392b' : '#a39a8f', fontWeight: chat.category === 'Refund Request' ? 700 : 400 }}>
                        {chat.category || 'General Support'}
                      </span>
                      {chat.assignedToEmail && <span style={{ color: '#c9a96e' }}>· {chat.assignedToEmail.split('@')[0]}</span>}
                    </div>
                    <div style={{ fontSize: 14, color: '#756c63', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {chat.customerTyping ? <span style={{ fontStyle: 'italic', color: '#c9a96e' }}>Typing…</span> : (chat.lastMessage || '—')}
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        </div>

        {/* --- COLUMN 2: MESSAGES / TICKET DETAIL --- */}
        <div className="as-talk" style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#fff', borderRight: '1px solid #d6cfc7' }}>
          <button type="button" className="as-back" onClick={() => { setSelectedChat(null); setSelectedTicket(null); }}>← All messages</button>
          {tab === 'tickets' ? (
            !selectedTicket ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#756c63' }}>
                <MessageCircle size={40} color="#d6cfc7" style={{ marginBottom: 12 }} />
                <p>Select a ticket to view details.</p>
              </div>
            ) : (
              <div style={{ padding: 32, overflowY: 'auto', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                  <div>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: '#1a1714', margin: '0 0 4px' }}>
                      {selectedTicket.customerName || "Customer"}
                    </h2>
                    <span style={{
                      fontSize: 12.5, fontWeight: 500, padding: '3px 10px', borderRadius: 2,
                      color: selectedTicket.status === 'resolved' ? '#4a8f5f' : '#c9a96e',
                      background: selectedTicket.status === 'resolved' ? 'rgba(74,143,95,0.12)' : 'rgba(201,169,110,0.14)',
                    }}>
                      {selectedTicket.status === 'resolved' ? 'Resolved' : 'Open'}
                    </span>
                  </div>
                  {selectedTicket.status === 'resolved' ? (
                    <button onClick={handleReopenTicket} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, color: '#c9a96e', background: 'transparent', border: '1px solid #c9a96e', borderRadius: 2, padding: '6px 12px', cursor: 'pointer' }}>
                      <RotateCcw size={12} /> Reopen
                    </button>
                  ) : (
                    <button onClick={handleResolveTicket} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, color: 'white', background: '#4a8f5f', border: 'none', borderRadius: 2, padding: '6px 12px', cursor: 'pointer' }}>
                      <CheckCircle2 size={12} /> Mark handled
                    </button>
                  )}
                </div>

                <div style={{ background: '#faf8f5', border: '1px solid #e8e3dc', borderRadius: 2, padding: 20, marginBottom: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: '#a39a8f', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                    Category: <span style={{ color: selectedTicket.category === 'Refund Request' ? '#c0392b' : '#1a1714' }}>{selectedTicket.category || 'General Support'}</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: '#a39a8f', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                    Contact preference: {selectedTicket.preferredMethod || 'email'}
                  </div>
                  <p style={{ margin: '0 0 6px', fontSize: 15, color: '#1a1714' }}><strong>Email:</strong> {selectedTicket.customerEmail || '—'}</p>
                  <p style={{ margin: 0, fontSize: 15, color: '#1a1714' }}><strong>Contact:</strong> {selectedTicket.contact || '—'}</p>
                </div>

                <div style={{ fontSize: 12, fontWeight: 500, color: '#a39a8f', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                  Message
                </div>
                <div style={{ background: '#faf8f5', border: '1px solid #e8e3dc', borderRadius: 2, padding: 20, fontSize: 15, color: '#1a1714', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {selectedTicket.details || 'No details provided.'}
                </div>

                {selectedTicket.createdAt?.toDate && (
                  <p style={{ fontSize: 12.5, color: '#a39a8f', marginTop: 16 }}>
                    Submitted {selectedTicket.createdAt.toDate().toLocaleString('en-ZA')}
                  </p>
                )}
              </div>
            )
          ) : !selectedChat ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#756c63' }}>
              <MessageCircle size={40} color="#d6cfc7" style={{ marginBottom: 12 }} />
              <p>Select a conversation to start chatting.</p>
            </div>
          ) : (
            <>
              <div style={{ padding: '14px 24px', borderBottom: '1px solid #d6cfc7', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: '#1a1714', color: '#c9a96e', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', flexShrink: 0 }}>
                  {(selectedChat.customerName || "C").charAt(0).toUpperCase()}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 130px', minWidth: 0 }}>
                  <span style={{ fontWeight: 500, fontSize: 16 }}>{selectedChat.customerName || "Customer"}</span>
                  <span style={{ fontSize: 13, color: selectedChat.customerTyping ? '#c9a96e' : '#8a8178' }}>
                    {selectedChat.customerTyping ? 'Typing…' : (selectedChat.category || "General Support")}
                  </span>
                </div>

                <select
                  value={selectedChat.category || "General Support"}
                  onChange={(e) => handleUpdateCategory(e.target.value)}
                  style={{
                    fontSize: 12.5, fontWeight: 500, color: '#1a1714', background: '#f2ede7',
                    border: '1px solid #d6cfc7', borderRadius: 2, padding: '5px 12px',
                    cursor: 'pointer', outline: 'none'
                  }}
                >
                  <option value="General Support">General Support</option>
                  <option value="Delivery Delay">Delivery Delay</option>
                  <option value="Print Quality">Print Quality</option>
                  <option value="Payment Issue">Payment Issue</option>
                  <option value="Refund Request">Refund Request</option>
                  <option value="NFC Setup">NFC Setup</option>
                </select>

                {!selectedChat.assignedTo && (
                  <button onClick={handleAssignToMe} style={{ fontSize: 12.5, fontWeight: 500, color: '#1a1714', background: '#f2ede7', border: '1px solid #d6cfc7', borderRadius: 2, padding: '6px 12px', cursor: 'pointer' }}>
                    Assign to me
                  </button>
                )}

                {isResolved ? (
                  <button onClick={handleReopen} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, color: '#c9a96e', background: 'transparent', border: '1px solid #c9a96e', borderRadius: 2, padding: '6px 12px', cursor: 'pointer' }}>
                    <RotateCcw size={12} /> Reopen
                  </button>
                ) : (
                  <button onClick={handleResolve} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 500, color: 'white', background: '#4a8f5f', border: 'none', borderRadius: 2, padding: '6px 12px', cursor: 'pointer' }}>
                    <CheckCircle2 size={12} /> Resolve
                  </button>
                )}
              </div>

              {isResolved && (
                <div style={{ background: '#eaf4ed', color: '#4a8f5f', fontSize: 13, padding: '8px 24px', textAlign: 'center' }}>
                  {selectedChat.autoClosed
                    ? "Auto-resolved after 30 minutes of inactivity. It'll reopen automatically if the customer replies."
                    : "This conversation is resolved. It'll reopen automatically if the customer replies."}
                </div>
              )}

              <div style={{ flex: 1, padding: 24, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, backgroundColor: '#faf8f5' }}>
                {messages.map(msg => (
                  <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignSelf: msg.isAdmin ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                    <div style={{
                      backgroundColor: msg.isSystem ? '#e8e3dc' : (msg.isAdmin ? '#1a1714' : '#fff'),
                      color: msg.isSystem ? '#1a1714' : (msg.isAdmin ? '#fff' : '#1a1714'),
                      border: msg.isAdmin || msg.isSystem ? 'none' : '1px solid #d6cfc7',
                      padding: '12px 16px', borderRadius: 2, fontSize: 15,
                      whiteSpace: 'pre-wrap'
                    }}>
                      {msg.isBot && <div style={{ fontSize: 10, color: '#c9a96e', marginBottom: 4, fontWeight: 500, letterSpacing: '0.05em' }}>AI ASSISTANT</div>}
                      {msg.isAdmin && !msg.isBot && !msg.isSystem && msg.senderName && (
                        <div style={{ fontSize: 10, color: '#c9a96e', marginBottom: 4, fontWeight: 500, letterSpacing: '0.05em' }}>{msg.senderName.toUpperCase()}</div>
                      )}
                      {msg.text}
                    </div>
                    {msg.createdAt && (
                      <span style={{ fontSize: 10.5, color: '#a39a8f', marginTop: 3, alignSelf: msg.isAdmin ? 'flex-end' : 'flex-start' }}>
                        {formatTime(msg.createdAt)}
                      </span>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {showCanned && (
                <div style={{ padding: '10px 16px', borderTop: '1px solid #d6cfc7', background: '#faf8f5', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {CANNED_REPLIES.map((c) => (
                    <button
                      key={c.label}
                      onClick={() => handleCannedReply(c.text)}
                      style={{ fontSize: 12.5, padding: '6px 12px', borderRadius: 2, border: '1px solid #d6cfc7', background: 'white', color: '#1a1714', cursor: 'pointer' }}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={handleReply} style={{ padding: 16, borderTop: '1px solid #d6cfc7', backgroundColor: '#fff', display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setShowCanned((s) => !s)}
                  title="Canned replies"
                  style={{ background: showCanned ? '#f2ede7' : 'transparent', border: '1px solid #d6cfc7', borderRadius: 2, width: 42, cursor: 'pointer', color: '#756c63', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Zap size={16} />
                </button>
                <input
                  type="text"
                  value={replyText}
                  onChange={handleTyping}
                  disabled={sending}
                  placeholder={`Reply to ${selectedChat.customerName || "Customer"}...`}
                  style={{ flex: 1, padding: '12px 16px', borderRadius: 2, border: '1px solid #d6cfc7', outline: 'none', fontSize: 15, fontFamily: "'DM Sans', sans-serif", opacity: sending ? 0.6 : 1 }}
                />
                <button type="submit" disabled={!replyText.trim() || sending} style={{
                  backgroundColor: replyText.trim() && !sending ? '#c9a96e' : '#e8e3dc', color: '#fff',
                  border: 'none', borderRadius: 2, padding: '0 20px', cursor: replyText.trim() && !sending ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500
                }}>
                  Send <Send size={15} />
                </button>
              </form>
            </>
          )}
        </div>

        {/* --- COLUMN 3: ORDER CONTEXT --- */}
        {tab !== 'tickets' && selectedChat && (
          <div className="as-orders" style={{ width: 320, backgroundColor: '#faf8f5', overflowY: 'auto', padding: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 500, color: '#1a1714', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Customer Details
            </h3>
            <div style={{ marginBottom: 24, fontSize: 14, color: '#756c63', background: '#fff', border: '1px solid #e8e3dc', borderRadius: 2, padding: 14 }}>
              <p style={{ margin: '0 0 6px 0' }}><strong style={{ color: '#1a1714' }}>Name:</strong> {selectedChat.customerName || '—'}</p>
              <p style={{ margin: 0 }}><strong style={{ color: '#1a1714' }}>Email:</strong> {selectedChat.customerEmail || 'Not provided'}</p>
            </div>

            <h3 style={{ fontSize: 13, fontWeight: 500, color: '#1a1714', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Recent Orders
            </h3>

            {loadingOrders ? (
              <div style={{ fontSize: 14, color: '#756c63' }}>Loading orders…</div>
            ) : customerOrders.length === 0 ? (
              <div style={{ fontSize: 14, color: '#756c63', padding: 12, backgroundColor: '#fff', borderRadius: 2, border: '1px solid #e8e3dc' }}>
                No orders found for this customer.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {customerOrders.map(order => (
                  <div key={order.id} style={{ backgroundColor: '#fff', padding: 14, borderRadius: 2, border: '1px solid #e8e3dc' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                      <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 14.5, color: '#1a1714' }}>
                        {order.template || 'Custom Magazine'}
                      </span>
                      <span style={{
                        fontSize: 12, fontWeight: 500,
                        color: (order.deliveryStatus === 'delivered' || order.deliveryStatus === 'dropped_off') ? '#2e7d32' 
                             : (order.deliveryStatus === 'refund_requested' || order.deliveryStatus === 'cancelled') ? '#c0392b' 
                             : '#c9a96e'
                      }}>
                        {order.deliveryStatus === 'refund_requested' ? 'Refund Req.' : (order.deliveryStatus || 'Pending')}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: '#756c63', display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>{order.paystackReference || order.id.slice(0, 8).toUpperCase()}</span>
                      <span style={{ fontWeight: 500, color: '#1a1714' }}>R{order.total ?? '0.00'}</span>
                    </div>
                    <button
                      onClick={() => navigate(`/admin/print/${order.id}`)}
                      style={{ width: '100%', padding: '6px 0', fontSize: 12.5, fontWeight: 500, color: '#1a1714', background: 'transparent', border: '1px solid #d6cfc7', borderRadius: 2, cursor: 'pointer' }}
                    >
                      View & Print →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    </div>
  );
}