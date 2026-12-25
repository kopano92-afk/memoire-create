import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import "./simple.css";


function formatUpdatedDate(timestamp) {
  if (!timestamp?.toDate) return null;
  return timestamp.toDate().toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function TermsPage() {
  const [content, setContent] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "legal"));
        if (snap.exists()) {
          setContent(snap.data().termsAndConditions || "");
          setUpdatedAt(snap.data().updatedAt || null);
        }
      } catch (err) {
        console.error("Failed to load terms:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchTerms();
  }, []);

  const updatedLabel = formatUpdatedDate(updatedAt);
  // Split on blank lines so paragraphs typed in the admin textarea render
  // as separate <p> blocks; single line breaks within a paragraph are
  // preserved by the `white-space: pre-wrap` on .terms-body.
  const paragraphs = content.split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="mc sp">
      <SiteNav />
      <main>
        <header className="sp-head">
          <h1 className="mc-h mc-h1">Terms and <em>conditions</em></h1>
          {updatedLabel && <p>Last updated {updatedLabel}</p>}
        </header>
        <div className="sp-body sp-legal mc-paper">
          {loading && <p>Getting the terms...</p>}
          {!loading && error && <p>The terms did not load. Please refresh the page.</p>}
          {!loading && !error && !paragraphs.length && <p>The terms have not been published yet.</p>}
          {!loading && !error && paragraphs.map((para, i) => <p key={i}>{para}</p>)}
          <p>Questions about these terms? Email <a href="mailto:support@memoirecreate.co.za">support@memoirecreate.co.za</a>.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
