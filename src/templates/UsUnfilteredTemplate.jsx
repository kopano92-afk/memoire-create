import { useState } from "react";
import "./UsUnfilteredTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const US_UNFILTERED_PAGE_COUNT = 12;

const FONTS = [
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#111", border:"1px solid #333", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.5)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#888", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#222", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#fff" : "transparent", border:"1px solid #444", color: ts.fontWeight==="700" ? "#111" : "#fff", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#fff" : "transparent", border:"1px solid #444", color: ts.fontStyle==="italic" ? "#111" : "#fff", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#444" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#222", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","48","64","72","84","100","120","140","160"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#fff" : "transparent", border:"1px solid #444", color: (ts.textAlign||"left")===a ? "#111":"#fff", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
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
    { type:"static", key:"uu1-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu1-hero", label:"full bleed cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu1-overlay", className:"uu-overlay-bottom", style:{ zIndex:2 }, content:"" },
    { type:"static", key:"uu1-cam", className:"uu-camcorder", style:{ top:60, left:60, zIndex:3 }, content:"• REC" },
    { type:"static", key:"uu1-batt", className:"uu-camcorder", style:{ top:60, left:860, zIndex:3 }, content:"[■■■]" },
    { type:"text", key:"uu1-caption", defaultText:"THE ARCHIVE", className:"uu-caption-center", style:{ top:1040, left:0, width:1000, zIndex:3 } },
    { type:"text", key:"uu1-title", defaultText:"US,\nUNFILTERED", className:"uu-title-center", style:{ top:1080, left:0, width:1000, zIndex:3 } },
  ],
  // PAGE 2 — The Origin
  [
    { type:"static", key:"uu2-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu2-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu2-overlay", className:"uu-overlay-top", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"uu2-heading", defaultText:"HOW IT STARTED", className:"uu-heading", style:{ top:80, left:60, width:880, zIndex:3 } },
    { type:"text", key:"uu2-hand", defaultText:"Day one vibes.", className:"uu-handwritten", style:{ top:170, left:80, width:600, zIndex:3 } },
  ],
  // PAGE 3 — Late Nights
  [
    { type:"static", key:"uu3-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu3-top", label:"top frame", className:"uu-letterbox", style:{ top:0, left:0, width:1000, height:666, zIndex: 1 } },
    { type:"slot", key:"uu3-bot", label:"bottom frame", className:"uu-letterbox", style:{ top:666, left:0, width:1000, height:667, zIndex: 1 } },
    { type:"static", key:"uu3-overlay", className:"uu-overlay-center", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"uu3-heading", defaultText:"LATE NIGHTS", className:"uu-heading-center", style:{ top:630, left:0, width:1000, zIndex:3 } },
  ],
  // PAGE 4 — Core Memories
  [
    { type:"static", key:"uu4-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu4-hero", label:"full bleed background", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu4-overlay", className:"uu-overlay-full", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"uu4-hand", defaultText:"Core memories unlocked.", className:"uu-handwritten-center", style:{ top:100, left:0, width:1000, zIndex:3 } },
    { type:"slot", key:"uu4-p1", label:"polaroid left", shapeClass:"uu-polaroid", rotation:-6, style:{ top:260, left:60, width:460, height:540, zIndex: 3 } },
    { type:"slot", key:"uu4-p2", label:"polaroid right", shapeClass:"uu-polaroid", rotation:8, style:{ top:420, left:480, width:460, height:540, zIndex: 4 } },
    { type:"slot", key:"uu4-p3", label:"polaroid bottom", shapeClass:"uu-polaroid", rotation:-3, style:{ top:760, left:180, width:540, height:500, zIndex: 5 } },
  ],
  // PAGE 5 — Cinematic Cuts
  [
    { type:"static", key:"uu5-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu5-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu5-overlay", className:"uu-overlay-bottom", style:{ zIndex:2 }, content:"" },
    { type:"static", key:"uu5-cam", className:"uu-camcorder", style:{ top:1160, left:60, zIndex:3 }, content:"SP SP" },
    { type:"text", key:"uu5-heading", defaultText:"THE CHAOS", className:"uu-heading", style:{ top:1200, left:60, width:880, zIndex:3 } },
  ],
  // PAGE 6 — Messy Stack
  [
    { type:"static", key:"uu6-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu6-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu6-overlay", className:"uu-overlay-full", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"uu6-heading", defaultText:"NO SCRIPT", className:"uu-title", style:{ top:80, left:60, width:880, zIndex:3 } },
    { type:"slot", key:"uu6-f1", label:"film frame 1", shapeClass:"uu-film-frame", rotation:4, style:{ top:260, left:100, width:600, height:400, zIndex: 4 } },
    { type:"slot", key:"uu6-f2", label:"film frame 2", shapeClass:"uu-film-frame", rotation:-8, style:{ top:560, left:300, width:600, height:400, zIndex: 5 } },
    { type:"slot", key:"uu6-f3", label:"film frame 3", shapeClass:"uu-film-frame", rotation:2, style:{ top:860, left:80, width:600, height:400, zIndex: 6 } },
  ],
  // PAGE 7 — Quiet Moments
  [
    { type:"static", key:"uu7-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu7-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu7-overlay", className:"uu-overlay-center", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"uu7-hand", defaultText:"Just us.", className:"uu-handwritten-center", style:{ top:640, left:0, width:1000, zIndex:3, fontSize:64 } },
  ],
  // PAGE 8 — Split Vertical
  [
    { type:"static", key:"uu8-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu8-left", label:"left half", style:{ top:0, left:0, width:500, height:1414, zIndex: 1 } },
    { type:"slot", key:"uu8-right", label:"right half", style:{ top:0, left:500, width:500, height:1414, zIndex: 1 } },
    { type:"static", key:"uu8-overlay", style:{ top:0, left:0, width:1000, height:1414, background:"linear-gradient(to right, transparent 40%, rgba(0,0,0,0.8) 49%, rgba(0,0,0,0.8) 51%, transparent 60%)", zIndex:2, pointerEvents:"none" }, content:"" },
    { type:"text", key:"uu8-heading", defaultText:"THE DUO", className:"uu-title-center", style:{ top:600, left:0, width:1000, zIndex:3 } },
  ],
  // PAGE 9 — The Highlight Reel
  [
    { type:"static", key:"uu9-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu9-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu9-overlay", className:"uu-overlay-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"uu9-caption", defaultText:"THE HIGHLIGHT REEL", className:"uu-caption", style:{ top:1160, left:60, width:880, zIndex:3 } },
    { type:"text", key:"uu9-hand", defaultText:"Always a movie with you.", className:"uu-handwritten", style:{ top:1200, left:60, width:880, zIndex:3 } },
  ],
  // PAGE 10 — To Be Continued
  [
    { type:"static", key:"uu10-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu10-hero", label:"full bleed photo", className:"uu-letterbox", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu10-overlay", className:"uu-overlay-center", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"uu10-heading", defaultText:"TO BE CONTINUED", className:"uu-heading-center", style:{ top:630, left:0, width:1000, zIndex:3 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"uu11-bg-solid", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"uu11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.3, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu11-overlay", className:"uu-overlay-full", style:{ zIndex: 2 }, content:"" },
    
    { type:"text", key:"uu11-eyebrow", defaultText:"THE DIGITAL FOOTAGE", className:"uu-caption-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"uu11-heading", defaultText:"SCAN & TAP", className:"uu-heading-center", style:{ top:210, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"uu11-hand", defaultText:"Watch the raw cuts here.", className:"uu-handwritten-center", style:{ top:310, left:0, width:1000, zIndex: 10 } },
    
    { type:"qr", key:"uu11-qr1", label:"paste video link", shapeClass:"uu-qr-frame", style:{ top:480, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"uu11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"uu-caption-center", style:{ top:815, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"uu11-qr2", label:"paste gallery link", shapeClass:"uu-qr-frame", style:{ top:480, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"uu11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"uu-caption-center", style:{ top:815, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"uu11-nfc", shape:"circle", label:"paste NFC link", shapeClass:"uu-qr-frame", style:{ top:900, left:350, width:300, height:300, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"uu11-nfc-label", defaultText:"Tap to unlock the gallery", className:"uu-handwritten-center", style:{ top:1235, left:100, width:800, fontSize:36, transform:"rotate(0deg)", zIndex: 10, color:"#ff2a2a" } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"uu12-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"uu12-hero", label:"full bleed cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"uu12-overlay", className:"uu-overlay-center", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"uu12-title", defaultText:"US, UNFILTERED", className:"uu-heading-center", style:{ top:630, left:0, width:1000, zIndex:3 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"uu11-fall-bg", className:"uu-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"uu11-fall-heading", defaultText:"The Cutting Room Floor", className:"uu-title-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 80 } },
  { type:"text", key:"uu11-fall-sub", defaultText:"RAW MOMENTS", className:"uu-caption-center", style:{ top:260, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"uu11-fall-1", label:"film frame 1", shapeClass:"uu-film-frame", rotation: -6, style:{ top:360, left:80, width:460, height:380, zIndex: 2 } },
  { type:"slot", key:"uu11-fall-2", label:"film frame 2", shapeClass:"uu-film-frame", rotation: 4, style:{ top:600, left:460, width:460, height:380, zIndex: 3 } },
  { type:"slot", key:"uu11-fall-3", label:"film frame 3", shapeClass:"uu-film-frame", rotation: -2, style:{ top:840, left:120, width:460, height:380, zIndex: 4 } },
  
  { type:"text", key:"uu11-fall-rec", defaultText:"[REC]", className:"uu-caption", style:{ top:1200, left:100, width:200, zIndex: 5, color:"#ff2a2a", fontWeight: "bold" } },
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

  const btnStyle = { background:"rgba(255,255,255,0.9)", border:"1px solid rgba(0,0,0,0.2)", color:"#111", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  const rotationStyle = rotation ? { transform: `rotate(${rotation}deg)` } : {};

  return (
    <div className={shapeClass} style={{ ...style, ...rotationStyle, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#111" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="uu-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="uu-slot-label" style={{ marginTop:8, color:"#fff" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="uu-slot-label" style={{ color:"#ff2a2a", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="uu-slot-plus">+</span><span className="uu-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(5,5,5,0.8)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(5,5,5,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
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
           <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 800, fontSize: 26, color: connected ? "#111" : "#fff", marginBottom: 4 }}>))) NFC</div>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} rotation={el.rotation} />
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

function UsUnfilteredTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#050505", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#ccc", fontFamily:"'DM Sans',sans-serif", background:"rgba(5,5,5,0.85)", border:"1px solid #444", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

UsUnfilteredTemplate.PAGE_COUNT = US_UNFILTERED_PAGE_COUNT;
UsUnfilteredTemplate.PAGES = PAGES;
UsUnfilteredTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default UsUnfilteredTemplate;