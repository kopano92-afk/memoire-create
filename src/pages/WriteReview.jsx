import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "../firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import { getFunctions, httpsCallable } from "firebase/functions";
import { Star } from "lucide-react";
import { AuthPage, Field, Problem } from "./Auth";
import { BookLoaderOverlay } from "../components/BookLoader";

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
  const [error, setError] = useState("");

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
    if (!text.trim() || !name.trim()) { setError("Add your name and a few words."); return; }
    setSubmitting(true);
    setError("");
    try {
      // The function checks the order again. A review shows on the homepage only
      // after the owner picks it.
      await httpsCallable(getFunctions(), "submitReview")({ name, text, rating: Number(rating) });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError(err.code === "functions/internal" ? "It did not send. Please try again." : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <BookLoaderOverlay text="Finding your orders" />;

  const nothing = (e) => e.preventDefault();
  if (!hasPurchased) {
    return (
      <AuthPage title="Order one first" lead="Only people who have ordered a magazine can review it, so every review here is real." onSubmit={nothing}>
        <button type="button" className="mc-btn wide" onClick={() => navigate("/templates")}>Make a magazine</button>
      </AuthPage>
    );
  }
  if (submitted) {
    return (
      <AuthPage title={`Thank you, ${name.trim().split(" ")[0]}`} lead="We read every one of these." onSubmit={nothing}>
        <button type="button" className="mc-btn wide" onClick={() => navigate("/templates")}>Make another magazine</button>
      </AuthPage>
    );
  }
  return (
    <AuthPage title={<>How did it turn <em>out?</em></>} onSubmit={handleSubmit}>
      <fieldset className="au-stars">
        <legend>Your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}>
            <input type="radio" name="rating" value={n} checked={Number(rating) === n} onChange={() => setRating(n)} aria-label={`${n} out of 5`} />
            <Star size={40} strokeWidth={1.75} fill={n <= Number(rating) ? "currentColor" : "none"} />
          </label>
        ))}
      </fieldset>
      <Field label="Your name" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      <label className="mc-field"><b>What happened when they opened it?</b><textarea className="mc-input" rows={5} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <Problem>{error}</Problem>
      <button className="mc-btn wide" disabled={submitting}>{submitting ? "Sending..." : "Send my review"}</button>
    </AuthPage>
  );
}
