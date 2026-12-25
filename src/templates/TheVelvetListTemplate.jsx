import { useState } from "react";
import "./TheVelvetListTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_VELVET_LIST_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#1a1a1a", border:"1px solid #333", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.8)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#888", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#000", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#d4af37" : "transparent", border:"1px solid #444", color: ts.fontWeight==="700" ? "#000" : "#fff", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#d4af37" : "transparent", border:"1px solid #444", color: ts.fontStyle==="italic" ? "#000" : "#fff", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#444" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#000", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","48","64","84","100","120","140","160","200"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#d4af37" : "transparent", border:"1px solid #444", color: (ts.textAlign||"left")===a ? "#000":"#fff", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#444" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#ffffff", border:"1px solid #666" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#ffffff"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#444" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"tvl1-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl1-hero", label:"full page cover", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tvl1-fade", className:"tvl-grad-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tvl1-sub", defaultText:"VOL. 01 — THE AFTER PARTY", className:"tvl-sub-center tvl-sub-gold", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tvl1-title", defaultText:"The Velvet List", className:"tvl-title-center", style:{ top:1020, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tvl1-hand", defaultText:"VIP Access Only.", className:"tvl-handwritten-center", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 2 — Cinematic Letterbox
  [
    { type:"static", key:"tvl2-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl2-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"static", key:"tvl2-bar-top", className:"tvl-letterbox", style:{ top:0, left:0, width:1000, height:250 }, content:"" },
    { type:"static", key:"tvl2-bar-bot", className:"tvl-letterbox", style:{ bottom:0, left:0, width:1000, height:250 }, content:"" },
    
    { type:"text", key:"tvl2-sub", defaultText:"CHAPTER ONE", className:"tvl-sub-center tvl-sub-gold", style:{ top:80, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tvl2-heading", defaultText:"The Glamour", className:"tvl-heading-center", style:{ top:120, left:0, width:1000, zIndex:4 } },
    
    { type:"text", key:"tvl2-caption", defaultText:"Setting the scene for a night we will never forget.", className:"tvl-caption-center", style:{ top:1160, left:200, width:600, zIndex:4 } },
  ],
  // PAGE 3 — Left Side Gradient
  [
    { type:"static", key:"tvl3-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl3-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tvl3-fade", className:"tvl-grad-left", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tvl3-sub", defaultText:"THE VIBE", className:"tvl-sub tvl-sub-gold", style:{ top:560, left:100, width:400, zIndex:4 } },
    { type:"text", key:"tvl3-heading", defaultText:"Midnight", className:"tvl-heading", style:{ top:600, left:100, width:400, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tvl3-caption", defaultText:"When the lights go down, the real party starts.", className:"tvl-caption", style:{ top:740, left:100, width:350, zIndex:4 } },
  ],
  // PAGE 4 — Right Side Gradient
  [
    { type:"static", key:"tvl4-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tv4-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tv4-fade", className:"tvl-grad-right", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tvl4-heading", defaultText:"The Guestlist", className:"tvl-heading", style:{ top:1000, left:500, width:400, zIndex:4, textAlign:"right" } },
    { type:"text", key:"tvl4-caption", defaultText:"Only the finest company.", className:"tvl-caption", style:{ top:1100, left:500, width:400, zIndex:4, textAlign:"right" } },
  ],
  // PAGE 5 — Heavy Dark Wash
  [
    { type:"static", key:"tvl5-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl5-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tvl5-fade", className:"tvl-wash-dark", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tvl5-heading", defaultText:"“An iconic evening, surrounded by icons.”", className:"tvl-title-center tvl-title-gold", style:{ top:460, left:100, width:800, zIndex:4, fontSize: 80, fontStyle:"italic" } },
  ],
  // PAGE 6 — Top Gradient
  [
    { type:"static", key:"tvl6-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl6-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tvl6-fade", className:"tvl-grad-top", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tvl6-sub", defaultText:"THE TOAST", className:"tvl-sub-center tvl-sub-gold", style:{ top:100, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tvl6-heading", defaultText:"To Another Year", className:"tvl-title-center", style:{ top:140, left:0, width:1000, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 7 — Bottom Gradient
  [
    { type:"static", key:"tvl7-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl7-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tvl7-fade", className:"tvl-grad-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tvl7-hand", defaultText:"No curfew.", className:"tvl-handwritten-center", style:{ top:1160, left:0, width:1000, zIndex:4, fontSize: 120 } },
  ],
  // PAGE 8 — Letterbox Cinematic Bars
  [
    { type:"static", key:"tvl8-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl8-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"static", key:"tvl8-bar-top", className:"tvl-letterbox", style:{ top:0, left:0, width:1000, height:200 }, content:"" },
    { type:"static", key:"tvl8-bar-bot", className:"tvl-letterbox", style:{ bottom:0, left:0, width:1000, height:200 }, content:"" },
    
    { type:"text", key:"tvl8-heading", defaultText:"Flash Photography", className:"tvl-heading-center", style:{ top:80, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tvl8-caption", defaultText:"Blurry nights, crystal clear memories.", className:"tvl-caption-center", style:{ top:1180, left:200, width:600, zIndex:4 } },
  ],
  // PAGE 9 — Left Gradient
  [
    { type:"static", key:"tvl9-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl9-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tvl9-fade", className:"tvl-grad-left", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tvl9-heading", defaultText:"After Hours", className:"tvl-title", style:{ top:600, left:100, width:400, zIndex:4, fontSize: 80 } },
    { type:"text", key:"tvl9-caption", defaultText:"The music gets louder.", className:"tvl-caption", style:{ top:720, left:100, width:350, zIndex:4 } },
  ],
  // PAGE 10 — Bottom Gradient
  [
    { type:"static", key:"tvl10-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl10-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tvl10-fade", className:"tvl-grad-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tvl10-heading", defaultText:"Unforgettable.", className:"tvl-heading-center tvl-heading-gold", style:{ top:1140, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"tvl11-bg-solid", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tvl11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.5, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"static", key:"tvl11-panel", className:"tvl-glass-panel", style:{ top:100, left:100, width:800, height:1133 }, content:"" }, 
    
    { type:"text", key:"tvl11-eyebrow", defaultText:"THE VAULT", className:"tvl-sub-center tvl-sub-gold", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tvl11-heading", defaultText:"Scan & Tap", className:"tvl-title-center", style:{ top:240, left:0, width:1000, zIndex: 10, fontSize: 90 } },
    { type:"text", key:"tvl11-body", defaultText:"Scan to watch the cinematic highlight reel, or tap the NFC tag below to view the full VIP camera roll.", className:"tvl-caption-center", style:{ top:360, left:250, width:500, zIndex: 10 } },
    
    { type:"qr", key:"tvl11-qr1", label:"paste video link", shapeClass:"tvl-qr-frame", style:{ top:500, left:220, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tvl11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"tvl-sub-center", style:{ top:765, left:220, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tvl11-qr2", label:"paste gallery link", shapeClass:"tvl-qr-frame", style:{ top:500, left:540, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tvl11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"tvl-sub-center", style:{ top:765, left:540, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tvl11-nfc", shape:"circle", label:"paste NFC link", shapeClass:"tvl-qr-frame", style:{ top:880, left:380, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tvl11-nfc-label", defaultText:"Tap to unlock the gallery", className:"tvl-handwritten-center", style:{ top:1160, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tvl12-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tvl12-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tvl12-fade", className:"tvl-wash-dark", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tvl12-title", defaultText:"The Velvet List", className:"tvl-title-center", style:{ top:600, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tvl12-sub", defaultText:"VOL. 01 — THE AFTER PARTY", className:"tvl-sub-center tvl-sub-gold", style:{ top:720, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tvl11-fall-bg", className:"tvl-bg-noir", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"static", key:"tvl11-fall-panel", className:"tvl-glass-panel", style:{ top:100, left:100, width:800, height:1133, zIndex:1 }, content:"" },
  
  { type:"text", key:"tvl11-fall-heading", defaultText:"The Vault.", className:"tvl-title-center", style:{ top:160, left:0, width:1000, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"tvl11-fall-sub", defaultText:"VIP OUTTAKES & B-SIDES", className:"tvl-sub-center tvl-sub-gold", style:{ top:300, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"tvl11-fall-1", label:"vault left", style:{ top:420, left:160, width:320, height:480, zIndex: 3 } },
  { type:"slot", key:"tvl11-fall-2", label:"vault right", style:{ top:560, left:520, width:320, height:480, zIndex: 2 } },
  
  { type:"text", key:"tvl11-fall-hand", defaultText:"Off the record.", className:"tvl-handwritten-center", style:{ top:1080, left:0, width:1000, zIndex: 5, fontSize: 80 } },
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

  const btnStyle = { background:"rgba(255,255,255,0.9)", border:"1px solid rgba(0,0,0,0.2)", color:"#111", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#0a0a0a" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tvl-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tvl-slot-label" style={{ marginTop:8, color:"#fff" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tvl-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tvl-slot-plus">+</span><span className="tvl-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(10,10,10,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#fff", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ccc", boxShadow:"0 4px 12px rgba(0,0,0,0.15)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#111", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:16, background:"rgba(0,0,0,0.1)", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:16, background:"rgba(0,0,0,0.1)", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(10,10,10,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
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

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shapeClass = "", shape = "square", label = "add link" }) {
  const raw = textValues?.[slotKey] || "";
  const isCircle = shape === "circle" || slotKey.toLowerCase().includes("nfc") || label.toLowerCase().includes("nfc") || style?.borderRadius === "50%" || shapeClass.includes("circle");
  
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #111" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 26, color: connected ? "#111" : "#fff", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10, background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "2px dashed #888", borderRadius: 4 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#111111" size="100%" bgColor="#ffffff" />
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
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700 }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700 }}>Edit BG</span>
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
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shapeClass={el.shapeClass} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style?.left, y: el.style?.top, width: el.style?.width, height: el.style?.height || "auto", zIndex: el.style?.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function TheVelvetListTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#0a0a0a", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#fff", fontFamily:"'DM Sans',sans-serif", background:"rgba(10,10,10,0.9)", border:"1px solid rgba(255,255,255,0.2)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheVelvetListTemplate.PAGE_COUNT = THE_VELVET_LIST_PAGE_COUNT;
TheVelvetListTemplate.PAGES = PAGES;
TheVelvetListTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheVelvetListTemplate;