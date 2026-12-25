import { useState } from "react";
import "./BirthdayMinimalistTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const BIRTHDAY_MINIMALIST_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#0f0f0f", border:"1px solid #333", borderRadius:4, padding:"6px 12px", boxShadow:"0 8px 24px rgba(0,0,0,0.2)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#e0d3c1", fontFamily:"'Montserrat', sans-serif", fontWeight:600, letterSpacing:"0.1em", marginRight:4 }}>TYPE</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#1a1a1a", border:"1px solid #333", color:"#fff", borderRadius:2, fontSize:11, padding:"4px 8px", cursor:"pointer", fontFamily:"'Montserrat', sans-serif" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#333" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#e0d3c1" : "transparent", border:"1px solid #333", color: ts.fontWeight==="700" ? "#0f0f0f" : "#e0d3c1", fontWeight:"bold", width:28, height:28, borderRadius:2, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#e0d3c1" : "transparent", border:"1px solid #333", color: ts.fontStyle==="italic" ? "#0f0f0f" : "#e0d3c1", fontStyle:"italic", width:28, height:28, borderRadius:2, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#333" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#1a1a1a", border:"1px solid #333", color:"#fff", borderRadius:2, fontSize:11, padding:"4px 8px", cursor:"pointer", fontFamily:"'Montserrat', sans-serif" }}>
        <option value="">Size</option>
        {["12","16","24","32","48","64","72","96","110","130","150","180","200"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#333" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#e0d3c1" : "transparent", border:"1px solid #333", color: (ts.textAlign||"left")===a ? "#0f0f0f":"#e0d3c1", width:28, height:28, borderRadius:2, cursor:"pointer", fontSize:12 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#333" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer", padding:"2px 8px" }}>
        <div style={{ width:16, height:16, borderRadius:2, background: ts.color || "#0f0f0f", border:"1px solid #fff" }} />
        <span style={{ fontSize:10, color:"#fff", fontWeight:600, fontFamily:"'Montserrat', sans-serif" }}>COLOR</span>
        <input type="color" value={ts.color || "#0f0f0f"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#333" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"bm1-bg", className:"bm-bg-jet", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm1-hero", label:"magazine cover photo", shapeClass:"bm-photo-bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 }, darkUI: true },
    { type:"static", key:"bm1-grad", className:"bm-gradient-dark", style:{ top:777, left:0, width:1000, height:637, zIndex:2 }, content:"" },
    { type:"text", key:"bm1-sub1", defaultText:"ISSUE NO. 01 — THE BIRTHDAY EDIT", className:"bm-sub bm-sub-white", style:{ top:85, left:0, width:1000, textAlign:"center", zIndex:3 } },
    { type:"text", key:"bm1-title", defaultText:"CELEBRATE", className:"bm-title bm-title-white", style:{ top:1082, left:0, width:1000, textAlign:"center", zIndex:3, fontSize:150, letterSpacing:"-4px" } },
  ],
  // PAGE 2 — The Triptych
  [
    { type:"static", key:"bm2-bg", className:"bm-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm2-p1", label:"slice left", shapeClass:"bm-photo-bleed", style:{ top:42, left:40, width:300, height:1330, zIndex:1 } },
    { type:"slot", key:"bm2-p2", label:"slice center", shapeClass:"bm-photo-bleed", style:{ top:42, left:350, width:300, height:1330, zIndex:1 } },
    { type:"slot", key:"bm2-p3", label:"slice right", shapeClass:"bm-photo-bleed", style:{ top:42, left:660, width:300, height:1330, zIndex:1 } },
    { type:"text", key:"bm2-text", defaultText:"MOMENTS", className:"bm-title bm-title-white", style:{ top:636, left:0, width:1000, textAlign:"center", zIndex:3, textShadow:"0 10px 30px rgba(0,0,0,0.5)" } },
  ],
  // PAGE 3 — Stacked Gallery
  [
    { type:"static", key:"bm3-bg", className:"bm-bg-jet", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm3-p1", label:"row 1", shapeClass:"bm-photo-bleed", style:{ top:42, left:40, width:920, height:324, zIndex:1 }, darkUI: true },
    { type:"slot", key:"bm3-p2", label:"row 2", shapeClass:"bm-photo-bleed", style:{ top:378, left:40, width:920, height:324, zIndex:1 }, darkUI: true },
    { type:"slot", key:"bm3-p3", label:"row 3", shapeClass:"bm-photo-bleed", style:{ top:713, left:40, width:920, height:324, zIndex:1 }, darkUI: true },
    { type:"slot", key:"bm3-p4", label:"row 4", shapeClass:"bm-photo-bleed", style:{ top:1048, left:40, width:920, height:324, zIndex:1 }, darkUI: true },
  ],
  // PAGE 4 — Full Bleed & Editorial Quote
  [
    { type:"static", key:"bm4-bg", className:"bm-bg-jet", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm4-hero", label:"full bleed photo", shapeClass:"bm-photo-bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 }, darkUI: true },
    { type:"static", key:"bm4-grad", className:"bm-gradient-dark", style:{ top:883, left:0, width:1000, height:531, zIndex:2 }, content:"" },
    { type:"text", key:"bm4-quote", defaultText:"“Here's to the nights that turned into mornings, and the friends that turned into family.”", className:"bm-heading bm-heading-white", style:{ top:1103, left:100, width:800, textAlign:"center", zIndex:3, fontSize:48, fontStyle:"italic" } },
  ],
  // PAGE 5 — Masonry Grid
  [
    { type:"static", key:"bm5-bg", className:"bm-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm5-p1", label:"top giant", shapeClass:"bm-photo-bleed", style:{ top:42, left:40, width:920, height:636, zIndex:1 } },
    { type:"slot", key:"bm5-p2", label:"bottom left", shapeClass:"bm-photo-bleed", style:{ top:689, left:40, width:455, height:682, zIndex:1 } },
    { type:"slot", key:"bm5-p3", label:"bottom right", shapeClass:"bm-photo-bleed", style:{ top:689, left:505, width:455, height:682, zIndex:1 } },
  ],
  // PAGE 6 — The Feature
  [
    { type:"static", key:"bm6-bg", className:"bm-bg-sand", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm6-hero", label:"feature photo", shapeClass:"bm-photo-inset", style:{ top:85, left:80, width:840, height:1061, zIndex:2 } },
    { type:"text", key:"bm6-sub", defaultText:"THE MAIN EVENT", className:"bm-sub", style:{ top:1230, left:80, width:840, textAlign:"center", zIndex:3 } },
    { type:"text", key:"bm6-title", defaultText:"UNFORGETTABLE", className:"bm-heading", style:{ top:1273, left:0, width:1000, textAlign:"center", zIndex:3 } },
  ],
  // PAGE 7 — Horizontal Split
  [
    { type:"static", key:"bm7-bg", className:"bm-bg-jet", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm7-top", label:"top split", shapeClass:"bm-photo-bleed", style:{ top:0, left:0, width:1000, height:705, zIndex:1 }, darkUI: true },
    { type:"slot", key:"bm7-bot", label:"bottom split", shapeClass:"bm-photo-bleed", style:{ top:709, left:0, width:1000, height:705, zIndex:1 }, darkUI: true },
    { type:"text", key:"bm7-center", defaultText:"CHAPTER 30", className:"bm-title bm-title-white", style:{ top:594, left:0, width:1000, textAlign:"center", zIndex:3, textShadow:"0 10px 30px rgba(0,0,0,0.4)" } },
  ],
  // PAGE 8 — The Details
  [
    { type:"static", key:"bm8-bg", className:"bm-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"bm8-heading", defaultText:"THE ARCHIVE", className:"bm-heading", style:{ top:85, left:0, width:1000, textAlign:"center", zIndex:1 } },
    ...[0,1,2].flatMap(row => [0,1].map(col => ({
      type:"slot", 
      key:`bm8-r${row}c${col}`, 
      label:`gallery ${row*2+col+1}`, 
      shapeClass:"bm-photo-bleed",
      style:{ top: 233 + row*371, left: 140 + col*365, width: 355, height: 360, zIndex: 2 }
    })))
  ],
  // PAGE 9 — The Milestone
  [
    { type:"static", key:"bm9-bg", className:"bm-bg-rust", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm9-photo", label:"milestone portrait", shapeClass:"bm-photo-bleed", style:{ top:0, left:100, width:800, height:1414, zIndex:2 }, darkUI: true },
    { type:"text", key:"bm9-big", defaultText:"A NEW\nERA.", className:"bm-title bm-title-white", style:{ top:148, left:-20, width:1000, textAlign:"left", zIndex:3, fontSize: 180, lineHeight: 0.8 } },
  ],
  // PAGE 10 — The Toast
  [
    { type:"static", key:"bm10-bg", className:"bm-bg-jet", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"bm10-main", label:"party hero", shapeClass:"bm-photo-bleed", style:{ top:42, left:40, width:640, height:1061, zIndex:1 }, darkUI: true },
    { type:"slot", key:"bm10-side1", label:"side shot 1", shapeClass:"bm-photo-bleed", style:{ top:42, left:690, width:270, height:525, zIndex:1 }, darkUI: true },
    { type:"slot", key:"bm10-side2", label:"side shot 2", shapeClass:"bm-photo-bleed", style:{ top:578, left:690, width:270, height:525, zIndex:1 }, darkUI: true },
    { type:"text", key:"bm10-title", defaultText:"CHEERS.", className:"bm-title bm-title-white", style:{ top:1166, left:40, width:920, zIndex:3 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"bm11-bg", className:"bm-bg-sand", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"bm11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"bm11-eyebrow", defaultText:"THE DIGITAL EXPERIENCE", className:"bm-sub", style:{ top:170, left:0, width:1000, zIndex: 10, textAlign:"center" } },
    { type:"text", key:"bm11-heading", defaultText:"Scan & Tap", className:"bm-title", style:{ top:212, left:0, width:1000, fontSize:96, zIndex: 10, textAlign:"center" } },
    { type:"text", key:"bm11-body", defaultText:"Relive the moments. Point your camera at the codes below to access the highlight film and the complete high-resolution photo gallery.", className:"bm-body", style:{ top:382, left:200, width:600, zIndex: 10, textAlign:"center" } },
    
    { type:"qr", key:"bm11-qr1", shape:"square", label:"VIDEO LINK", style:{ top:573, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"bm11-qr1-label", defaultText:"THE FILM", className:"bm-heading", style:{ top:933, left:170, width:300, zIndex: 10, textAlign:"center", fontSize:48 } },
    
    { type:"qr", key:"bm11-qr2", shape:"square", label:"GALLERY LINK", style:{ top:573, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"bm11-qr2-label", defaultText:"THE ALBUM", className:"bm-heading", style:{ top:933, left:530, width:300, zIndex: 10, textAlign:"center", fontSize:48 } },
    
    { type:"qr", key:"bm11-nfc", shape:"circle", label:"NFC LINK", style:{ top:1060, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"bm11-nfc-label", defaultText:"Tap your phone here to view all photos", className:"bm-body", style:{ top:1380, left:200, width:600, zIndex: 10, textAlign:"center", fontWeight:600, letterSpacing:"0.05em" } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"slot", key:"bm12-hero", label:"closing full photo", shapeClass:"bm-photo-bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 }, darkUI: true },
    { type:"static", key:"bm12-grad", className:"bm-gradient-dark", style:{ top:990, left:0, width:1000, height:424, zIndex:2 }, content:"" },
    { type:"text", key:"bm12-title", defaultText:"The Birthday Issue", className:"bm-heading bm-heading-white", style:{ top:1230, left:60, width:800, zIndex:3, fontSize:48 } },
    { type:"static", key:"bm12-barcode", className:"bm-barcode", style:{ top:1230, left:800, zIndex:3 }, content:"" },
  ],
];

const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"bm11-fall-bg", className:"bm-bg-jet", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"bm11-fall-heading", defaultText:"The Vault.", className:"bm-title bm-title-white", style:{ top:127, left:80, width:840, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"bm11-fall-sub", defaultText:"UNSEEN MOMENTS & B-SIDES", className:"bm-sub bm-sub-white", style:{ top:275, left:80, width:840, zIndex: 5 } },
  
  { type:"slot", key:"bm11-fall-1", label:"archive left", shapeClass:"bm-photo-bleed", style:{ top:381, left:80, width:400, height:594, zIndex: 1 }, darkUI: true },
  { type:"slot", key:"bm11-fall-2", label:"archive right top", shapeClass:"bm-photo-bleed", style:{ top:381, left:520, width:400, height:275, zIndex: 2 }, darkUI: true },
  { type:"slot", key:"bm11-fall-3", label:"archive right bot", shapeClass:"bm-photo-bleed", style:{ top:700, left:520, width:400, height:594, zIndex: 3 }, darkUI: true },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass, darkUI }) {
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

  const btnStyle = { background:"#fff", border:"1px solid #ddd", color:"#0f0f0f", borderRadius:2, width:30, height:30, cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontFamily:"'Montserrat', sans-serif", fontWeight:600 };
  
  const slotClass = darkUI ? "bm-slot-empty bm-slot-empty-dark" : "bm-slot-empty";
  const plusClass = darkUI ? "bm-slot-plus bm-slot-plus-dark" : "bm-slot-plus";
  const labelClass = darkUI ? "bm-slot-label bm-slot-label-dark" : "bm-slot-label";

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className={slotClass} onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(0,0,0,0.1)", borderTopColor: darkUI ? "#fff" : "#0f0f0f", borderRadius:"50%", animation:"cf-spin 0.6s linear infinite" }} /><span className={labelClass} style={{ marginTop:8 }}>UPLOADING</span></>
            ) : hasError ? (
              <><span style={{ fontSize:22, color:"#b85b3f", fontWeight:600 }}>!</span><span className={labelClass} style={{ color:"#b85b3f", marginTop:6 }}>ERROR</span></>
            ) : (
              <><span className={plusClass}>+</span><span className={labelClass}>{label}</span></>
            )}
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:12, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"#0f0f0f", borderRadius:4, padding:"6px 10px", zIndex:10, alignItems:"center", border:"1px solid #333", boxShadow:"0 8px 24px rgba(0,0,0,0.3)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#e0d3c1", fontSize:12, minWidth:40, textAlign:"center", fontWeight:600, fontFamily:"'Montserrat', sans-serif" }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:20, background:"rgba(255,255,255,0.2)", margin:"0 4px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:20, background:"rgba(255,255,255,0.2)", margin:"0 4px" }} />
            <button style={{ ...btnStyle, fontSize:11, width:"auto", padding:"0 10px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>RESET</button>
            <button style={{ ...btnStyle, fontSize:11, width:"auto", padding:"0 10px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>SWAP</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(15,15,15,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16, gap:12, border:"1px solid #333" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#e0d3c1", fontSize:11, fontFamily:"'Montserrat', sans-serif", letterSpacing:"0.15em", fontWeight:600 }}>SELECT IMAGE</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center", maxHeight:200, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:64, height:64, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#e0d3c1"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8, marginTop:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"10px 20px", borderRadius:2, border:"none", background: "#e0d3c1", color: "#0f0f0f", fontFamily:"'Montserrat', sans-serif", fontSize:11, cursor:"pointer", fontWeight:"700", letterSpacing:"0.05em" }}>
                UPLOAD NEW
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"10px 20px", borderRadius:2, border:"1px solid #555", background:"transparent", color: "#fff", fontFamily:"'Montserrat', sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600", letterSpacing:"0.05em" }}>
                CANCEL
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shape = "square", label = "ADD LINK" }) {
  const raw = textValues?.[slotKey] || "";
  const isCircle = shape === "circle";
  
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
        className="bm-qr-frame"
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#f4f1ea" : "#fff", border: connected ? "2px solid #b85b3f" : "1px solid rgba(0,0,0,0.1)", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 36, color: "#0f0f0f" }}>Tap</div>
          {editable && isLinked && <div style={{ fontSize: 10, color: "#b85b3f", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>✓ Link connected</div>}
          {editable && isMediaPending && <div style={{ fontSize: 10, color: "#b85b3f", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>{nfcValue.mediaType} uploaded</div>}
          {editable && isMediaReady && <div style={{ fontSize: 10, color: "#b85b3f", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>✓ NFC ready</div>}
          {editable && !connected && <div style={{ fontSize: 10, color: "#b85b3f", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>{label}</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className="bm-qr-frame"
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 0, zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div className="bm-qr-inner" style={{ width: "86%", height: "86%", display: "flex", alignItems: "center", justifyContent: "center", padding: 12, borderRadius: 0, boxSizing: "border-box" }}>
          <ShapeQR url={url} width="100%" height="100%" color="#0f0f0f" bgColor="transparent" size="100%" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 32, fontWeight:300, color: "rgba(0,0,0,0.3)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#b85b3f", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>{label}</div>
        </div>
      )}
    </div>
  );
}

function StaticBlock({ style, className, children }) {
  return <div className={className} style={{ ...style, position: "absolute" }}>{children}</div>;
}

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, selectedField, setSelectedField, onLinkClick, editable, bgOpacityOverride } = ctx;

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
        <div key={`${el.key}-img`} style={{ ...el.style, position: "absolute", zIndex: el.style.zIndex || 0, backgroundColor: el.fallbackBg || "#e0d3c1" }}>
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: bgOpacityOverride ?? (el.imageOpacity || 0.15), pointerEvents: "none" }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
          </div>
        </div>,
        editable && !photos[el.key] ? (
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "#0f0f0f", border: "none", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#fff", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#fff", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "#0f0f0f", border: "none", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#fff", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#fff", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Edit BG</span>
          </div>
        ) : null
      ];
    }
  }

  if (el.type === "slot") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height, rotation: el.rotation || 0, zIndex: el.style.zIndex || 1 };
    
    return (
      <DraggablePhotoSlot key={el.key} slotKey={el.key} box={box} editable={editable} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onRequestUpload={() => onPhotoSlotClick && onPhotoSlotClick(el.key)}>
        <PhotoSlot slotKey={el.key} photos={photos} onPhotoSlotClick={onPhotoSlotClick} onPhotoFromTray={onPhotoFromTray}
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} darkUI={el.darkUI} />
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height || "auto", rotation: el.rotation || 0, zIndex: el.style.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function BirthdayMinimalistTemplate({ 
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
    <div style={{ width: 1000, height: 1414, position: "relative", backgroundColor: "#ffffff", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 12, left: 12, right: 12, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:10, color:"#e0d3c1", fontFamily:"'Montserrat', sans-serif", letterSpacing:"0.15em", background:"rgba(15,15,15,0.9)", border:"1px solid #333", padding:"8px 16px", borderRadius:4, fontWeight:600, boxShadow:"0 4px 20px rgba(0,0,0,0.3)" }}>AWAITING INPUT: TAP TEXT OR PHOTO</span>}
        </div>
      )}
    </div>
  );
}

BirthdayMinimalistTemplate.PAGE_COUNT = BIRTHDAY_MINIMALIST_PAGE_COUNT;
BirthdayMinimalistTemplate.PAGES = PAGES;
BirthdayMinimalistTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default BirthdayMinimalistTemplate;