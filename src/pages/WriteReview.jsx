import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase/config";
import { onAuthStateChanged } from "firebase/auth";

export default function WriteReview() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        navigate("/auth");
      }
    });
    return () => unsub();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    const verifyPurchase = async () => {
      try {
        const q = query(collection(db, "orders"), where("userId", "==", user.uid));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setHasPurchased(true);
        }
      } catch (err) {
        console.error("Failed to verify purchase:", err);
      } finally {
        setLoading(false);
      }
    };
    verifyPurchase();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text || !name) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, "reviews"), {
        userId: user.uid,
        name,
        text,
        rating: Number(rating),
        featured: false, // Hidden from landing page by default
        createdAt: serverTimestamp()
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert("Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ padding: 80, textAlign: "center", fontFamily: "'DM Sans', sans-serif" }}>Verifying account...</div>;

  return (
    <div style={{ background: "#faf8f5", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", padding: "60px 24px" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", color: "#8a8178", marginBottom: 24, fontSize: 14 }}>← Back Home</button>
        
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, color: "#1a1714", marginBottom: 8 }}>Write a Review</h1>
        
        {!hasPurchased ? (
          <div style={{ padding: 40, background: "white", border: "1px solid #d6cfc7", borderRadius: 4, textAlign: "center", marginTop: 24 }}>
            <span style={{ fontSize: 32 }}>🛍️</span>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, margin: "16px 0 8px" }}>Verified Buyers Only</h2>
            <p style={{ color: "#8a8178", lineHeight: 1.6 }}>To ensure all our reviews are 100% authentic, only customers who have placed an order can leave a review.</p>
            <button onClick={() => navigate("/templates")} style={{ padding: "12px 24px", background: "#1a1714", color: "white", border: "none", borderRadius: 3, cursor: "pointer", fontWeight: 600, marginTop: 24 }}>Start your first magazine</button>
          </div>
        ) : submitted ? (
          <div style={{ padding: 40, background: "white", border: "1px solid #d6cfc7", borderRadius: 4, textAlign: "center", marginTop: 24 }}>
            <span style={{ fontSize: 32 }}>✨</span>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, margin: "16px 0 8px" }}>Thank You!</h2>
            <p style={{ color: "#8a8178", lineHeight: 1.6 }}>Your review has been submitted successfully. We appreciate your feedback!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ background: "white", padding: 32, borderRadius: 4, border: "1px solid #d6cfc7", marginTop: 24, display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#1a1714", display: "block", marginBottom: 8 }}>Name to display</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Sarah J." style={{ width: "100%", padding: 12, border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans'" }} required />
            </div>
            
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#1a1714", display: "block", marginBottom: 8 }}>Rating</label>
              <select value={rating} onChange={e => setRating(e.target.value)} style={{ width: "100%", padding: 12, border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans'" }}>
                <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                <option value="4">⭐⭐⭐⭐ (4/5)</option>
                <option value="3">⭐⭐⭐ (3/5)</option>
                <option value="2">⭐⭐ (2/5)</option>
                <option value="1">⭐ (1/5)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "#1a1714", display: "block", marginBottom: 8 }}>Your Review</label>
              <textarea value={text} onChange={e => setText(e.target.value)} rows={5} placeholder="Tell us about your experience..." style={{ width: "100%", padding: 12, border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans'", resize: "vertical" }} required />
            </div>

            <button type="submit" disabled={submitting} style={{ padding: 14, background: "#1a1714", color: "white", border: "none", borderRadius: 4, fontWeight: 600, cursor: submitting ? "not-allowed" : "pointer", fontSize: 14, marginTop: 8 }}>
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}