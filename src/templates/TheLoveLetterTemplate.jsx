import { useState } from "react";
import "./TheLoveLetterTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_LOVE_LETTER_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#1a0f0e", border:"1px solid #3c2420", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.5)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#a98d87", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#241816", border:"1px solid #4a3430", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#4a3430" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#fff" : "transparent", border:"1px solid #4a3430", color: ts.fontWeight==="700" ? "#1a0f0e" : "#fff", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#fff" : "transparent", border:"1px solid #4a3430", color: ts.fontStyle==="italic" ? "#1a0f0e" : "#fff", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#4a3430" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#241816", border:"1px solid #4a3430", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","48","64","84","100","120","140","160","200"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#4a3430" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#fff" : "transparent", border:"1px solid #4a3430", color: (ts.textAlign||"left")===a ? "#1a0f0e":"#fff", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#4a3430" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#ffffff", border:"1px solid #666" }} />
        <span style={{ fontSize:11, color:"#a98d87" }}>Color</span>
        <input type="color" value={ts.color || "#ffffff"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#4a3430" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"tll1-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll1-hero", label:"full bleed cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll1-overlay", className:"tll-overlay-warm-bottom", style:{ zIndex:2 }, content:"" },
    { type:"static", key:"tll1-border", className:"tll-delicate-border", content:"" },
    { type:"text", key:"tll1-hand", defaultText:"you & me", className:"tll-handwritten-center", style:{ top:900, left:0, width:1000, zIndex:4, fontSize: 160 } },
    { type:"text", key:"tll1-sub", defaultText:"VOL. 01 — OUR STORY", className:"tll-sub-center", style:{ top:1120, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 2 — The Spark
  [
    { type:"static", key:"tll2-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll2-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll2-overlay", className:"tll-overlay-warm-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tll2-sub", defaultText:"WHERE IT BEGAN", className:"tll-sub", style:{ top:1100, left:80, width:840, zIndex:4 } },
    { type:"text", key:"tll2-heading", defaultText:"The Spark", className:"tll-title", style:{ top:1140, left:80, width:840, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 3 — The Details
  [
    { type:"static", key:"tll3-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll3-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll3-panel", className:"tll-glass-panel", style:{ top:80, right:80, width:460, height:280 }, showIf: ["tll3-hand", "tll3-caption"], content:"" },
    { type:"text", key:"tll3-hand", defaultText:"The little things.", className:"tll-handwritten", style:{ top:140, left:580, width:380, zIndex:4 } },
    { type:"text", key:"tll3-caption", defaultText:"It was never just one big moment. It was a million tiny ones.", className:"tll-caption", style:{ top:240, left:580, width:380, zIndex:4 } },
  ],
  // PAGE 4 — In Your Eyes
  [
    { type:"static", key:"tll4-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll4-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll4-overlay", className:"tll-overlay-vignette", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tll4-heading", defaultText:"I look at you and see the rest of my life in front of my eyes.", className:"tll-title-center", style:{ top:500, left:100, width:800, zIndex:4, fontSize: 64, lineHeight: 1.3 } },
  ],
  // PAGE 5 — Dual Focus
  [
    { type:"static", key:"tll5-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll5-left", label:"left half", style:{ top:0, left:0, width:500, height:1414, zIndex: 1 } },
    { type:"slot", key:"tll5-right", label:"right half", style:{ top:0, left:500, width:500, height:1414, zIndex: 1 } },
    { type:"static", key:"tll5-panel", className:"tll-glass-panel", style:{ top:566, left:200, width:600, height:200 }, showIf: ["tll5-hand"], content:"" },
    { type:"text", key:"tll5-hand", defaultText:"Two of a kind.", className:"tll-handwritten-center", style:{ top:630, left:200, width:600, zIndex:4 } },
  ],
  // PAGE 6 — Core Memories
  [
    { type:"static", key:"tll6-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll6-hero", label:"full bleed background", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll6-overlay", className:"tll-overlay-vignette", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tll6-heading", defaultText:"Core Memories", className:"tll-title", style:{ top:100, left:80, width:840, zIndex:4, fontSize: 72 } },
    { type:"slot", key:"tll6-p1", label:"polaroid left", shapeClass:"tll-polaroid", rotation:-5, style:{ top:280, left:80, width:460, height:540, zIndex: 3 } },
    { type:"slot", key:"tll6-p2", label:"polaroid right", shapeClass:"tll-polaroid", rotation:7, style:{ top:440, left:460, width:460, height:540, zIndex: 4 } },
    { type:"slot", key:"tll6-p3", label:"polaroid bottom", shapeClass:"tll-polaroid", rotation:-2, style:{ top:780, left:180, width:540, height:480, zIndex: 5 } },
  ],
  // PAGE 7 — The Adventures
  [
    { type:"static", key:"tll7-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll7-top", label:"top half", style:{ top:0, left:0, width:1000, height:666, zIndex: 1 } },
    { type:"slot", key:"tll7-bot", label:"bottom half", style:{ top:666, left:0, width:1000, height:667, zIndex: 1 } },
    { type:"static", key:"tll7-panel", className:"tll-glass-panel", style:{ top:540, left:250, width:500, height:250 }, showIf: ["tll7-hand", "tll7-sub"], content:"" },
    { type:"text", key:"tll7-hand", defaultText:"The Adventures", className:"tll-handwritten-center", style:{ top:600, left:250, width:500, zIndex:4 } },
    { type:"text", key:"tll7-sub", defaultText:"PLACES WE'VE BEEN", className:"tll-sub-center", style:{ top:700, left:250, width:500, zIndex:4 } },
  ],
  // PAGE 8 — Just Us
  [
    { type:"static", key:"tll8-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll8-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll8-overlay", className:"tll-overlay-warm-top", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tll8-heading", defaultText:"Just Us", className:"tll-title", style:{ top:100, left:80, width:840, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tll8-caption", defaultText:"No matter where we are, as long as I'm with you, I'm home.", className:"tll-caption", style:{ top:220, left:80, width:500, zIndex:4 } },
  ],
  // PAGE 9 — Better Together
  [
    { type:"static", key:"tll9-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll9-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll9-overlay", className:"tll-overlay-warm-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tll9-hand", defaultText:"Better together.", className:"tll-handwritten", style:{ top:1160, left:80, width:840, zIndex:4, textAlign:"right" } },
  ],
  // PAGE 10 — Forever
  [
    { type:"static", key:"tll10-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll10-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll10-panel", className:"tll-glass-panel", style:{ top:566, left:150, width:700, height:200 }, showIf: ["tll10-heading"], content:"" },
    { type:"text", key:"tll10-heading", defaultText:"Forever.", className:"tll-title-center", style:{ top:595, left:150, width:700, zIndex:4, fontSize: 96 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"tll11-bg-solid", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tll11-bg-photo", label:"background photo", isBackground: true, imageOpacity:0.4, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll11-overlay", style:{ top:0, left:0, width:1000, height:1414, background:"rgba(26,15,14,0.6)", zIndex: 2, pointerEvents: "none" }, content:"" },
    
    { type:"text", key:"tll11-eyebrow", defaultText:"THE DIGITAL ARCHIVE", className:"tll-sub-center", style:{ top:140, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tll11-heading", defaultText:"Scan & Tap", className:"tll-title-center", style:{ top:180, left:0, width:1000, zIndex: 10, fontSize: 84 } },
    { type:"text", key:"tll11-body", defaultText:"Scan to watch our video reel, or tap the NFC tag below to view the full camera roll.", className:"tll-caption-center", style:{ top:300, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"tll11-qr1", label:"paste video link", shapeClass:"tll-qr-frame", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tll11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"tll-sub-center", style:{ top:800, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"tll11-qr2", label:"paste gallery link", shapeClass:"tll-qr-frame", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tll11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"tll-sub-center", style:{ top:800, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"tll11-nfc", shape:"circle", label:"paste NFC link", shapeClass:"tll-qr-frame", style:{ top:880, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tll11-nfc-label", defaultText:"Tap to unlock the gallery", className:"tll-handwritten-center", style:{ top:1210, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tll12-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tll12-hero", label:"full bleed cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tll12-overlay", className:"tll-overlay-warm-bottom", content:"" },
    { type:"text", key:"tll12-title", defaultText:"The Love Letter", className:"tll-title-center", style:{ top:1080, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tll12-sub", defaultText:"VOL. 01 — OUR STORY", className:"tll-sub-center", style:{ top:1200, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tll11-fall-bg", className:"tll-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tll11-fall-heading", defaultText:"Unseen Moments", className:"tll-title-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 90 } },
  { type:"text", key:"tll11-fall-sub", defaultText:"THE EDITORIAL ARCHIVE", className:"tll-sub-center", style:{ top:240, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"tll11-fall-1", label:"archive left", style:{ top:360, left:80, width:400, height:600, zIndex: 2 } },
  { type:"slot", key:"tll11-fall-2", label:"archive right", style:{ top:440, left:520, width:400, height:600, zIndex: 3 } },
  
  { type:"text", key:"tll11-fall-hand", defaultText:"our favorite outtakes.", className:"tll-handwritten-center", style:{ top:1100, left:0, width:1000, zIndex: 5, fontSize: 80 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass = "", rotation }) {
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

  const btnStyle = { background:"rgba(17,17,17,0.85)", border:"1px solid rgba(255,255,255,0.2)", color:"#fff", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  const rotationStyle = rotation ? { transform: `rotate(${rotation}deg)` } : {};

  return (
    <div className={shapeClass} style={{ ...style, ...rotationStyle, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#1a0f0e" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tll-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tll-slot-label" style={{ marginTop:8, color:"#fff" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tll-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tll-slot-plus">+</span><span className="tll-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(26,15,14,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#fff", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(26,15,14,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #4a3430", boxShadow:"0 4px 12px rgba(0,0,0,0.5)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#fff", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:16, background:"rgba(255,255,255,0.1)", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:16, background:"rgba(255,255,255,0.1)", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(26,15,14,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border: "1px solid #4a3430" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#fff", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#fff"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#fff", color: "#111", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #555", background:"transparent", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
  
  const isCircle = shapeClass.includes("circle") || slotKey.toLowerCase().includes("nfc") || label.toLowerCase().includes("nfc");
  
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #1a0f0e" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: "#1a0f0e", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#1a0f0e", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#1a0f0e", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#1a0f0e", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#1a0f0e" size="100%" bgColor="#ffffff" />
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#111", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} rotation={el.rotation} />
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

function TheLoveLetterTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#1a0f0e", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#ccc", fontFamily:"'DM Sans',sans-serif", background:"rgba(26,15,14,0.85)", border:"1px solid #4a3430", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheLoveLetterTemplate.PAGE_COUNT = THE_LOVE_LETTER_PAGE_COUNT;
TheLoveLetterTemplate.PAGES = PAGES;
TheLoveLetterTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheLoveLetterTemplate;