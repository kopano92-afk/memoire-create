import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, Send, ChevronDown, Zap, RotateCcw } from 'lucide-react';
import { auth, db } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, doc, setDoc, serverTimestamp, addDoc } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { isWithinBusinessHours, BUSINESS_HOURS_LABEL } from "../utils/businessHours";

function formatTime(ts) {
  if (!ts?.toDate) return '';
  return ts.toDate().toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
}

const QUICK_QUESTIONS = [
  { label: "Track my order", category: "Order Status", text: "Can you tell me the status of my order?" },
  { label: "Delivery options", category: "Shipping & Delivery", text: "What delivery options are available and how much do they cost?" },
  { label: "Printing timeline", category: "Printing & Quality", text: "How long does printing take?" },
  { label: "Payment help", category: "Billing & Payments", text: "I need help with a payment issue." },
];

const panelCss = `
  .memoire-chat-wrapper {
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 99999;
  }
  
  html.hero .memoire-chat-wrapper:not(.is-open), html.no-chat .memoire-chat-wrapper:not(.is-open) { display: none; }
  .memoire-chat-panel {
    width: 400px;
    height: 620px;
    border-radius: 4px;
    margin-bottom: 16px;
    background-color: #fff;
    box-shadow: 0 8px 30px rgba(0,0,0,0.15);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid #d6cfc7;
    font-family: var(--text);
  }

  @media (min-width: 900px) {
    .memoire-chat-panel {
      width: 44vw;
      max-width: 620px;
      min-width: 400px;
      height: 82vh;
      max-height: 780px;
    }
  }

  /* --- BULLETPROOF MOBILE CHAT CSS --- */
  @media (max-width: 640px) {
    .memoire-chat-wrapper.is-open {
      position: fixed !important;
      top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
      width: 100% !important;
      height: 100dvh !important; /* fallback until JS sets the exact px height */
      z-index: 999999 !important;
    }
    
    .memoire-chat-panel {
      width: 100% !important;
      height: 100% !important;
      max-height: 100% !important;
      border-radius: 0 !important;
      margin: 0 !important;
      border: none !important;
      display: flex;
      flex-direction: column;
    }

    /* Stop iOS from zooming in on inputs */
    .memoire-chat-panel input,
    .memoire-chat-panel textarea,
    .memoire-chat-panel select {
      font-size: 16px !important;
    }

    /* Respect the notch and home-indicator safe areas now that the panel is edge-to-edge */
    .memoire-chat-header {
      padding-top: calc(16px + env(safe-area-inset-top, 0px)) !important;
    }
    .memoire-chat-input-form {
      padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px)) !important;
    }
  }
`;

export default function CustomerChatWidget() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  const [user, setUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState([]);
  const [chatDoc, setChatDoc] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [showQuick, setShowQuick] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);
  const sendLockRef = useRef(false);

  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketData, setTicketData] = useState({ method: "email", contact: "", details: "" });
  const [ticketSubmitted, setTicketSubmitted] = useState(false);
  const [afterHoursPromptDismissed, setAfterHoursPromptDismissed] = useState(false);

  const [hasStartedChat, setHasStartedChat] = useState(false);
  const [showPreChatForm, setShowPreChatForm] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'Order Status',
    reason: ''
  });

  const functions = getFunctions();
  const sendChatMessage = httpsCallable(functions, 'sendChatMessage');

  const [isMobile, setIsMobile] = useState(false);
const [viewportHeight, setViewportHeight] = useState(null);

useEffect(() => {
  const mq = window.matchMedia("(max-width: 640px)");
  const update = () => setIsMobile(mq.matches);
  update();
  mq.addEventListener("change", update);
  return () => mq.removeEventListener("change", update);
}, []);

