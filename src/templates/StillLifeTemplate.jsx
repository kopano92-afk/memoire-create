import { useState } from "react";
import "./StillLifeTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton";
import { useMagazineDesign } from "../magazine/design";

export const STILL_LIFE_PAGE_COUNT = 12;


const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Georgia",    value: "Georgia, serif" },
  { label: "Mono",       value: "'Courier New', monospace" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fafafa", border:"1px solid #e2e2e2", borderRadius:4, padding:"6px 10px", boxShadow:"0 2px 8px rgba(0,0,0,0.06)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"white", border:"1px solid #e2e2e2", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <button
        onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#111" : "transparent", border:"1px solid #e2e2e2", color: ts.fontWeight==="700" ? "white" : "#111", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button
        onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#111" : "transparent", border:"1px solid #e2e2e2", color: ts.fontStyle==="italic" ? "white" : "#111", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"white", border:"1px solid #e2e2e2", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","11","12","13","14","16","18","20","24","28","32","36","42","48","56","64","72"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#111", border:"2px solid #e2e2e2" }} />
        <span style={{ fontSize:11, color:"#999" }}>Color</span>
        <input type="color" value={ts.color || "#111111"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"text", key:"sl1-masthead", defaultText:"Dress\nSharp", className:"sl-masthead", style:{ top:48, left:60, width:560 } },
    { type:"text", key:"sl1-masthead-sub", defaultText:"MAGAZINE", className:"sl-masthead-sub", style:{ top:198, left:62, width:400 } },
    { type:"static", key:"sl1-barcode", className:"sl-barcode", style:{ top:60, left:780, width:180 }, content:"▌▌▐▌▐▌▐▌▌▐▌" },
    { type:"text", key:"sl1-issueline1", defaultText:"MONTH YEAR", className:"sl-eyebrow-right", style:{ top:210, left:780, width:180 } },
    { type:"text", key:"sl1-issueline2", defaultText:"ISSUE NUMBER", className:"sl-eyebrow-right", style:{ top:230, left:780, width:180 } },
    { type:"slot", key:"sl1-cover-photo", label:"cover photo", style:{ top:365, left:345, width:610, height:635 } },
    { type:"text", key:"sl1-headline", defaultText:"COVER STORY\nHEADLINE HERE", className:"sl-cover-headline", style:{ top:390, left:60, width:270 } },
    { type:"text", key:"sl1-subhead", defaultText:"Supporting text for the cover story goes here", className:"sl-cover-subhead", style:{ top:495, left:60, width:250 } },
    { type:"text", key:"sl1-teaser1", defaultText:"Nailing the\nPerfect Fit", className:"sl-cover-teaser", style:{ top:645, left:60, width:250 } },
    { type:"text", key:"sl1-teaser2", defaultText:"Redefining\nModernity", className:"sl-cover-teaser", style:{ top:698, left:60, width:250 } },
    { type:"text", key:"sl1-teaser3", defaultText:"On Owning\nYour Own Style", className:"sl-cover-teaser", style:{ top:751, left:60, width:250 } },
    { type:"text", key:"sl1-teaser4", defaultText:"More than\nJust Trends", className:"sl-cover-teaser", style:{ top:818, left:60, width:250 } },
  ],
  // PAGE 2 — Full Bleed Portrait
  [
    { type:"slot", key:"sl2-photo", label:"feature portrait, full bleed", style:{ top:0, left:450, width:550, height:1414 } },
    { type:"text", key:"sl2-title", defaultText:"Feature\nName", className:"sl-feature-title", style:{ top:60, left:60, width:380 } },
    { type:"text", key:"sl2-kicker", defaultText:"TAKES CENTER STAGE", className:"sl-feature-kicker", style:{ top:230, left:60, width:350 } },
    { type:"text", key:"sl2-byline", defaultText:"By Author Name\nPhotography by Photographer Name", className:"sl-byline", style:{ top:310, left:60, width:380 } },
    { type:"text", key:"sl2-intro", defaultText:"A SHORT INTRO OR KICKER OF THE ARTICLE GOES HERE, BRIDGING THE HEADLINE AND THE STORY.", className:"sl-bold-caption", style:{ top:960, left:60, width:350 } },
    { type:"static", key:"sl2-pagenum", className:"sl-pagenum", style:{ top:1290, left:60, width:50 }, content:"2" },
  ],
  // PAGE 3 — Minimalist Grid
  [
    { type:"text", key:"sl3-caption", defaultText:"Caption or photo credit goes here.", className:"sl-caption-right", style:{ top:24, left:450, width:500 } },
    { type:"slot", key:"sl3-photo", label:"full bleed", dark:true, style:{ top:100, left:60, width:900, height:640 } },
    { type:"text", key:"sl3-col1", defaultText:"An opening drop-cap paragraph introduces the piece, setting the scene for the reader before the story unfolds across the following columns.", className:"sl-body-serif", style:{ top:800, left:60, width:270 } },
    { type:"text", key:"sl3-col2", defaultText:"The second column continues the narrative, offering supporting detail and quotes that build out the feature's core idea.", className:"sl-body-serif", style:{ top:800, left:365, width:270 } },
    { type:"text", key:"sl3-col3", defaultText:"A closing column wraps the thought, pointing the reader toward the next section or a final takeaway from the story.", className:"sl-body-serif", style:{ top:800, left:670, width:270 } },
    { type:"static", key:"sl3-pagenum", className:"sl-pagenum", style:{ top:1290, left:900, width:50 }, content:"3" },
  ],
  // PAGE 4
  [
    { type:"slot", key:"sl4-photo", label:"portrait", style:{ top:24, left:60, width:550, height:600 } },
    { type:"text", key:"sl4-caption", defaultText:"Caption or photo credit goes here.", className:"sl-caption-bold", style:{ top:632, left:60, width:550 } },
    { type:"text", key:"sl4-pullquote", defaultText:"A PULL QUOTE IS AN IMPACTFUL LINE TAKEN FROM THE ARTICLE, HIGHLIGHTED HERE.", className:"sl-pullquote", style:{ top:30, left:650, width:300 } },
    { type:"text", key:"sl4-body1", defaultText:"Body copy for the first column of the closing section, wrapping up the article's central theme.", className:"sl-body-serif-sm", style:{ top:850, left:60, width:270 } },
    { type:"text", key:"sl4-body2", defaultText:"The second column offers contact or subscription details, letting readers know how to stay in touch.", className:"sl-body-serif-sm", style:{ top:850, left:365, width:270 } },
    { type:"slot", key:"sl4-photo-small", label:"small photo", style:{ top:850, left:670, width:270, height:370 } },
    { type:"static", key:"sl4-pagenum", className:"sl-pagenum", style:{ top:1290, left:900, width:50 }, content:"4" },
  ],
  // PAGE 5 — Full Bleed Portrait #2
  [
    { type:"slot", key:"sl5-photo", label:"full bleed portrait", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"sl5-pagenum", className:"sl-pagenum-light", style:{ top:1290, left:900, width:50 }, content:"5" },
  ],
  // PAGE 6 — Aesthetic (Dark)
  [
    { type:"text", key:"sl6-adlabel", defaultText:"Advertisement", className:"sl-ad-label", style:{ top:50, left:60, width:500 } },
    { type:"slot", key:"sl6-photo", label:"advertisement photo", dark:true, style:{ top:0, left:350, width:650, height:1414 } },
  ],
  // PAGE 7 — Close-Up (Dark)
  [
    { type:"text", key:"sl7-title", defaultText:"Feature\nHeadline", className:"sl-feature-title-dark", style:{ top:75, left:220, width:600 } },
    { type:"text", key:"sl7-byline", defaultText:"By Author Name          Photography by Photographer Name", className:"sl-byline-dark", style:{ top:265, left:220, width:600 } },
    { type:"slot", key:"sl7-photo", label:"feature photo", dark:true, style:{ top:360, left:180, width:640, height:665 } },
    { type:"text", key:"sl7-caption", defaultText:"A SHORT INTRO OR KICKER OF THE LISTICLE GOES HERE, BRIDGING THE HEADLINE AND THE ITEMS BELOW.", className:"sl-caption-bold-dark-center", style:{ top:1055, left:180, width:640 } },
    { type:"static", key:"sl7-pagenum", className:"sl-pagenum-light", style:{ top:1290, left:60, width:50 }, content:"7" },
  ],
  // PAGE 8 — Live Your Purpose (Dark)
  [
    { type:"text", key:"sl8-caption", defaultText:"Caption or photo credit goes here.", className:"sl-caption-bold-dark", style:{ top:40, left:60, width:600 } },
    { type:"slot", key:"sl8-photo-top", label:"photo one", dark:true, style:{ top:160, left:60, width:420, height:530 } },
    { type:"slot", key:"sl8-photo-bottom", label:"photo two", dark:true, style:{ top:720, left:60, width:420, height:450 } },
    { type:"slot", key:"sl8-photo-right", label:"photo three", dark:true, style:{ top:160, left:520, width:420, height:1010 } },
    { type:"static", key:"sl8-pagenum", className:"sl-pagenum-light", style:{ top:1290, left:900, width:50 }, content:"8" },
  ],
  // PAGE 9 — Grid Duo
  [
    { type:"slot", key:"sl9-photo-left", label:"photo left", style:{ top:65, left:50, width:420, height:360 } },
    { type:"slot", key:"sl9-photo-right", label:"photo right", style:{ top:65, left:530, width:420, height:360 } },
    { type:"text", key:"sl9-body1", defaultText:"Once your cover story is set, list the feature topics you'll cover — interviews, reviews, or human-interest pieces your reader will care about.", className:"sl-body-serif-sm", style:{ top:775, left:50, width:420 } },
    { type:"slot", key:"sl9-photo-bottom", label:"photo bottom", style:{ top:775, left:530, width:420, height:465 } },
    { type:"static", key:"sl9-pagenum", className:"sl-pagenum", style:{ top:1290, left:60, width:50 }, content:"9" },
  ],
  // PAGE 10 — Quiet Detail
  [
    { type:"text", key:"sl10-caption", defaultText:"Caption or photo credit goes here.", className:"sl-caption-bold", style:{ top:40, left:50, width:400 } },
    { type:"slot", key:"sl10-photo-top", label:"photo top", style:{ top:135, left:50, width:420, height:465 } },
    { type:"slot", key:"sl10-photo-bottom", label:"photo bottom", style:{ top:640, left:50, width:420, height:400 } },
    { type:"text", key:"sl10-body", defaultText:"Choose engaging photos and graphics to accompany the words on this page, since visuals are often what catches a reader's eye first.", className:"sl-body-serif-sm", style:{ top:775, left:530, width:420 } },
    { type:"static", key:"sl10-pagenum", className:"sl-pagenum", style:{ top:1290, left:900, width:50 }, content:"10" },
  ],
  // PAGE 11 — Scan & Tap
  [
    { type:"slot-locked", key:"sl11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.1, style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 } },
    
    { type:"text", key:"sl11-eyebrow", defaultText:"CONNECT WITH US", className:"sl-eyebrow-center", style:{ top:110, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"sl11-heading", defaultText:"SCAN & TAP", className:"sl-scan-heading", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"sl11-body", defaultText:"Subscribe to the print edition, catch every issue online, and tap for exclusive extras.", className:"sl-body-center", style:{ top:290, left:200, width:600, zIndex: 10 } },

    { type:"qr", key:"sl11-qr-1", shape:"square", label:"paste subscribe link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sl11-qr-1-caption", defaultText:"Scan to subscribe", className:"sl-caption-center", style:{ top:775, left:170, width:300, zIndex: 10 } },

    { type:"qr", key:"sl11-qr-2", shape:"square", label:"paste edition link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sl11-qr-2-caption", defaultText:"Scan for the online edition", className:"sl-caption-center", style:{ top:775, left:530, width:300, zIndex: 10 } },

    { type:"qr", key:"sl11-nfc-circle", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sl11-nfc-heading", defaultText:"Tap to Explore", className:"sl-nfc-heading-center", style:{ top:1195, left:200, width:600, zIndex: 10 } },
    { type:"text", key:"sl11-nfc-note", defaultText:"Hold your phone near this page to unlock exclusive behind-the-scenes content.", className:"sl-nfc-note-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover (Dark)
  [
    { type:"slot", key:"sl12-photo", label:"back cover photo", dark:true, style:{ top:200, left:220, width:560, height:745 } },
    { type:"text", key:"sl12-masthead", defaultText:"Dress\nSharp", className:"sl-masthead-dark", style:{ top:1010, left:220, width:560 } },
    { type:"text", key:"sl12-masthead-sub", defaultText:"MAGAZINE", className:"sl-masthead-sub-dark", style:{ top:1155, left:220, width:560 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"sl11-fall-bg", style:{ top:0, left:0, width:1000, height:1414, background: "#fdfdfc", zIndex: 0 }, content:"" },
  { type:"text", key:"sl11-fall-title", defaultText:"The Gallery.", className:"sl-feature-title", style:{ top:120, left:80, width:840, zIndex: 5, fontSize: 80 } },
  { type:"text", key:"sl11-fall-sub", defaultText:"CURATED MOMENTS IN TIME", className:"sl-feature-kicker", style:{ top:220, left:80, width:840, zIndex: 5 } },
  
  { type:"slot", key:"sl11-fall-1", label:"gallery large", style:{ top:340, left:80, width:520, height:660, zIndex: 1 } },
  { type:"slot", key:"sl11-fall-2", label:"gallery top right", style:{ top:340, left:640, width:280, height:380, zIndex: 2 } },
  { type:"slot", key:"sl11-fall-3", label:"gallery bottom right", style:{ top:760, left:640, width:280, height:480, zIndex: 3 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, rounded, uploadStatus, photoTray, dark, imageOpacity }) {
  const url = photos[slotKey];
  const isUploading = uploadStatus?.[slotKey] === "uploading";
  const hasError = uploadStatus?.[slotKey] === "error";
  const [showControls, setShowControls] = useState(false);
  const [showTrayPicker, setShowTrayPicker] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);

  const hasTray = photoTray && photoTray.length > 0;

  const handleClick = (e) => {
    e.stopPropagation();
    if (!editable || isUploading) return;
    if (hasTray) setShowTrayPicker(true);
    else onPhotoSlotClick && onPhotoSlotClick(slotKey);
  };

  const btnStyle = { background:"rgba(17,17,17,0.85)", border:"1px solid rgba(255,255,255,0.2)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={`sl-slot${dark ? " sl-slot-dark" : ""}`}
      style={{ ...style, borderRadius: rounded || 0, cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}>

      {url ? (
        <img className="sl-slot-img" src={url} alt={label}
          style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
      ) : (
        <div className="sl-slot-empty" onClick={handleClick}>
          {isUploading ? (
            <><div style={{ width:30, height:30, border:"3px solid rgba(153,153,153,0.25)", borderTopColor:"#999", borderRadius:"50%", animation:"sl-spin 0.8s linear infinite" }} /><span className="sl-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
          ) : hasError ? (
            <><span style={{ fontSize:20 }}>⚠️</span><span className="sl-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
          ) : (
            <><span className="sl-slot-plus">+</span><span className="sl-slot-label">{label}</span></>
          )}
        </div>
      )}

      {isUploading && url && (
        <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12 }}>
          <div style={{ width:38, height:38, border:"3px solid rgba(153,153,153,0.25)", borderTopColor:"#999", borderRadius:"50%", animation:"sl-spin 0.8s linear infinite" }} />
          <span style={{ color:"#111", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
        </div>
      )}

      {url && showControls && editable && !isUploading && !showTrayPicker && (
        <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(17,17,17,0.9)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center" }}
          onMouseEnter={() => setShowControls(true)}>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
          <span style={{ color:"white", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
          <div style={{ width:1, height:16, background:"rgba(255,255,255,0.25)", margin:"0 2px" }} />
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
          <div style={{ width:1, height:16, background:"rgba(255,255,255,0.25)", margin:"0 2px" }} />
          <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
          <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
        </div>
      )}

      {showTrayPicker && (
        <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16, gap:12, border:"1px solid #e2e2e2" }}
          onClick={e => e.stopPropagation()}>
          <span style={{ color:"#111", fontSize:12, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.6 }}>Choose a photo</span>
          {hasTray && (
            <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:180, overflowY:"auto" }}>
              {photoTray.map(item => (
                <img key={item.id} src={item.dataUrl} alt={item.name}
                  onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                  style={{ width:64, height:64, objectFit:"cover", cursor:"pointer", borderRadius:3, border:"2px solid transparent", transition:"border-color 0.15s" }}
                  onMouseEnter={e => e.target.style.borderColor="#999"}
                  onMouseLeave={e => e.target.style.borderColor="transparent"} />
              ))}
            </div>
          )}
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
              style={{ padding:"7px 14px", borderRadius:3, border:"1px solid #d0d0d0", background:"white", color:"#111", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
              Browse files
            </button>
            <button onClick={() => setShowTrayPicker(false)}
              style={{ padding:"7px 14px", borderRadius:3, border:"none", background:"#eee", color:"#111", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shape = "square", label = "add link" }) {
  const raw = textValues?.[slotKey] || "";
  const isCircle = shape === "circle" || slotKey.toLowerCase().includes("nfc") || label.toLowerCase().includes("nfc");
  
  if (isCircle) {
    let nfcValue = null;
    if (raw) {
      try { nfcValue = JSON.parse(raw); } catch { nfcValue = { type: "link", url: raw }; }
    }
    const isLinked = nfcValue?.type === "link" && nfcValue.url;
    const isMediaPending = nfcValue?.type === "media" && nfcValue.status !== "ready";
    const isMediaReady = nfcValue?.type === "media" && nfcValue.status === "ready";
    const connected = isLinked || isMediaPending || isMediaReady;

    return (
      <div 
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: connected ? "white" : "#fafafa", border: connected ? "2px solid #111" : "2px dashed #999", borderRadius: "50%", transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "Georgia,serif", fontSize: 18, color: connected ? "#111" : "#999", letterSpacing: "0.05em" }}>NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: url ? "transparent" : "#e8e8e8", border: url ? "none" : "1px solid #e6e6e6", borderRadius: 0, transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#111111" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 32, color: "#b8b0a4", marginBottom: 8, fontWeight: 300 }}>+</div>
           <div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em" }}>Add {label}</div>
        </div>
      )}
    </div>
  );
}

function StaticBlock({ style, className, children }) {
  return <div className={className} style={{ ...style, position: "absolute" }}>{children}</div>;
}

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, editable, selectedField, setSelectedField, onLinkClick, bgOpacityOverride } = ctx;

  if (el.type === "slot-locked") {
    if (el.isBackground) {
      return [
        <div key={`${el.key}-img`} style={{ ...el.style, position: "absolute", zIndex: el.style.zIndex || 0, pointerEvents: "none" }}>
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: bgOpacityOverride ?? (el.imageOpacity || 0.1), pointerEvents: "none" }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
          </div>
        </div>,
        editable && !photos[el.key] ? (
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", top: 16, left: 16, padding: "6px 10px", background: "rgba(255,255,255,0.95)", border: "1px solid #d6d6d6", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, zIndex: 1, boxShadow: "0 2px 6px rgba(0,0,0,0.06)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 14, color: "#111", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 600 }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", top: 16, left: 16, padding: "6px 10px", background: "rgba(255,255,255,0.95)", border: "1px solid #d6d6d6", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, zIndex: 1, boxShadow: "0 2px 6px rgba(0,0,0,0.06)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 600 }}>Edit BG</span>
          </div>
        ) : null
      ];
    }
  }

  if (el.type === "slot") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height, zIndex: el.style.zIndex || 1 };

    return (
      <DraggablePhotoSlot key={el.key} slotKey={el.key} box={box} editable={editable} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onRequestUpload={() => onPhotoSlotClick && onPhotoSlotClick(el.key)}>
        <PhotoSlot slotKey={el.key} photos={photos} onPhotoSlotClick={onPhotoSlotClick} onPhotoFromTray={onPhotoFromTray}
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} dark={el.dark} />
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height || "auto", zIndex: el.style.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  if (el.type === "static") return <StaticBlock key={el.key} style={el.style} className={el.className}>{el.content}</StaticBlock>;
  return null;
}

function StillLifeTemplate({ 
  photos = {}, 
  textValues = {}, 
  textStyles = {}, 
  onPhotoSlotClick, 
  onTextChange, 
  onTextStyleChange,
  editable = true, 
  initialPage = 0, 
  onLinkClick,
  bgOpacityOverride,
  showNfcPage = true 
}) {
  const [selectedField, setSelectedField] = useState(null);

  const ctx = { 
    photos, 
    textValues, 
    textStyles, 
    onPhotoSlotClick, 
    onTextChange, 
    editable, 
    selectedField, 
    setSelectedField, 
    onLinkClick,
    bgOpacityOverride
  };

  // Indices 5, 6, 7, 11 map to pages 6, 7, 8, 12 which are dark
  const isDarkPage = [5, 6, 7, 11].includes(initialPage);

  let elementsToRender = PAGES[initialPage];
  if (initialPage === 10 && showNfcPage === false) {
    elementsToRender = GALLERY_FALLBACK_PAGE;
  }
  elementsToRender = useMagazineDesign(elementsToRender, initialPage);

  return (
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: isDarkPage ? "#0a0a0a" : "#ffffff", overflow: "hidden", transition: "background-color 0.3s ease" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#999", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.85)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

StillLifeTemplate.PAGE_COUNT = STILL_LIFE_PAGE_COUNT;
StillLifeTemplate.PAGES = PAGES;
StillLifeTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default StillLifeTemplate;