import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from "firebase/firestore";
import { Trash2 } from "lucide-react";
import AdminNavBar from "../../components/AdminNavBar";
import { loadSite, saveSite } from "../../data/site";
import { db } from "../../firebase/config";
import "../../design/theme.css";
import "./reviews.css";

const EMPTY = { name: "", text: "", rating: 5 };
const newest = (a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);

export default function AdminReviews() {
  const [reviews, setReviews] = useState(null);
  const [hidden, setHidden] = useState(null); // which homepage parts are hidden
  const [form, setForm] = useState(EMPTY);
  const [adding, setAdding] = useState(false);
  const [asking, setAsking] = useState(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let on = true;
    Promise.all([getDocs(collection(db, "reviews")), loadSite()]).then(([snap, site]) => {
      if (!on) return;
      setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newest));
      setHidden(site.hidden);
    }).catch((err) => {
      console.error("Failed to load the reviews:", err);
      if (on) setProblem("The reviews did not load. Check your internet and refresh the page.");
    });
    return () => { on = false; };
  }, []);

  // Shows the change at once and takes it back if it did not save.
  const attempt = async (work, undo, message = "That did not save. Please try again.") => {
    setProblem("");
    try { await work(); } catch (err) {
      console.error("Review change failed:", err);
      undo?.();
      setProblem(message);
    }
  };
  const showSection = (show) => {
    const next = { ...hidden, reviews: true };
    if (show) delete next.reviews;
    setHidden(next);
    attempt(() => saveSite({ hidden: next }), () => setHidden(hidden));
  };
  const feature = (review, featured) => {
    const put = (value) => setReviews((list) => list.map((r) => (r.id === review.id ? { ...r, featured: value } : r)));
    put(featured);
    attempt(() => updateDoc(doc(db, "reviews", review.id), { featured }), () => put(!featured));
  };
  const remove = (review) => {
    setAsking(null);
    setReviews((list) => list.filter((r) => r.id !== review.id));
    attempt(() => deleteDoc(doc(db, "reviews", review.id)), () => setReviews((list) => [review, ...list].sort(newest)), "It was not removed. Please try again.");
  };
  const add = async (e) => {
    e.preventDefault();
    setAdding(true);
    await attempt(async () => {
      const review = { name: form.name.trim(), text: form.text.trim(), rating: Number(form.rating), featured: true };
      const { id } = await addDoc(collection(db, "reviews"), { ...review, createdAt: serverTimestamp() });
      setReviews((list) => [{ ...review, id }, ...(list || [])]);
      setForm(EMPTY);
    });
    setAdding(false);
  };
  const type = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  return (
    <div className="mc">
      <AdminNavBar />
      <main className="ar">
        <header>
          <h1 className="mc-h mc-h2">Customer <em>reviews</em></h1>
          <p className="mc-lead">Pick which reviews people see on the homepage. New ones stay hidden until you show them.</p>
          {hidden && <label className="mc-opt"><input type="checkbox" checked={!hidden.reviews} onChange={(e) => showSection(e.target.checked)} /><span><b>Show the reviews part on the homepage</b><small>Switch it off to hide all of them at once</small></span></label>}
          {problem && <p role="alert" className="mc-bad">{problem}</p>}
        </header>

        <section aria-label="All reviews">
          {!reviews ? !problem && <p role="status">Loading the reviews</p> : reviews.length === 0 ? <p>No reviews yet. Customers can write one after their order arrives.</p> : (
            <ul className="ar-list">
              {reviews.map((r) => (
                <li key={r.id}>
                  <p className="ar-stars" role="img" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(Math.max(0, Math.min(5, r.rating || 0)))}</p>
                  <blockquote>{r.text}</blockquote>
                  <p><b>{r.name}</b>{r.userId ? ", bought a magazine" : ""}</p>
                  {asking === r.id
                    ? <div className="ar-row"><span>Remove it for good?</span><button type="button" className="mc-link" onClick={() => remove(r)}>Yes, remove</button><button type="button" className="mc-link" onClick={() => setAsking(null)}>Keep</button></div>
                    : <div className="ar-row"><button type="button" className={`mc-btn small ${r.featured ? "line" : ""}`} onClick={() => feature(r, !r.featured)}>{r.featured ? "Hide it" : "Show it"}</button><span>{r.featured ? "On the homepage" : "Hidden"}</span><button type="button" className="mc-round" aria-label={`Remove the review from ${r.name}`} onClick={() => setAsking(r.id)}><Trash2 size={18} /></button></div>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <form onSubmit={add} aria-labelledby="ar-add">
          <h2 className="mc-h mc-h3" id="ar-add">Add one yourself</h2>
          <p className="mc-small">For a real review you got by message or email. Ask the customer first.</p>
          <label className="mc-field"><span className="mc-label">Customer’s name</span><input className="mc-input" required maxLength={60} {...type("name")} /></label>
          <label className="mc-field"><span className="mc-label">Stars</span><select className="mc-input" {...type("rating")}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {n === 1 ? "star" : "stars"}</option>)}</select></label>
          <label className="mc-field"><span className="mc-label">What they said</span><textarea className="mc-input" required rows={4} maxLength={600} {...type("text")} /></label>
          <button type="submit" className="mc-btn" disabled={adding || !form.name.trim() || !form.text.trim()}>{adding ? "Adding" : "Add and show it"}</button>
        </form>
      </main>
    </div>
  );
}
