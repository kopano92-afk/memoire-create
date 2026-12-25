import { useState } from "react";
import "./TheMuseTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_MUSE_PAGE_COUNT = 12;

const FONTS = [
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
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
        {["12","14","16","18","24","32","48","64","84","100","110","130","160"].map(s => <option key={s} value={s}>{s}px</option>)}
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
    { type:"static", key:"tm1-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm1-hero", label:"full bleed cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm1-border", className:"tm-inset-border-double", content:"" },
    { type:"static", key:"tm1-panel", className:"tm-glass-panel", style:{ top:440, left:150, width:700, height:450 }, showIf: ["tm1-sub", "tm1-title"], content:"" },
    { type:"text", key:"tm1-sub", defaultText:"THE EDITORIAL", className:"tm-sub-center", style:{ top:520, left:150, width:700, zIndex:4 } },
    { type:"text", key:"tm1-title", defaultText:"the muse", className:"tm-title-center", style:{ top:580, left:150, width:700, zIndex:4 } },
  ],
  // PAGE 2 — The Magnetism
  [
    { type:"static", key:"tm2-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm2-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm2-panel", className:"tm-glass-panel", style:{ bottom:80, left:80, width:600, height:360 }, showIf: ["tm2-sub", "tm2-heading", "tm2-caption"], content:"" },
    { type:"text", key:"tm2-sub", defaultText:"CHAPTER ONE", className:"tm-sub", style:{ top:940, left:130, width:500, zIndex:4 } },
    { type:"text", key:"tm2-heading", defaultText:"The Magnetism", className:"tm-heading", style:{ top:980, left:130, width:500, zIndex:4 } },
    { type:"text", key:"tm2-caption", defaultText:"Drawn together by a gravity we never fully understood, but always trusted.", className:"tm-caption", style:{ top:1080, left:130, width:500, zIndex:4 } },
  ],
  // PAGE 3 — The Aesthetic
  [
    { type:"static", key:"tm3-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm3-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm3-panel", className:"tm-glass-panel", style:{ top:80, right:80, width:500, height:300 }, showIf: ["tm3-heading", "tm3-sub"], content:"" },
    { type:"text", key:"tm3-heading", defaultText:"The Aesthetic", className:"tm-heading-center", style:{ top:150, left:420, width:500, zIndex:4 } },
    { type:"text", key:"tm3-sub", defaultText:"ALWAYS ON POINT", className:"tm-sub-center", style:{ top:260, left:420, width:500, zIndex:4 } },
  ],
  // PAGE 4 — In Motion
  [
    { type:"static", key:"tm4-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm4-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm4-panel", className:"tm-glass-panel-rounded", style:{ bottom:0, left:250, width:500, height:600 }, showIf: ["tm4-heading", "tm4-caption"], content:"" },
    { type:"text", key:"tm4-heading", defaultText:"In Motion", className:"tm-title-center", style:{ top:860, left:250, width:500, zIndex:4, fontSize:84 } },
    { type:"text", key:"tm4-caption", defaultText:"Life moves fast, but the best moments stand entirely still.", className:"tm-caption-center", style:{ top:1020, left:300, width:400, zIndex:4 } },
  ],
  // PAGE 5 — Dual Focus
  [
    { type:"static", key:"tm5-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm5-left", label:"left half", style:{ top:0, left:0, width:500, height:1414, zIndex: 1 } },
    { type:"slot", key:"tm5-right", label:"right half", style:{ top:0, left:500, width:500, height:1414, zIndex: 1 } },
    { type:"static", key:"tm5-panel", className:"tm-glass-panel", style:{ top:566, left:200, width:600, height:200 }, showIf: ["tm5-heading"], content:"" },
    { type:"text", key:"tm5-heading", defaultText:"Dual Focus", className:"tm-heading-center", style:{ top:630, left:200, width:600, zIndex:4 } },
  ],
  // PAGE 6 — Candid Frame
  [
    { type:"static", key:"tm6-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm6-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm6-border", className:"tm-inset-border", content:"" },
    { type:"static", key:"tm6-panel", className:"tm-glass-panel", style:{ top:1000, left:500, width:420, height:200 }, showIf: ["tm6-heading", "tm6-sub"], content:"" },
    { type:"text", key:"tm6-heading", defaultText:"Candid", className:"tm-heading", style:{ top:1040, left:540, width:340, zIndex:4 } },
    { type:"text", key:"tm6-sub", defaultText:"UNFILTERED & REAL", className:"tm-sub", style:{ top:1130, left:540, width:340, zIndex:4 } },
  ],
  // PAGE 7 — The Contrast
  [
    { type:"static", key:"tm7-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm7-top", label:"top half", style:{ top:0, left:0, width:1000, height:666, zIndex: 1 } },
    { type:"slot", key:"tm7-bot", label:"bottom half", style:{ top:666, left:0, width:1000, height:667, zIndex: 1 } },
    { type:"static", key:"tm7-panel", className:"tm-glass-panel", style:{ top:540, left:250, width:500, height:250 }, showIf: ["tm7-heading", "tm7-sub"], content:"" },
    { type:"text", key:"tm7-heading", defaultText:"The Contrast", className:"tm-heading-center", style:{ top:600, left:250, width:500, zIndex:4 } },
    { type:"text", key:"tm7-sub", defaultText:"PERFECT BALANCE", className:"tm-sub-center", style:{ top:690, left:250, width:500, zIndex:4 } },
  ],
  // PAGE 8 — Vignette
  [
    { type:"static", key:"tm8-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm8-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm8-panel", className:"tm-glass-panel", style:{ top:80, left:80, width:400, height:400 }, showIf: ["tm8-heading", "tm8-caption"], content:"" },
    { type:"text", key:"tm8-heading", defaultText:"Vignette", className:"tm-heading", style:{ top:160, left:130, width:300, zIndex:4 } },
    { type:"text", key:"tm8-caption", defaultText:"A brief, evocative description, account, or episode.", className:"tm-caption", style:{ top:260, left:130, width:300, zIndex:4 } },
  ],
  // PAGE 9 — The Vibe
  [
    { type:"static", key:"tm9-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm9-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm9-panel", className:"tm-glass-panel", style:{ bottom:80, right:80, width:560, height:260 }, showIf: ["tm9-heading", "tm9-sub"], content:"" },
    { type:"text", key:"tm9-heading", defaultText:"The Vibe", className:"tm-heading", style:{ top:1040, left:460, width:460, zIndex:4, textAlign:"right" } },
    { type:"text", key:"tm9-sub", defaultText:"IMMACULATE", className:"tm-sub", style:{ top:1140, left:460, width:460, zIndex:4, textAlign:"right" } },
  ],
  // PAGE 10 — Eternity
  [
    { type:"static", key:"tm10-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm10-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm10-panel", className:"tm-glass-panel", style:{ top:566, left:150, width:700, height:200 }, showIf: ["tm10-heading"], content:"" },
    { type:"text", key:"tm10-heading", defaultText:"Eternity", className:"tm-title-center", style:{ top:580, left:150, width:700, zIndex:4, fontSize:96 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"tm11-bg-solid", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tm11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.4, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm11-overlay", style:{ top:0, left:0, width:1000, height:1414, background:"rgba(0,0,0,0.5)", zIndex: 2, pointerEvents: "none" }, content:"" },
    
    { type:"text", key:"tm11-eyebrow", defaultText:"THE DIGITAL ARCHIVE", className:"tm-sub-center", style:{ top:140, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tm11-heading", defaultText:"Scan & Tap", className:"tm-heading-center", style:{ top:180, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tm11-body", defaultText:"Scan to watch the video reel, or tap the NFC tag below to view the full camera roll.", className:"tm-caption-center", style:{ top:260, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"tm11-qr1", label:"paste video link", shapeClass:"tm-qr-frame", style:{ top:440, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tm11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"tm-sub-center", style:{ top:775, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"tm11-qr2", label:"paste gallery link", shapeClass:"tm-qr-frame", style:{ top:440, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tm11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"tm-sub-center", style:{ top:775, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"tm11-nfc", shape:"circle", label:"paste NFC link", shapeClass:"tm-qr-frame", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tm11-nfc-label", defaultText:"Tap to unlock the gallery", className:"tm-heading-center", style:{ top:1190, left:100, width:800, fontSize:36, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tm12-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tm12-hero", label:"full bleed cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tm12-border", className:"tm-inset-border-double", content:"" },
    { type:"static", key:"tm12-panel", className:"tm-glass-panel", style:{ top:516, left:250, width:500, height:300 }, showIf: ["tm12-title", "tm12-sub"], content:"" },
    { type:"text", key:"tm12-title", defaultText:"the muse", className:"tm-title-center", style:{ top:590, left:250, width:500, zIndex:4, fontSize:84 } },
    { type:"text", key:"tm12-sub", defaultText:"VOL. 01 — THE EDITORIAL", className:"tm-sub-center", style:{ top:710, left:250, width:500, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tm11-fall-bg", className:"tm-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tm11-fall-heading", defaultText:"The Unseen.", className:"tm-title", style:{ top:120, left:100, width:800, zIndex: 5, fontSize: 110 } },
  { type:"text", key:"tm11-fall-sub", defaultText:"RAW CAPTURES & OUTTAKES", className:"tm-sub", style:{ top:240, left:100, width:800, zIndex: 5 } },
  
  { type:"slot", key:"tm11-fall-1", label:"editorial left", style:{ top:360, left:100, width:380, height:560, zIndex: 1 } },
  { type:"slot", key:"tm11-fall-2", label:"editorial right", style:{ top:560, left:520, width:380, height:560, zIndex: 2 } },
  { type:"static", key:"tm11-fall-glass", className:"tm-glass-panel", style:{ top:460, left:200, width:600, height:400, zIndex: 3, pointerEvents:"none" }, content:"" },
  
  { type:"slot", key:"tm11-fall-3", label:"center focus", style:{ top:1020, left:300, width:400, height:240, zIndex: 4 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity }) {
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
    <div style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#111" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tm-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tm-slot-label" style={{ marginTop:8, color:"#fff" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tm-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tm-slot-plus">+</span><span className="tm-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(10,10,10,0.8)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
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

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shapeClass = "", label = "add link", shape = "square" }) {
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.05)", border: connected ? "2px solid #111" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontStyle:"italic", fontWeight: 700, fontSize: 32, color: connected ? "#111" : "#fff", marginBottom: 4 }}>))) NFC</div>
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
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10, background: url ? "transparent" : "rgba(255,255,255,0.05)", border: url ? "none" : "2px dashed #888", borderRadius: 4 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#080808" size="100%" bgColor="#ffffff" />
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(17,17,17,0.9)", border: "1px solid #444", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.5)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#fff", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#fff", fontWeight: 700, fontFamily:"'DM Sans',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(17,17,17,0.9)", border: "1px solid #444", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.5)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#fff", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#fff", fontWeight: 700, fontFamily:"'DM Sans',sans-serif" }}>Edit BG</span>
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

function TheMuseTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#080808", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#ccc", fontFamily:"'DM Sans',sans-serif", background:"rgba(17,17,17,0.9)", border:"1px solid #444", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheMuseTemplate.PAGE_COUNT = THE_MUSE_PAGE_COUNT;
TheMuseTemplate.PAGES = PAGES;
TheMuseTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheMuseTemplate;