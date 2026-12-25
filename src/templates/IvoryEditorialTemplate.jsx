import { useState } from "react";
import "./IvoryEditorialTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const IVORY_EDITORIAL_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Georgia",    value: "Georgia, serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fff", border:"1px solid #ddd", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.1)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#888", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#14120f" : "transparent", border:"1px solid #ccc", color: ts.fontWeight==="700" ? "#fff" : "#14120f", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#14120f" : "transparent", border:"1px solid #ccc", color: ts.fontStyle==="italic" ? "#fff" : "#14120f", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","11","12","14","16","18","24","32","42","48","64","84","100","130","160"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#14120f" : "transparent", border:"1px solid #ccc", color: (ts.textAlign||"left")===a ? "#fff":"#14120f", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#14120f", border:"1px solid #ccc" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#14120f"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"ie1-bg", className:"ie-bg-latte", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ie1-hero", label:"cover portrait", shapeClass:"ie-arch", style:{ top:80, left:100, width:800, height:800, zIndex: 1 } },
    { type:"text", key:"ie1-sub", defaultText:"VOL. 01 — THE GALLERY EDITION", className:"ie-sub-center", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"ie1-title", defaultText:"IVOIRE", className:"ie-title-center", style:{ top:1020, left:0, width:1000, zIndex:4 } },
    { type:"static", key:"ie1-barcode", className:"ie-barcode-dark", style:{ top:1240, left:800, width:100, height:40, zIndex:4 }, content:"" },
    { type:"text", key:"ie1-barcode-text", defaultText:"ISSN 1928-3746", className:"ie-sub", style:{ top:1290, left:800, width:100, fontSize: 9, textAlign:"center", letterSpacing: "0.1em", zIndex:4 } },
  ],
  // PAGE 2 — Editor's Note
  [
    { type:"static", key:"ie2-bg", className:"ie-bg-ivory", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"ie2-sub", defaultText:"EDITOR'S NOTE", className:"ie-sub", style:{ top:160, left:100, width:400, zIndex:4 } },
    { type:"text", key:"ie2-heading", defaultText:"A study in white space.", className:"ie-heading", style:{ top:200, left:100, width:400, zIndex:4 } },
    { type:"text", key:"ie2-caption", defaultText:"In a world filled with noise, clarity becomes the ultimate luxury. This volume is an exploration of restraint. It is about letting the subject breathe, allowing the silence between the images to speak as loudly as the images themselves. \n\nWe strip away the excess to find what is essential.", className:"ie-body", style:{ top:360, left:100, width:350, zIndex:4 } },
    { type:"slot", key:"ie2-hero", label:"minimalist portrait", style:{ top:160, left:540, width:360, height:600, zIndex: 1 } },
  ],
  // PAGE 3 — The Inverted Arch
  [
    { type:"static", key:"ie3-bg", className:"ie-bg-latte", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ie3-hero", label:"editorial shot", shapeClass:"ie-arch-inverted", style:{ top:0, left:100, width:800, height:800, zIndex: 1 } },
    { type:"text", key:"ie3-sub", defaultText:"CHAPTER ONE", className:"ie-sub-center", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"ie3-heading", defaultText:"The Form", className:"ie-title-center", style:{ top:1000, left:0, width:1000, zIndex:4, fontSize: 100 } },
  ],
  // PAGE 4 — The Gallery Wall
  [
    { type:"static", key:"ie4-bg", className:"ie-bg-ivory", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"ie4-sub", defaultText:"THE COLLECTION", className:"ie-sub-center", style:{ top:120, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"ie4-p1", label:"gallery frame 1", shapeClass:"ie-fine-border", style:{ top:260, left:100, width:350, height:450, zIndex: 1 } },
    { type:"slot", key:"ie4-p2", label:"gallery frame 2", shapeClass:"ie-fine-border", style:{ top:440, left:500, width:400, height:500, zIndex: 2 } },
    { type:"slot", key:"ie4-p3", label:"gallery frame 3", shapeClass:"ie-fine-border", style:{ top:760, left:100, width:350, height:450, zIndex: 3 } },
  ],
  // PAGE 5 — Massive Quote
  [
    { type:"static", key:"ie5-bg", className:"ie-bg-mocha", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"ie5-rule-top", className:"ie-fine-border-dark", style:{ top:500, left:200, width:600, height:1, zIndex:4 }, content:"" },
    { type:"text", key:"ie5-quote", defaultText:"“Art is the elimination of the unnecessary.”", className:"ie-quote ie-heading-light", style:{ top:560, left:100, width:800, zIndex:4 } },
    { type:"static", key:"ie5-rule-bot", className:"ie-fine-border-dark", style:{ top:760, left:200, width:600, height:1, zIndex:4 }, content:"" },
    { type:"text", key:"ie5-author", defaultText:"— PABLO PICASSO", className:"ie-sub-center", style:{ top:840, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 6 — Wide Stagger
  [
    { type:"static", key:"ie6-bg", className:"ie-bg-ivory", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ie6-top", label:"wide horizontal", style:{ top:100, left:100, width:800, height:500, zIndex: 1 } },
    { type:"slot", key:"ie6-bot", label:"offset horizontal", style:{ top:660, left:0, width:700, height:450, zIndex: 1 } },
    { type:"text", key:"ie6-heading", defaultText:"Composition.", className:"ie-heading", style:{ top:1160, left:100, width:800, zIndex:4 } },
  ],
  // PAGE 7 — Pure White Fade
  [
    { type:"static", key:"ie7-bg", className:"ie-bg-ivory", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ie7-hero", label:"full bleed bright", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ie7-fade", className:"ie-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"ie7-title", defaultText:"LUMINOUS", className:"ie-title-center", style:{ top:1100, left:0, width:1000, zIndex:4, fontSize: 100 } },
  ],
  // PAGE 8 — The Circle
  [
    { type:"static", key:"ie8-bg", className:"ie-bg-latte", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ie8-circle", label:"center focus", shapeClass:"ie-circle", style:{ top:200, left:150, width:700, height:700, zIndex: 1 } },
    { type:"text", key:"ie8-heading", defaultText:"The Centerpiece", className:"ie-heading-center", style:{ top:1000, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"ie8-caption", defaultText:"A moment of absolute focus.", className:"ie-body-center", style:{ top:1080, left:250, width:500, zIndex:4 } },
  ],
  // PAGE 9 — Editorial Split
  [
    { type:"static", key:"ie9-bg", className:"ie-bg-ivory", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ie9-left", label:"tall left", style:{ top:0, left:0, width:480, height:1414, zIndex: 1 } },
    { type:"slot", key:"ie9-right", label:"tall right", style:{ top:0, left:520, width:480, height:1414, zIndex: 1 } },
  ],
  // PAGE 10 — Deep Contrast
  [
    { type:"static", key:"ie10-bg", className:"ie-bg-mocha", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ie10-hero", label:"dark full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ie10-fade", className:"ie-fade-dark-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"ie10-heading", defaultText:"The Contrast.", className:"ie-title-center ie-title-light", style:{ top:1160, left:0, width:1000, zIndex:4, fontSize: 100 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"ie11-bg-solid", className:"ie-bg-latte", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"ie11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.3, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"ie11-eyebrow", defaultText:"THE DIGITAL ARCHIVE", className:"ie-sub-center", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"ie11-heading", defaultText:"Scan & Tap", className:"ie-title-center", style:{ top:240, left:0, width:1000, zIndex: 10, fontSize: 90 } },
    { type:"text", key:"ie11-body", defaultText:"Scan to watch the behind-the-scenes film, or tap the NFC tag below to view the entire digital gallery.", className:"ie-body-center", style:{ top:360, left:250, width:500, zIndex: 10 } },
    
    { type:"qr", key:"ie11-qr1", label:"paste video link", shapeClass:"ie-qr-frame", style:{ top:500, left:220, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"ie11-qr1-label", defaultText:"SCAN FOR FILM", className:"ie-sub-center", style:{ top:765, left:220, width:240, zIndex: 10 } },
    
    { type:"qr", key:"ie11-qr2", label:"paste gallery link", shapeClass:"ie-qr-frame", style:{ top:500, left:540, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"ie11-qr2-label", defaultText:"SCAN FOR GALLERY", className:"ie-sub-center", style:{ top:765, left:540, width:240, zIndex: 10 } },
    
    { type:"qr", key:"ie11-nfc", shapeClass:"ie-qr-frame", shape:"circle", label:"paste NFC link", style:{ top:880, left:380, width:240, height:240, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"ie11-nfc-label", defaultText:"Tap to unlock the digital issue", className:"ie-body-center", style:{ top:1160, left:100, width:800, fontStyle:"italic", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"ie12-bg", className:"ie-bg-ivory", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ie12-hero", label:"center portrait", shapeClass:"ie-arch", style:{ top:260, left:250, width:500, height:650, zIndex: 1 } },
    { type:"text", key:"ie12-title", defaultText:"IVOIRE", className:"ie-title-center", style:{ top:1020, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"static", key:"ie12-barcode", className:"ie-barcode-dark", style:{ top:1200, left:80, width:100, height:40, zIndex:4 }, content:"" },
    { type:"text", key:"ie12-barcode-text", defaultText:"ISSN 1928-3746", className:"ie-sub", style:{ top:1250, left:80, width:100, fontSize: 9, textAlign:"center", letterSpacing: "0.1em", zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"ie11-fall-bg", className:"ie-bg-latte", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"ie11-fall-heading", defaultText:"Curated.", className:"ie-title-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 110 } },
  { type:"text", key:"ie11-fall-sub", defaultText:"THE UNSEEN ARCHIVE", className:"ie-sub-center", style:{ top:260, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"ie11-fall-1", label:"archive left", shapeClass:"ie-fine-border", style:{ top:360, left:80, width:400, height:500, zIndex: 1 } },
  { type:"slot", key:"ie11-fall-2", label:"archive right", shapeClass:"ie-fine-border", style:{ top:440, left:520, width:400, height:500, zIndex: 2 } },
  { type:"slot", key:"ie11-fall-3", label:"archive bottom", shapeClass:"ie-fine-border", style:{ top:900, left:250, width:500, height:300, zIndex: 3 } },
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"1px solid rgba(0,0,0,0.1)", color:"#14120f", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: shapeClass.includes("dark") ? "rgba(255,255,255,0.05)" : "#f7f5f2", borderRadius: shapeClass.includes("circle") ? "50%" : shapeClass.includes("arch-inverted") ? "0 0 500px 500px" : shapeClass.includes("arch") ? "500px 500px 0 0" : "0" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className={shapeClass.includes("dark") ? "ie-slot-empty ie-slot-empty-dark" : "ie-slot-empty"} onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(184,160,116,0.2)", borderTopColor:"#b8a074", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="ie-slot-label" style={{ marginTop:8, color:"#b8a074" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="ie-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="ie-slot-plus">+</span><span className="ie-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(253,253,252,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(184,160,116,0.2)", borderTopColor:"#b8a074", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#b8a074", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ddd", boxShadow:"0 4px 12px rgba(0,0,0,0.1)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#14120f", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(253,253,252,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#14120f", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#b8a074"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#14120f", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #888", background:"transparent", color: "#14120f", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
  const isCircle = shape === "circle" || style?.borderRadius === "50%" || shapeClass.includes("circle");
  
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(0,0,0,0.03)", border: connected ? "2px solid #14120f" : "2px dashed #888", transition: "all 0.2s" }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: "#14120f", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#14120f", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#14120f", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#14120f", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#14120f" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(20,18,15,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(20,18,15,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(253,253,252,0.95)", border: "1px solid rgba(0,0,0,0.1)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#14120f", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#14120f", fontWeight: 700, fontFamily:"'DM Sans',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(253,253,252,0.95)", border: "1px solid rgba(0,0,0,0.1)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#14120f", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#14120f", fontWeight: 700, fontFamily:"'DM Sans',sans-serif" }}>Edit BG</span>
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

function IvoryEditorialTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#fdfdfc", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#14120f", fontFamily:"'DM Sans',sans-serif", background:"rgba(253,253,252,0.9)", border:"1px solid #ccc", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

IvoryEditorialTemplate.PAGE_COUNT = IVORY_EDITORIAL_PAGE_COUNT;
IvoryEditorialTemplate.PAGES = PAGES;
IvoryEditorialTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default IvoryEditorialTemplate;