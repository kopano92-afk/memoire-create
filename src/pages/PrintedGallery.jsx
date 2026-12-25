import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import BookLoader from "../components/BookLoader";
import "./simple.css";

export default function PrintedGallery() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocs(collection(db, "printed_gallery"))
      .then((snap) => setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))))
      .catch((err) => console.error("Error loading gallery:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mc sp">
      <SiteNav />
      <main>
        <header className="sp-head">
          <h1 className="mc-h mc-h1">The <em>printed</em> gallery</h1>
          <p className="mc-lead">{items.length ? "Real magazines, printed for real people around South Africa." : loading ? "" : "Photos of printed magazines go up here soon. Yours could be the first."}</p>
          {loading ? <BookLoader text="Getting the photos" /> : <Link className="mc-btn" to="/templates">Make a magazine</Link>}
        </header>
        {items.length > 0 && (
          <div className="sp-gallery mc-paper">
            {items.map((item) => (
              <figure key={item.id}>
                <img src={item.imageUrl} alt={item.title || "A printed magazine"} loading="lazy" />
                <figcaption><b>{item.title}</b>{item.subtitle && <span>{item.subtitle}</span>}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
