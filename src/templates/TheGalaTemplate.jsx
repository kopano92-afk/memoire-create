import { useState } from "react";
import "./TheGalaTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_GALA_PAGE_COUNT = 12;

const FONTS = [
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#222", border:"1px solid #444", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 12px rgba(0,0,0,0.2)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#111", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#fff" : "transparent", border:"1px solid #444", color: ts.fontWeight==="700" ? "#111" : "#fff", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#fff" : "transparent", border:"1px solid #444", color: ts.fontStyle==="italic" ? "#111" : "#fff", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#444" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#111", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","12","13","14","16","18","24","32","48","56","64","84","100","120","140"].map(s => <option key={s} value={s}>{s}px</option>)}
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
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#111111", border:"1px solid #555" }} />
        <span style={{ fontSize:11, color:"#999" }}>Color</span>
        <input type="color" value={ts.color || "#111111"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"tg1-bg", className:"tg-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tg1-hero", label:"cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tg1-overlay", className:"tg-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"tg1-sub", defaultText:"THE MATRIC DANCE", className:"tg-sub-center tg-sub-light", style:{ top:1020, left:100, width:800, zIndex: 4 } },
    { type:"text", key:"tg1-title", defaultText:"THE GALA", className:"tg-title-center tg-title-light", style:{ top:1060, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 2 — The Prep
  [
    { type:"static", key:"tg2-bg", className:"tg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tg2-heading", defaultText:"THE PREP", className:"tg-heading", style:{ top:60, left:50, width:900, zIndex: 4 } },
    { type:"slot", key:"tg2-p1", label:"detail shot 1", style:{ top:150, left:50, width:440, height:540, zIndex: 1 } },
    { type:"slot", key:"tg2-p2", label:"detail shot 2", style:{ top:150, left:510, width:440, height:540, zIndex: 1 } },
    { type:"slot", key:"tg2-p3", label:"wide prep shot", style:{ top:710, left:50, width:900, height:570, zIndex: 1 } },
  ],
  // PAGE 3 — The Look
  [
    { type:"static", key:"tg3-bg", className:"tg-bg-grey", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tg3-hero", label:"full look portrait", style:{ top:50, left:50, width:500, height:1233, zIndex: 1 } },
    { type:"text", key:"tg3-heading", defaultText:"THE LOOK", className:"tg-heading", style:{ top:50, left:580, width:370, zIndex: 4 } },
    { type:"slot", key:"tg3-detail1", label:"detail shot upper", style:{ top:150, left:580, width:370, height:550, zIndex: 1 } },
    { type:"slot", key:"tg3-detail2", label:"detail shot lower", style:{ top:720, left:580, width:370, height:563, zIndex: 1 } },
  ],
  // PAGE 4 — Full Bleed Portrait
  [
    { type:"static", key:"tg4-bg", className:"tg-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tg4-hero", label:"full bleed portrait", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
  ],
  // PAGE 5 — The Entourage
  [
    { type:"static", key:"tg5-bg", className:"tg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tg5-heading", defaultText:"THE ENTOURAGE", className:"tg-heading-center", style:{ top:60, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"tg5-p1", label:"group shot 1", style:{ top:150, left:50, width:440, height:550, zIndex: 1 } },
    { type:"slot", key:"tg5-p2", label:"group shot 2", style:{ top:150, left:510, width:440, height:550, zIndex: 1 } },
    { type:"slot", key:"tg5-p3", label:"group shot 3", style:{ top:720, left:50, width:440, height:560, zIndex: 1 } },
    { type:"slot", key:"tg5-p4", label:"group shot 4", style:{ top:720, left:510, width:440, height:560, zIndex: 1 } },
  ],
  // PAGE 6 — The Arrival
  [
    { type:"static", key:"tg6-bg", className:"tg-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tg6-heading", defaultText:"THE ARRIVAL", className:"tg-heading tg-heading-light", style:{ top:60, left:50, width:900, zIndex: 4 } },
    { type:"slot", key:"tg6-hero", label:"wide arrival shot", dark:true, style:{ top:150, left:50, width:900, height:650, zIndex: 1 } },
    { type:"slot", key:"tg6-small1", label:"arrival detail", dark:true, style:{ top:820, left:50, width:440, height:460, zIndex: 1 } },
    { type:"slot", key:"tg6-small2", label:"stepping out", dark:true, style:{ top:820, left:510, width:440, height:460, zIndex: 1 } },
  ],
  // PAGE 7 — Candid Mosaic
  [
    { type:"static", key:"tg7-bg", className:"tg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tg7-p1", label:"tall shot left", style:{ top:50, left:50, width:280, height:600, zIndex: 1 } },
    { type:"slot", key:"tg7-p2", label:"tall shot mid", style:{ top:50, left:360, width:280, height:600, zIndex: 1 } },
    { type:"slot", key:"tg7-p3", label:"tall shot right", style:{ top:50, left:670, width:280, height:600, zIndex: 1 } },
    { type:"slot", key:"tg7-p4", label:"wide bottom left", style:{ top:670, left:50, width:440, height:613, zIndex: 1 } },
    { type:"slot", key:"tg7-p5", label:"wide bottom right", style:{ top:670, left:510, width:440, height:613, zIndex: 1 } },
  ],
  // PAGE 8 — The Details
  [
    { type:"static", key:"tg8-bg", className:"tg-bg-grey", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tg8-heading", defaultText:"IT'S IN THE DETAILS", className:"tg-heading-center", style:{ top:60, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"tg8-p1", label:"detail column 1", style:{ top:180, left:50, width:280, height:1103, zIndex: 1 } },
    { type:"slot", key:"tg8-p2", label:"detail column 2", style:{ top:180, left:360, width:280, height:1103, zIndex: 1 } },
    { type:"slot", key:"tg8-p3", label:"detail column 3", style:{ top:180, left:670, width:280, height:1103, zIndex: 1 } },
  ],
  // PAGE 9 — The Date
  [
    { type:"static", key:"tg9-bg", className:"tg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tg9-hero", label:"couple portrait", style:{ top:50, left:50, width:900, height:1060, zIndex: 1 } },
    { type:"text", key:"tg9-heading", defaultText:"THE DATE", className:"tg-heading-center", style:{ top:1160, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"tg9-sub", defaultText:"THE PERFECT PAIR", className:"tg-sub-center", style:{ top:1240, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 10 — The Dancefloor
  [
    { type:"static", key:"tg10-bg", className:"tg-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tg10-photo", label:"late night / dancefloor", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tg10-overlay", className:"tg-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"tg10-caption", defaultText:"THE DANCEFLOOR", className:"tg-heading-center tg-heading-light", style:{ top:1160, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"tg11-bg-solid", className:"tg-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tg11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.08, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"tg11-eyebrow", defaultText:"DIGITAL ARCHIVE", className:"tg-sub-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tg11-heading", defaultText:"SCAN & TAP", className:"tg-heading-center", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tg11-body", defaultText:"A few more ways to relive the night. Scan for the video reel, or tap to view the full camera roll.", className:"tg-caption-center", style:{ top:280, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"tg11-qr1", shapeClass:"tg-qr-frame", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tg11-qr1-label", defaultText:"SCAN FOR THE REEL", className:"tg-sub-center", style:{ top:795, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"tg11-qr2", shapeClass:"tg-qr-frame", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tg11-qr2-label", defaultText:"SCAN FOR THE ALBUM", className:"tg-sub-center", style:{ top:795, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"tg11-nfc", shapeClass:"tg-qr-frame", shape:"circle", label:"paste NFC link", style:{ top:880, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tg11-nfc-label", defaultText:"TAP TO UNLOCK MEMORIES", className:"tg-sub-center", style:{ top:1215, left:100, width:800, fontSize:16, zIndex: 10 } },
    { type:"text", key:"tg11-nfc-note", defaultText:"Hold your phone near this page to instantly load the digital folder.", className:"tg-caption-center", style:{ top:1260, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tg12-bg", className:"tg-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tg12-photo", label:"closing full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tg12-overlay", className:"tg-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"tg12-title", defaultText:"THE GALA", className:"tg-title-center tg-title-light", style:{ top:1120, left:0, width:1000, zIndex: 4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tg11-fall-bg", className:"tg-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tg11-fall-heading", defaultText:"THE EPILOGUE", className:"tg-heading-center tg-heading-light", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 80 } },
  { type:"text", key:"tg11-fall-sub", defaultText:"UNSEEN MOMENTS & MEMORIES", className:"tg-sub-center tg-sub-light", style:{ top:200, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"tg11-fall-1", label:"archive full width", dark:true, style:{ top:300, left:50, width:900, height:500, zIndex: 1 } },
  { type:"slot", key:"tg11-fall-2", label:"archive portrait left", dark:true, style:{ top:840, left:50, width:430, height:420, zIndex: 2 } },
  { type:"slot", key:"tg11-fall-3", label:"archive portrait right", dark:true, style:{ top:840, left:520, width:430, height:420, zIndex: 3 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, dark }) {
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

  const btnStyle = { background:"rgba(255,255,255,0.9)", border:"1px solid rgba(0,0,0,0.1)", color:"#111", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  const emptyClass = dark ? "tg-slot-empty tg-slot-empty-dark" : "tg-slot-empty";
  const labelClass = dark ? "tg-slot-label tg-slot-label-dark" : "tg-slot-label";
  const plusClass = dark ? "tg-slot-plus tg-slot-plus-dark" : "tg-slot-plus";

  return (
    <div style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: dark ? "#111" : "#eaeaea" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className={emptyClass} onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(136,136,136,0.3)", borderTopColor:"#888", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className={labelClass} style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className={labelClass} style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className={plusClass}>+</span><span className={labelClass}>{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background: dark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(136,136,136,0.3)", borderTopColor:"#888", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: dark ? "#888" : "#333", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #eee", boxShadow:"0 4px 12px rgba(0,0,0,0.15)" }}>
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
          <div style={{ position:"absolute", inset:0, background: dark ? "rgba(26,26,26,0.97)" : "rgba(255,255,255,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border: dark ? "1px solid #444" : "1px solid #ccc" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: dark ? "#fff" : "#111", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.8 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = dark ? "#fff" : "#111"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: dark ? "#fff" : "#111", color: dark ? "#111" : "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border: dark ? "1px solid #555" : "1px solid #ccc", background:"transparent", color: dark ? "#fff" : "#111", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
  
  // ── Robust NFC detection by checking slotKey, shape, or CSS ──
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(0,0,0,0.03)", border: connected ? "2px solid #111" : "2px dashed #888", transition: "all 0.2s" }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 800, fontSize: 18, color: "#111", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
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
          <ShapeQR url={url} color="#111" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(17,17,17,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(17,17,17,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} dark={el.dark} />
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

function TheGalaTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#ffffff", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#888", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #ddd", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheGalaTemplate.PAGE_COUNT = THE_GALA_PAGE_COUNT;
TheGalaTemplate.PAGES = PAGES;
TheGalaTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheGalaTemplate;