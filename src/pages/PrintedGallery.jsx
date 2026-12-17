import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db, auth } from "../firebase/config";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { Menu, X } from "lucide-react";

// Matches your exact global CSS
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; background: #faf8f5; }
  body { background: #faf8f5 !important; color: #1a1714; font-family: 'DM Sans', sans-serif; -webkit-font-smoothing: antialiased; }

  :root { --bg: #faf8f5; --ink: #1a1714; --gold: #c9a96e; --muted: #8a8178; --border: #d6cfc7; --surface: #f2ede7; --white: #ffffff; }

  /* ── NAV ── */
  .nav { position: sticky; top: 0; z-index: 200; background: rgba(250,248,245,0.94); backdrop-filter: blur(14px); border-bottom: 1px solid var(--border); height: 68px; }
  .nav-inner { max-width: 1200px; margin: 0 auto; padding: 0 48px; height: 100%; display: flex; align-items: center; justify-content: space-between; }
  .nav-logo { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 500; letter-spacing: 0.02em; color: var(--ink); cursor: pointer; }
  .nav-logo em { font-style: italic; color: var(--gold); }
  .nav-links { display: flex; gap: 40px; align-items: center; }
  .nav-links a { font-size: 13.5px; font-weight: 400; color: var(--muted); text-decoration: none; letter-spacing: 0.02em; transition: color 0.18s; }
  .nav-links a:hover, .nav-links a.active { color: var(--ink); }
  .nav-btn { background: var(--ink); color: var(--white); border: none; padding: 11px 26px; border-radius: 2px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; letter-spacing: 0.05em; transition: opacity 0.18s; }
  .nav-profile { width: 36px; height: 36px; border-radius: 50%; background: var(--surface); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 700; color: var(--ink); cursor: pointer; }
  .hamburger { display: none; background: none; border: none; cursor: pointer; color: var(--ink); padding: 4px; }
  
  /* ── MOBILE MENU ── */
  .mobile-menu { position: fixed; inset: 0; background: var(--bg); z-index: 99999; display: flex; flex-direction: column; padding: 24px 32px; transform: translateX(100%); transition: transform 0.4s; }
  .mobile-menu.open { transform: translateX(0); }
  .mobile-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
  .mobile-nav-links { display: flex; flex-direction: column; gap: 24px; }
  .mobile-nav-links a { font-family: 'DM Sans', sans-serif; font-size: 17px; color: var(--ink); text-decoration: none; }
  .mobile-nav-bottom { margin-top: auto; padding-bottom: 36px; }
  .btn-ghost { background: transparent; color: var(--ink); padding: 14px 28px; border-radius: 2px; border: 1px solid var(--border); font-family: 'DM Sans', sans-serif; font-size: 13.5px; cursor: pointer; }
  .btn-primary { background: var(--ink); color: var(--white); padding: 14px 32px; border-radius: 2px; border: none; font-family: 'DM Sans', sans-serif; font-size: 13.5px; cursor: pointer; }

  /* ── GALLERY GRID (Matches Template Selection) ── */
  .page { padding: 80px 48px 120px; max-width: 1200px; margin: 0 auto; min-height: 100vh; }
  .page-eyebrow { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #c9a96e; margin-bottom: 14px; }
  .page-title { font-family: 'Playfair Display', serif; font-size: clamp(32px, 4vw, 48px); font-weight: 400; color: #1a1714; margin-bottom: 16px; }
  .page-sub { font-size: 15px; color: #8a8178; line-height: 1.7; margin-bottom: 56px; max-width: 600px; }

  .gallery-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 28px; }
  .gallery-card { background: #ffffff; border: 1px solid #d6cfc7; border-radius: 4px; overflow: hidden; transition: transform 0.22s, box-shadow 0.22s; display: flex; flex-direction: column; }
  .gallery-card:hover { transform: translateY(-5px); box-shadow: 0 20px 48px rgba(26,23,20,0.09); }
  .gallery-img-wrap { width: 100%; aspect-ratio: 3/4; position: relative; overflow: hidden; background: #f2ede7; }
  .gallery-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
  .gallery-card:hover .gallery-img { transform: scale(1.03); }
  .gallery-info { padding: 20px; display: flex; flex-direction: column; justify-content: space-between; border-top: 1px solid #d6cfc7; flex: 1; }
  .g-title { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 600; color: #1a1714; margin-bottom: 6px; }
  .g-sub { font-size: 12.5px; color: #8a8178; line-height: 1.5; }

  /* ── FOOTER ── */
  .footer { background: var(--white); border-top: 1px solid var(--border); padding: 72px 48px 36px; }
  .footer-inner { max-width: 1200px; margin: 0 auto; }
  .footer-grid { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: 48px; margin-bottom: 56px; }
  .f-logo { font-family: 'Playfair Display', serif; font-size: 20px; color: var(--ink); margin-bottom: 12px; }
  .f-logo em { font-style: italic; color: var(--gold); }
  .f-tagline { font-size: 13px; color: var(--muted); line-height: 1.7; max-width: 220px; }
  .f-col-head { font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: var(--ink); font-weight: 500; margin-bottom: 18px; }
  .f-col a { display: block; font-size: 13px; color: var(--muted); text-decoration: none; margin-bottom: 11px; transition: color 0.18s; }
  .f-col a:hover { color: var(--ink); }
  .footer-bottom { border-top: 1px solid var(--border); padding-top: 24px; display: flex; justify-content: space-between; align-items: center; }
  .f-copy, .f-sa { font-size: 12px; color: var(--muted); }
  .f-sa em { color: var(--gold); font-style: normal; }

  @media (max-width: 860px) {
    .nav-links { display: none; }
    .hamburger { display: block; }
    .page { padding: 40px 24px 80px; }
    .footer { padding: 56px 24px 28px; }
    .footer-grid { grid-template-columns: 1fr 1fr; gap: 32px; }
  }
  @media (max-width: 560px) {
    .footer-grid { grid-template-columns: 1fr; }
  }
`;

export default function PrintedGallery() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const snap = await getDocs(collection(db, "printed_gallery"));
        const data = [];
        snap.forEach(d => data.push({ id: d.id, ...d.data() }));
        data.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
        setItems(data);
      } catch (err) {
        console.error("Error loading gallery:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <>
      <style>{css}</style>
      
      {/* MOBILE MENU */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-header">
          <div className="nav-logo" onClick={() => navigate("/")}>Mém<em>oire Create</em></div>
          <button className="hamburger" onClick={() => setMobileMenuOpen(false)}><X size={26} strokeWidth={1.5} /></button>
        </div>
        <div className="mobile-nav-links">
          <a href="/#templates" onClick={() => setMobileMenuOpen(false)}>Templates</a>
          <a href="/gallery" onClick={() => setMobileMenuOpen(false)}>Gallery</a>
          <a href="/#pricing" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
          <a href="/faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
        </div>
        <div className="mobile-nav-bottom">
          {user ? (
            <div style={{ paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
              <button className="btn-ghost" style={{ width: '100%', marginBottom: 12, padding: '14px' }} onClick={() => navigate('/dashboard')}>My Orders</button>
              <button style={{ width: '100%', padding: '14px', background: 'transparent', border: 'none', color: 'var(--muted)', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }} onClick={handleLogout}>Log out</button>
            </div>
          ) : (
            <div style={{ paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
              <button className="btn-ghost" style={{ width: '100%', marginBottom: 12, padding: '14px' }} onClick={() => navigate('/auth')}>Sign in</button>
              <button className="btn-primary" style={{ width: '100%', padding: '14px' }} onClick={() => navigate('/templates')}>Sign up & create</button>
            </div>
          )}
        </div>
      </div>

      {/* NAV */}
      <nav className="nav">
        <div className="nav-inner">
          <div className="nav-logo" onClick={() => navigate("/")}>Mém<em>oire Create</em></div>
          <button className="hamburger" onClick={() => setMobileMenuOpen(true)}><Menu size={24} strokeWidth={1.5} /></button>
          <div className="nav-links">
            <a href="/#templates">Templates</a>
            <a href="/gallery" className="active" style={{ color: "#1a1714", fontWeight: 500 }}>Gallery</a>
            <a href="/#pricing">Pricing</a>
            <a href="/faq">FAQ</a>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <a href="/dashboard">My Orders</a>
                <a href="/drafts">My Drafts</a>
                <div className="nav-profile" onClick={() => navigate('/dashboard')}>{user.email ? user.email.substring(0, 2).toUpperCase() : 'ME'}</div>
                <button className="nav-btn" onClick={handleLogout}>Log out</button>
              </div>
            ) : (
              <>
                <a href="/auth">Sign in</a>
                <button className="nav-btn" onClick={() => navigate('/templates')}>Create yours</button>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="page">
        <div className="page-eyebrow">Real Results</div>
        <h1 className="page-title">The <em>Printed</em> Gallery</h1>
        <p className="page-sub">Explore actual magazines printed and delivered to our customers across South Africa.</p>

        {loading ? (
          <div style={{ padding: 100, textAlign: "center", color: "#8a8178", fontSize: 15 }}>Loading gallery...</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 100, textAlign: "center", color: "#8a8178", fontSize: 15 }}>No items in the gallery yet. Check back soon!</div>
        ) : (
          <div className="gallery-grid">
            {items.map(item => (
              <div key={item.id} className="gallery-card">
                <div className="gallery-img-wrap">
                  <img src={item.imageUrl} alt={item.title} className="gallery-img" loading="lazy" />
                </div>
                <div className="gallery-info">
                  <div className="g-title">{item.title}</div>
                  {item.subtitle && <div className="g-sub">{item.subtitle}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div>
              <div className="f-logo">Mém<em>oire Create</em></div>
              <div className="f-tagline">Print on demand personalised magazines for South Africans who cherish their stories.</div>
            </div>
            <div className="f-col">
              <div className="f-col-head">Product</div>
              <a href="/#templates">Templates</a>
              <a href="/gallery">Gallery</a>
              <a href="/#pricing">Pricing</a>
              <a href="/#how">How it works</a>
            </div>
            <div className="f-col">
              <div className="f-col-head">Account</div>
              {!user && <a href="/auth">Sign in / Register</a>}
              <a href="/dashboard">My orders & Delivery</a>
              <a href="/drafts">My drafts</a>
            </div>
            <div className="f-col">
              <div className="f-col-head">Contact</div>
              <a href="#">support@memoirecreate.co.za</a>
              <a href="#">WhatsApp support</a>
              <a href="/faq">FAQ</a>
            </div>
          </div>
          <div className="footer-bottom">
            <div className="f-copy">© 2025 Mémoire Create. All rights reserved.</div>
            <div className="f-sa">Made with <em>✦</em> in South Africa</div>
          </div>
        </div>
      </footer>
    </>
  );
}