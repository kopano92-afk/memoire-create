import { useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { AuthPage, Field, Problem } from '../pages/Auth';


export default function ComingSoon() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const docRef = doc(db, "waitlist", normalizedEmail);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setError("You are already on the list! We will notify you soon.");
        setLoading(false);
        return;
      }

      await setDoc(docRef, {
        email: normalizedEmail,
        createdAt: serverTimestamp(),
        emailsSent: 0 // Track how many times they've been emailed
      });

      setSuccess(true);
      setEmail("");
    } catch (err) {
      console.error("Error adding to waitlist:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage title={success ? "You are on the list" : "Your people, on the cover"} lead={success ? "We will email you the day we open." : "We print your photos as a real magazine. Opening soon. Leave your email and you will be first to know."} onSubmit={handleSubmit}>
      {!success && (
        <>
          <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
          <Problem>{error}</Problem>
          <button className="mc-btn wide" disabled={loading}>{loading ? "Saving..." : "Tell me when it opens"}</button>
        </>
      )}
    </AuthPage>
  );
}
