import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from "firebase/firestore";
import { Trash2 } from "lucide-react";
import { db } from "../../firebase/config";
import AdminHead from "../../components/AdminHead";
import AdminNavBar from "../../components/AdminNavBar";
import PhotoDrop from "../../components/PhotoDrop";
import "./gallery.css";

function Card({ item, onRemove }) {
  const [title, setTitle] = useState(item.title || "");
  const [subtitle, setSubtitle] = useState(item.subtitle || "");
  const [note, setNote] = useState("");
  const [asking, setAsking] = useState(false);

  // Saves as soon as you leave the box.
  const save = async () => {
    if (title === (item.title || "") && subtitle === (item.subtitle || "")) return;
    try {
      await updateDoc(doc(db, "printed_gallery", item.id), { title, subtitle });
      Object.assign(item, { title, subtitle });
      setNote("Saved");
    } catch (err) {
      console.error("Failed to save the gallery words:", err);
      setNote("Not saved. Check your internet and try again.");
    }
  };

  return (
    <li>
      <img src={item.imageUrl} alt="" loading="lazy" />
      <input className="mc-input" aria-label="Title" placeholder="Title, like Lindiwe’s wedding" value={title} onChange={(e) => { setNote(""); setTitle(e.target.value); }} onBlur={save} />
      <input className="mc-input" aria-label="Small line" placeholder="Small line (optional)" value={subtitle} onChange={(e) => { setNote(""); setSubtitle(e.target.value); }} onBlur={save} />
      <div>
        <span role="status" className="mc-small">{note}</span>
        {asking
          ? <><button type="button" className="mc-link" onClick={() => onRemove(item)}>Yes, remove</button><button type="button" className="mc-link" onClick={() => setAsking(false)}>Keep</button></>
          : <button type="button" className="mc-round" aria-label="Remove this photo" onClick={() => setAsking(true)}><Trash2 size={18} /></button>}
      </div>
    </li>
  );
}

export default function AdminGallery() {
  const [items, setItems] = useState(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    getDocs(collection(db, "printed_gallery"))
      .then((snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))))
      .catch((err) => { console.error("Failed to load the gallery:", err); setProblem("The gallery did not load. Refresh the page to try again."); });
  }, []);

  const add = async (imageUrl) => {
    const item = { imageUrl, title: "", subtitle: "" };
    const made = await addDoc(collection(db, "printed_gallery"), { ...item, createdAt: serverTimestamp() })
      .catch((err) => { console.error("Failed to add to the gallery:", err); throw new Error("The photo uploaded, but could not be added to the gallery. Please try again.", { cause: err }); });
    setItems((was) => [{ id: made.id, ...item }, ...(was || [])]);
  };
  const remove = async (item) => {
    try {
      await deleteDoc(doc(db, "printed_gallery", item.id));
      setItems((was) => was.filter((i) => i.id !== item.id));
    } catch (err) {
      console.error("Failed to remove from the gallery:", err);
      setProblem("That photo could not be removed. Please try again.");
    }
  };

  return (
    <div className="mc">
      <AdminNavBar />
      <main className="ag">
        <AdminHead title="Printed" gold="gallery" help="Photos of real printed magazines, for the Gallery page. They go on the website as soon as they upload." />
        <PhotoDrop folder="gallery" multiple title="Add photos of your magazines" onUploaded={add} />
        {problem && <p role="alert" className="mc-bad">{problem}</p>}
        {items && !items.length && <p className="ag-none">No photos yet. Lay a printed magazine on a clean table near a window, and take the photo from above.</p>}
        {items?.length > 0 && <ul>{items.map((i) => <Card key={i.id} item={i} onRemove={remove} />)}</ul>}
      </main>
    </div>
  );
}
