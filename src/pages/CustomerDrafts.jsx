import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { collection, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase/config";
import { TEMPLATES } from "../data/templates";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import MagPage from "../design/MagPage";
import { coverOf } from "../design/covers";
import BookLoader from "../components/BookLoader";
import { Ask } from "../components/EditorChrome";
import "./account.css";

// A draft stays while friends can still add to it, even past its own 7 days.
const draftExpiry = (draft) => {
  const times = [draft.expiresAt, draft.friendsUntil].filter(Boolean).map((t) => t.toMillis());
  return times.length ? new Date(Math.max(...times)) : null;
};

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const timeLeft = (expiresAt) => {
  if (!expiresAt) return "";
  const hours = Math.max(1, Math.floor((expiresAt - Date.now()) / 3600000));
  return hours >= 48 ? `Kept for ${plural(Math.floor(hours / 24), "more day")}` : `Only ${plural(hours, "hour")} left`;
};

export default function CustomerDrafts() {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  useEffect(() => onAuthStateChanged(auth, (current) => (current ? setUser(current) : navigate("/"))), [navigate]);

  useEffect(() => {
    if (!user) return;
    getDocs(query(collection(db, "drafts"), where("userId", "==", user.uid)))
      .then((snap) => {
        const now = new Date();
        const valid = [];
        snap.forEach((d) => {
          const data = d.data();
          const expiresAt = draftExpiry(data);
          // Drafts that ran out are cleaned up here.
          if (expiresAt && expiresAt < now) deleteDoc(doc(db, "drafts", d.id)).catch(() => {});
          else valid.push({ id: d.id, ...data });
        });
        setDrafts(valid.sort((a, b) => (b.updatedAt?.toMillis() || 0) - (a.updatedAt?.toMillis() || 0)));
      })
      .catch((err) => { console.error("Failed to load drafts:", err); setNotice("We could not load your drafts. Check your connection and refresh."); })
      .finally(() => setLoading(false));
  }, [user]);

  const remove = async (draft) => {
    try {
      await deleteDoc(doc(db, "drafts", draft.id));
      setDrafts((prev) => prev.filter((d) => d.id !== draft.id));
    } catch (err) {
      console.error(err);
      setNotice("It could not be deleted. Please try again.");
    }
  };

  return (
    <div className="mc ac">
      <SiteNav />
      <main>
        <header className="ac-head">
          <h1 className="mc-h mc-h1">{drafts.length || loading ? <>My <em>drafts</em></> : <>No drafts right <em>now</em></>}</h1>
          {loading ? <BookLoader text="Getting your drafts" /> : drafts.length ? (
            <p className="mc-lead">Drafts are kept for 7 days after your last change.</p>
          ) : (
            <>
              <p className="mc-lead">Every magazine you start is saved here by itself, so you can stop and carry on later.</p>
              <Link className="mc-btn" to="/templates">Start a magazine</Link>
            </>
          )}
          {notice && <p role="alert"><b>{notice}</b></p>}
        </header>
        {drafts.length > 0 && (
          <ul className="ac-grid mc-paper">
            {drafts.map((draft) => {
              const template = TEMPLATES.find((t) => t.id === Number(draft.templateId));
              return (
                <li key={draft.id}>
                  <Link className="ac-cover" to="/personalise" state={{ draftId: draft.id, templateId: draft.templateId }} aria-label={`Carry on with ${draft.templateName || "this magazine"}`}>
                    <MagPage templateId={draft.templateId} page={0} data={draft} poster={template && coverOf(template)} />
                  </Link>
                  <div className="ac-row">
                    <div>
                      <b>{draft.templateName || "Your magazine"}</b>
                      <span>{timeLeft(draftExpiry(draft))}{draft.friendCount > 0 ? `. ${draft.friendCount} from friends` : ""}</span>
                    </div>
                    <button type="button" className="mc-round" aria-label={`Delete ${draft.templateName || "this draft"}`} onClick={() => setDeleting(draft)}><Trash2 size={20} strokeWidth={1.75} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      {deleting && <Ask title="Delete this draft?" text="The photos and words in it are gone for good." yes="Delete it" no="Keep it" onYes={() => remove(deleting)} onClose={() => setDeleting(null)} />}
      <SiteFooter />
    </div>
  );
}
