import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

  .terms-page {
    background: #faf8f5;
    color: #1a1714;
    font-family: 'DM Sans', sans-serif;
    min-height: 100vh;
  }

  .terms-nav {
    position: sticky; top: 0; z-index: 100;
    background: rgba(250,248,245,0.94);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid #d6cfc7;
    height: 64px;
    display: flex; align-items: center;
    padding: 0 48px;
  }
  .terms-nav-back {
    font-size: 13px; color: #8a8178; text-decoration: none;
    display: flex; align-items: center; gap: 6px;
    background: none; border: none; cursor: pointer;
    font-family: 'DM Sans', sans-serif; transition: color 0.18s;
  }
  .terms-nav-back:hover { color: #1a1714; }

  .terms-wrap {
    max-width: 760px;
    margin: 0 auto;
    padding: 64px 48px 120px;
  }

  .terms-eyebrow {
    font-size: 11px; font-weight: 500; letter-spacing: 0.2em;
    text-transform: uppercase; color: #c9a96e; margin-bottom: 12px;
  }
  .terms-title {
    font-family: 'Playfair Display', serif;
    font-size: 40px; font-weight: 400; color: #1a1714;
    line-height: 1.15; margin-bottom: 10px;
  }
  .terms-title em { font-style: italic; color: #c9a96e; }
  .terms-updated {
    font-size: 13px; color: #8a8178; margin-bottom: 48px;
  }

  .terms-body {
    font-size: 14.5px; color: #4a453f; line-height: 1.85;
    white-space: pre-wrap;
  }
  .terms-body p { margin-bottom: 16px; }

  .terms-loading, .terms-empty {
    padding: 60px 0; text-align: center; color: #8a8178; font-size: 14px;
  }

  .terms-contact {
    margin-top: 56px; padding-top: 32px; border-top: 1px solid #d6cfc7;
    font-size: 14px; color: #8a8178;
  }
  .terms-contact a { color: #c9a96e; text-decoration: none; }

  @media (max-width: 700px) {
    .terms-nav { padding: 0 20px; }
    .terms-wrap { padding: 40px 22px 100px; }
    .terms-title { font-size: 30px; }
  }
`;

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
    <div className="terms-page">
      <style>{css}</style>

      <nav className="terms-nav">
        <Link to="/" className="terms-nav-back">← Back to Mémoire</Link>
      </nav>

      <div className="terms-wrap">
        <div className="terms-eyebrow">Legal</div>
        <h1 className="terms-title">Terms &amp; <em>Conditions</em></h1>
        {updatedLabel && <p className="terms-updated">Last updated: {updatedLabel}</p>}

        {loading && <div className="terms-loading">Loading terms…</div>}

        {!loading && error && (
          <div className="terms-empty">
            We couldn't load the terms right now. Please refresh, or contact us if this keeps happening.
          </div>
        )}

        {!loading && !error && paragraphs.length === 0 && (
          <div className="terms-empty">Terms &amp; Conditions content hasn't been published yet.</div>
        )}

        {!loading && !error && paragraphs.length > 0 && (
          <div className="terms-body">
            {paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        )}

        <div className="terms-contact">
          Questions about these terms? Contact us at <a href="mailto:support@memoirecreate.co.za">support@memoirecreate.co.za</a>
        </div>
      </div>
    </div>
  );
}