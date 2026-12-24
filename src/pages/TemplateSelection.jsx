import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { db } from "../firebase/config";
import { fetchAllTemplates } from "../data/templates";
import { fetchPricing, applyDiscountToPrice, DEFAULT_PAGE_OPTIONS } from "../data/pricing";
import { fetchAllAvailability, isPageAvailable, isTemplateFullyUnavailable } from "../data/availability";
import { MoodPicker, NameField } from "../components/BriefFields";
import { OCCASIONS, chooseTemplate } from "../magazine/brief";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Montserrat:wght@400;500;600;700&family=Caveat:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { background: #faf8f5 !important; color: #1a1714; font-family: 'DM Sans', sans-serif; -webkit-font-smoothing: antialiased; min-height: 100vh; }

  .nav { position: sticky; top: 0; z-index: 200; background: rgba(250,248,245,0.96); backdrop-filter: blur(14px); border-bottom: 1px solid #d6cfc7; height: 64px; }
  .nav-inner { max-width: 1200px; margin: 0 auto; padding: 0 48px; height: 100%; display: flex; align-items: center; justify-content: space-between; }
  .nav-logo { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 500; color: #1a1714; cursor: pointer; }
  .nav-logo em { font-style: italic; color: #c9a96e; }
  .nav-steps { display: flex; align-items: center; gap: 6px; }
  .nav-step { display: flex; align-items: center; gap: 7px; font-size: 12px; color: #8a8178; }
  .nav-step.active { color: #1a1714; font-weight: 500; }
  .nav-step-dot { width: 22px; height: 22px; border-radius: 50%; border: 1px solid #d6cfc7; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 500; background: #faf8f5; color: #8a8178; }
  .nav-step.active .nav-step-dot { background: #1a1714; color: white; border-color: #1a1714; }
  .nav-step.done .nav-step-dot { background: #c9a96e; color: white; border-color: #c9a96e; }
  .nav-divider { width: 24px; height: 1px; background: #d6cfc7; }

  .page { background: #faf8f5; min-height: 100vh; padding: 52px 48px 120px; }
  .page-inner { max-width: 1200px; margin: 0 auto; }
  .page-eyebrow { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #c9a96e; margin-bottom: 10px; }
  .page-title { font-family: 'Playfair Display', serif; font-size: clamp(28px, 3.5vw, 44px); font-weight: 400; color: #1a1714; margin-bottom: 10px; }
  .page-title em { font-style: italic; color: #c9a96e; }
  .page-sub { font-size: 15px; color: #8a8178; line-height: 1.7; margin-bottom: 44px; max-width: 520px; }

  /* ── TEMPLATE CARDS (Namespaced to .ts- to prevent leaks) ── */
  .ts-filter-row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 48px; }
  .ts-f-tab { padding: 9px 22px; border-radius: 100px; border: 1px solid #d6cfc7; background: transparent; font-family: 'DM Sans', sans-serif; font-size: 13px; color: #8a8178; cursor: pointer; transition: all 0.18s; }
  .ts-f-tab:hover { border-color: #1a1714; color: #1a1714; }
  .ts-f-tab.active { background: #1a1714; color: white; border-color: #1a1714; }

  .ts-list { display: flex; flex-direction: column; gap: 0; }
  .ts-card { background: #ffffff; border: 1px solid #d6cfc7; border-radius: 4px; overflow: hidden; cursor: pointer; transition: box-shadow 0.22s; margin-bottom: 28px; display: grid; grid-template-columns: 340px 1fr; }
  .ts-card:hover { box-shadow: 0 16px 48px rgba(26,23,20,0.1); }
  .ts-card.selected { border-color: #c9a96e; box-shadow: 0 0 0 2px rgba(201,169,110,0.3); }

  .ts-cover { position: relative; min-height: 480px; display: flex; flex-direction: column; justify-content: space-between; padding: 24px; }
  .ts-cover-top { display: flex; justify-content: space-between; align-items: flex-start; }
  .ts-vol { font-size: 9px; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(255,255,255,0.45); }
  .ts-selected-badge { background: #c9a96e; color: white; font-size: 10px; padding: 3px 10px; border-radius: 100px; letter-spacing: 0.06em; font-weight: 500; }
  .ts-cover-mid { flex: 1; }
  .ts-cat-tag { display: inline-block; border: 1px solid rgba(201,169,110,0.65); color: #c9a96e; font-size: 9px; letter-spacing: 0.16em; text-transform: uppercase; padding: 3px 10px; border-radius: 1px; margin-bottom: 10px; }
  .ts-name { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: white; line-height: 1.05; }
  .ts-edition { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.45); margin-top: 7px; }
  .ts-quote-bar { margin-top: 16px; border-left: 2px solid rgba(201,169,110,0.55); padding: 7px 12px; font-size: 12px; color: rgba(255,255,255,0.7); font-style: italic; line-height: 1.55; background: rgba(0,0,0,0.18); border-radius: 0 2px 2px 0; }
  .ts-sections-row { margin-top: 10px; font-size: 10.5px; color: rgba(255,255,255,0.38); letter-spacing: 0.04em; }

  .ts-info { padding: 36px 40px; display: flex; flex-direction: column; justify-content: space-between; }
  .ts-info-category { font-size: 11px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: #c9a96e; margin-bottom: 10px; }
  .ts-info-name { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 400; color: #1a1714; margin-bottom: 10px; }
  .ts-info-desc { font-size: 14px; color: #8a8178; line-height: 1.75; margin-bottom: 28px; }
  .ts-sections-label { font-size: 11px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; color: #1a1714; margin-bottom: 12px; }
  .ts-sections-list { display: flex; flex-direction: column; gap: 7px; margin-bottom: 32px; }
  .ts-section-item { display: flex; align-items: center; gap: 10px; font-size: 13px; color: #1a1714; }
  .ts-section-num { font-family: 'Playfair Display', serif; font-size: 13px; font-style: italic; color: #c9a96e; min-width: 20px; }

  .pc-label { font-size: 11px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; color: #1a1714; margin-bottom: 12px; }
  .pc-row { display: flex; gap: 8px; margin-bottom: 24px; }
  .pc-opt { flex: 1; padding: 10px 6px; border-radius: 2px; border: 1px solid #d6cfc7; background: white; cursor: pointer; text-align: center; transition: all 0.18s; }
  .pc-opt:hover { border-color: #c9a96e; }
  .pc-opt.active { border-color: #c9a96e; background: #fdf9f4; box-shadow: 0 0 0 2px rgba(201,169,110,0.18); }
  .pc-opt-pages { font-size: 12px; font-weight: 500; color: #1a1714; }
  .pc-opt-price { font-family: 'Playfair Display', serif; font-size: 16px; color: #c9a96e; margin-top: 2px; }
  .pc-opt-pop { font-size: 9px; color: #c9a96e; letter-spacing: 0.1em; text-transform: uppercase; margin-top: 2px; }

  .ts-price-row { display: flex; align-items: flex-end; justify-content: space-between; padding-top: 20px; border-top: 1px solid #d6cfc7; margin-bottom: 20px; }
  .ts-from { font-size: 12px; color: #8a8178; margin-bottom: 4px; }
  .ts-price { font-family: 'Playfair Display', serif; font-size: 36px; color: #1a1714; line-height: 1; }
  .ts-price sup { font-size: 16px; vertical-align: super; }
  .ts-price-note { font-size: 11px; color: #8a8178; margin-top: 3px; }
  .ts-btn-row { display: flex; gap: 10px; }
  .ts-btn-preview { flex: 1; padding: 13px; border-radius: 2px; border: 1px solid #d6cfc7; background: transparent; font-family: 'DM Sans', sans-serif; font-size: 13px; color: #8a8178; cursor: pointer; transition: all 0.18s; letter-spacing: 0.05em; }
  .ts-btn-preview:hover { border-color: #1a1714; color: #1a1714; }
  .ts-btn-select { flex: 2; padding: 13px; border-radius: 2px; border: none; background: #1a1714; color: white; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; transition: opacity 0.18s; letter-spacing: 0.05em; }
  .ts-btn-select:hover { opacity: 0.8; }
  .ts-btn-select.chosen { background: #c9a96e; }

  .overlay { position: fixed; inset: 0; z-index: 500; background: rgba(26,23,20,0.55); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 24px; }
  .modal { background: #faf8f5; border-radius: 4px; border: 1px solid #d6cfc7; max-width: 520px; width: 100%; max-height: 88vh; overflow-y: auto; padding: 40px; }
  .modal-close { float: right; background: none; border: none; cursor: pointer; font-size: 18px; color: #8a8178; margin: -4px -4px 0 12px; transition: color 0.18s; }
  .modal-close:hover { color: #1a1714; }
  .modal-eyebrow { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #c9a96e; margin-bottom: 8px; }
  .modal-title { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 400; color: #1a1714; margin-bottom: 8px; }
  .modal-desc { font-size: 14px; color: #8a8178; line-height: 1.7; margin-bottom: 28px; }
  .modal-sec-label { font-size: 11px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; color: #1a1714; margin-bottom: 12px; }
  .modal-sec-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 32px; }
  .modal-sec-item { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: #f2ede7; border: 1px solid #d6cfc7; border-radius: 2px; font-size: 13px; color: #1a1714; }
  .modal-sec-num { font-family: 'Playfair Display', serif; font-style: italic; color: #c9a96e; min-width: 20px; font-size: 14px; }
  .modal-pc-label { font-size: 11px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; color: #1a1714; margin-bottom: 12px; }
  .modal-pc-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 10px; margin-bottom: 28px; }
  .modal-pc-opt { padding: 14px 8px; border-radius: 2px; border: 1px solid #d6cfc7; background: white; cursor: pointer; text-align: center; transition: all 0.18s; }
  .modal-pc-opt:hover { border-color: #c9a96e; }
  .modal-pc-opt.active { border-color: #c9a96e; background: #fdf9f4; box-shadow: 0 0 0 2px rgba(201,169,110,0.18); }
  .modal-pc-pages { font-size: 12.5px; font-weight: 500; color: #1a1714; margin-bottom: 3px; }
  .modal-pc-price { font-family: 'Playfair Display', serif; font-size: 18px; color: #c9a96e; }
  .modal-pc-pop { font-size: 9px; color: #c9a96e; letter-spacing: 0.1em; text-transform: uppercase; margin-top: 3px; }
  .modal-total { display: flex; justify-content: space-between; align-items: center; padding: 16px 0; border-top: 1px solid #d6cfc7; border-bottom: 1px solid #d6cfc7; margin-bottom: 20px; }
  .modal-total-label { font-size: 13px; color: #8a8178; }
  .modal-total-price { font-family: 'Playfair Display', serif; font-size: 30px; color: #1a1714; }
  .btn-choose { width: 100%; padding: 14px; border-radius: 2px; border: none; background: #1a1714; color: white; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; letter-spacing: 0.05em; transition: opacity 0.18s; }
  .btn-choose:hover { opacity: 0.82; }

  .sticky-bar { position: fixed; bottom: 0; left: 0; right: 0; z-index: 300; background: rgba(250,248,245,0.97); backdrop-filter: blur(14px); border-top: 1px solid #d6cfc7; padding: 16px 48px; display: flex; align-items: center; justify-content: space-between; transform: translateY(100%); transition: transform 0.3s; }
  .sticky-bar.visible { transform: translateY(0); }
  .sb-name { font-size: 14px; font-weight: 500; color: #1a1714; }
  .sb-detail { font-size: 12px; color: #8a8178; margin-top: 2px; }
  .sb-right { display: flex; align-items: center; gap: 20px; }
  .sb-price { font-family: 'Playfair Display', serif; font-size: 26px; color: #1a1714; }
  .btn-continue { padding: 13px 32px; border-radius: 2px; border: none; background: #c9a96e; color: white; font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 500; cursor: pointer; letter-spacing: 0.05em; transition: opacity 0.18s; }
  .btn-continue:hover { opacity: 0.85; }

  @media (max-width: 860px) {
    .page { padding: 40px 20px 120px; }
    .nav-inner { padding: 0 20px; }
    .nav-steps { display: none; }
    .ts-card { grid-template-columns: 1fr; }
    .ts-cover { min-height: 420px; }
    .ts-info { padding: 24px; }
    .sticky-bar { padding: 14px 20px; }
  }
`;

export default function TemplateSelection() {
  const navigate = useNavigate();
  const location = useLocation();
  const incomingTemplateId = location.state?.templateId;

  const [dynamicTemplates, setDynamicTemplates] = useState([]);
  const [pageOptions, setPageOptions] = useState(DEFAULT_PAGE_OPTIONS);
  const [discounts, setDiscounts] = useState({});
  const [availability, setAvailability] = useState({});
  const [cat, setCat]           = useState("All");
  const [modal, setModal]       = useState(null);
  const [selected, setSelected] = useState(incomingTemplateId ?? null);
  const [pageCount, setPageCount] = useState(12);
  const [cardPages, setCardPages] = useState({});

  useEffect(() => {
    fetchAllTemplates().then(templates => {
      setDynamicTemplates(templates);
      if (incomingTemplateId) {
        const match = templates.find(t => t.id === incomingTemplateId);
        if (match) setCat(match.category);
      }
    });
   
   fetchPricing().then(({ pageOptions, discounts }) => { setPageOptions(pageOptions); setDiscounts(discounts || {}); });
    fetchAllAvailability().then(setAvailability);
  }, []);

  // ── AUTO SCROLL TO SELECTED TEMPLATE ──
  useEffect(() => {
    if (incomingTemplateId && dynamicTemplates.length > 0) {
      setTimeout(() => {
        const el = document.getElementById(`template-card-${incomingTemplateId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    }
  }, [incomingTemplateId, dynamicTemplates]);

  const trackInteraction = async (templateId, templateName) => {
    try {
      const { doc, setDoc, increment } = await import("firebase/firestore");
      const ref = doc(db, "template_analytics", String(templateId));
      await setDoc(ref, {
        id: templateId,
        name: templateName,
        opens: increment(1), 
        lastInteractedAt: new Date()
      }, { merge: true });
    } catch (err) {
      console.error("Failed to track interaction:", err);
    }
  };

  const handleContinue = () => {
    if (selected && selectedTemplate) {
      trackInteraction(selected, selectedTemplate.name);
    }
    navigate('/personalise', { state: { templateId: selected, pageCount, price } });
  };

  const ALL_DISPLAY_TEMPLATES = dynamicTemplates;

  // ── MAKE IT FOR ME: pick a template that suits the occasion and mood ──
  const [quick, setQuick] = useState({ names: "", mood: "classic", category: "" });
  const handleMakeForMe = () => {
    const pages = pageOptions.find((p) => p.pages === 12)?.pages || pageOptions[0]?.pages || 12;
    const inStock = ALL_DISPLAY_TEMPLATES.filter((t) => isPageAvailable(availability, t.id, pages));
    const match = chooseTemplate(inStock, quick.category, quick.mood);
    if (!match) return;
    trackInteraction(match.id, match.name, "selects");
    navigate('/personalise', {
      state: {
        templateId: match.id, pageCount: pages, price: getPriceForPages(match.basePrice, pages).price,
        brief: { names: quick.names, mood: quick.mood },
      },
    });
  };
  
  const displayCats = ["All", ...Array.from(new Set(ALL_DISPLAY_TEMPLATES.map(t => t.category))).sort()];

  const filtered = cat === "All"
  ? [...ALL_DISPLAY_TEMPLATES].sort((a, b) => a.name.localeCompare(b.name))
  : ALL_DISPLAY_TEMPLATES.filter(t => t.category === cat);
  const selectedTemplate = ALL_DISPLAY_TEMPLATES.find(t => t.id === selected);

  const getPriceForPages = (basePriceOverride, pages) => {
    if (basePriceOverride) return applyDiscountToPrice(basePriceOverride, pages, discounts);
    const opt = pageOptions.find(p => p.pages === pages);
    return opt ? { price: opt.price, originalPrice: opt.originalPrice } : { price: 259, originalPrice: null };
  };

  const { price, originalPrice } = getPriceForPages(selectedTemplate?.basePrice, pageCount);

  const getCardPages  = (id) => cardPages[id] || 12;
  const setCardPage   = (id, p) => setCardPages(prev => ({ ...prev, [id]: p }));
  const getCardPriceInfo = (id) => {
    const tmpl = ALL_DISPLAY_TEMPLATES.find(t => t.id === id);
    return getPriceForPages(tmpl?.basePrice, getCardPages(id));
  };

  return (
    <div style={{ background: "#faf8f5", minHeight: "100vh" }}>
      <style>{css}</style>

      <nav className="nav">
        <div className="nav-inner">
          <div className="nav-logo" onClick={() => navigate('/')}>Mém<em>oire</em></div>
          <div className="nav-steps">
            {["Template","Personalise","Order","Pay"].map((s,i) => (
              <span key={s} style={{ display:"flex", alignItems:"center", gap:6 }}>
                {i > 0 && <div className="nav-divider" />}
                <div className={`nav-step ${i === 0 ? "active" : ""}`}>
                  <div className="nav-step-dot">{i+1}</div>
                  <span>{s}</span>
                </div>
              </span>
            ))}
          </div>
        </div>
      </nav>

      <div className="page">
        <div className="page-inner">
          <button onClick={() => navigate('/')}
            style={{ background:'none', border:'none', padding:0, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", fontSize:13, color:'#8a8178', marginBottom:24, display:'inline-flex', alignItems:'center', gap:6 }}>
            ← Back to Home
          </button>

          <div className="page-eyebrow">Step 1 of 4</div>
          <h1 className="page-title">Choose your <em>template</em></h1>
          <p className="page-sub">3 templates, fully personalised with your photos and words on the next step.</p>

          <section className="mm-start" aria-label="Make it for me">
            <h2>Want us to design it for you?</h2>
            <p className="mm-lead">Tell us who it is for, add your photos, and see a finished magazine in about a minute.</p>
            <NameField value={quick.names} onChange={(names) => setQuick((q) => ({ ...q, names }))} />
            <div className="mm-field">
              <span className="mm-label">What is the occasion?</span>
              <div className="mm-chips">
                {OCCASIONS.map((o) => (
                  <button key={o.category} type="button" className={`mm-chip ${quick.category === o.category ? "on" : ""}`} aria-pressed={quick.category === o.category}
                    onClick={() => setQuick((q) => ({ ...q, category: o.category }))}>{o.label}</button>
                ))}
              </div>
            </div>
            <MoodPicker value={quick.mood} onChange={(mood) => setQuick((q) => ({ ...q, mood }))} />
            <button type="button" className="mm-primary" disabled={!quick.category || ALL_DISPLAY_TEMPLATES.length === 0} onClick={handleMakeForMe}>Design it for me</button>
          </section>

          <div className="ts-filter-row">
            {displayCats.map(c => (
              <button key={c} className={`ts-f-tab ${cat === c ? "active" : ""}`} onClick={() => setCat(c)}>
                {c} {c !== "All" && <span style={{ opacity:0.5, fontSize:11 }}>({ALL_DISPLAY_TEMPLATES.filter(t => t.category === c).length})</span>}
              </button>
            ))}
          </div>

          <div className="ts-list">
            {filtered.map(t => {
              const cp = getCardPages(t.id);
              const { price: cPrice, originalPrice: cOriginalPrice } = getCardPriceInfo(t.id);
              const isSelected = selected === t.id;
              return (
                <div key={t.id} id={`template-card-${t.id}`} className={`ts-card ${isSelected ? "selected" : ""}`}>
                  <div className="ts-cover"
                    style={{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.85) 100%), url(${t.coverImg})`, backgroundSize:'cover', backgroundPosition:'center', ...(isTemplateFullyUnavailable(availability, t.id, pageOptions) ? { filter: "grayscale(0.6)" } : {}) }}>
                    <div className="ts-cover-top">
                      <span className="ts-vol">{t.vol}</span>
                      {isTemplateFullyUnavailable(availability, t.id, pageOptions) && (
                        <span style={{ background: "#c0392b", color: "white", fontSize: 10, padding: "3px 10px", borderRadius: 100, letterSpacing: "0.06em", fontWeight: 500 }}>Sold Out</span>
                      )}
                    </div>
                    <div className="ts-cover-mid" />
                    <div className="ts-cover-bot">
                      <div className="ts-cat-tag">{t.category}</div>
                      <div className="ts-name">{t.name}</div>
                      <div className="ts-edition">{t.edition}</div>
                      <div className="ts-quote-bar">{t.quote}</div>
                      <div className="ts-sections-row">{t.sectionStr}</div>
                    </div>
                  </div>

                  <div className="ts-info">
                    <div className="ts-info-top">
                      <div className="ts-info-category">{t.category}</div>
                      <div className="ts-info-name">{t.name}</div>
                      <div className="ts-info-desc">{t.desc}</div>

                      <div className="ts-sections-label">What's inside</div>
                      <div className="ts-sections-list">
                        {t.sections.map((s, i) => (
                          <div key={i} className="ts-section-item">
                            <span className="ts-section-num">{String(i+1).padStart(2,"0")}</span>
                            {s}
                          </div>
                        ))}
                      </div>

                      <div className="pc-label">Page count</div>
                      <div className="pc-row">
                        {pageOptions.map(p => {
                          const optInfo = getPriceForPages(t.basePrice, p.pages);
                          const available = isPageAvailable(availability, t.id, p.pages);
                          return (
                            <div
                              key={p.pages}
                              className={`pc-opt ${cp === p.pages ? "active" : ""}`}
                              onClick={() => available && setCardPage(t.id, p.pages)}
                              style={!available ? { opacity: 0.4, cursor: "not-allowed", position: "relative" } : undefined}
                            >
                              <div className="pc-opt-pages">{p.pages} pages</div>
                              {available ? (
                                <>
                                  {optInfo.originalPrice && (
                                    <div style={{ fontSize: 10.5, color: "#b8b0a8", textDecoration: "line-through" }}>R{optInfo.originalPrice}</div>
                                  )}
                                  <div className="pc-opt-price">R{optInfo.price}</div>
                                  {p.popular && <div className="pc-opt-pop">Popular</div>}
                                </>
                              ) : (
                                <div style={{ fontSize: 10, color: "#c0392b", fontWeight: 600, marginTop: 2 }}>Sold out</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="ts-info-bottom">
                      <div className="ts-price-row">
                        <div>
                          <div className="ts-from">Price for {cp} pages</div>
                          {cOriginalPrice && (
                            <div style={{ fontSize: 13, color: "#b8b0a8", textDecoration: "line-through" }}>R{cOriginalPrice}</div>
                          )}
                          <div className="ts-price"><sup>R</sup>{cPrice}</div>
                        </div>
                      </div>
                      <div className="ts-btn-row">
                        <button className="ts-btn-preview" onClick={() => {
                          setModal(t);
                          trackInteraction(t.id, t.name, "previews");
                        }}>Preview</button>

                        {/* ── DOUBLE-CLICK TO CONTINUE ── */}
                        <button
                          className={`ts-btn-select ${isSelected ? "chosen" : ""}`}
                          disabled={!isPageAvailable(availability, t.id, cp)}
                          style={!isPageAvailable(availability, t.id, cp) ? { opacity: 0.4, cursor: "not-allowed" } : undefined}
                          onClick={() => {
                            if (!isPageAvailable(availability, t.id, cp)) return;
                            if (isSelected) {
                              handleContinue();
                            } else {
                              setSelected(t.id);
                              setPageCount(cp);
                              trackInteraction(t.id, t.name, "selects");
                            }
                          }}>
                          {isSelected ? "Continue to Personalise →" : !isPageAvailable(availability, t.id, cp) ? "Currently unavailable" : "Select this template"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {modal && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            <div className="modal-eyebrow">{modal.category}</div>
            <div className="modal-title">{modal.name}</div>
            <div className="modal-desc">{modal.desc}</div>
            <div className="modal-sec-label">What's inside</div>
            <div className="modal-sec-list">
              {modal.sections.map((s,i) => (
                <div key={i} className="modal-sec-item">
                  <span className="modal-sec-num">{String(i+1).padStart(2,"0")}</span>{s}
                </div>
              ))}
            </div>
            <div className="modal-pc-label">Choose page count</div>
            <div className="modal-pc-grid">
              {pageOptions.map(p => {
                const optInfo = getPriceForPages(modal.basePrice, p.pages);
                const available = isPageAvailable(availability, modal.id, p.pages);
                return (
                  <div
                    key={p.pages}
                    className={`modal-pc-opt ${pageCount === p.pages ? "active" : ""}`}
                    onClick={() => available && setPageCount(p.pages)}
                    style={!available ? { opacity: 0.4, cursor: "not-allowed" } : undefined}
                  >
                    <div className="modal-pc-pages">{p.pages} pages</div>
                    {available ? (
                      <>
                        {optInfo.originalPrice && (
                          <div style={{ fontSize: 11, color: "#b8b0a8", textDecoration: "line-through" }}>R{optInfo.originalPrice}</div>
                        )}
                        <div className="modal-pc-price">R{optInfo.price}</div>
                        {p.popular && <div className="modal-pc-pop">Popular</div>}
                      </>
                    ) : (
                      <div style={{ fontSize: 11, color: "#c0392b", fontWeight: 600 }}>Sold out</div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="modal-total">
              <span className="modal-total-label">Total</span>
              <span className="modal-total-price">
                {originalPrice && <span style={{ fontSize: 16, color: "#b8b0a8", textDecoration: "line-through", marginRight: 8 }}>R{originalPrice}</span>}
                <sup>R</sup>{price}
              </span>
            </div>
            
            {/* ── MODAL BUTTON TAKES YOU STRAIGHT TO EDITOR ── */}
            <button
              className="btn-choose"
              disabled={!isPageAvailable(availability, modal.id, pageCount)}
              style={!isPageAvailable(availability, modal.id, pageCount) ? { opacity: 0.4, cursor: "not-allowed" } : undefined}
              onClick={() => { 
                if (isPageAvailable(availability, modal.id, pageCount)) { 
                  trackInteraction(modal.id, modal.name, "selects");
                  navigate('/personalise', { state: { templateId: modal.id, pageCount, price } });
                } 
              }}
            >
              {isPageAvailable(availability, modal.id, pageCount) ? `Continue with ${modal.name} →` : "Currently unavailable"}
            </button>
          </div>
        </div>
      )}

      <div className={`sticky-bar ${selected ? "visible" : ""}`}>
        <div>
          <div className="sb-name">{selectedTemplate?.name}</div>
          <div className="sb-detail">{pageCount} pages · {selectedTemplate?.category}</div>
        </div>
        <div className="sb-right">
          <div>
            {originalPrice && <div style={{ fontSize: 13, color: "#8a8178", textDecoration: "line-through" }}>R{originalPrice}</div>}
            <div className="sb-price">R{price}</div>
          </div>
          <button
            className="btn-continue"
            disabled={!isPageAvailable(availability, selected, pageCount)}
            style={!isPageAvailable(availability, selected, pageCount) ? { opacity: 0.4, cursor: "not-allowed" } : undefined}
            onClick={handleContinue}
          >
            {isPageAvailable(availability, selected, pageCount) ? "Continue →" : "Unavailable"}
          </button>
        </div>
      </div>
    </div>
  );
}