import { useState } from "react";
import "./WelcomeBabyTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const WELCOME_BABY_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fdfbf9", border:"1px solid #e0d8d0", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 12px rgba(0,0,0,0.1)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#9c8e87", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#fff", border:"1px solid #e0d8d0", color:"#4a4238", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#e0d8d0" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#4a4238" : "transparent", border:"1px solid #e0d8d0", color: ts.fontWeight==="700" ? "#fff" : "#4a4238", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#4a4238" : "transparent", border:"1px solid #e0d8d0", color: ts.fontStyle==="italic" ? "#fff" : "#4a4238", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#e0d8d0" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#fff", border:"1px solid #e0d8d0", color:"#4a4238", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","12","13","14","16","18","24","32","48","56","64","84","100","110","130"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#e0d8d0" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#4a4238" : "transparent", border:"1px solid #e0d8d0", color: (ts.textAlign||"left")===a ? "#fff":"#4a4238", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#e0d8d0" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#4a4238", border:"1px solid #e0d8d0" }} />
        <span style={{ fontSize:11, color:"#9c8e87" }}>Color</span>
        <input type="color" value={ts.color || "#4a4238"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#e0d8d0" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"wb1-bg", className:"wb-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wb1-hero", label:"cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"wb1-overlay", className:"wb-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"wb1-sub", defaultText:"CELEBRATING NEW LIFE", className:"wb-sub-center wb-title-light", style:{ top:1040, left:100, width:800, zIndex: 4 } },
    { type:"text", key:"wb1-title", defaultText:"Welcome Baby", className:"wb-title-center wb-title-light", style:{ top:1080, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 2 — The Setup (Dense grid)
  [
    { type:"static", key:"wb2-bg", className:"wb-bg-alt", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"wb2-heading", defaultText:"THE SETUP", className:"wb-heading", style:{ top:60, left:60, width:880, zIndex: 4 } },
    { type:"slot", key:"wb2-p1", label:"decor details", style:{ top:150, left:60, width:430, height:500, zIndex: 1 } },
    { type:"slot", key:"wb2-p2", label:"the cake", style:{ top:150, left:510, width:430, height:500, zIndex: 1 } },
    { type:"slot", key:"wb2-p3", label:"wide room shot", style:{ top:670, left:60, width:880, height:603, zIndex: 1 } },
  ],
  // PAGE 3 — Parents to Be
  [
    { type:"static", key:"wb3-bg", className:"wb-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wb3-hero", label:"parents portrait", style:{ top:60, left:60, width:500, height:1213, zIndex: 1 } },
    { type:"text", key:"wb3-heading", defaultText:"MOM & DAD", className:"wb-heading", style:{ top:60, left:580, width:360, zIndex: 4 } },
    { type:"text", key:"wb3-sub", defaultText:"READY FOR THE ADVENTURE", className:"wb-sub", style:{ top:130, left:580, width:360, zIndex: 4 } },
    { type:"slot", key:"wb3-detail1", label:"candid shot", style:{ top:180, left:580, width:360, height:536, zIndex: 1 } },
    { type:"slot", key:"wb3-detail2", label:"belly detail", style:{ top:736, left:580, width:360, height:537, zIndex: 1 } },
  ],
  // PAGE 4 — Full Bleed Portrait
  [
    { type:"static", key:"wb4-bg", className:"wb-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wb4-hero", label:"full bleed maternity shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
  ],
  // PAGE 5 — The Guests (Dense 4-Grid)
  [
    { type:"static", key:"wb5-bg", className:"wb-bg-alt", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"wb5-heading", defaultText:"THE GUESTS", className:"wb-heading-center", style:{ top:60, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"wb5-p1", label:"group photo", style:{ top:150, left:60, width:430, height:550, zIndex: 1 } },
    { type:"slot", key:"wb5-p2", label:"friends & family", style:{ top:150, left:510, width:430, height:550, zIndex: 1 } },
    { type:"slot", key:"wb5-p3", label:"laughing", style:{ top:720, left:60, width:430, height:550, zIndex: 1 } },
    { type:"slot", key:"wb5-p4", label:"hugs", style:{ top:720, left:510, width:430, height:550, zIndex: 1 } },
  ],
  // PAGE 6 — Games & Laughter
  [
    { type:"static", key:"wb6-bg", className:"wb-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"wb6-heading", defaultText:"GAMES & LAUGHTER", className:"wb-heading", style:{ top:60, left:60, width:880, zIndex: 4 } },
    { type:"slot", key:"wb6-hero", label:"wide candid shot", style:{ top:140, left:60, width:880, height:650, zIndex: 1 } },
    { type:"slot", key:"wb6-small1", label:"game reaction", style:{ top:810, left:60, width:430, height:463, zIndex: 1 } },
    { type:"slot", key:"wb6-small2", label:"gift opening", style:{ top:810, left:510, width:430, height:463, zIndex: 1 } },
  ],
  // PAGE 7 — The Details (3 Vertical strips)
  [
    { type:"static", key:"wb7-bg", className:"wb-bg-alt", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"wb7-heading", defaultText:"THE LITTLE THINGS", className:"wb-heading-center", style:{ top:60, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"wb7-p1", label:"tiny shoes", style:{ top:160, left:60, width:280, height:1113, zIndex: 1 } },
    { type:"slot", key:"wb7-p2", label:"the gifts", style:{ top:160, left:360, width:280, height:1113, zIndex: 1 } },
    { type:"slot", key:"wb7-p3", label:"sweet treats", style:{ top:160, left:660, width:280, height:1113, zIndex: 1 } },
  ],
  // PAGE 8 — Moments Captured
  [
    { type:"static", key:"wb8-bg", className:"wb-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wb8-p1", label:"pic 1", style:{ top:60, left:60, width:430, height:400, zIndex: 1 } },
    { type:"slot", key:"wb8-p2", label:"pic 2", style:{ top:60, left:510, width:430, height:400, zIndex: 1 } },
    { type:"slot", key:"wb8-p3", label:"pic 3", style:{ top:480, left:60, width:280, height:400, zIndex: 1 } },
    { type:"slot", key:"wb8-p4", label:"pic 4", style:{ top:480, left:360, width:280, height:400, zIndex: 1 } },
    { type:"slot", key:"wb8-p5", label:"pic 5", style:{ top:480, left:660, width:280, height:400, zIndex: 1 } },
    { type:"slot", key:"wb8-p6", label:"wide bottom", style:{ top:900, left:60, width:880, height:373, zIndex: 1 } },
  ],
  // PAGE 9 — Words of Love
  [
    { type:"static", key:"wb9-bg", className:"wb-bg-alt", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wb9-hero", label:"sweet candid portrait", style:{ top:60, left:60, width:880, height:800, zIndex: 1 } },
    { type:"text", key:"wb9-heading", defaultText:"Words of Love", className:"wb-heading-center", style:{ top:940, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"wb9-caption", defaultText:"Surrounded by so much love and support. Thank you to everyone who shared this beautiful day with us and showered our little one with blessings.", className:"wb-caption-center", style:{ top:1020, left:200, width:600, zIndex: 4 } },
  ],
  // PAGE 10 — Anticipation
  [
    { type:"static", key:"wb10-bg", className:"wb-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wb10-photo", label:"closing full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"wb10-overlay", className:"wb-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"wb10-caption", defaultText:"ALMOST TIME...", className:"wb-heading-center wb-heading-light", style:{ top:1160, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"wb11-bg-solid", className:"wb-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"wb11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.1, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"wb11-eyebrow", defaultText:"DIGITAL MEMORIES", className:"wb-sub-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"wb11-heading", defaultText:"Scan & Tap", className:"wb-heading-center", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"wb11-body", defaultText:"Scan to watch the shower highlights video, or tap to view and download the full photo gallery.", className:"wb-caption-center", style:{ top:280, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"wb11-qr1", shapeClass:"wb-qr-frame", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"wb11-qr1-label", defaultText:"SCAN TO WATCH", className:"wb-sub-center", style:{ top:795, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"wb11-qr2", shapeClass:"wb-qr-frame", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"wb11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"wb-sub-center", style:{ top:795, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"wb11-nfc", shape:"circle", shapeClass:"wb-qr-frame", label:"paste NFC link", style:{ top:880, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"wb11-nfc-label", defaultText:"Tap to unlock the gallery", className:"wb-sub-center", style:{ top:1215, left:100, width:800, fontSize:14, zIndex: 10 } },
    { type:"text", key:"wb11-nfc-note", defaultText:"Hold your phone near this page to instantly load the digital folder.", className:"wb-caption-center", style:{ top:1255, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"wb12-bg", className:"wb-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wb12-photo", label:"closing full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"wb12-overlay", className:"wb-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"wb12-title", defaultText:"Welcome Baby", className:"wb-title-center wb-title-light", style:{ top:1120, left:0, width:1000, zIndex: 4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"wb11-fall-bg", className:"wb-bg-alt", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"wb11-fall-heading", defaultText:"Sweetest Moments.", className:"wb-heading-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 90 } },
  { type:"text", key:"wb11-fall-sub", defaultText:"THE UNSEEN ARCHIVE", className:"wb-sub-center", style:{ top:240, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"wb11-fall-1", label:"archive left", style:{ top:360, left:80, width:420, height:500, zIndex: 3 } },
  { type:"slot", key:"wb11-fall-2", label:"archive right", style:{ top:440, left:520, width:400, height:560, zIndex: 2 } },
  { type:"slot", key:"wb11-fall-3", label:"archive bottom", style:{ top:900, left:160, width:440, height:360, zIndex: 4 } },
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

  const btnStyle = { background:"rgba(255,255,255,0.9)", border:"1px solid rgba(0,0,0,0.1)", color:"#4a4238", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#eae5df" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="wb-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(188,170,164,0.3)", borderTopColor:"#bcaaa4", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="wb-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="wb-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="wb-slot-plus">+</span><span className="wb-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(253,251,249,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(188,170,164,0.3)", borderTopColor:"#bcaaa4", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#4a4238", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #e0d8d0", boxShadow:"0 4px 12px rgba(0,0,0,0.1)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#4a4238", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(253,251,249,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #e0d8d0" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#4a4238", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#4a4238"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#4a4238", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #e0d8d0", background:"transparent", color: "#4a4238", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #4a4238" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: "#4a4238", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#4a4238", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#4a4238", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#4a4238", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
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
          <ShapeQR url={url} color="#4a4238" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(74,66,56,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(74,66,56,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #e0d8d0", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#4a4238", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#4a4238", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #e0d8d0", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#4a4238", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#4a4238", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} />
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shapeClass={el.shapeClass} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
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

function WelcomeBabyTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#fdfbf9", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#9c8e87", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #e0d8d0", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

WelcomeBabyTemplate.PAGE_COUNT = WELCOME_BABY_PAGE_COUNT;
WelcomeBabyTemplate.PAGES = PAGES;
WelcomeBabyTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default WelcomeBabyTemplate;