import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "../firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import { fetchAllTemplates } from "../data/templates";
import { Trash2 } from "lucide-react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html { scroll-behavior: smooth; background: #faf8f5; }
  body { background: #faf8f5 !important; color: #1a1714; font-family: 'DM Sans', sans-serif; -webkit-font-smoothing: antialiased; }

  .drafts-root { padding: 80px 48px; max-width: 1200px; margin: 0 auto; min-height: 100vh; }
  .drafts-header { margin-bottom: 48px; }
  .drafts-title { font-family: 'Playfair Display', serif; font-size: 40px; color: #1a1714; font-weight: 400; margin-bottom: 12px; }
  .drafts-subtitle { font-size: 15px; color: #8a8178; }

  .lp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 28px;
  }
  .lp-card {
    background: #ffffff;
    border: 1px solid #d6cfc7; border-radius: 4px;
    overflow: hidden; cursor: pointer;
    transition: transform 0.22s, box-shadow 0.22s;
    display: flex; flex-direction: column;
  }
  .lp-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 48px rgba(26,23,20,0.09);
  }

  .lp-cover {
    position: relative; aspect-ratio: 3/4;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 20px;
  }
  .lp-cover-top { display: flex; justify-content: space-between; align-items: flex-start; }
  .lp-vol {
    font-size: 9px; letter-spacing: 0.18em; text-transform: uppercase;
    color: rgba(255,255,255,0.7);
  }
  
  /* Wireframe Delete Button */
  .wireframe-delete {
    background: rgba(0,0,0,0.2);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    border: 1px solid rgba(255,255,255,0.4);
    color: white; border-radius: 50%; width: 34px; height: 34px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: all 0.2s ease;
  }
  .wireframe-delete:hover {
    background: rgba(192, 57, 43, 0.8); border-color: #c0392b; transform: scale(1.05);
  }

  .lp-cover-mid { flex: 1; }
  .lp-cat-tag {
    display: inline-block;
    border: 1px solid rgba(201,169,110,0.65);
    color: #c9a96e; font-size: 9px; letter-spacing: 0.16em;
    text-transform: uppercase; padding: 3px 9px; border-radius: 1px;
    margin-bottom: 10px;
  }
  .lp-name {
    font-family: 'Playfair Display', serif;
    font-size: 26px; font-weight: 700; color: white; line-height: 1.1;
  }
  .lp-edition {
    font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase;
    color: rgba(255,255,255,0.5); margin-top: 6px;
  }

  .lp-footer {
    padding: 20px;
    display: flex; flex-direction: column; gap: 6px;
    border-top: 1px solid #d6cfc7; flex: 1;
  }
  .lp-footer-name {
    font-size: 15px; font-weight: 600; color: #1a1714; margin-bottom: 8px;
  }
  .draft-meta {
    font-size: 11.5px; color: #8a8178; display: flex; justify-content: space-between; align-items: center;
  }
  .draft-meta strong { color: #1a1714; font-weight: 500; }
  
  .lp-preview-btn {
    display: block; width: calc(100% - 40px); margin: auto 20px 20px;
    padding: 12px; border-radius: 2px;
    border: 1px solid #d6cfc7; background: transparent;
    font-family: 'DM Sans', sans-serif; font-size: 12.5px; font-weight: 600;
    color: #8a8178; letter-spacing: 0.05em; text-transform: uppercase;
    cursor: pointer; transition: all 0.18s; text-align: center;
  }
  .lp-preview-btn:hover { border-color: #1a1714; background: #1a1714; color: white; }

  @media (max-width: 960px) {
    .drafts-root { padding: 40px 24px; }
    .lp-grid { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
  }
`;

// A draft stays while friends can still add to it, even past its own 7 days.
const draftExpiry = (draft) => {
  const times = [draft.expiresAt, draft.friendsUntil].filter(Boolean).map((t) => t.toMillis());
  return times.length ? new Date(Math.max(...times)) : null;
};

export default function CustomerDrafts() {
  const [drafts, setDrafts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) navigate("/");
    });
    return () => unsub();
  }, [navigate]);

  useEffect(() => {
    fetchAllTemplates().then(setTemplates);
  }, []);

  useEffect(() => {
    if (!user || templates.length === 0) return;
    const fetchDrafts = async () => {
      try {
        const q = query(collection(db, "drafts"), where("userId", "==", user.uid));
        const snap = await getDocs(q);
        const now = new Date();
        const validDrafts = [];

        snap.forEach((d) => {
          const data = d.data();
          const expiresAt = draftExpiry(data);
          
          // ── 7-DAY AUTO DELETE LOGIC ──
          if (expiresAt && expiresAt < now) {
            deleteDoc(doc(db, "drafts", d.id)).catch(() => console.log("Failed to clean up expired draft"));
          } else {
            validDrafts.push({ id: d.id, ...data });
          }
        });

        validDrafts.sort((a, b) => (b.updatedAt?.toMillis() || 0) - (a.updatedAt?.toMillis() || 0));
        setDrafts(validDrafts);
      } catch (err) {
        console.error("Failed to load drafts:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDrafts();
  }, [user, templates]);

  const handleDelete = async (draftId) => {
    if (!window.confirm("Are you sure you want to delete this draft permanently?")) return;
    setDrafts(prev => prev.filter(d => d.id !== draftId));
    try {
      await deleteDoc(doc(db, "drafts", draftId));
    } catch (err) {
      console.error(err);
    }
  };

  const formatTimeLeft = (expiresAt) => {
    if (!expiresAt) return "Unknown";
    const now = new Date();
    const diffMs = expiresAt - now;
    if (diffMs <= 0) return "Expired";
    
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h ${mins}m left`;
    return `${mins}m left`;
  };

  const formatDate = (dateObj) => {
    if (!dateObj) return "";
    return `${dateObj.toLocaleDateString()} at ${dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  if (loading) return <div style={{ padding: 80, textAlign: "center", fontFamily: "'DM Sans', sans-serif", color: "#8a8178" }}>Loading your drafts...</div>;

  return (
    <>
      <style>{css}</style>
      <div className="drafts-root">
        <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", color: "#8a8178", marginBottom: 32, fontSize: 13, display: "flex", gap: 6, alignItems: "center" }}>
          ← Back Home
        </button>
        
        <div className="drafts-header">
          <h1 className="drafts-title">My Drafts</h1>
          <p className="drafts-subtitle">Pick up right where you left off. Drafts automatically expire 7 days after your last edit.</p>
        </div>

        {drafts.length === 0 ? (
          <div style={{ padding: 60, background: "white", border: "1px solid #d6cfc7", borderRadius: 4, textAlign: "center" }}>
            <p style={{ color: "#8a8178", marginBottom: 24 }}>You don't have any saved drafts right now.</p>
            <button onClick={() => navigate("/#templates")} style={{ padding: "12px 28px", background: "#1a1714", color: "white", border: "none", borderRadius: 2, cursor: "pointer", fontWeight: 500, fontFamily: "'DM Sans', sans-serif" }}>
              Start a new magazine
            </button>
          </div>
        ) : (
          <div className="lp-grid">
            {drafts.map(draft => {
              const templateInfo = templates.find(t => t.id === draft.templateId);
              
              // Safely grab the first VALID photo the user uploaded, or fall back to template cover
              const validPhotos = Object.values(draft.photos || {}).filter(url => url && typeof url === 'string' && url.startsWith('http'));
              const coverImg = validPhotos.length > 0 ? validPhotos[0] : (templateInfo?.coverImg || "");
              
              const cat = templateInfo?.category || "Draft";
              const vol = templateInfo?.vol || "DRAFT EDITION";
              const edition = templateInfo?.edition || "IN PROGRESS";

              const editedDate = draft.updatedAt ? draft.updatedAt.toDate() : null;
              const expireDate = draftExpiry(draft);

              return (
                <div 
                  key={draft.id} 
                  className="lp-card" 
                  onClick={() => navigate("/personalise", { state: { draftId: draft.id, templateId: draft.templateId } })}
                >
                  <div 
                    className="lp-cover" 
                    style={{ 
                      backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.85) 100%), url("${coverImg}")`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  >
                    <div className="lp-cover-top">
                      <span className="lp-vol">{vol}</span>
                      <button 
                        className="wireframe-delete" 
                        title="Delete draft"
                        onClick={(e) => { e.stopPropagation(); handleDelete(draft.id); }}
                      >
                        <Trash2 size={16} strokeWidth={1.2} />
                      </button>
                    </div>
                    <div className="lp-cover-mid" />
                    <div className="lp-cover-bot">
                      <div className="lp-cat-tag">{cat}</div>
                      <div className="lp-name">{draft.templateName || "Untitled Draft"}</div>
                      <div className="lp-edition">{edition}</div>
                    </div>
                  </div>
                  
                  <div className="lp-footer">
                    <div className="lp-footer-name">Draft Details</div>
                    <div className="draft-meta">
                      <span>Edited:</span>
                      <strong>{formatDate(editedDate)}</strong>
                    </div>
                    <div className="draft-meta">
                      <span>Expires:</span>
                      <strong>{formatDate(expireDate)}</strong>
                    </div>
                    {draft.friendCount > 0 && (
                      <div className="draft-meta">
                        <span>From friends:</span>
                        <strong>{draft.friendCount} photo{draft.friendCount === 1 ? "" : "s"} or message{draft.friendCount === 1 ? "" : "s"}</strong>
                      </div>
                    )}
                    <div className="draft-meta" style={{ marginTop: 4 }}>
                      <span>Time left:</span>
                      <strong style={{ color: "#c0392b" }}>{formatTimeLeft(expireDate)}</strong>
                    </div>
                  </div>
                  
                  <button className="lp-preview-btn">
                    Continue Editing
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}