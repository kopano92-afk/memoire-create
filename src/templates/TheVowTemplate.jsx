import { useState } from "react";
import "./TheVowTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_VOW_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#FAF9F6", border:"1px solid #E8DCC6", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.08)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#1A1A1A", letterSpacing:"0.1em", marginRight:4, fontWeight:600 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#fff", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#E8DCC6" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#1A1A1A" : "transparent", border:"1px solid #ccc", color: ts.fontWeight==="700" ? "#fff" : "#1A1A1A", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#1A1A1A" : "transparent", border:"1px solid #ccc", color: ts.fontStyle==="italic" ? "#fff" : "#1A1A1A", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#E8DCC6" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#fff", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","48","64","72","96","110","130","160"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#E8DCC6" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#1A1A1A" : "transparent", border:"1px solid #ccc", color: (ts.textAlign||"left")===a ? "#fff":"#1A1A1A", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#E8DCC6" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#1A1A1A", border:"1px solid #ccc" }} />
        <span style={{ fontSize:11, color:"#1A1A1A" }}>Color</span>
        <input type="color" value={ts.color || "#1A1A1A"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#E8DCC6" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"tv1-bg", className:"tv-bg-alabaster", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tv1-hero", label:"Cover Image", shapeClass:"tv-inset", style:{ top:80, left:80, width:840, height:900, zIndex: 1 } },
    { type:"text", key:"tv1-title", defaultText:"THE VOW", className:"tv-title tv-heading-center", style:{ top:1020, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tv1-sub", defaultText:"A WEDDING EDITORIAL", className:"tv-sub tv-sub-center", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 2 — The Eve
  [
    { type:"static", key:"tv2-bg", className:"tv-bg-onyx", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tv2-script", defaultText:"The night before", className:"tv-script", style:{ top:140, left:80, width:800, zIndex:4 } },
    { type:"text", key:"tv2-heading", defaultText:"Anticipation", className:"tv-heading tv-heading-light", style:{ top:200, left:80, width:800, zIndex:4 } },
    { type:"slot", key:"tv2-p1", label:"Top Horizontal", shapeClass:"tv-bleed", dark:true, style:{ top:360, left:80, width:640, height:400, zIndex: 2 } },
    { type:"slot", key:"tv2-p2", label:"Bottom Vertical", shapeClass:"tv-overlap", dark:true, style:{ top:640, left:480, width:440, height:600, zIndex: 3 } },
  ],
  // PAGE 3 — The Dress
  [
    { type:"static", key:"tv3-bg", className:"tv-bg-alabaster", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tv3-hero", label:"The Dress", shapeClass:"tv-arch", style:{ top:120, left:200, width:600, height:900, zIndex: 1 } },
    { type:"text", key:"tv3-sub", defaultText:"IN THE DETAILS", className:"tv-sub tv-sub-center", style:{ top:1100, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tv3-heading", defaultText:"The Dress", className:"tv-heading tv-heading-center", style:{ top:1140, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 4 — First Look
  [
    { type:"static", key:"tv4-bg", className:"tv-bg-alabaster", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tv4-left", label:"First Look Left", shapeClass:"tv-bleed", style:{ top:0, left:0, width:495, height:1414, zIndex: 1 } },
    { type:"slot", key:"tv4-right", label:"First Look Right", shapeClass:"tv-bleed", style:{ top:0, left:505, width:495, height:1414, zIndex: 1 } },
    { type:"text", key:"tv4-script", defaultText:"The first time I saw you...", className:"tv-script tv-script-center", style:{ top:620, left:100, width:800, zIndex:4, color:"#fff", textShadow:"0 4px 20px rgba(0,0,0,0.5)" } },
  ],
  // PAGE 5 — The Ceremony
  [
    { type:"static", key:"tv5-bg", className:"tv-bg-champagne", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tv5-hero", label:"Ceremony Full Bleed", shapeClass:"tv-bleed", style:{ top:0, left:0, width:1000, height:900, zIndex: 1 } },
    { type:"text", key:"tv5-sub", defaultText:"THE CEREMONY", className:"tv-sub tv-sub-center", style:{ top:1000, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tv5-heading", defaultText:"Two become one.", className:"tv-heading tv-heading-center", style:{ top:1060, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tv5-body", defaultText:"Surrounded by the people who mean the most to us, we promised forever.", className:"tv-body tv-body-center", style:{ top:1160, left:150, width:700, zIndex:4 } },
  ],
  // PAGE 6 — The Vows
  [
    { type:"static", key:"tv6-bg", className:"tv-bg-onyx", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tv6-heading", defaultText:"The Vows", className:"tv-heading tv-heading-light tv-heading-center", style:{ top:160, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tv6-vows", defaultText:"I promise to love you fiercely in all your forms, now and forever. I promise to never forget that this is a once in a lifetime love. I vow to help you love life, to always hold you with tenderness, and to have the patience that love demands.", className:"tv-body tv-body-center", style:{ top:300, left:200, width:600, zIndex:4, color:"rgba(255,255,255,0.8)", fontSize: 22, fontStyle:"italic" } },
    { type:"slot", key:"tv6-circle", label:"Quiet moment", shapeClass:"tv-circle", dark:true, style:{ top:700, left:300, width:400, height:400, zIndex: 2 } },
  ],
  // PAGE 7 — The Details
  [
    { type:"static", key:"tv7-bg", className:"tv-bg-alabaster", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tv7-p1", label:"Detail 1", shapeClass:"tv-bleed", style:{ top:60, left:60, width:430, height:580, zIndex: 1 } },
    { type:"slot", key:"tv7-p2", label:"Detail 2", shapeClass:"tv-bleed", style:{ top:60, left:510, width:430, height:400, zIndex: 1 } },
    { type:"slot", key:"tv7-p3", label:"Detail 3", shapeClass:"tv-bleed", style:{ top:660, left:60, width:430, height:400, zIndex: 1 } },
    { type:"slot", key:"tv7-p4", label:"Detail 4", shapeClass:"tv-bleed", style:{ top:480, left:510, width:430, height:580, zIndex: 1 } },
    { type:"text", key:"tv7-sub", defaultText:"ALL THE LITTLE THINGS", className:"tv-sub tv-sub-center", style:{ top:1160, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tv7-heading", defaultText:"The Details", className:"tv-heading tv-heading-center", style:{ top:1200, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 8 — The Rings
  [
    { type:"static", key:"tv8-bg", className:"tv-bg-alabaster", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tv8-heading", defaultText:"The Rings", className:"tv-heading tv-heading-center", style:{ top:120, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tv8-script", defaultText:"A symbol of our promise.", className:"tv-script tv-script-center", style:{ top:220, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"tv8-hero", label:"The Rings", shapeClass:"tv-arch-inverted", style:{ top:360, left:100, width:800, height:973, zIndex: 1 } },
  ],
  // PAGE 9 — The Reception
  [
    { type:"static", key:"tv9-bg", className:"tv-bg-onyx", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tv9-sub", defaultText:"THE CELEBRATION", className:"tv-sub tv-sub-light", style:{ top:120, left:80, width:800, zIndex:4 } },
    { type:"text", key:"tv9-heading", defaultText:"The Reception", className:"tv-heading tv-heading-light", style:{ top:150, left:80, width:800, zIndex:4 } },
    
    { type:"slot", key:"tv9-p1", label:"Party 1", shapeClass:"tv-overlap", dark:true, style:{ top:300, left:60, width:480, height:400, zIndex: 2 } },
    { type:"slot", key:"tv9-p2", label:"Party 2", shapeClass:"tv-overlap", dark:true, style:{ top:540, left:440, width:500, height:420, zIndex: 3 } },
    { type:"slot", key:"tv9-p3", label:"Party 3", shapeClass:"tv-overlap", dark:true, style:{ top:880, left:100, width:420, height:360, zIndex: 4 } },
  ],
  // PAGE 10 — First Dance
  [
    { type:"static", key:"tv10-bg", className:"tv-bg-onyx", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tv10-hero", label:"First Dance", shapeClass:"tv-bleed", dark:true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tv10-grad", className:"tv-gradient-dark", style:{ top:733, left:0, width:1000, height:600, zIndex:2 }, content:"" },
    { type:"text", key:"tv10-heading", defaultText:"Lost in you.", className:"tv-heading tv-heading-light tv-heading-center", style:{ top:1140, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"tv11-bg-solid", className:"tv-bg-alabaster", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tv11-bg-photo", label:"Background Photo (Optional)", isBackground: true, imageOpacity:0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"tv11-eyebrow", defaultText:"THE DIGITAL GUESTBOOK", className:"tv-sub tv-sub-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tv11-heading", defaultText:"Scan & Tap", className:"tv-title tv-heading-center", style:{ top:200, left:0, width:1000, zIndex: 10, fontSize: 96, letterSpacing:0 } },
    { type:"text", key:"tv11-body", defaultText:"Relive the magic. Scan the codes below to access the wedding film and the full digital gallery.", className:"tv-body tv-body-center", style:{ top:340, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"tv11-qr1", shapeClass:"tv-qr-frame", label:"paste video link", style:{ top:500, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tv11-qr1-label", defaultText:"THE WEDDING FILM", className:"tv-heading tv-heading-center", style:{ top:840, left:170, width:300, zIndex: 10, fontSize: 36, fontStyle:"normal" } },
    
    { type:"qr", key:"tv11-qr2", shapeClass:"tv-qr-frame", label:"paste gallery link", style:{ top:500, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tv11-qr2-label", defaultText:"THE PHOTO GALLERY", className:"tv-heading tv-heading-center", style:{ top:840, left:530, width:300, zIndex: 10, fontSize: 36, fontStyle:"normal" } },
    
    { type:"qr", key:"tv11-nfc", shapeClass:"tv-qr-frame", shape:"circle", label:"paste NFC link", style:{ top:960, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tv11-nfc-label", defaultText:"Tap phone here for the full collection", className:"tv-sub tv-sub-center", style:{ top:1280, left:100, width:800, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tv12-bg", className:"tv-bg-onyx", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tv12-hero", label:"Closing Portrait", shapeClass:"tv-bleed", dark:true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tv12-grad", className:"tv-gradient-dark", style:{ top:733, left:0, width:1000, height:600, zIndex:2 }, content:"" },
    { type:"text", key:"tv12-title", defaultText:"Just Married", className:"tv-heading tv-heading-light tv-heading-center", style:{ top:1100, left:0, width:1000, zIndex:4, fontSize: 96 } },
    { type:"text", key:"tv12-sub", defaultText:"FOREVER & ALWAYS", className:"tv-sub tv-sub-light tv-sub-center", style:{ top:1220, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tv11-fall-bg", className:"tv-bg-onyx", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tv11-fall-heading", defaultText:"The Epilogue.", className:"tv-heading-center tv-heading-light", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 110 } },
  { type:"text", key:"tv11-fall-sub", defaultText:"UNSEEN MOMENTS & RAW EMOTION", className:"tv-sub-center tv-sub-light", style:{ top:260, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"tv11-fall-1", label:"archive arch", shapeClass:"tv-arch", dark:true, style:{ top:360, left:100, width:460, height:680, zIndex: 1 } },
  { type:"slot", key:"tv11-fall-2", label:"archive overlap", shapeClass:"tv-overlap", dark:true, style:{ top:560, left:460, width:440, height:560, zIndex: 2 } },
  
  { type:"text", key:"tv11-fall-hand", defaultText:"forever.", className:"tv-script-center", style:{ top:1160, left:0, width:1000, zIndex: 5, color:"#fff", fontSize: 80 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass, dark }) {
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"1px solid rgba(0,0,0,0.1)", color:"#1A1A1A", borderRadius:3, width:28, height:28, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontWeight:500 };

  const emptyClass = dark ? "tv-slot-empty tv-slot-empty-dark" : "tv-slot-empty";
  const labelClass = dark ? "tv-slot-label tv-slot-label-dark" : "tv-slot-label";
  const plusClass = dark ? "tv-slot-plus tv-slot-plus-dark" : "tv-slot-plus";

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow: shapeClass && shapeClass.includes("overlap") ? "visible" : "hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", borderRadius: shapeClass === "tv-circle" ? "50%" : shapeClass === "tv-arch" ? "500px 500px 0 0" : shapeClass === "tv-arch-inverted" ? "0 0 500px 500px" : 0 }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className={emptyClass} onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(0,0,0,0.1)", borderTopColor: dark ? "#fff" : "#1A1A1A", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className={labelClass} style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className={labelClass} style={{ color:"#c0392b", marginTop:6 }}>Failed — retry</span></>
            ) : (
              <><span className={plusClass}>+</span><span className={labelClass}>{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background: dark ? "rgba(26,26,26,0.8)" : "rgba(250,249,246,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(0,0,0,0.1)", borderTopColor: dark ? "#fff" : "#1A1A1A", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: dark ? "#fff" : "#1A1A1A", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:12, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"6px 10px", zIndex:10, alignItems:"center", border:"1px solid #E8DCC6", boxShadow:"0 4px 16px rgba(0,0,0,0.12)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#1A1A1A", fontSize:11, minWidth:36, textAlign:"center", fontWeight:600, fontFamily:"'Montserrat',sans-serif" }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:18, background:"#E8DCC6", margin:"0 4px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:18, background:"#E8DCC6", margin:"0 4px" }} />
            <button style={{ ...btnStyle, fontSize:11, width:"auto", padding:"0 8px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:11, width:"auto", padding:"0 8px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background: dark ? "rgba(26,26,26,0.95)" : "rgba(250,249,246,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16, gap:12 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: dark ? "#fff" : "#1A1A1A", fontSize:11, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.15em", textTransform:"uppercase", fontWeight:500 }}>Select Photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center", maxHeight:180, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:60, height:60, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = dark ? "#fff" : "#1A1A1A"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"8px 16px", borderRadius:2, border:"none", background: dark ? "#fff" : "#1A1A1A", color: dark ? "#1A1A1A" : "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer", fontWeight:"500" }}>
                Browse Files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"8px 16px", borderRadius:2, border: dark ? "1px solid #555" : "1px solid #ccc", background:"transparent", color: dark ? "#fff" : "#1A1A1A", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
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
  
  // Detect circle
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #1A1A1A" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#1A1A1A" : "#1A1A1A", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#1A1A1A", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#1A1A1A", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#1A1A1A", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif" }}>Tap to add media</div>}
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
          <ShapeQR url={url} color="#1A1A1A" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(26,26,26,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(26,26,26,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'Montserrat', sans-serif" }}>Add {label}</div>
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
            <span style={{ fontSize: 16, color: "#1A1A1A", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#1A1A1A", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#1A1A1A", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#1A1A1A", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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

function TheVowTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#FAF9F6", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#1A1A1A", fontFamily:"'Montserrat',sans-serif", background:"rgba(250,249,246,0.9)", border:"1px solid #E8DCC6", padding:"6px 10px", borderRadius:4, fontWeight:500 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheVowTemplate.PAGE_COUNT = THE_VOW_PAGE_COUNT;
TheVowTemplate.PAGES = PAGES;
TheVowTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheVowTemplate;