import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, updateDoc, doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import { Trash2, Eye, EyeOff } from "lucide-react";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [showReviews, setShowReviews] = useState(true);
  const [loading, setLoading] = useState(true);
  
  const [newName, setNewName] = useState("");
  const [newText, setNewText] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const configSnap = await getDoc(doc(db, "settings", "reviews_config"));
      if (configSnap.exists()) {
        setShowReviews(configSnap.data().showReviews !== false);
      }

      const snap = await getDocs(collection(db, "reviews"));
      const revs = [];
      snap.forEach(d => revs.push({ id: d.id, ...d.data() }));
      revs.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
      setReviews(revs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleVisibility = async () => {
    const nextVal = !showReviews;
    setShowReviews(nextVal);
    try {
      await setDoc(doc(db, "settings", "reviews_config"), { showReviews: nextVal }, { merge: true });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!newName || !newText) return;
    setAdding(true);
    try {
      await addDoc(collection(db, "reviews"), {
        name: newName,
        text: newText,
        rating: Number(newRating),
        featured: true, // Admin-added reviews are featured by default
        createdAt: serverTimestamp()
      });
      setNewName("");
      setNewText("");
      setNewRating(5);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      await deleteDoc(doc(db, "reviews", id));
      setReviews(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleFeature = async (id, currentStatus) => {
    try {
      await updateDoc(doc(db, "reviews", id), { featured: !currentStatus });
      setReviews(prev => prev.map(r => r.id === id ? { ...r, featured: !currentStatus } : r));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ background: "#faf8f5", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", paddingBottom: 80 }}>
      <AdminNavBar />
      
      <div style={{ padding: "16px 48px", background: "white", borderBottom: "1px solid #d6cfc7", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 65, zIndex: 99 }}>
        <div>
          <h2 style={{ fontSize: 18, margin: 0, fontWeight: 600, color: "#1a1714" }}>Manage Reviews</h2>
          <p style={{ fontSize: 13, color: "#8a8178", margin: "4px 0 0 0" }}>Approve customer reviews or add manual ones.</p>
        </div>
        
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#f2ede7", padding: "8px 16px", borderRadius: 4, border: "1px solid #d6cfc7" }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#1a1714" }}>Show Section on Landing Page:</span>
          <button 
            onClick={toggleVisibility}
            style={{ padding: "6px 14px", borderRadius: 3, border: "none", background: showReviews ? "#27ae60" : "#c0392b", color: "white", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
          >
            {showReviews ? "ON (Visible)" : "OFF (Hidden)"}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "40px auto", padding: "0 48px", display: "flex", gap: 40, alignItems: "flex-start" }}>
        
        {/* ADD REVIEW FORM (Sticky Sidebar) */}
        <div style={{ width: 340, flexShrink: 0, background: "white", padding: 32, borderRadius: 8, border: "1px solid #d6cfc7", position: "sticky", top: 180, boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 24px 0", color: "#1a1714" }}>Add Manual Review</h3>
          <form onSubmit={handleAddReview} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#8a8178", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8, display: "block" }}>Customer Name</label>
              <input value={newName} onChange={e => setNewName(e.target.value)} style={{ width: "100%", padding: 12, border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans'", fontSize: 14 }} required />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#8a8178", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8, display: "block" }}>Star Rating</label>
              <select value={newRating} onChange={e => setNewRating(e.target.value)} style={{ width: "100%", padding: 12, border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans'", fontSize: 14 }}>
                <option value="5">⭐⭐⭐⭐⭐ (5)</option>
                <option value="4">⭐⭐⭐⭐ (4)</option>
                <option value="3">⭐⭐⭐ (3)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#8a8178", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8, display: "block" }}>Review Text</label>
              <textarea value={newText} onChange={e => setNewText(e.target.value)} rows={5} style={{ width: "100%", padding: 12, border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans'", fontSize: 14, resize: "vertical" }} required />
            </div>
            <button type="submit" disabled={adding} style={{ padding: 14, background: "#1a1714", color: "white", border: "none", borderRadius: 4, fontWeight: 600, cursor: adding ? "not-allowed" : "pointer", fontSize: 14, marginTop: 8 }}>
              {adding ? "Adding..." : "Post Review"}
            </button>
          </form>
        </div>

        {/* REVIEWS GRID */}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, margin: 0, color: "#1a1714" }}>All Reviews</h3>
            <span style={{ fontSize: 13, color: "#8a8178", background: "white", padding: "6px 12px", borderRadius: 4, border: "1px solid #d6cfc7" }}>
              Green eye = Featured on Landing Page
            </span>
          </div>
          
          {loading ? <p style={{ color: "#8a8178", fontSize: 15 }}>Loading reviews...</p> : reviews.length === 0 ? <p style={{ color: "#8a8178", fontSize: 15 }}>No reviews yet.</p> : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
              {reviews.map(r => (
                <div key={r.id} style={{ background: "white", padding: 28, borderRadius: 8, border: r.featured ? "2px solid #27ae60" : "1px solid #d6cfc7", position: "relative", display: "flex", flexDirection: "column", boxShadow: r.featured ? "0 8px 24px rgba(39,174,96,0.1)" : "0 8px 24px rgba(0,0,0,0.03)", transition: "all 0.2s ease" }}>
                  
                  <div style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: 8 }}>
                    <button 
                      onClick={() => toggleFeature(r.id, r.featured)} 
                      title={r.featured ? "Hide from landing page" : "Show on landing page"}
                      style={{ background: r.featured ? "#eafaf1" : "#f2ede7", border: "none", color: r.featured ? "#27ae60" : "#8a8178", padding: 8, borderRadius: 4, cursor: "pointer", display: "flex" }}
                    >
                      {r.featured ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button onClick={() => handleDelete(r.id)} style={{ background: "#fbeaea", border: "none", color: "#c0392b", padding: 8, borderRadius: 4, cursor: "pointer", display: "flex" }}>
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div style={{ color: "#c9a96e", letterSpacing: 2, marginBottom: 16, fontSize: 18 }}>{"★".repeat(r.rating)}</div>
                  <p style={{ fontStyle: "italic", color: "#8a8178", fontSize: 14.5, lineHeight: 1.7, flex: 1, marginBottom: 24 }}>"{r.text}"</p>
                  
                  <div style={{ borderTop: "1px solid #d6cfc7", paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 17, color: "#1a1714" }}>— {r.name}</div>
                    {r.userId && <span style={{ fontSize: 10, background: "#f2ede7", padding: "4px 8px", borderRadius: 100, color: "#8a8178", fontWeight: 600 }}>Verified Buyer</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}