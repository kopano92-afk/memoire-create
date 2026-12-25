import { useState } from "react";
import "./TheMoonAndStarsTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_MOON_AND_STARS_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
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
        style={{ background: ts.fontWeight==="700" ? "#121620" : "transparent", border:"1px solid #ccc", color: ts.fontWeight==="700" ? "#fff" : "#121620", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#121620" : "transparent", border:"1px solid #ccc", color: ts.fontStyle==="italic" ? "#fff" : "#121620", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","48","64","84","100","110","130","160"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#121620" : "transparent", border:"1px solid #ccc", color: (ts.textAlign||"left")===a ? "#fff":"#121620", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#121620", border:"1px solid #ccc" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#121620"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"ms1-bg", className:"ms-bg-midnight", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"ms1-border", className:"ms-fine-border", style:{ top:40, left:40, width:920, height:1253, borderColor:"rgba(253, 250, 245, 0.2)" }, content:"" },
    { type:"slot", key:"ms1-hero", label:"cover portrait", shapeClass:"ms-circle", style:{ top:150, left:150, width:700, height:700, zIndex: 1 } },
    { type:"text", key:"ms1-sub", defaultText:"VOL. 01 — WELCOME BABY", className:"ms-sub-center ms-sub-light", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"ms1-title", defaultText:"Moon & Stars", className:"ms-title-center ms-title-light", style:{ top:1020, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"ms1-hand", defaultText:"Dream big, little one.", className:"ms-handwritten-center ms-handwritten-light", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 2 — The Journey
  [
    { type:"static", key:"ms2-bg", className:"ms-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"ms2-heading", defaultText:"The Journey", className:"ms-heading", style:{ top:160, left:100, width:400, zIndex:4 } },
    { type:"text", key:"ms2-caption", defaultText:"Months of waiting, growing, and imagining who you will be.", className:"ms-caption", style:{ top:260, left:100, width:300, zIndex:4 } },
    { type:"slot", key:"ms2-hero", label:"bump portrait", shapeClass:"ms-arch", style:{ top:100, left:480, width:420, height:1100, zIndex: 1 } },
  ],
  // PAGE 3 — Little Details
  [
    { type:"static", key:"ms3-bg", className:"ms-bg-dusty", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"ms3-hand", defaultText:"The sweetest details.", className:"ms-handwritten-center ms-handwritten-light", style:{ top:120, left:0, width:1000, zIndex:4 } },
    
    { type:"slot", key:"ms3-c1", label:"detail shot 1", shapeClass:"ms-circle", style:{ top:280, left:120, width:340, height:340, zIndex: 1 } },
    { type:"slot", key:"ms3-c2", label:"detail shot 2", shapeClass:"ms-circle", style:{ top:440, left:540, width:340, height:340, zIndex: 1 } },
    { type:"slot", key:"ms3-c3", label:"detail shot 3", shapeClass:"ms-circle", style:{ top:700, left:160, width:260, height:260, zIndex: 1 } },
    { type:"slot", key:"ms3-c4", label:"detail shot 4", shapeClass:"ms-circle", style:{ top:840, left:500, width:360, height:360, zIndex: 1 } },
  ],
  // PAGE 4 — The Shower
  [
    { type:"static", key:"ms4-bg", className:"ms-bg-midnight", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ms4-hero", label:"shower wide shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ms4-fade", className:"ms-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"ms4-heading", defaultText:"The Shower", className:"ms-title-center ms-heading-light", style:{ top:1120, left:0, width:1000, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 5 — The Village
  [
    { type:"static", key:"ms5-bg", className:"ms-bg-midnight", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"ms5-heading", defaultText:"The Village", className:"ms-heading-center ms-heading-light", style:{ top:140, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"ms5-caption", defaultText:"Loved by so many before you even arrived.", className:"ms-caption-center ms-caption-light", style:{ top:240, left:200, width:600, zIndex:4 } },
    
    { type:"slot", key:"ms5-p1", label:"group shot 1", shapeClass:"ms-polaroid", rotation: -4, style:{ top:360, left:150, width:700, height:440, zIndex: 1 } },
    { type:"slot", key:"ms5-p2", label:"group shot 2", shapeClass:"ms-polaroid", rotation: 5, style:{ top:760, left:150, width:700, height:440, zIndex: 2 } },
  ],
  // PAGE 6 — Oh Baby
  [
    { type:"static", key:"ms6-bg", className:"ms-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"ms6-hand", defaultText:"Oh baby!", className:"ms-handwritten-center", style:{ top:160, left:0, width:1000, zIndex:4, fontSize: 120, color: "#121620" } },
    { type:"slot", key:"ms6-hero", label:"sweet moment", shapeClass:"ms-pill", style:{ top:360, left:250, width:500, height:800, zIndex: 1 } },
  ],
  // PAGE 7 — Sweet Moments
  [
    { type:"static", key:"ms7-bg", className:"ms-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ms7-top", label:"moment 1", style:{ top:0, left:0, width:1000, height:666, zIndex: 1 } },
    { type:"slot", key:"ms7-bot", label:"moment 2", style:{ top:666, left:0, width:1000, height:667, zIndex: 1 } },
    
    { type:"static", key:"ms7-panel", className:"ms-glass-panel", style:{ top:566, left:250, width:500, height:200 }, showIf: ["ms7-heading"], content:"" },
    { type:"text", key:"ms7-heading", defaultText:"Little Miracles", className:"ms-heading-center", style:{ top:630, left:250, width:500, zIndex:4 } },
  ],
  // PAGE 8 — A Wish For You
  [
    { type:"static", key:"ms8-bg", className:"ms-bg-midnight", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ms8-hero", label:"parents or nursery", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ms8-wash", className:"ms-wash-dark", style:{ zIndex:2 }, content:"" },
    
    { type:"static", key:"ms8-panel", className:"ms-glass-panel-dark", style:{ top:260, left:150, width:700, height:800 }, showIf: ["ms8-heading", "ms8-letter"], content:"" },
    { type:"text", key:"ms8-heading", defaultText:"A Wish For You", className:"ms-heading ms-heading-light", style:{ top:340, left:220, width:560, zIndex:4 } },
    { type:"text", key:"ms8-letter", defaultText:"We’ve spent months dreaming about who you will be. Every flutter, every movement has been a reminder of the magic growing right here. We've set up your room, folded your tiny clothes, and read all the books. But mostly, we have just been pouring all of our love into waiting for you. \n\nMay you always know how deeply you were loved long before you even arrived.", className:"ms-caption ms-caption-light", style:{ top:460, left:220, width:560, height:500, zIndex:4 } },
  ],
  // PAGE 9 — The Nursery
  [
    { type:"static", key:"ms9-bg", className:"ms-bg-dusty", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"ms9-border", className:"ms-fine-border", style:{ top:40, left:40, width:920, height:1253, borderColor:"rgba(253, 250, 245, 0.4)" }, content:"" },
    { type:"text", key:"ms9-heading", defaultText:"The Nursery", className:"ms-heading-center ms-heading-light", style:{ top:140, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"ms9-hero", label:"nursery shot", shapeClass:"ms-pill", style:{ top:260, left:200, width:600, height:900, zIndex: 1 } },
  ],
  // PAGE 10 — Pure Magic
  [
    { type:"static", key:"ms10-bg", className:"ms-bg-midnight", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"ms10-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ms10-fade", className:"ms-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"ms10-hand", defaultText:"Pure magic.", className:"ms-handwritten-center ms-handwritten-light", style:{ top:1140, left:0, width:1000, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"ms11-bg-solid", className:"ms-bg-midnight", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"ms11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.3, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"ms11-eyebrow", defaultText:"THE DIGITAL ALBUM", className:"ms-sub-center ms-sub-light", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"ms11-heading", defaultText:"Scan & Tap", className:"ms-title-center ms-title-light", style:{ top:200, left:0, width:1000, zIndex: 10, fontSize: 84 } },
    { type:"text", key:"ms11-body", defaultText:"Scan to watch the baby shower video reel, or tap the NFC tag below to view the full camera roll.", className:"ms-caption-center ms-caption-light", style:{ top:300, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"ms11-qr1", label:"paste video link", shapeClass:"ms-qr-frame", style:{ top:480, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ms11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"ms-sub-center ms-sub-light", style:{ top:815, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"ms11-qr2", label:"paste gallery link", shapeClass:"ms-qr-frame", style:{ top:480, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ms11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"ms-sub-center ms-sub-light", style:{ top:815, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"ms11-nfc", shape:"circle", label:"paste NFC link", shapeClass:"ms-qr-frame", style:{ top:900, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ms11-nfc-label", defaultText:"Tap to unlock the gallery", className:"ms-handwritten-center ms-handwritten-light", style:{ top:1230, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"ms12-bg", className:"ms-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"ms12-border", className:"ms-fine-border", style:{ top:40, left:40, width:920, height:1253, borderColor:"#dfd8cb" }, content:"" },
    { type:"slot", key:"ms12-hero", label:"center portrait", shapeClass:"ms-circle", style:{ top:360, left:250, width:500, height:500, zIndex: 1 } },
    { type:"text", key:"ms12-title", defaultText:"Moon & Stars", className:"ms-title-center", style:{ top:980, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"text", key:"ms12-sub", defaultText:"VOL. 01 — WELCOME BABY", className:"ms-sub-center", style:{ top:1100, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"ms11-fall-bg", className:"ms-bg-midnight", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"static", key:"ms11-fall-border", className:"ms-fine-border", style:{ top:40, left:40, width:920, height:1253, borderColor:"rgba(253, 250, 245, 0.2)" }, content:"" },
  { type:"text", key:"ms11-fall-heading", defaultText:"Stardust", className:"ms-title-center ms-title-light", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"ms11-fall-sub", defaultText:"THE UNSEEN ARCHIVE", className:"ms-sub-center ms-sub-light", style:{ top:240, left:0, width:1000, zIndex: 5, color:"#d4af37" } },
  
  { type:"slot", key:"ms11-fall-1", label:"stardust arch", shapeClass:"ms-arch", style:{ top:340, left:100, width:460, height:660, zIndex: 2 } },
  { type:"slot", key:"ms11-fall-2", label:"stardust circle", shapeClass:"ms-circle", style:{ top:600, left:480, width:400, height:400, zIndex: 3 } },
  { type:"text", key:"ms11-fall-hand", defaultText:"fleeting moments", className:"ms-handwritten-center ms-handwritten-light", style:{ top:1120, left:0, width:1000, zIndex: 5 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass }) {
  const url = photos[slotKey];
  const isUploading = uploadStatus?.[slotKey] === "uploading";
  const hasError = uploadStatus?.[slotKey] === "error";
  const [showControls, setShowControls] = useState(false);
  const [showTrayPicker, setShowTrayPicker] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const hasTray = photoTray && photoTray.length > 0;
  
  const isDarkSlot = shapeClass?.includes("white"); 

  const handleClick = (e) => {
    e.stopPropagation();
    if (!editable || isUploading) return;
    if (hasTray) setShowTrayPicker(true);
    else onPhotoSlotClick && onPhotoSlotClick(slotKey);
  };

  const btnStyle = { background:"#131a31", border:"1px solid rgba(212,175,55,0.4)", color:"#d4af37", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: shapeClass === "ms-polaroid" ? "#fff" : "rgba(0,0,0,0.06)", borderRadius: shapeClass === "ms-circle" ? "50%" : shapeClass === "ms-pill" ? "1000px" : shapeClass === "ms-arch" ? "500px 500px 0 0" : "0" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className={shapeClass === "ms-polaroid" ? "ms-slot-empty" : "ms-slot-empty ms-slot-empty-dark"} onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"2px solid rgba(212,175,55,0.2)", borderTopColor:"#d4af37", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className={`ms-slot-label ${isDarkSlot ? 'ms-slot-label-dark' : ''}`} style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="ms-slot-label" style={{ color:"#e74c3c", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="ms-slot-plus">+</span><span className={`ms-slot-label ${isDarkSlot ? 'ms-slot-label-dark' : ''}`}>{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(253,250,245,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"2px solid rgba(212,175,55,0.2)", borderTopColor:"#d4af37", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#d4af37", fontSize:11, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em" }}>UPLOADING</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(10,17,40,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid rgba(212,175,55,0.4)", boxShadow:"0 4px 16px rgba(0,0,0,0.5)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#d4af37", fontSize:10, minWidth:34, textAlign:"center", fontWeight:400, fontFamily:"'Montserrat',sans-serif" }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:16, background:"rgba(212,175,55,0.2)", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:16, background:"rgba(212,175,55,0.2)", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(10,17,40,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #d4af37" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#d4af37", fontSize:10, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.15em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#d4af37"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #d4af37", background: "#d4af37", color: "#0a1128", fontFamily:"'Montserrat',sans-serif", fontSize:10, cursor:"pointer", fontWeight:"600", letterSpacing:"0.05em" }}>
                BROWSE FILES
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid rgba(212,175,55,0.4)", background:"transparent", color: "#d4af37", fontFamily:"'Montserrat',sans-serif", fontSize:10, cursor:"pointer", letterSpacing:"0.05em" }}>
                CANCEL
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #0a1128" : "2px dashed #d4af37", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontStyle:"italic", fontSize: 32, color: connected ? "#0a1128" : "#d4af37" }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#0a1128", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Montserrat', sans-serif", fontWeight:700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#0a1128", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Montserrat', sans-serif", fontWeight:700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#0a1128", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Montserrat', sans-serif", fontWeight:700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Montserrat', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "2px dashed #d4af37", borderRadius: 4, zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#0a1128" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(212,175,55,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'Montserrat', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(10,17,40,0.9)", border: "1px solid #d4af37", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.3)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#d4af37", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#d4af37", fontWeight: 400, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(10,17,40,0.9)", border: "1px solid #d4af37", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.3)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#d4af37", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#d4af37", fontWeight: 400, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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

function TheMoonAndStarsTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#0a1128", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:10, color:"#d4af37", fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em", background:"rgba(10,17,40,0.9)", border:"1px solid rgba(212,175,55,0.4)", padding:"6px 10px", borderRadius:3 }}>TAP TEXT TO FORMAT · HOVER PHOTO TO ZOOM/PAN</span>}
        </div>
      )}
    </div>
  );
}

TheMoonAndStarsTemplate.PAGE_COUNT = THE_MOON_AND_STARS_PAGE_COUNT;
TheMoonAndStarsTemplate.PAGES = PAGES;
TheMoonAndStarsTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheMoonAndStarsTemplate;