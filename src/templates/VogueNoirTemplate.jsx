import { useState } from "react";
import "./VogueNoirTemplate.css";
import ShapeQR from "../components/ShapeQR";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

// This is the template's real, native canvas size. Personalisation.jsx's
// A4Stage reads these off the component (see the static assignment at the
// bottom of this file) and does ALL scaling itself — this template renders
// at exactly this resolution and never scales itself. Do not reintroduce a
// ResizeObserver/useScale hook here; that caused a double-scaling bug where
// the canvas rendered small and stranded in a corner of the page.
const DESIGN_WIDTH = 1000;
const DESIGN_HEIGHT = 1414;
export const VOGUE_NOIR_PAGE_COUNT = 12;

const SPIN_STYLE = `@keyframes vn-spin { to { transform: rotate(360deg); } }`;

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
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#1a1714", border:"1px solid #3a3530", borderRadius:4, padding:"6px 10px", boxShadow:"0 2px 8px rgba(0,0,0,0.4)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#8a8178", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[1].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#2a2520", border:"1px solid #3a3530", color:"white", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#3a3530" }} />
      <button
        onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#c9a96e" : "transparent", border:"1px solid #3a3530", color: ts.fontWeight==="700" ? "#1a1714" : "white", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button
        onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#c9a96e" : "transparent", border:"1px solid #3a3530", color: ts.fontStyle==="italic" ? "#1a1714" : "white", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#3a3530" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#2a2520", border:"1px solid #3a3530", color:"white", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","11","12","13","14","16","18","20","24","28","32","36","42","48","56","64","72","84","100"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#3a3530" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#c9a96e" : "transparent", border:"1px solid #3a3530", color: (ts.textAlign||"left")===a ? "#1a1714":"white", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#3a3530" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#ffffff", border:"2px solid #5a5550" }} />
        <span style={{ fontSize:11, color:"#8a8178" }}>Color</span>
        <input type="color" value={ts.color || "#ffffff"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#3a3530" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 (Cover)
  [
    { type:"slot", key:"p1-hero", label:"hero portrait, full bleed", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"text", key:"p1-title", defaultText:"Mémoire Create", className:"vn-cover-title", style:{ top:78, left:0, width:1000 } },
    { type:"text", key:"p1-subhead", defaultText:"a personal record — issue no. 01", className:"vn-cover-sub", style:{ top:1238, left:80, width:840 } },
  ],
  // PAGE 2 (Editor's Note)
  [
    { type:"static", key:"p2-label", className:"vn-label vn-on-dark", style:{ top:100, left:60, width:400 }, content:"editor's note" },
    { type:"text", key:"p2-note", defaultText:"This is the page where the story begins — a record kept, a year folded into quiet spreads.", className:"vn-note-body", style:{ top:150, left:60, width:460 } },
    { type:"slot", key:"p2-photo", label:"life, in one frame", style:{ top:0, left:560, width:440, height:1414 } },
  ],
  // PAGE 3 (Vertical text)
  [
    { type:"slot", key:"p3-hero", label:"full bleed, low light", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"text", key:"p3-vertical", defaultText:"a chapter, unhurried", className:"vn-vertical", style:{ top:107, left:900, width:60, height:1040 } },
  ],
  // PAGE 4 (Split frames)
  [
    { type:"slot", key:"p4-left", label:"frame one", style:{ top:0, left:0, width:480, height:1040 } },
    { type:"slot", key:"p4-right", label:"frame two", style:{ top:0, left:520, width:480, height:1040 } },
    { type:"text", key:"p4-caption", defaultText:"side by side, same afternoon", className:"vn-caption-center", style:{ top:1080, left:0, width:1000 } },
  ],
  // PAGE 5 (Wide shot)
  [
    { type:"slot", key:"p5-wide", label:"the wide shot", style:{ top:0, left:0, width:1000, height:826 } },
    { type:"text", key:"p5-heading", defaultText:"on stillness", className:"vn-heading", style:{ top:893, left:60, width:880 } },
    { type:"text", key:"p5-body", defaultText:"Two columns, one thought — the kind of page that lets the eye rest before the next spread.", className:"vn-body-muted", style:{ top:960, left:60, width:880 } },
  ],
  // PAGE 6 (Quote + Detail)
  [
    { type:"text", key:"p6-quote", defaultText:'"The photographs we keep are rarely the ones we posed for."', className:"vn-quote", style:{ top:240, left:80, width:840 } },
    { type:"slot", key:"p6-detail", label:"a quiet detail", style:{ top:986, left:620, width:320, height:267 } },
  ],
  // PAGE 7 (Three strips)
  [
    { type:"slot", key:"p7-a", label:"strip one", style:{ top:0, left:0, width:420, height:1414 } },
    { type:"slot", key:"p7-b", label:"strip two", style:{ top:0, left:430, width:300, height:1414 } },
    { type:"slot", key:"p7-c", label:"strip three", style:{ top:0, left:740, width:260, height:1414 } },
  ],
  // PAGE 8 (Four corners)
  [
    { type:"slot", key:"p8-a", label:"corner one", style:{ top:0, left:0, width:500, height:666 } },
    { type:"static", key:"p8-notes-label", className:"vn-label vn-on-dark", style:{ top:40, left:540, width:420 }, content:"notes" },
    { type:"text", key:"p8-notes-body", defaultText:"A mosaic page — three frames, one margin for words.", className:"vn-notes-body", style:{ top:90, left:540, width:420 } },
    { type:"slot", key:"p8-c", label:"corner three", style:{ top:666, left:0, width:500, height:667 } },
    { type:"slot", key:"p8-d", label:"corner four", style:{ top:666, left:500, width:500, height:667 } },
  ],
  // PAGE 9 (Editorial Split)
  [
    { type:"slot", key:"p9-hero", label:"cinematic wide", style:{ top:0, left:0, width:1000, height:750 } },
    { type:"text", key:"p9-quote", defaultText:"“There is a crack in everything. That’s how the light gets in.”", className:"vn-quote", style:{ top:900, left:100, width:800, fontSize: 42 } },
    { type:"text", key:"p9-sub", defaultText:"THE ARCHIVE", className:"vn-label vn-on-dark vn-center", style:{ top:1100, left:0, width:1000 } }
  ],
  // PAGE 10 (Full Bleed Mood Page)
  [
    { type:"slot", key:"p10-hero", label:"full bleed mood", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"p10-fade", style:{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "50%", background: "linear-gradient(to top, rgba(13,13,13,0.95) 0%, rgba(13,13,13,0) 100%)", zIndex: 2, pointerEvents:"none" }, content:"" },
    { type:"text", key:"p10-heading", defaultText:"After Hours.", className:"vn-cover-title", style:{ top:1120, left:0, width:1000, zIndex: 3, fontSize: 64, letterSpacing: "4px" } },
  ],
  // PAGE 11 (Scan & Tap - Background Upload locked)
  [
    { type:"static", key:"p11-bg-solid", style:{ top:0, left:0, width:1000, height:1414, background:"#0d0d0d", zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"p11-bg-photo", label:"background photo", imageOpacity:0.12, isBackground: true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"p11-eyebrow", defaultText:"connect with us", className:"vn-label vn-on-dark vn-center", style:{ top:110, left:0, width:1000, textAlign:"center", zIndex: 10 } },
    { type:"text", key:"p11-heading", defaultText:"scan & tap", className:"vn-cover-title", style:{ top:170, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"p11-body", defaultText:"a few ways to keep the record close — scan for the digital edition, or tap for something more.", className:"vn-body-muted", style:{ top:300, left:200, width:600, textAlign:"center", zIndex: 10 } },
    
    { type:"qr", key:"p11-qr-1", shape:"square", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"p11-qr-1-caption", defaultText:"scan to watch the video", className:"vn-caption-center", style:{ top:775, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"p11-qr-2", shape:"square", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"p11-qr-2-caption", defaultText:"scan for the digital edition", className:"vn-caption-center", style:{ top:775, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"p11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"p11-nfc-heading", defaultText:"tap to explore", className:"vn-closing-line", style:{ top:1195, left:200, width:600, zIndex: 10 } },
    { type:"text", key:"p11-nfc-note", defaultText:"hold your phone near this page to unlock something extra.", className:"vn-body-muted", style:{ top:1250, left:150, width:700, textAlign:"center", fontSize:13, zIndex: 10 } },
  ],
  // PAGE 12 (Back Cover)
  [
    { type:"slot", key:"p12-hero", label:"final frame", style:{ top:266, left:250, width:500, height:700 } },
    { type:"static", key:"p12-border", style:{ position: "absolute", top: 246, left: 230, width: 540, height: 740, border: "1px solid rgba(255,255,255,0.2)", pointerEvents: "none" }, content:"" },
    { type:"text", key:"p12-title", defaultText:"Mémoire Create", className:"vn-cover-title", style:{ top:1080, left:0, width:1000, fontSize: 48, letterSpacing: "8px" } },
    { type:"text", key:"p12-sub", defaultText:"ISSUE NO. 01 — THE RECORD", className:"vn-label vn-on-dark vn-center", style:{ top:1180, left:0, width:1000 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"p11-fall-bg", style:{ top:0, left:0, width:1000, height:1414, background:"#0d0d0d", zIndex:0 }, content:"" },
  { type:"text", key:"p11-fall-heading", defaultText:"The Unseen.", className:"vn-cover-title", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 90, textAlign:"center", textTransform: "none" } },
  { type:"text", key:"p11-fall-sub", defaultText:"BEHIND THE SCENES", className:"vn-label vn-on-dark vn-center", style:{ top:260, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"p11-fall-1", label:"editorial left", style:{ top:360, left:100, width:380, height:600, zIndex: 2 } },
  { type:"slot", key:"p11-fall-2", label:"editorial right", style:{ top:480, left:520, width:380, height:600, zIndex: 3 } },
  
  { type:"text", key:"p11-fall-body", defaultText:"quiet moments off the record.", className:"vn-body-muted", style:{ top:1120, left:0, width:1000, zIndex: 5, textAlign:"center" } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, rounded, uploadStatus, photoTray, imageOpacity }) {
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

  const btnStyle = { background:"rgba(0,0,0,0.75)", border:"1px solid rgba(255,255,255,0.2)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className="vn-slot"
      style={{ ...style, borderRadius: rounded || 0, cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)}
      onMouseLeave={() => { setShowControls(false); }}>

      {url ? (
        <img className="vn-slot-img" src={url} alt={label}
          style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
      ) : (
        <div className="vn-slot-empty" onClick={handleClick}>
          {isUploading ? (
            <><div style={{ width:32, height:32, border:"3px solid rgba(201,169,110,0.3)", borderTopColor:"#c9a96e", borderRadius:"50%", animation:"vn-spin 0.8s linear infinite" }} /><span className="vn-slot-label" style={{ marginTop:10 }}>Uploading…</span></>
          ) : hasError ? (
            <><span style={{ fontSize:22 }}>⚠️</span><span className="vn-slot-label" style={{ color:"#e74c3c", marginTop:8 }}>Failed — tap to retry</span></>
          ) : (
            <><span className="vn-slot-plus">+</span><span className="vn-slot-label">{label}</span></>
          )}
        </div>
      )}

      {isUploading && url && (
        <div style={{ position:"absolute", inset:0, background:"rgba(26,23,20,0.75)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12 }}>
          <div style={{ width:40, height:40, border:"3px solid rgba(201,169,110,0.3)", borderTopColor:"#c9a96e", borderRadius:"50%", animation:"vn-spin 0.8s linear infinite" }} />
          <span style={{ color:"white", fontSize:14, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
        </div>
      )}

      {url && showControls && editable && !isUploading && !showTrayPicker && (
        <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(0,0,0,0.8)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center" }}
          onMouseEnter={() => setShowControls(true)}>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }} title="Zoom out">−</button>
          <span style={{ color:"white", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }} title="Zoom in">+</button>
          <div style={{ width:1, height:16, background:"rgba(255,255,255,0.25)", margin:"0 2px" }} />
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }} title="Pan up">↑</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }} title="Pan down">↓</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }} title="Pan left">←</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }} title="Pan right">→</button>
          <div style={{ width:1, height:16, background:"rgba(255,255,255,0.25)", margin:"0 2px" }} />
          <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }}
            onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }} title="Reset">↺</button>
          <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }}
            onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }} title="Change photo">✎</button>
        </div>
      )}

      {showTrayPicker && (
        <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.92)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16, gap:12 }}
          onClick={e => e.stopPropagation()}>
          <span style={{ color:"white", fontSize:12, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.6 }}>Choose a photo</span>
          {hasTray && (
            <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:180, overflowY:"auto" }}>
              {photoTray.map(item => (
                <img key={item.id} src={item.dataUrl} alt={item.name}
                  onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                  style={{ width:64, height:64, objectFit:"cover", cursor:"pointer", borderRadius:3, border:"2px solid transparent", transition:"border-color 0.15s" }}
                  onMouseEnter={e => e.target.style.borderColor="#c9a96e"}
                  onMouseLeave={e => e.target.style.borderColor="transparent"} />
              ))}
            </div>
          )}
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
              style={{ padding:"7px 14px", borderRadius:3, border:"1px solid rgba(255,255,255,0.3)", background:"transparent", color:"white", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
              Browse files
            </button>
            <button onClick={() => setShowTrayPicker(false)}
              style={{ padding:"7px 14px", borderRadius:3, border:"none", background:"rgba(255,255,255,0.1)", color:"white", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function QRSlot({ slotKey, textValues, links, onLinkClick, editable, style, shapeClass = "", shape = "square", label = "add link" }) {
  const raw = textValues?.[slotKey] || links?.[slotKey] || "";
  const isCircle = shape === "circle" || shapeClass.includes("circle");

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
      <div className={shapeClass}
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #000" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#000" : "#fff", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#000", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#000", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#000", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10, background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "1px solid #333", borderRadius: 4 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#0d0d0d" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(255,255,255,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
        </div>
      )}
    </div>
  );
}

function EditableText({ fieldKey, textValues, onTextChange, editable, defaultText, style, className, textStyles, onFocusField }) {
  const value = textValues[fieldKey] ?? defaultText;
  const ts = textStyles?.[fieldKey] || {};
  const appliedStyle = { ...style, ...(ts.fontFamily ? { fontFamily: ts.fontFamily } : {}), ...(ts.fontWeight?{fontWeight:ts.fontWeight}:{}), ...(ts.fontStyle?{fontStyle:ts.fontStyle}:{}), ...(ts.fontSize?{fontSize:`${ts.fontSize}px`}:{}), ...(ts.color?{color:ts.color}:{}) };
  return (
    <div className={className} style={appliedStyle} contentEditable={editable} suppressContentEditableWarning
      onFocus={() => editable && onFocusField && onFocusField(fieldKey)}
      onBlur={e => onTextChange && onTextChange(fieldKey, e.currentTarget.innerText)}>
      {value}
    </div>
  );
}

function StaticLabel({ style, className, children }) {
  return <div className={className} style={style}>{children}</div>;
}

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, onFocusField, editable, uploadStatus, photoTray, links, onLinkClick, bgOpacityOverride } = ctx;
  
  if (el.type === "slot-locked") {
    if (el.isBackground) {
      return [
        <div key={`${el.key}-img`} style={{ ...el.style, position: "absolute", zIndex: el.style.zIndex || 1, pointerEvents: "none" }}>
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: bgOpacityOverride ?? (el.imageOpacity || 0.15), pointerEvents: "none" }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
          </div>
        </div>,
        editable && !photos[el.key] ? (
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#111", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Edit BG</span>
          </div>
        ) : null
      ];
    }
  }
  
  if (el.type === "slot") return <PhotoSlot key={el.key} slotKey={el.key} photos={photos} onPhotoSlotClick={onPhotoSlotClick} onPhotoFromTray={onPhotoFromTray} editable={editable} style={el.style} label={el.label} rounded={el.rounded} uploadStatus={uploadStatus} photoTray={photoTray} imageOpacity={el.imageOpacity} />;
  if (el.type === "qr") return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} links={links} onLinkClick={onLinkClick} editable={editable} shape={el.shape} label={el.label} style={el.style} />;
  if (el.type === "text") return <EditableText key={el.key} fieldKey={el.key} textValues={textValues} onTextChange={onTextChange} editable={editable} defaultText={el.defaultText} style={el.style} className={el.className} textStyles={textStyles} onFocusField={onFocusField} />;
  if (el.type === "static") return <StaticLabel key={el.key} style={el.style} className={el.className}>{el.content}</StaticLabel>;
  return null;
}

// ── MAIN ────────────────────────────────────────────────────────────
// `initialPage` is now the SINGLE SOURCE OF TRUTH for which page is shown.
// This component no longer keeps its own page number and no longer renders
// its own prev/next/dots — page turning is owned entirely by the control
// bar in Personalisation.jsx, which lives outside the A4 sheet.
export default function VogueNoirTemplate({ photos={}, textValues={}, textStyles={}, onPhotoSlotClick, onTextChange, onTextStyleChange, editable=true, initialPage=0, photoUploadStatus={}, photoTray=[], onPhotoFromTray, links={}, onLinkClick, onLinkChange, bgOpacityOverride, showNfcPage=true }) {
  const page = Math.min(Math.max(initialPage, 0), PAGES.length - 1);
  const [focusedField, setFocusedField] = useState(null);
  const ctx = { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, onFocusField: setFocusedField, editable, uploadStatus: photoUploadStatus, photoTray, links, onLinkClick, onLinkChange, bgOpacityOverride };

  let elementsToRender = PAGES[page];
  if (page === 10 && showNfcPage === false) {
    elementsToRender = GALLERY_FALLBACK_PAGE;
  }
  elementsToRender = useMagazineDesign(elementsToRender, page);

  return (
    // Exactly DESIGN_WIDTH x DESIGN_HEIGHT, nothing more — A4Stage sizes its
    // box to match this and scales the whole thing itself. The editing hint
    // and formatting toolbar float ON TOP of the canvas (position: absolute)
    // instead of stacking above it, so they never add extra height that
    // would get clipped or throw off A4Stage's sizing.
    <div className="vn-wrapper" style={{ position: "relative", width: DESIGN_WIDTH, height: DESIGN_HEIGHT, maxWidth: "none", minWidth: 0, margin: 0, padding: 0 }}>
      <style>{SPIN_STYLE}</style>
      <div className="vn-canvas" style={{ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, maxWidth: "none", minWidth: 0, aspectRatio: "auto", margin: 0, padding: 0, position: "relative" }}>
        {elementsToRender.map(el => renderElement(el, ctx))}
      </div>

      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: focusedField ? "auto" : "none" }}>
          {focusedField
            ? <TextFormattingBar fieldKey={focusedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#8a8178", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.85)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

VogueNoirTemplate.PAGE_COUNT = VOGUE_NOIR_PAGE_COUNT;
VogueNoirTemplate.PAGES = PAGES;
VogueNoirTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
VogueNoirTemplate.DESIGN_WIDTH = DESIGN_WIDTH;
VogueNoirTemplate.DESIGN_HEIGHT = DESIGN_HEIGHT;