useEffect(() => {
  if (typeof window === "undefined" || !window.visualViewport) return;
  const vv = window.visualViewport;
  const handleResize = () => setViewportHeight(vv.height);
  vv.addEventListener("resize", handleResize);
  vv.addEventListener("scroll", handleResize);
  handleResize();
  return () => {
    vv.removeEventListener("resize", handleResize);
    vv.removeEventListener("scroll", handleResize);
  };
}, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setFormData((prev) => ({
          ...prev,
          name: currentUser.displayName || '',
          email: currentUser.email || ''
        }));
      } else {
        setIsOpen(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, 'chats', user.uid), (snap) => {
      setChatDoc(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, `chats/${user.uid}/messages`), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMessages(msgs);
      if (msgs.length > 0) setHasStartedChat(true);
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, hasStartedChat, showPreChatForm]);

  useEffect(() => {
    if (isOpen && hasStartedChat && !showPreChatForm) {
      inputRef.current?.focus();
    }
  }, [isOpen, hasStartedChat, showPreChatForm]);

  useEffect(() => {
    if (!showPreChatForm) {
      setAfterHoursPromptDismissed(false);
      setShowTicketForm(false);
      setTicketSubmitted(false);
    }
  }, [showPreChatForm]);

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    if (!user) return;

    setDoc(doc(db, 'chats', user.uid), { customerTyping: true }, { merge: true }).catch(console.error);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setDoc(doc(db, 'chats', user.uid), { customerTyping: false }, { merge: true }).catch(console.error);
    }, 2000);
  };

  const startChatWith = async (category, reasonText) => {
    if (!user || sendLockRef.current) return;
    sendLockRef.current = true;
    try {
      await setDoc(doc(db, "chats", user.uid), {
        customerName: formData.name || user.displayName || user.email?.split('@')[0] || "Customer",
        customerEmail: formData.email || user.email || "",
        category,
        status: "open",
        updatedAt: serverTimestamp(),
      }, { merge: true });

      await sendChatMessage({ text: reasonText.trim(), customerUid: user.uid, isAdmin: false });
      setHasStartedChat(true);
      setShowPreChatForm(false);
    } catch (error) {
      console.error("Failed to start chat:", error);
      alert("Failed to start chat. Please try again.");
    } finally {
      sendLockRef.current = false;
    }
  };

  const handleStartChat = async (e) => {
    e.preventDefault();
    if (!user || !formData.category || !formData.reason.trim()) return;
    await startChatWith(formData.category, formData.reason);
  };

  const handleQuickQuestion = async (q) => {
    if (hasStartedChat && !showPreChatForm) {
      try {
        await sendChatMessage({ text: q.text, customerUid: user.uid, isAdmin: false });
        setShowQuick(false);
      } catch (error) {
        console.error("Quick question send failed:", error);
      }
    } else {
      await startChatWith(q.category, q.text);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || sendLockRef.current) return;
    sendLockRef.current = true;

    const textToSend = newMessage.trim();
    setNewMessage("");
    setSending(true);

    try {
      await sendChatMessage({ text: textToSend, customerUid: user.uid, isAdmin: false });
      setDoc(doc(db, 'chats', user.uid), { customerTyping: false }, { merge: true }).catch(console.error);
    } catch (error) {
      console.error("Message send failed:", error);
      alert("Failed to send message. Please try again.");
      setNewMessage(textToSend);
    } finally {
      setSending(false);
      sendLockRef.current = false;
    }
  };

  if (!user || isAdminPage) return null;

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!ticketData.contact.trim() || !user) return;
    try {
      await addDoc(collection(db, "tickets"), {
        userId: user.uid,
        customerName: user.displayName || user.email?.split("@")[0] || "Customer",
        customerEmail: user.email || "",
        category: formData.category,
        preferredMethod: ticketData.method,
        contact: ticketData.contact.trim(),
        details: ticketData.details.trim(),
        status: "open",
        createdAt: serverTimestamp(),
      });
      setTicketSubmitted(true);
    } catch (error) {
      console.error("Failed to submit ticket:", error);
      alert("Failed to submit — please try again.");
    }
  };

  const hasUnread = chatDoc?.hasUnreadCustomer;
  const showingPreChat = !hasStartedChat || showPreChatForm;
  const afterHours = !isWithinBusinessHours();

  return (
    <div
  className={`memoire-chat-wrapper ${isOpen ? 'is-open' : ''}`}
  style={isOpen && isMobile && viewportHeight ? { height: `${viewportHeight}px` } : undefined}
>
      <style>{panelCss}</style>

      {isOpen && (
        <div className="memoire-chat-panel">
          <div className="memoire-chat-header" style={{
  backgroundColor: '#1a1714', color: '#faf8f5', padding: '16px 18px',
  display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0
}}>
            <div>
              <div style={{ fontFamily: 'var(--display)', fontWeight: 400, fontSize: 21, lineHeight: 1 }}>
                Mémoire Create Support
              </div>
              {hasStartedChat && !showingPreChat && (
                <div style={{ fontSize: 13.5, color: 'inherit', marginTop: 2 }}>
                  {chatDoc?.adminTyping ? 'Support is typing…' : `AI assistant replies instantly · ${BUSINESS_HOURS_LABEL}`}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {hasStartedChat && !showingPreChat && (
                <button
                  onClick={() => setShowPreChatForm(true)}
                  title="Start a new chat"
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13.5, opacity: 0.85 }}
                >
                  <RotateCcw size={13} /> New chat
                </button>
              )}
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
          </div>

          {showingPreChat ? (
            <div style={{ padding: 20, flex: 1, overflowY: 'auto', backgroundColor: '#fff' }}>
              {hasStartedChat && (
                <button
                  onClick={() => setShowPreChatForm(false)}
                  style={{ fontSize: 14, color: '#756c63', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 5 }}
                >
                  Back to previous conversation
                </button>
              )}
              <h3 style={{ margin: '0 0 4px 0', fontSize: 15, color: '#000' }}>How can we help you today?</h3>
              <p style={{ margin: '0 0 14px 0', fontSize: 14, color: '#756c63' }}>Tap a common question, or tell us more below.</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q.label}
                    onClick={() => handleQuickQuestion(q)}
                    style={{
                      fontSize: 14, padding: '7px 13px', borderRadius: 16,
                      border: '1px solid #d6cfc7', background: '#fff', color: '#000',
                      cursor: 'pointer', fontFamily: "var(--text)"
                    }}
                  >
                    {q.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleStartChat} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 14, color: '#756c63', marginBottom: 4 }}>Name</label>
                  <input
                    required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: 2, border: '1px solid #d6cfc7', outline: 'none', fontSize: 14, boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 14, color: '#756c63', marginBottom: 4 }}>Email</label>
                  <input
                    required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: 2, border: '1px solid #d6cfc7', outline: 'none', fontSize: 14, boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 14, color: '#756c63', marginBottom: 4 }}>What is this regarding?</label>
                  <div style={{ position: 'relative' }}>
                    <select
                      value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: 2, border: '1px solid #d6cfc7', outline: 'none', fontSize: 14, appearance: 'none', backgroundColor: '#fff', boxSizing: 'border-box' }}
                    >
                      <option value="Order Status">Order Status</option>
                      <option value="Printing & Quality">Printing & Quality</option>
                      <option value="Shipping & Delivery">Shipping & Delivery</option>
                      <option value="Billing & Payments">Billing & Payments</option>
                      <option value="Refund Request">Refund Request</option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown size={16} color="#444" style={{ position: 'absolute', right: 12, top: 12, pointerEvents: 'none' }} />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 14, color: '#756c63', marginBottom: 4 }}>
                    {formData.category === 'Other' ? 'Please provide a reason' : 'Additional Details'}
                  </label>
                  <textarea
                    required rows="3" value={formData.reason} onChange={e => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Type your message here..."
                    style={{ width: '100%', padding: '10px', borderRadius: 2, border: '1px solid #d6cfc7', outline: 'none', fontSize: 14, resize: 'none', boxSizing: 'border-box' }}
                  />
                </div>
                <button type="submit" style={{
                  backgroundColor: '#1a1714', color: '#faf8f5', border: 'none', padding: '12px',
                  borderRadius: 2, fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 8
                }}>
                  Start Chat
                </button>
              </form>
            </div>
          ) : (
            <>
              <div style={{ flex: 1, padding: 16, overflowY: 'auto', backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messages.map((msg) => {
                  const isMine = msg.senderId === user.uid;
                  return (
                    <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                      <div style={{
                        backgroundColor: msg.isSystem ? '#eee' : (isMine ? '#000' : '#fff'),
                        color: msg.isSystem ? '#000' : (isMine ? '#fff' : '#000'),
                        padding: '10px 14px', borderRadius: 16,
                        border: isMine ? 'none' : '1px solid #d6cfc7',
                        fontSize: 15.5, whiteSpace: 'pre-wrap'
                      }}>
                        {msg.isBot && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'inherit', marginBottom: 5, fontWeight: 600, letterSpacing: 0 }}>
                            <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor' }} />
                            AI assistant
                          </div>
                        )}
                        {msg.isAdmin && !msg.isBot && !msg.isSystem && msg.senderName && (
                          <div style={{ fontSize: 13, color: 'inherit', marginBottom: 5, fontWeight: 600, letterSpacing: 0 }}>{msg.senderName}</div>
                        )}
                        {msg.text}
                      </div>
                      {msg.createdAt && (
                        <span style={{ fontSize: 13, color: '#555', marginTop: 3, alignSelf: isMine ? 'flex-end' : 'flex-start' }}>
                          {formatTime(msg.createdAt)}
                        </span>
                      )}
                    </div>
                  );
                })}

                {chatDoc?.adminTyping && (
                  <div style={{ alignSelf: 'flex-start', color: '#756c63', fontSize: 14, fontStyle: 'italic', padding: '0 4px' }}>
                    Support is typing…
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {afterHours && !ticketSubmitted && !afterHoursPromptDismissed && (
                <div style={{ padding: '14px 16px', borderTop: `1px solid #d6cfc7`, background: '#f3f3f3' }}>
                  {!showTicketForm ? (
                    <>
                      <p style={{ margin: '0 0 10px', fontSize: 15, color: '#000', lineHeight: 1.5 }}>
                        Our human team is offline right now ({BUSINESS_HOURS_LABEL}). Our AI can keep helping, or you can log a ticket and a real person will get back to you.
                      </p>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={() => setShowTicketForm(true)}
                          style={{ flex: 1, padding: '9px 0', borderRadius: 2, border: 'none', background: '#1a1714', color: 'var(--g)', fontSize: 14.5, fontWeight: 600, cursor: 'pointer' }}
                        >
                          Yes, log a ticket
                        </button>
                        <button
                          onClick={() => setAfterHoursPromptDismissed(true)}
                          style={{ flex: 1, padding: '9px 0', borderRadius: 2, border: '1px solid #d6cfc7', background: 'transparent', color: '#756c63', fontSize: 14.5, fontWeight: 600, cursor: 'pointer' }}
                        >
                          No, continue with AI
                        </button>
                      </div>
                    </>
                  ) : (
                    <form onSubmit={handleSubmitTicket} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontSize: 14, color: '#000', fontWeight: 600 }}>We'll get back to you when we open</div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {['email', 'call'].map((m) => (
                          <button
                            type="button"
                            key={m}
                            onClick={() => setTicketData((t) => ({ ...t, method: m }))}
                            style={{
                              fontSize: 14, padding: '5px 12px', borderRadius: 14, textTransform: 'capitalize',
                              border: ticketData.method === m ? 'none' : '1px solid #d6cfc7',
                              background: ticketData.method === m ? '#000' : 'white',
                              color: ticketData.method === m ? 'white' : '#444', cursor: 'pointer',
                            }}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                      <input
                        required
                        type={ticketData.method === 'email' ? 'email' : 'tel'}
                        placeholder={ticketData.method === 'email' ? 'you@example.com' : '082 000 0000'}
                        value={ticketData.contact}
                        onChange={(e) => setTicketData((t) => ({ ...t, contact: e.target.value }))}
                        style={{ padding: '9px 12px', borderRadius: 2, border: '1px solid #d6cfc7', fontSize: 15, outline: 'none' }}
                      />
                      <textarea
                        rows={2}
                        placeholder="What do you need help with?"
                        value={ticketData.details}
                        onChange={(e) => setTicketData((t) => ({ ...t, details: e.target.value }))}
                        style={{ padding: '9px 12px', borderRadius: 2, border: '1px solid #d6cfc7', fontSize: 15, outline: 'none', resize: 'none' }}
                      />
                      <button type="submit" style={{ padding: '9px 0', borderRadius: 2, border: 'none', background: '#1a1714', color: 'white', fontSize: 14.5, fontWeight: 600, cursor: 'pointer' }}>
                        Submit request
                      </button>
                    </form>
                  )}
                </div>
              )}

              {ticketSubmitted && (
                <div style={{ padding: '10px 16px', borderTop: `1px solid #d6cfc7`, background: '#eaf4ed', fontSize: 14, color: '#4a8f5f', textAlign: 'center' }}>
                  Got it. We'll reach out by {ticketData.method} when we're back online.
                </div>
              )}

              {showQuick && (
                <div style={{ padding: '10px 14px', borderTop: '1px solid #d6cfc7', background: '#fff', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q.label}
                      onClick={() => handleQuickQuestion(q)}
                      style={{ fontSize: 14, padding: '6px 12px', borderRadius: 16, border: '1px solid #d6cfc7', background: 'white', color: '#000', cursor: 'pointer' }}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              )}

              <form className="memoire-chat-input-form" onSubmit={handleSend} style={{ display: 'flex', padding: 12, borderTop: '1px solid #d6cfc7', backgroundColor: '#fff', gap: 8, flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => setShowQuick((s) => !s)}
                  title="Quick questions"
                  style={{ background: showQuick ? '#eee' : 'transparent', border: '1px solid #d6cfc7', borderRadius: 8, width: 38, flexShrink: 0, cursor: 'pointer', color: '#756c63', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Zap size={15} />
                </button>
                <input
                  ref={inputRef}
                  type="text" value={newMessage} onChange={handleTyping}
                  placeholder="Type a message..."
                  disabled={sending}
                  style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14, opacity: sending ? 0.6 : 1 }}
                />
                <button type="submit" disabled={!newMessage.trim() || sending} style={{
                  background: 'none', border: 'none', color: newMessage.trim() && !sending ? '#1a1714' : '#777',
                  cursor: newMessage.trim() && !sending ? 'pointer' : 'not-allowed', flexShrink: 0
                }}>
                  <Send size={20} />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            backgroundColor: '#1a1714', color: '#c9a96e', border: 'none',
            width: 56, height: 56, borderRadius: '50%', cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex',
            justifyContent: 'center', alignItems: 'center', position: 'relative'
          }}
        >
          <MessageCircle size={26} strokeWidth={1.75} />
          {hasUnread && (
            <span style={{
              position: 'absolute', top: 2, right: 2, width: 12, height: 12,
              borderRadius: '50%', background: '#c0392b', border: '2px solid #fff'
            }} />
          )}
        </button>
      )}
    </div>
  );
}