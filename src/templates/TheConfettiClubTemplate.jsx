import { useState } from "react";
import "./TheConfettiClubTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_CONFETTI_CLUB_PAGE_COUNT = 12;

const FONTS = [
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#111", border:"3px solid #111", borderRadius:0, padding:"6px 10px", boxShadow:"8px 8px 0px #ff007a", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#fff", letterSpacing:"0.1em", marginRight:4, fontWeight:800 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#fff", border:"2px solid #111", color:"#111", borderRadius:0, fontSize:11, padding:"2px 6px", cursor:"pointer", fontWeight:700 }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:2, height:20, background:"#444" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "400" ? "900" : "400" })}
        style={{ background: ts.fontWeight==="400" ? "#fff" : "#ff007a", border:"2px solid #111", color: ts.fontWeight==="400" ? "#111" : "#fff", fontWeight:"900", width:28, height:28, borderRadius:0, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#0055ff" : "#fff", border:"2px solid #111", color: ts.fontStyle==="italic" ? "#fff" : "#111", fontStyle:"italic", width:28, height:28, borderRadius:0, cursor:"pointer", fontSize:13, fontWeight:900 }}>I</button>
      <div style={{ width:2, height:20, background:"#444" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#fff", border:"2px solid #111", color:"#111", borderRadius:0, fontSize:11, padding:"2px 6px", cursor:"pointer", fontWeight:700 }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","48","64","84","100","110","130","160"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:2, height:20, background:"#444" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#111" : "#fff", border:"2px solid #111", color: (ts.textAlign||"left")===a ? "#fff":"#111", width:26, height:26, borderRadius:0, cursor:"pointer", fontSize:11, fontWeight:900 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:2, height:20, background:"#444" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:0, background: ts.color || "#111", border:"2px solid #fff" }} />
        <span style={{ fontSize:11, color:"#fff", fontWeight:700 }}>Color</span>
        <input type="color" value={ts.color || "#111"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:2, height:20, background:"#444" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"tcc1-bg", className:"tcc-bg-paper", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tcc1-hero", label:"cover portrait", shapeClass:"tcc-neo-frame-blue", style:{ top:120, left:100, width:800, height:750, zIndex: 1 } },
    { type:"text", key:"tcc1-sub", defaultText:"VOL. 01 — THE BIRTHDAY", className:"tcc-sub-center", style:{ top:980, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tcc1-title", defaultText:"THE CONFETTI CLUB", className:"tcc-title-center", style:{ top:1020, left:0, width:1000, zIndex:4 } },
    { type:"static", key:"tcc1-sticker-bg", className:"tcc-sticker", style:{ top:800, left:600, zIndex:5, pointerEvents:"none" }, content:"Let's Party" },
  ],
  // PAGE 2 — The Vibe
  [
    { type:"static", key:"tcc2-bg", className:"tcc-bg-paper", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tcc2-heading", defaultText:"The Vibe", className:"tcc-title", style:{ top:100, left:80, width:840, zIndex:4, fontSize:90 } },
    { type:"text", key:"tcc2-caption", defaultText:"LOUD, CHAOTIC, AND PERFECT.", className:"tcc-sub", style:{ top:200, left:80, width:500, zIndex:4 } },
    { type:"slot", key:"tcc2-g1", label:"vibe 1", shapeClass:"tcc-neo-frame", style:{ top:300, left:80, width:400, height:420, zIndex: 1 } },
    { type:"slot", key:"tcc2-g2", label:"vibe 2", shapeClass:"tcc-neo-frame", style:{ top:300, left:520, width:400, height:420, zIndex: 1 } },
    { type:"slot", key:"tcc2-g3", label:"vibe 3", shapeClass:"tcc-neo-frame", style:{ top:760, left:80, width:400, height:420, zIndex: 1 } },
    { type:"slot", key:"tcc2-g4", label:"vibe 4", shapeClass:"tcc-neo-frame", style:{ top:760, left:520, width:400, height:420, zIndex: 1 } },
  ],
  // PAGE 3 — Main Character
  [
    { type:"static", key:"tcc3-bg", className:"tcc-bg-pink", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tcc3-heading", defaultText:"MAIN CHARACTER ENERGY", className:"tcc-title tcc-title-light", style:{ top:120, left:100, width:800, zIndex:4 } },
    { type:"slot", key:"tcc3-hero", label:"birthday portrait", shapeClass:"tcc-neo-pill", style:{ top:440, left:250, width:500, height:750, zIndex: 1 } },
  ],
  // PAGE 4 — The Crew
  [
    { type:"static", key:"tcc4-bg", className:"tcc-bg-paper", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"tcc4-block", className:"tcc-bg-black", style:{ top:666, left:0, width:1000, height:667, zIndex:0 }, content:"" },
    { type:"text", key:"tcc4-heading", defaultText:"THE CREW", className:"tcc-title-center", style:{ top:160, left:0, width:1000, zIndex:4, fontSize: 130 } },
    { type:"slot", key:"tcc4-hero", label:"group shot", shapeClass:"tcc-neo-frame-orange", style:{ top:360, left:100, width:800, height:600, zIndex: 2 } },
    { type:"text", key:"tcc4-caption", defaultText:"Couldn't do it without them.", className:"tcc-sub-center tcc-sub-light", style:{ top:1080, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 5 — Candid Camera
  [
    { type:"static", key:"tcc5-bg", className:"tcc-bg-blue", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tcc5-heading", defaultText:"CANDID", className:"tcc-title-center tcc-title-light", style:{ top:120, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"tcc5-p1", label:"candid 1", shapeClass:"tcc-polaroid", rotation: -8, style:{ top:300, left:100, width:440, height:500, zIndex: 1 } },
    { type:"slot", key:"tcc5-p2", label:"candid 2", shapeClass:"tcc-polaroid", rotation: 6, style:{ top:600, left:460, width:440, height:500, zIndex: 2 } },
    { type:"text", key:"tcc5-hand", defaultText:"caught in 4k.", className:"tcc-handwritten", style:{ top:1160, left:120, width:400, zIndex:4, color:"#fff" } },
  ],
  // PAGE 6 — Make A Wish
  [
    { type:"static", key:"tcc6-bg", className:"tcc-bg-paper", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tcc6-hero", label:"cake / wish shot", shapeClass:"tcc-neo-circle", style:{ top:150, left:150, width:700, height:700, zIndex: 1 } },
    { type:"static", key:"tcc6-panel", className:"tcc-solid-panel", style:{ top:900, left:150, width:700, height:240 }, showIf: ["tcc6-heading", "tcc6-caption"], content:"" },
    { type:"text", key:"tcc6-heading", defaultText:"MAKE A WISH", className:"tcc-heading-center", style:{ top:950, left:150, width:700, zIndex:4 } },
    { type:"text", key:"tcc6-caption", defaultText:"Another trip around the sun.", className:"tcc-sub-center", style:{ top:1040, left:150, width:700, zIndex:4 } },
  ],
  // PAGE 7 — After Hours
  [
    { type:"static", key:"tcc7-bg", className:"tcc-bg-black", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tcc7-hero", label:"flash photo 1", shapeClass:"tcc-neo-frame-pink", style:{ top:100, left:100, width:800, height:500, zIndex: 1 } },
    { type:"slot", key:"tcc7-bot", label:"flash photo 2", shapeClass:"tcc-neo-frame-blue", style:{ top:660, left:100, width:800, height:500, zIndex: 1 } },
    { type:"static", key:"tcc7-sticker-bg", className:"tcc-sticker-blue", style:{ top:580, left:400, zIndex:5, pointerEvents:"none" }, content:"After Hours" },
  ],
  // PAGE 8 — Cheers
  [
    { type:"static", key:"tcc8-bg", className:"tcc-bg-paper", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tcc8-left", label:"left half", style:{ top:0, left:0, width:500, height:1414, zIndex: 1 } },
    { type:"static", key:"tcc8-panel", className:"tcc-solid-panel-pink", style:{ top:566, left:400, width:500, height:200 }, showIf: ["tcc8-heading"], content:"" },
    { type:"text", key:"tcc8-heading", defaultText:"CHEERS", className:"tcc-title-center tcc-title-light", style:{ top:615, left:400, width:500, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 9 — Unfiltered
  [
    { type:"static", key:"tcc9-bg", className:"tcc-bg-paper", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tcc9-heading", defaultText:"UNFILTERED", className:"tcc-title", style:{ top:120, left:100, width:800, zIndex:4 } },
    { type:"slot", key:"tcc9-s1", label:"square 1", shapeClass:"tcc-neo-frame", rotation: 3, style:{ top:300, left:80, width:400, height:400, zIndex: 2 } },
    { type:"slot", key:"tcc9-s2", label:"square 2", shapeClass:"tcc-neo-frame", rotation: -5, style:{ top:500, left:520, width:400, height:400, zIndex: 3 } },
    { type:"slot", key:"tcc9-s3", label:"square 3", shapeClass:"tcc-neo-frame", rotation: 4, style:{ top:800, left:160, width:400, height:400, zIndex: 4 } },
  ],
  // PAGE 10 — The Aftermath
  [
    { type:"static", key:"tcc10-bg", className:"tcc-bg-black", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tcc10-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tcc10-fade", className:"tcc-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tcc10-heading", defaultText:"THE AFTERMATH.", className:"tcc-title-center tcc-title-pink", style:{ top:1160, left:0, width:1000, zIndex:4, fontSize: 100 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"tcc11-bg-solid", className:"tcc-bg-pink", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tcc11-bg-photo", label:"background photo", isBackground: true, imageOpacity:0.3, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"static", key:"tcc11-panel", className:"tcc-solid-panel", style:{ top:60, left:60, width:880, height:1213 }, content:"" }, 
    
    { type:"text", key:"tcc11-eyebrow", defaultText:"THE DIGITAL VAULT", className:"tcc-sub-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tcc11-heading", defaultText:"SCAN & TAP", className:"tcc-title-center", style:{ top:200, left:0, width:1000, zIndex: 10, fontSize: 100 } },
    { type:"text", key:"tcc11-body", defaultText:"Scan to watch the birthday reel, or tap the NFC tag below to view the full camera roll.", className:"tcc-caption-center", style:{ top:320, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"tcc11-qr1", label:"paste video link", shapeClass:"tcc-qr-frame", style:{ top:480, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tcc11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"tcc-sub-center", style:{ top:815, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"tcc11-qr2", label:"paste gallery link", shapeClass:"tcc-qr-frame", style:{ top:480, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tcc11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"tcc-sub-center", style:{ top:815, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"tcc11-nfc", shape:"circle", label:"paste NFC link", shapeClass:"tcc-neo-circle", style:{ top:920, left:350, width:300, height:300, zIndex: 10, background:"#fff" } },
    { type:"text", key:"tcc11-nfc-label", defaultText:"Tap to unlock the gallery", className:"tcc-handwritten-center", style:{ top:1250, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10, color:"#ff007a" } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tcc12-bg", className:"tcc-bg-paper", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tcc12-hero", label:"center portrait", shapeClass:"tcc-neo-frame-blue", style:{ top:260, left:250, width:500, height:600, zIndex: 1 } },
    { type:"text", key:"tcc12-title", defaultText:"THE CONFETTI CLUB", className:"tcc-title-center", style:{ top:980, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tcc12-sub", defaultText:"VOL. 01 — THE BIRTHDAY", className:"tcc-sub-center", style:{ top:1100, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tcc11-fall-bg", className:"tcc-bg-pink", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tcc11-fall-heading", defaultText:"The Afterparty.", className:"tcc-title", style:{ top:120, left:80, width:840, zIndex: 5, fontSize: 100, color: "#fff" } },
  { type:"text", key:"tcc11-fall-sub", defaultText:"UNSEEN CUTS & CHAOS", className:"tcc-sub", style:{ top:240, left:80, width:840, zIndex: 5, color: "#111" } },

  { type:"slot", key:"tcc11-fall-1", label:"polaroid flash", shapeClass:"tcc-polaroid", rotation: -6, style:{ top:340, left:100, width:420, height:480, zIndex: 3 } },
  { type:"slot", key:"tcc11-fall-2", label:"neo frame tall", shapeClass:"tcc-neo-frame-blue", rotation: 4, style:{ top:440, left:460, width:440, height:580, zIndex: 2 } },
  { type:"slot", key:"tcc11-fall-3", label:"neo frame square", shapeClass:"tcc-neo-frame-orange", rotation: -2, style:{ top:840, left:160, width:400, height:400, zIndex: 4 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass = "" }) {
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"3px solid #111", color:"#111", borderRadius:0, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontWeight:900 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: shapeClass.includes("polaroid") ? "#fff" : "#fff8f0", borderRadius: shapeClass.includes("circle") ? "50%" : "0" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tcc-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"4px solid rgba(17,17,17,0.2)", borderTopColor:"#111", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tcc-slot-label" style={{ marginTop:8, color:"#111" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tcc-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tcc-slot-plus">+</span><span className="tcc-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(255,248,240,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"4px solid rgba(17,17,17,0.2)", borderTopColor:"#111", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#111", fontSize:12, fontFamily:"'Montserrat',sans-serif", fontWeight:800 }}>UPLOADING…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"#ff007a", borderRadius:0, padding:"5px 8px", zIndex:10, alignItems:"center", border:"3px solid #111", boxShadow:"4px 4px 0px #111" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#fff", fontSize:11, minWidth:34, textAlign:"center", fontWeight:900 }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:3, height:16, background:"#111", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:3, height:16, background:"#111", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(255,248,240,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#111", fontSize:12, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", fontWeight:800 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:0, border:"3px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#ff007a"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"8px 16px", borderRadius:0, border:"3px solid #111", background: "#ff007a", color: "#fff", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"800", boxShadow:"4px 4px 0px #111" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"8px 16px", borderRadius:0, border:"3px solid #111", background:"#fff", color: "#111", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"800", boxShadow:"4px 4px 0px #111" }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shapeClass = "", label = "add link" }) {
  const raw = textValues?.[slotKey] || "";
  const isCircle = shapeClass.includes("circle");
  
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(224,85,154,0.06)", border: connected ? "3px solid #111" : "3px dashed #111", transition: "all 0.2s", zIndex: style.zIndex || 10, boxShadow: connected ? "4px 4px 0px #ff007a" : "none" }} 
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Caveat',cursive", fontWeight: 700, fontSize: 32, color: "#e0559a", transform:"rotate(-3deg)" }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#e0559a", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 800 }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: url ? "transparent" : "rgba(224,85,154,0.06)", border: url ? "none" : "3px dashed #111", borderRadius: 0, transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", border: "3px solid #111", borderRadius: 0, boxShadow: "4px 4px 0px #ff007a", boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#111" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 32, color: "#e0559a", marginBottom: 8, fontWeight: 900 }}>+</div>
           <div style={{ fontSize: 11, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 800 }}>Add {label}</div>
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

  if (el.type === "static") {
    if (el.showIf) {
      const isVisible = el.showIf.some(key => {
        let defText = "";
        for (const page of PAGES) {
          const found = page.find(p => p.key === key);
          if (found) { defText = found.defaultText; break; }
        }
        const val = textValues[key] !== undefined ? textValues[key] : defText;
        return val && val.trim() !== "";
      });
      if (!isVisible) return null;
    }
    return <StaticBlock key={el.key} style={el.style} className={el.className}>{el.content}</StaticBlock>;
  }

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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "3px solid #111", borderRadius: 0, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "4px 4px 0px #111", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#111", lineHeight: 1, fontWeight:900 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 800, fontFamily:"'Montserrat',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "3px solid #111", borderRadius: 0, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "4px 4px 0px #111", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1, fontWeight:900 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 800, fontFamily:"'Montserrat',sans-serif" }}>Edit BG</span>
          </div>
        ) : null
      ];
    }
  }

  if (el.type === "slot") {
    const box = { 
      x: el.style?.left, 
      y: el.style?.top, 
      width: el.style?.width, 
      height: el.style?.height, 
      zIndex: el.style?.zIndex || 1,
      rotation: el.rotation || 0
    };

    return (
      <DraggablePhotoSlot key={el.key} slotKey={el.key} box={box} editable={editable} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onRequestUpload={() => onPhotoSlotClick && onPhotoSlotClick(el.key)}>
        <PhotoSlot slotKey={el.key} photos={photos} onPhotoSlotClick={onPhotoSlotClick} onPhotoFromTray={onPhotoFromTray}
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} />
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shapeClass={el.shapeClass} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style?.left, y: el.style?.top, width: el.style?.width, height: el.style?.height || "auto", zIndex: el.style?.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function TheConfettiClubTemplate({ 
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

  let elementsToRender = PAGES[initialPage];
  if (initialPage === 10 && showNfcPage === false) {
    elementsToRender = GALLERY_FALLBACK_PAGE;
  }
  elementsToRender = useMagazineDesign(elementsToRender, initialPage);

  return (
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#fff8f0", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#111", fontFamily:"'Montserrat',sans-serif", fontWeight:800, background:"rgba(255,255,255,0.9)", border:"3px solid #111", padding:"6px 10px", borderRadius:0, boxShadow:"4px 4px 0px #ff007a" }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheConfettiClubTemplate.PAGE_COUNT = THE_CONFETTI_CLUB_PAGE_COUNT;
TheConfettiClubTemplate.PAGES = PAGES;
TheConfettiClubTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheConfettiClubTemplate;