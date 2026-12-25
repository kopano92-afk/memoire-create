import { useState } from "react";
import "./TheStoryOfUsTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_STORY_OF_US_PAGE_COUNT = 12;

const FONTS = [
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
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
        style={{ background: ts.fontWeight==="700" ? "#1e1b18" : "transparent", border:"1px solid #ccc", color: ts.fontWeight==="700" ? "#fff" : "#1e1b18", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#1e1b18" : "transparent", border:"1px solid #ccc", color: ts.fontStyle==="italic" ? "#fff" : "#1e1b18", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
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
            style={{ background: (ts.textAlign||"left")===a ? "#1e1b18" : "transparent", border:"1px solid #ccc", color: (ts.textAlign||"left")===a ? "#fff":"#1e1b18", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#1e1b18", border:"1px solid #ccc" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#1e1b18"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"tsu1-bg", className:"tsu-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tsu1-hero", label:"main cover portrait", shapeClass:"tsu-arch", style:{ top:100, left:200, width:600, height:800, zIndex: 1 } },
    { type:"text", key:"tsu1-sub", defaultText:"VOL. 01 — OUR ARCHIVE", className:"tsu-sub-center", style:{ top:1000, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tsu1-title", defaultText:"The Story of Us", className:"tsu-title-center", style:{ top:1040, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tsu1-hand", defaultText:"Every little moment.", className:"tsu-handwritten", style:{ top:1200, left:560, width:400, zIndex:4 } },
  ],
  // PAGE 2 — The Meet Cute
  [
    { type:"static", key:"tsu2-bg", className:"tsu-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tsu2-heading", defaultText:"The Meet Cute", className:"tsu-heading tsu-heading-light", style:{ top:120, left:100, width:800, zIndex:4 } },
    { type:"text", key:"tsu2-caption", defaultText:"Where it all started. Looking back, we had no idea what was coming.", className:"tsu-caption tsu-caption-light", style:{ top:210, left:100, width:500, zIndex:4 } },
    
    { type:"slot", key:"tsu2-p1", label:"polaroid left", shapeClass:"tsu-polaroid", rotation:-6, style:{ top:360, left:100, width:460, height:540, zIndex: 2 } },
    { type:"static", key:"tsu2-tape1", className:"tsu-tape", style:{ top:340, left:240, zIndex:3 }, content:"" },
    
    { type:"slot", key:"tsu2-p2", label:"polaroid right", shapeClass:"tsu-polaroid", rotation:4, style:{ top:600, left:440, width:460, height:540, zIndex: 4 } },
    { type:"static", key:"tsu2-tape2", className:"tsu-tape", style:{ top:580, left:600, rotation: 8, zIndex:5 }, content:"" },
  ],
  // PAGE 3 — Every Little Detail
  [
    { type:"static", key:"tsu3-bg", className:"tsu-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tsu3-hand", defaultText:"The details.", className:"tsu-handwritten-center", style:{ top:100, left:0, width:1000, zIndex:4 } },
    
    { type:"slot", key:"tsu3-g1", label:"detail 1", shapeClass:"tsu-clean-frame", style:{ top:220, left:80, width:400, height:400, zIndex: 1 } },
    { type:"slot", key:"tsu3-g2", label:"detail 2", shapeClass:"tsu-clean-frame", style:{ top:220, left:520, width:400, height:400, zIndex: 1 } },
    { type:"slot", key:"tsu3-g3", label:"detail 3", shapeClass:"tsu-clean-frame", style:{ top:660, left:80, width:400, height:400, zIndex: 1 } },
    { type:"slot", key:"tsu3-g4", label:"detail 4", shapeClass:"tsu-clean-frame", style:{ top:660, left:520, width:400, height:400, zIndex: 1 } },
    
    { type:"text", key:"tsu3-caption", defaultText:"It's the little things that mean the most.", className:"tsu-caption-center", style:{ top:1140, left:200, width:600, zIndex:4 } },
  ],
  // PAGE 4 — The Feeling
  [
    { type:"static", key:"tsu4-bg", className:"tsu-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tsu4-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tsu4-overlay", style:{ position:"absolute", inset:0, background:"rgba(30,27,24,0.4)", pointerEvents:"none", zIndex:2 }, content:"" },
    { type:"text", key:"tsu4-title", defaultText:"The Feeling", className:"tsu-title-center tsu-title-light", style:{ top:600, left:0, width:1000, zIndex:4, fontSize: 130 } },
  ],
  // PAGE 5 — Side by Side
  [
    { type:"static", key:"tsu5-bg", className:"tsu-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tsu5-heading", defaultText:"Side by Side", className:"tsu-heading", style:{ top:120, left:100, width:800, zIndex:4 } },
    { type:"slot", key:"tsu5-left", label:"tall portrait left", shapeClass:"tsu-clean-frame", style:{ top:260, left:100, width:380, height:800, zIndex: 1 } },
    { type:"slot", key:"tsu5-right", label:"tall portrait right", shapeClass:"tsu-clean-frame", style:{ top:400, left:520, width:380, height:800, zIndex: 1 } },
  ],
  // PAGE 6 — The Chaos
  [
    { type:"static", key:"tsu6-bg", className:"tsu-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tsu6-sub", defaultText:"UNFILTERED MOMENTS", className:"tsu-sub tsu-sub-light", style:{ top:120, left:100, width:800, zIndex:4, color:"#f7f4ee" } },
    { type:"text", key:"tsu6-heading", defaultText:"The Chaos", className:"tsu-heading tsu-heading-light", style:{ top:150, left:100, width:800, zIndex:4 } },
    
    { type:"slot", key:"tsu6-p1", label:"scatter 1", shapeClass:"tsu-clean-frame", rotation: 5, style:{ top:300, left:80, width:460, height:340, zIndex: 2 } },
    { type:"slot", key:"tsu6-p2", label:"scatter 2", shapeClass:"tsu-clean-frame", rotation: -8, style:{ top:560, left:440, width:460, height:340, zIndex: 3 } },
    { type:"slot", key:"tsu6-p3", label:"scatter 3", shapeClass:"tsu-clean-frame", rotation: 3, style:{ top:860, left:120, width:460, height:340, zIndex: 4 } },
    { type:"text", key:"tsu6-hand", defaultText:"Wouldn't trade it.", className:"tsu-handwritten tsu-handwritten-light", style:{ top:1160, left:600, width:300, zIndex:5 } },
  ],
  // PAGE 7 — In Focus
  [
    { type:"static", key:"tsu7-bg", className:"tsu-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"tsu7-block", className:"tsu-solid-block", style:{ top:0, left:0, width:1000, height:400 }, content:"" },
    { type:"text", key:"tsu7-heading", defaultText:"In Focus", className:"tsu-title-center tsu-title-light", style:{ top:120, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"tsu7-circle", label:"hero circle", shapeClass:"tsu-circle", style:{ top:300, left:150, width:700, height:700, zIndex: 2 } },
    { type:"text", key:"tsu7-caption", defaultText:"Everything else just fades away.", className:"tsu-caption-center", style:{ top:1080, left:200, width:600, zIndex:4 } },
  ],
  // PAGE 8 — Through the Years
  [
    { type:"static", key:"tsu8-bg", className:"tsu-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tsu8-heading", defaultText:"Through the Years", className:"tsu-heading", style:{ top:100, left:100, width:800, zIndex:4 } },
    { type:"slot", key:"tsu8-f1", label:"horizontal moment 1", shapeClass:"tsu-clean-frame", style:{ top:240, left:100, width:800, height:300, zIndex: 2 } },
    { type:"slot", key:"tsu8-f2", label:"horizontal moment 2", shapeClass:"tsu-clean-frame", style:{ top:580, left:100, width:800, height:300, zIndex: 2 } },
    { type:"slot", key:"tsu8-f3", label:"horizontal moment 3", shapeClass:"tsu-clean-frame", style:{ top:920, left:100, width:800, height:300, zIndex: 2 } },
  ],
  // PAGE 9 — Just Us
  [
    { type:"static", key:"tsu9-bg", className:"tsu-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tsu9-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tsu9-overlay", style:{ position:"absolute", bottom:0, left:0, width:1000, height:600, background:"linear-gradient(to top, rgba(30,27,24,0.9), transparent)", pointerEvents:"none", zIndex:2 }, content:"" },
    { type:"text", key:"tsu9-heading", defaultText:"Just Us.", className:"tsu-handwritten tsu-handwritten-light", style:{ top:1160, left:100, width:800, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 10 — Eternity
  [
    { type:"static", key:"tsu10-bg", className:"tsu-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tsu10-hero", label:"center square", shapeClass:"tsu-clean-frame", style:{ top:316, left:150, width:700, height:700, zIndex: 1 } },
    { type:"text", key:"tsu10-heading", defaultText:"Eternity", className:"tsu-title-center", style:{ top:160, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tsu10-caption", defaultText:"And we're just getting started.", className:"tsu-caption-center", style:{ top:1100, left:200, width:600, zIndex:4 } },
  ],
  // PAGE 11 — Scan & Tap (Editable Background bottom-left)
  [
    { type:"static", key:"tsu11-bg-solid", className:"tsu-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tsu11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.3, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"tsu11-eyebrow", defaultText:"THE DIGITAL ARCHIVE", className:"tsu-sub-center", style:{ top:160, left:0, width:1000, zIndex: 10, color:"#a49688" } },
    { type:"text", key:"tsu11-heading", defaultText:"Scan & Tap", className:"tsu-title-center tsu-title-light", style:{ top:200, left:0, width:1000, zIndex: 10, fontSize: 84 } },
    { type:"text", key:"tsu11-body", defaultText:"Scan to watch the video reel, or tap the NFC tag below to view the full camera roll.", className:"tsu-caption-center tsu-caption-light", style:{ top:320, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"tsu11-qr1", label:"paste video link", shapeClass:"tsu-qr-frame", style:{ top:480, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tsu11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"tsu-sub-center", style:{ top:815, left:170, width:300, zIndex: 10, color:"#f7f4ee" } },
    
    { type:"qr", key:"tsu11-qr2", label:"paste gallery link", shapeClass:"tsu-qr-frame", style:{ top:480, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tsu11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"tsu-sub-center", style:{ top:815, left:530, width:300, zIndex: 10, color:"#f7f4ee" } },
    
    { type:"qr", key:"tsu11-nfc", shape:"circle", label:"paste NFC link", shapeClass:"tsu-qr-frame", style:{ top:900, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"tsu11-nfc-label", defaultText:"Tap to unlock the gallery", className:"tsu-handwritten-center tsu-handwritten-light", style:{ top:1230, left:100, width:800, fontSize:42, transform:"rotate(0deg)", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tsu12-bg", className:"tsu-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tsu12-hero", label:"polaroid back cover", shapeClass:"tsu-polaroid", rotation:2, style:{ top:260, left:250, width:500, height:600, zIndex: 1 } },
    { type:"static", key:"tsu12-tape", className:"tsu-tape", style:{ top:240, left:440, zIndex:3 }, content:"" },
    { type:"text", key:"tsu12-title", defaultText:"The Story of Us", className:"tsu-title-center", style:{ top:1040, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tsu12-sub", defaultText:"VOL. 01 — OUR ARCHIVE", className:"tsu-sub-center", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tsu11-fall-bg", className:"tsu-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tsu11-fall-heading", defaultText:"Fragments.", className:"tsu-title-center tsu-title-light", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 110 } },
  { type:"text", key:"tsu11-fall-sub", defaultText:"THE UNSEEN MEMORIES", className:"tsu-sub-center", style:{ top:260, left:0, width:1000, zIndex: 5, color:"#a49688" } },
  
  { type:"slot", key:"tsu11-fall-1", label:"polaroid left", shapeClass:"tsu-polaroid", rotation: -6, style:{ top:360, left:80, width:420, height:500, zIndex: 2 } },
  { type:"static", key:"tsu11-fall-tape1", className:"tsu-tape", style:{ top:340, left:200, zIndex:3 }, content:"" },
  
  { type:"slot", key:"tsu11-fall-2", label:"arch right", shapeClass:"tsu-arch", style:{ top:440, left:500, width:420, height:600, zIndex: 1 } },
  { type:"slot", key:"tsu11-fall-3", label:"clean frame", shapeClass:"tsu-clean-frame", rotation: 3, style:{ top:840, left:180, width:400, height:360, zIndex: 4 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass, rotation }) {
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
    <div className={shapeClass} style={{ ...style, ...rotationStyle, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow: shapeClass ? "visible" : "hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", borderRadius: shapeClass === "tsu-circle" ? "50%" : shapeClass === "tsu-arch" ? "500px 500px 0 0" : 0 }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tsu-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(30,27,24,0.2)", borderTopColor:"#1e1b18", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tsu-slot-label" style={{ marginTop:8, color:"#1e1b18" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tsu-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tsu-slot-plus">+</span><span className="tsu-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(247,244,238,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(30,27,24,0.2)", borderTopColor:"#1e1b18", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#1e1b18", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(247,244,238,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#1e1b18", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#1e1b18"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#1e1b18", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #777", background:"transparent", color: "#1e1b18", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #1e1b18" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 400, fontSize: 32, color: connected ? "#1e1b18" : "#fff", fontStyle: "italic" }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#1e1b18", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#1e1b18", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#1e1b18", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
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
          <ShapeQR url={url} color="#1e1b18" size="100%" bgColor="#ffffff" />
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
      rotation: el.rotation || 0,
      zIndex: el.style?.zIndex || 1 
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

function TheStoryOfUsTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#f7f4ee", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#1e1b18", fontFamily:"'DM Sans',sans-serif", background:"rgba(247,244,238,0.9)", border:"1px solid #1e1b18", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheStoryOfUsTemplate.PAGE_COUNT = THE_STORY_OF_US_PAGE_COUNT;
TheStoryOfUsTemplate.PAGES = PAGES;
TheStoryOfUsTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheStoryOfUsTemplate;