import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/config";
import { collection, getDocs, doc, getDoc, query, where } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { fetchAllTemplates } from "../data/templates";
import { fetchPricing, applyDiscountToPrice, DEFAULT_PAGE_OPTIONS } from "../data/pricing";
import { fetchAllAvailability, isTemplateFullyUnavailable } from "../data/availability";
import { Menu, X } from "lucide-react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Montserrat:wght@400;500;600;700&family=Caveat:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:      #faf8f5;
    --ink:     #1a1714;
    --gold:    #c9a96e;
    --gold-lt: #e8d5b0;
    --muted:   #8a8178;
    --border:  #d6cfc7;
    --surface: #f2ede7;
    --white:   #ffffff;
  }

  html { scroll-behavior: smooth; background: #faf8f5; }
  body { background: #faf8f5 !important; color: #1a1714; font-family: 'DM Sans', sans-serif; -webkit-font-smoothing: antialiased; }
  #root, [data-reactroot], .memoire-app { background: #faf8f5 !important; color: #1a1714; }

  /* ── NAV ── */
  .nav {
    position: sticky; top: 0; z-index: 200;
    background: rgba(250,248,245,0.94);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border);
    height: 68px;
  }
  .nav-inner {
    max-width: 1200px; margin: 0 auto;
    padding: 0 48px;
    height: 100%;
    display: flex; align-items: center; justify-content: space-between;
  }
  .nav-logo {
    font-family: 'Playfair Display', serif;
    font-size: 22px; font-weight: 500; letter-spacing: 0.02em; color: var(--ink);
  }
  .nav-logo em { font-style: italic; color: var(--gold); }
  .nav-links {
    display: flex; gap: 40px; align-items: center;
  }
  .nav-links a {
    font-size: 13.5px; font-weight: 500; color: var(--muted);
    text-decoration: none; letter-spacing: 0.02em; transition: color 0.18s;
  }
  .nav-links a:hover { color: var(--ink); }
  .nav-btn {
    background: var(--ink); color: var(--white);
    border: none; padding: 11px 26px; border-radius: 2px;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
    cursor: pointer; letter-spacing: 0.05em; transition: opacity 0.18s;
  }
  .nav-btn:hover { opacity: 0.82; }

  .nav-profile {
    width: 36px; height: 36px; border-radius: 50%;
    background: var(--surface); border: 1px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 700;
    color: var(--ink); cursor: pointer; transition: border-color 0.2s;
  }
  .nav-profile:hover { border-color: var(--gold); }

  /* ── MINIMALIST MOBILE MENU ── */
  .hamburger { display: none; background: none; border: none; cursor: pointer; color: var(--ink); padding: 4px; }
  
  .mobile-menu {
    position: fixed; inset: 0; background: var(--bg); z-index: 99999;
    display: flex; flex-direction: column; padding: 24px 32px;
    transform: translateX(100%); transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .mobile-menu.open { transform: translateX(0); }
  .mobile-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
  .mobile-nav-links { display: flex; flex-direction: column; gap: 24px; }
  .mobile-nav-links a { 
    font-family: 'DM Sans', sans-serif; 
    font-size: 17px; 
    color: var(--ink); 
    text-decoration: none; 
    font-weight: 400; 
    letter-spacing: 0.02em;
  }
  .mobile-nav-bottom { 
    margin-top: auto; 
    padding-bottom: calc(env(safe-area-inset-bottom, 20px) + 16px); 
  }
  .mobile-profile-avatar { 
    width: 44px; height: 44px; border-radius: 50%; 
    background: var(--surface); border: 1px solid var(--border); 
    display: flex; align-items: center; justify-content: center; 
    font-size: 14px; font-weight: 600; color: var(--ink); 
  }

  /* ── HERO ── */
  .hero-section { background: #faf8f5; }
  .hero {
    max-width: 1200px; margin: 0 auto;
    padding: 96px 48px 80px;
    display: grid; grid-template-columns: 1fr 1fr; gap: 72px; align-items: center;
  }
  .hero-eyebrow {
    font-size: 11px; font-weight: 500; letter-spacing: 0.2em;
    text-transform: uppercase; color: #c9a96e; margin-bottom: 22px;
  }
  .hero-h1 {
    font-family: 'Playfair Display', serif;
    font-size: clamp(38px, 4.5vw, 60px); font-weight: 400; line-height: 1.1;
    color: #1a1714; margin-bottom: 24px;
  }
  .hero-h1 em { font-style: italic; color: #c9a96e; }
  .hero-p {
    font-size: 15.5px; line-height: 1.8; color: #8a8178;
    margin-bottom: 40px; max-width: 430px;
  }
  .hero-actions { display: flex; gap: 14px; flex-wrap: wrap; }
  .btn-primary {
    background: var(--ink); color: var(--white);
    padding: 14px 32px; border-radius: 2px; border: none;
    font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 500;
    cursor: pointer; letter-spacing: 0.04em; transition: opacity 0.18s;
  }
  .btn-primary:hover { opacity: 0.82; }
  .btn-ghost {
    background: transparent; color: var(--ink);
    padding: 14px 28px; border-radius: 2px;
    border: 1px solid var(--border);
    font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 600;
    cursor: pointer; letter-spacing: 0.04em; transition: border-color 0.18s;
  }
  .btn-ghost:hover { border-color: var(--ink); }

  /* hero mock covers */
  .hero-covers {
    display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: end;
  }
  .hero-cover {
    border-radius: 4px; overflow: hidden;
    box-shadow: 0 16px 48px rgba(26,23,20,0.12);
    aspect-ratio: 3/4;
    display: flex; flex-direction: column; justify-content: flex-end;
    padding: 20px; position: relative;
  }
  .hero-cover:first-child { margin-bottom: 32px; }
  .hc-meta {
    font-size: 9px; letter-spacing: 0.2em; text-transform: uppercase;
    color: rgba(255,255,255,0.55); margin-bottom: 6px;
  }
  .hc-tag {
    display: inline-block;
    border: 1px solid rgba(201,169,110,0.7);
    color: var(--gold); font-size: 9px; letter-spacing: 0.16em;
    text-transform: uppercase; padding: 3px 8px; border-radius: 1px;
    margin-bottom: 10px;
  }
  .hc-title {
    font-family: 'Playfair Display', serif;
    font-size: 20px; color: white; font-weight: 400; line-height: 1.2;
  }
  .hc-title em { font-style: italic; }
  .hc-sub {
    font-size: 10px; color: rgba(255,255,255,0.5);
    letter-spacing: 0.1em; margin-top: 4px;
  }

  /* ── SECTION SHELL ── */
  .section { padding: 96px 48px; background: #faf8f5; }
  .section-inner { max-width: 1200px; margin: 0 auto; }
  .section-alt { background: #f2ede7 !important; }
  .sh { margin-bottom: 56px; }
  .eyebrow {
    display: block; font-size: 11px; font-weight: 500;
    letter-spacing: 0.2em; text-transform: uppercase;
    color: #c9a96e; margin-bottom: 14px;
  }
  .s-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(26px, 3vw, 40px); font-weight: 400;
    line-height: 1.15; color: #1a1714; margin-bottom: 14px;
  }
  .s-sub {
    font-size: 15px; color: #8a8178; line-height: 1.75;
    max-width: 500px;
  }

  /* ── TEMPLATE CARDS ── */
  .lp-filter-row {
    display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 52px;
  }
  .lp-f-tab {
    padding: 8px 20px; border-radius: 100px;
    border: 1px solid var(--border); background: transparent;
    font-family: 'DM Sans', sans-serif; font-size: 12.5px;
    color: var(--muted); cursor: pointer; transition: all 0.18s;
    letter-spacing: 0.02em;
  }
  .lp-f-tab:hover { border-color: var(--ink); color: var(--ink); }
  .lp-f-tab.active { background: var(--ink); color: var(--white); border-color: var(--ink); }

  .lp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 28px;
  }
  .lp-card {
    background: var(--white);
    border: 1px solid var(--border); border-radius: 4px;
    overflow: hidden; cursor: pointer;
    transition: transform 0.22s, box-shadow 0.22s;
  }
  .lp-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 48px rgba(26,23,20,0.09);
  }

  .lp-cover {
    position: relative; aspect-ratio: 3/4;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 20px;
  }
  .lp-cover-top { display: flex; justify-content: flex-end; }
  .lp-vol {
    font-size: 9px; letter-spacing: 0.18em; text-transform: uppercase;
    color: rgba(255,255,255,0.5);
  }
  .lp-cover-mid { flex: 1; }
  .lp-cat-tag {
    display: inline-block;
    border: 1px solid rgba(201,169,110,0.65);
    color: var(--gold); font-size: 9px; letter-spacing: 0.16em;
    text-transform: uppercase; padding: 3px 9px; border-radius: 1px;
    margin-bottom: 10px;
  }
  .lp-name {
    font-family: 'Playfair Display', serif;
    font-size: 26px; font-weight: 700; color: white; line-height: 1.1;
  }
  .lp-edition {
    font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase;
    color: rgba(255,255,255,0.5); margin-top: 6px;
  }
  .lp-quote-bar {
    margin-top: 14px; border-left: 2px solid rgba(201,169,110,0.5);
    padding: 6px 10px;
    font-size: 11.5px; color: rgba(255,255,255,0.7);
    font-style: italic; line-height: 1.5;
    background: rgba(0,0,0,0.15); border-radius: 0 2px 2px 0;
  }
  .lp-sections {
    margin-top: 8px; font-size: 10.5px;
    color: rgba(255,255,255,0.45); letter-spacing: 0.04em;
  }
  .lp-footer {
    padding: 16px 20px;
    display: flex; justify-content: space-between; align-items: flex-start;
    border-top: 1px solid var(--border);
  }
  .lp-footer-name {
    font-size: 14px; font-weight: 500; color: var(--ink); margin-bottom: 3px;
  }
  .lp-footer-desc { font-size: 12px; color: var(--muted); }
  .lp-footer-price { text-align: right; }
  .lp-price-amt { font-size: 15px; font-weight: 500; color: var(--gold); }
  .lp-price-label { font-size: 11px; color: var(--muted); margin-top: 1px; }
  .lp-preview-btn {
    display: block; width: calc(100% - 40px); margin: 0 20px 16px;
    padding: 11px; border-radius: 2px;
    border: 1px solid var(--border); background: transparent;
    font-family: 'DM Sans', sans-serif; font-size: 12.5px;
    color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase;
    cursor: pointer; transition: all 0.18s;
  }
  .lp-preview-btn:hover { border-color: var(--ink); color: var(--ink); }

  /* ── PRICING ── */
  .pricing-grid {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px;
  }
  .p-card {
    background: var(--white); border: 1px solid var(--border);
    border-radius: 4px; padding: 40px 32px; position: relative;
    transition: border-color 0.2s, box-shadow 0.2s; cursor: pointer;
  }
  .p-card:hover { border-color: var(--gold); box-shadow: 0 8px 32px rgba(201,169,110,0.12); }
  .p-card.pop { border-color: var(--gold); }
  .p-badge {
    position: absolute; top: -13px; left: 50%; transform: translateX(-50%);
    background: var(--gold); color: var(--white);
    font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase;
    padding: 4px 14px; border-radius: 100px; white-space: nowrap;
  }
  .p-pages {
    font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase;
    color: #8a8178; margin-bottom: 16px;
  }
  .p-price {
    font-family: 'Playfair Display', serif;
    font-size: 48px; font-weight: 400; color: #1a1714; line-height: 1;
  }
  .p-price sup { font-size: 22px; vertical-align: super; }
  .p-tagline { font-size: 13px; color: #8a8178; margin-top: 12px; line-height: 1.6; }
  .p-divider { border: none; border-top: 1px solid var(--border); margin: 24px 0; }
  .p-features { display: flex; flex-direction: column; gap: 10px; }
  .p-feat {
    font-size: 13px; color: var(--muted);
    display: flex; align-items: center; gap: 10px;
  }
  .p-feat-dot {
    width: 5px; height: 5px; border-radius: 50%;
    background: var(--gold); flex-shrink: 0;
  }
  .p-cta {
    display: block; width: 100%; margin-top: 28px;
    padding: 13px; border-radius: 2px; text-align: center;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
    letter-spacing: 0.05em; cursor: pointer; transition: all 0.18s;
    border: 1px solid var(--border); background: transparent; color: var(--ink);
  }
  .p-card.pop .p-cta { background: var(--ink); color: white; border-color: var(--ink); }
  .p-cta:hover { opacity: 0.75; }

  /* ── HOW IT WORKS ── */
  .how-grid {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 48px;
  }
  .how-num {
    font-family: 'Playfair Display', serif;
    font-size: 48px; font-style: italic; color: var(--gold-lt);
    line-height: 1; margin-bottom: 20px;
  }
  .how-line { width: 32px; height: 1px; background: var(--gold); margin-bottom: 20px; }
  .how-t {
    font-family: 'Playfair Display', serif;
    font-size: 20px; font-weight: 400; color: var(--ink); margin-bottom: 10px;
  }
  .how-d { font-size: 14px; color: var(--muted); line-height: 1.75; }

  /* ── NFC SECTION ── */
  .nfc-wrap {
    background: var(--surface);
    border: 1px solid var(--border); border-radius: 4px;
    padding: 64px; display: grid;
    grid-template-columns: 1fr auto; gap: 64px; align-items: center;
  }
  .nfc-eyebrow {
    font-size: 11px; font-weight: 500; letter-spacing: 0.2em;
    text-transform: uppercase; color: var(--gold); margin-bottom: 14px; display: block;
  }
  .nfc-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(24px, 2.8vw, 36px); font-weight: 400;
    color: var(--ink); line-height: 1.2; margin-bottom: 16px;
  }
  .nfc-title em { font-style: italic; color: var(--gold); }
  .nfc-body { font-size: 14.5px; color: var(--muted); line-height: 1.8; margin-bottom: 28px; max-width: 500px; }
  .nfc-pill {
    display: inline-flex; align-items: center; gap: 16px;
    border: 1px solid var(--border); border-radius: 2px; padding: 14px 24px;
    background: var(--white);
  }
  .nfc-pill-label { font-size: 13px; color: var(--muted); }
  .nfc-pill-price {
    font-family: 'Playfair Display', serif;
    font-size: 26px; color: var(--gold);
  }
  .nfc-chip {
    width: 160px; height: 160px; border-radius: 50%;
    border: 1px solid var(--border); background: var(--white);
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; gap: 10px;
    box-shadow: 0 4px 24px rgba(26,23,20,0.07);
    position: relative;
  }
  .nfc-chip-icon { font-size: 36px; }
  .nfc-chip-text {
    font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase;
    color: var(--muted);
  }
  .nfc-ring {
    position: absolute; border-radius: 50%;
    border: 1px solid var(--border);
    animation: pulse 2.8s ease-out infinite;
  }
  .nfc-ring:nth-child(1) { inset: -20px; animation-delay: 0s; }
  .nfc-ring:nth-child(2) { inset: -40px; animation-delay: 0.7s; }
  @keyframes pulse { 0%{opacity:.5} 100%{opacity:0;transform:scale(1.06)} }

  /* ── SEAMLESS REVIEWS MARQUEE ── */
  .marquee-wrap { overflow: hidden; width: 100%; position: relative; padding: 20px 0; }
  .marquee-track { display: flex; width: max-content; animation: scroll 35s linear infinite; }
  .marquee-track:hover { animation-play-state: paused; }
  @keyframes scroll { to { transform: translateX(-50%); } }
  .review-card { width: 340px; background: var(--white); border: 1px solid var(--border); padding: 32px; border-radius: 4px; display: flex; flex-direction: column; gap: 16px; margin-right: 24px; flex-shrink: 0; box-shadow: 0 10px 30px rgba(0,0,0,0.02); white-space: normal; }
  .review-stars { color: var(--gold); font-size: 16px; letter-spacing: 2px; }
  .review-text { font-size: 14.5px; color: var(--muted); line-height: 1.7; font-style: italic; flex: 1; }
  .review-name { font-family: 'Playfair Display', serif; font-size: 18px; color: var(--ink); font-weight: 500; border-top: 1px solid var(--border); padding-top: 16px; display: flex; justify-content: space-between; align-items: center; }

  /* ── FOOTER ── */
  .footer {
    background: var(--white); border-top: 1px solid var(--border);
    padding: 72px 48px 36px;
  }
  .footer-inner { max-width: 1200px; margin: 0 auto; }
  .footer-grid {
    display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: 48px;
    margin-bottom: 56px;
  }
  .f-logo {
    font-family: 'Playfair Display', serif;
    font-size: 20px; color: var(--ink); margin-bottom: 12px;
  }
  .f-logo em { font-style: italic; color: var(--gold); }
  .f-tagline { font-size: 13px; color: var(--muted); line-height: 1.7; max-width: 220px; }
  .f-col-head {
    font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase;
    color: var(--ink); font-weight: 500; margin-bottom: 18px;
  }
  .f-col a {
    display: block; font-size: 13px; color: var(--muted);
    text-decoration: none; margin-bottom: 11px; transition: color 0.18s;
  }
  .f-col a:hover { color: var(--ink); }
  .footer-bottom {
    border-top: 1px solid var(--border); padding-top: 24px;
    display: flex; justify-content: space-between; align-items: center;
  }
  .f-copy { font-size: 12px; color: var(--muted); }
  .f-sa { font-size: 12px; color: var(--muted); }
  .f-sa em { color: var(--gold); font-style: normal; }

  /* ── RESPONSIVE ── */
  @media (max-width: 960px) {
    .nav-inner { padding: 0 24px; }
    .hero { grid-template-columns: 1fr; gap: 48px; padding: 64px 24px 56px; }
    .hero-covers { max-width: 360px; margin: 0 auto; }
    .section { padding: 72px 24px; }
    .pricing-grid { grid-template-columns: 1fr; gap: 20px; }
    .how-grid { grid-template-columns: 1fr; gap: 36px; }
    .nfc-wrap { grid-template-columns: 1fr; padding: 40px; gap: 40px; }
    .footer { padding: 56px 24px 28px; }
    .footer-grid { grid-template-columns: 1fr 1fr; gap: 32px; }
    .lp-grid { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
  }
  @media (max-width: 860px) {
    .nav-links { display: none; }
    .hamburger { display: block; }
  }
  @media (max-width: 560px) {
    .footer-grid { grid-template-columns: 1fr; }
    .hero-covers { grid-template-columns: 1fr 1fr; }
  }
`;

export default function MemoireLanding() {
  const [cat, setCat] = useState("All");
  const [user, setUser] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [pageOptions, setPageOptions] = useState(DEFAULT_PAGE_OPTIONS);
  const [discounts, setDiscounts] = useState({});
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [availability, setAvailability] = useState({});
  
  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [showReviews, setShowReviews] = useState(false);

  useEffect(() => {
    fetchAllTemplates().then(setTemplates);
    fetchPricing().then(({ pageOptions, discounts }) => { setPageOptions(pageOptions); setDiscounts(discounts || {}); });
    fetchAllAvailability().then(setAvailability);
    
    // Fetch ONLY Featured Reviews for the Marquee
    const fetchReviews = async () => {
      try {
        const configSnap = await getDoc(doc(db, "settings", "reviews_config"));
        if (configSnap.exists() && configSnap.data().showReviews !== false) {
          setShowReviews(true);
          const q = query(collection(db, "reviews"), where("featured", "==", true));
          const snap = await getDocs(q);
          const revs = [];
          snap.forEach(d => revs.push({ id: d.id, ...d.data() }));
          revs.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
          setReviews(revs);
        }
      } catch (err) {
        console.error("Failed to load reviews:", err);
      }
    };
    fetchReviews();
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => { document.body.style.overflow = "auto"; };
  }, [mobileMenuOpen]);

  const getPriceForPages = (basePriceOverride, pages) => {
    if (basePriceOverride) return applyDiscountToPrice(basePriceOverride, pages, discounts);
    const opt = pageOptions.find(p => p.pages === pages);
    return opt ? { price: opt.price, originalPrice: opt.originalPrice } : { price: 259, originalPrice: null };
  };

  const PRICING = pageOptions.map(p => ({
    pages: `${p.pages} pages`,
    price: p.price,
    originalPrice: p.originalPrice,
    pop: !!p.popular,
    tagline: p.pages === 12
      ? "Perfect for a focused, intimate story."
      : "The complete collector's edition, room for every memory.",
    features: [`${p.pages} full colour pages`, "1 template design", "QR code page included", "NFC video tap to play included"],
  }));

  const cats = ["All", ...Array.from(new Set(templates.map(t => t.category))).sort()];

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribeAuth();
  }, []);

  const filtered = cat === "All"
  ? [...templates].sort((a, b) => a.name.localeCompare(b.name))
  : templates.filter(t => t.category === cat);

  const handleStartCreating = (templateId) => {
    setMobileMenuOpen(false); 
    if (user) {
      navigate('/templates', templateId ? { state: { templateId } } : undefined);
    } else {
      navigate('/auth', { state: { from: { pathname: '/templates', state: templateId ? { templateId } : undefined } } });
    }
  };

  const handleAccountRoute = (e, path) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate(path);
  }

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await signOut(auth);
    navigate('/');
  };

  const handleMobileScroll = (id) => {
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 200);
  };

  // Duplicate reviews for seamless infinite scrolling
  const doubleReviews = [...reviews, ...reviews];

  return (
    <>
      <style>{css}</style>

      {/* REFINED MINIMALIST MOBILE MENU OVERLAY */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-header">
          <div className="nav-logo">Mém<em>oire Create</em></div>
          <button className="hamburger" onClick={() => setMobileMenuOpen(false)}>
            <X size={26} strokeWidth={1.5} />
          </button>
        </div>
        
        <div className="mobile-nav-links">
          <a href="#templates" onClick={(e) => { e.preventDefault(); handleMobileScroll('templates'); }}>Templates</a>
          <a href="/gallery" onClick={(e) => { e.preventDefault(); setMobileMenuOpen(false); navigate('/gallery'); }}>Gallery</a>
          <a href="#pricing" onClick={(e) => { e.preventDefault(); handleMobileScroll('pricing'); }}>Pricing</a>
          <a href="#reviews" onClick={(e) => { e.preventDefault(); handleMobileScroll('reviews'); }}>Reviews</a>
          <a href="#how" onClick={(e) => { e.preventDefault(); handleMobileScroll('how'); }}>How it works</a>
          <a href="#nfc" onClick={(e) => { e.preventDefault(); handleMobileScroll('nfc'); }}>NFC add on</a>
          <a href="/faq" onClick={(e) => { e.preventDefault(); setMobileMenuOpen(false); navigate('/faq'); }}>FAQ</a>
        </div>

        <div className="mobile-nav-bottom">
          {user ? (
            <div style={{ paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
                <div className="mobile-profile-avatar">{user.email ? user.email.substring(0, 2).toUpperCase() : 'ME'}</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 2 }}>Signed In</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>{user.email}</span>
                </div>
              </div>
              <button className="btn-ghost" style={{ width: '100%', marginBottom: 12, padding: '14px' }} onClick={() => { setMobileMenuOpen(false); navigate('/dashboard'); }}>My Orders</button>
              <button className="btn-ghost" style={{ width: '100%', marginBottom: 12, padding: '14px' }} onClick={() => { setMobileMenuOpen(false); navigate('/drafts'); }}>My Drafts</button>
              <button style={{ width: '100%', padding: '14px', background: 'transparent', border: 'none', color: 'var(--muted)', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }} onClick={handleLogout}>Log out</button>
            </div>
          ) : (
            <div style={{ paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
              <button className="btn-ghost" style={{ width: '100%', marginBottom: 12, padding: '14px' }} onClick={() => { setMobileMenuOpen(false); navigate('/auth'); }}>Sign in</button>
              <button className="btn-primary" style={{ width: '100%', padding: '14px' }} onClick={() => handleStartCreating()}>Sign up & create</button>
            </div>
          )}
        </div>
      </div>

      {/* NAV */}
      <nav className="nav">
        <div className="nav-inner">
          <div className="nav-logo" onClick={() => navigate("/")} style={{ cursor: 'pointer' }}>
            Mém<em>oire Create</em>
          </div>
          
          <button className="hamburger" onClick={() => setMobileMenuOpen(true)}>
            <Menu size={24} strokeWidth={1.5} />
          </button>

          <div className="nav-links">
            <a href="#templates">Templates</a>
            <a href="/gallery" onClick={(e) => { e.preventDefault(); navigate('/gallery'); }}>Gallery</a>
            <a href="#pricing">Pricing</a>
            <a href="#reviews">Reviews</a>
            <a href="#how">How it works</a>
            <a href="/faq" onClick={(e) => { e.preventDefault(); navigate('/faq'); }}>FAQ</a>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <a href="/dashboard" onClick={(e) => handleAccountRoute(e, '/dashboard')}>My Orders</a>
                <a href="/drafts" onClick={(e) => handleAccountRoute(e, '/drafts')}>My Drafts</a>
                <div 
                  className="nav-profile" 
                  onClick={(e) => handleAccountRoute(e, '/dashboard')}
                  title="My Dashboard"
                >
                  {user.email ? user.email.substring(0, 2).toUpperCase() : 'ME'}
                </div>
                <button className="nav-btn" onClick={handleLogout}>Log out</button>
              </div>
            ) : (
              <>
                <a href="/auth" onClick={(e) => handleAccountRoute(e, '/auth')}>Sign in</a>
                <button className="nav-btn" onClick={() => handleStartCreating()}>Create yours</button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div className="hero-section">
        <div className="hero">
          <div>
            <div className="hero-eyebrow">Print · Personalise · Cherish</div>
            <h1 className="hero-h1">Your memories,<br />printed as a<br /><em>magazine.</em></h1>
            <p className="hero-p">Mémoire Create turns your most meaningful moments into a beautifully designed, print on demand personalised magazine delivered anywhere in South Africa.</p>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => handleStartCreating()}>Choose a template</button>
              <button className="btn-ghost hide-mobile" onClick={(e) => { e.preventDefault(); document.getElementById('templates').scrollIntoView(); }}>See examples</button>
            </div>
          </div>
          <div className="hero-covers">
            {templates.slice(0, 2).map(t => (
              <div key={t.id} className="hero-cover" style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.8) 100%), url(${t.coverImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="hc-meta">{t.vol}</div>
                <div className="hc-tag">{t.category}</div>
                <div className="hc-title">{t.name}</div>
                <div className="hc-sub">{t.edition}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TEMPLATES */}
      <section className="section section-alt" id="templates">
        <div className="section-inner">
          <div className="sh">
            <span className="eyebrow">Template Gallery</span>
            <h2 className="s-title">Find your story's cover</h2>
            <p className="s-sub">Curated templates for life's most meaningful chapters, each fully personalised with your words.</p>
          </div>
          <div className="lp-filter-row">
            {cats.map(c => (
              <button key={c} className={`lp-f-tab ${cat === c ? "active" : ""}`} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
          <div className="lp-grid">
            {filtered.map(t => {
              const baseOpt = pageOptions[0] || { pages: 12, price: 259 };
              const info = getPriceForPages(t.basePrice, baseOpt.pages);

              return (
                <div key={t.id} className="lp-card" onClick={() => !isTemplateFullyUnavailable(availability, t.id, pageOptions) && handleStartCreating(t.id)} style={isTemplateFullyUnavailable(availability, t.id, pageOptions) ? { cursor: "default" } : undefined}>
                  <div className="lp-cover" style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.85) 100%), url(${t.coverImg})`, backgroundSize: 'cover', backgroundPosition: 'center', ...(isTemplateFullyUnavailable(availability, t.id, pageOptions) ? { filter: "grayscale(0.6)" } : {}) }}>
                    <div className="lp-cover-top">
                      <span className="lp-vol">{t.vol}</span>
                      {isTemplateFullyUnavailable(availability, t.id, pageOptions) && (
                        <span style={{ background: "#c0392b", color: "white", fontSize: 10, padding: "3px 10px", borderRadius: 100, fontWeight: 500 }}>Sold Out</span>
                      )}
                    </div>
                    <div className="lp-cover-mid" />
                    <div className="lp-cover-bot">
                      <div className="lp-cat-tag">{t.category}</div>
                      <div className="lp-name">{t.name}</div>
                      <div className="lp-edition">{t.edition}</div>
                      <div className="lp-quote-bar">{t.quote}</div>
                      <div className="lp-sections">{t.sectionStr}</div>
                    </div>
                  </div>
                  <div className="lp-footer">
                    <div>
                      <div className="lp-footer-name">{t.name}</div>
                      <div className="lp-footer-desc">{t.desc}</div>
                    </div>
                    <div className="lp-footer-price">
                      {info.originalPrice && (
                        <div style={{ fontSize: 11.5, color: "#b8b0a8", textDecoration: "line-through" }}>R{info.originalPrice}</div>
                      )}
                      <div className="lp-price-amt">R{info.price}+</div>
                      <div className="lp-price-label">from {baseOpt.pages} pages</div>
                    </div>
                  </div>
                  <button className="lp-preview-btn" onClick={(e) => { e.stopPropagation(); handleStartCreating(t.id); }}>Preview template</button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section" id="pricing">
        <div className="section-inner">
          <div className="sh">
            <span className="eyebrow">Pricing</span>
            <h2 className="s-title">Simple, honest pricing</h2>
            <p className="s-sub">Pay once. Print once. Keep forever. Delivery available anywhere in South Africa.</p>
          </div>
          <div className="pricing-grid">
            {PRICING.map((p, i) => (
              <div key={i} className={`p-card ${p.pop ? "pop" : ""}`} onClick={() => handleStartCreating()}>
                {p.pop && <div className="p-badge">Most Popular</div>}
                <div className="p-pages">{p.pages}</div>
                {p.originalPrice && (
                  <div style={{ fontSize: 16, color: "#b8b0a8", textDecoration: "line-through", marginBottom: 2 }}>R{p.originalPrice}</div>
                )}
                <div className="p-price"><sup>R</sup>{p.price}</div>
                <div className="p-tagline">{p.tagline}</div>
                <hr className="p-divider" />
                <div className="p-features">
                  {p.features.map((f, fi) => (
                    <div key={fi} className="p-feat">
                      <div className="p-feat-dot" />
                      {f}
                    </div>
                  ))}
                </div>
                <button className="p-cta" onClick={(e) => { e.stopPropagation(); handleStartCreating(); }}>Get started</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section section-alt" id="how">
        <div className="section-inner">
          <div className="sh">
            <span className="eyebrow">The Process</span>
            <h2 className="s-title">Three steps to your magazine</h2>
            <p className="s-sub">From choosing your template to holding it in your hands, the whole process takes minutes.</p>
          </div>
          <div className="how-grid">
            {[
              { n: "01", title: "Choose your template", desc: "Browse six curated templates across categories like Graduation, Relationships, Birthdays, and more. Pick the one that fits your story." },
              { n: "02", title: "Personalise every page", desc: "Add your title, dedication, section text, and a URL that auto generates a QR code. Optionally add an NFC video for free." },
              { n: "03", title: "We print and deliver", desc: "We print your magazine professionally (1 to 2 business days), then ship it anywhere in South Africa via your choice of courier." },
            ].map((s, i) => (
              <div key={i} className="how-step">
                <div className="how-num">{s.n}</div>
                <div className="how-line" />
                <div className="how-t">{s.title}</div>
                <div className="how-d">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NFC */}
      <section className="section" id="nfc">
        <div className="section-inner">
          <div className="nfc-wrap">
            <div>
              <span className="nfc-eyebrow">NFC Add on</span>
              <h2 className="nfc-title">Tap to unlock<br />a <em>living memory</em></h2>
              <p className="nfc-body">
                Add an NFC chip to your magazine at no extra cost. Upload a video, a speech, a slideshow, a personal message, and anyone with a smartphone can tap the cover to watch it instantly. No app, no link to type.
              </p>
              <div className="nfc-pill">
                <span className="nfc-pill-label">Included with every order</span>
                <span className="nfc-pill-price">Free</span>
              </div>
            </div>
            <div className="nfc-chip">
              <div className="nfc-ring" />
              <div className="nfc-ring" />
              <div className="nfc-chip-icon">📱</div>
              <div className="nfc-chip-text">Tap to play</div>
            </div>
          </div>
        </div>
      </section>

      {/* SEAMLESS REVIEWS MARQUEE */}
      {showReviews && (
        <section className="section section-alt" id="reviews" style={{ borderTop: "1px solid #d6cfc7", padding: "80px 0" }}>
          <div className="sh" style={{ textAlign: "center", marginBottom: 40, padding: "0 48px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>Real Stories</span>
            <h2 className="s-title" style={{ marginBottom: 20 }}>Loved by our customers</h2>
            <button className="btn-ghost" onClick={() => navigate('/review')}>Write a Review</button>
          </div>
          {reviews.length > 0 && (
            <div className="marquee-wrap">
              <div className="marquee-track">
                {doubleReviews.map((r, i) => (
                  <div key={i} className="review-card">
                    <div className="review-stars">{"★".repeat(r.rating)}</div>
                    <p className="review-text">"{r.text}"</p>
                    <div className="review-name">
                      — {r.name}
                      {r.userId && <span style={{ fontSize: 10, background: "#f2ede7", padding: "4px 8px", borderRadius: 100, color: "#8a8178", fontWeight: 600 }}>Verified Buyer</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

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
              <a href="#templates">Templates</a>
              <a href="/gallery">Gallery</a>
              <a href="#pricing">Pricing</a>
              <a href="#how">How it works</a>
            </div>
            <div className="f-col">
              <div className="f-col-head">Account</div>
              {!user && <a href="/auth" onClick={(e) => handleAccountRoute(e, '/auth')}>Sign in</a>}
              {!user && <a href="/auth" onClick={(e) => handleAccountRoute(e, '/auth')}>Register</a>}
              <a href="/dashboard" onClick={(e) => handleAccountRoute(e, user ? '/dashboard' : '/auth')}>My orders</a>
              <a href="/drafts" onClick={(e) => handleAccountRoute(e, user ? '/drafts' : '/auth')}>My drafts</a>
              <a href="/review" onClick={(e) => handleAccountRoute(e, user ? '/review' : '/auth')}>Write a Review</a>
            </div>
            <div className="f-col">
              <div className="f-col-head">Contact</div>
              <a href="#">support@memoirecreate.co.za</a>
              <a href="#">WhatsApp support</a>
              <a href="#">Instagram</a>
              <a href="/faq" onClick={(e) => { e.preventDefault(); navigate('/faq'); }}>FAQ</a>
              <a href="/terms" onClick={(e) => { e.preventDefault(); navigate('/terms'); }}>Terms of Service</a>
              <a href="/privacy" onClick={(e) => { e.preventDefault(); navigate('/privacy'); }}>Privacy Policy</a>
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