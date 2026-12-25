import { useState } from "react";
import "./BusinessEditorialTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const BUSINESS_EDITORIAL_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Georgia",    value: "Georgia, serif" },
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
        style={{ background: ts.fontWeight==="700" ? "#0b132b" : "transparent", border:"1px solid #ccc", color: ts.fontWeight==="700" ? "#fff" : "#0b132b", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#0b132b" : "transparent", border:"1px solid #ccc", color: ts.fontStyle==="italic" ? "#fff" : "#0b132b", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","12","14","16","18","24","32","42","48","64","84","100","140","200"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#0b132b" : "transparent", border:"1px solid #ccc", color: (ts.textAlign||"left")===a ? "#fff":"#0b132b", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#0b132b", border:"1px solid #ccc" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#0b132b"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"be1-bg", className:"be-bg-slate", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"be1-grid1", className:"be-grid-line-h", style:{ top:180, left:0, width:1000, height:1 }, content:"" },
    { type:"static", key:"be1-grid2", className:"be-grid-line-h", style:{ top:1100, left:0, width:1000, height:1 }, content:"" },
    { type:"static", key:"be1-grid3", className:"be-grid-line-v", style:{ top:0, left:100, width:1, height:1414 }, content:"" },
    
    { type:"slot", key:"be1-hero", label:"executive portrait", style:{ top:180, left:100, width:900, height:920, zIndex: 1 } },
    
    { type:"text", key:"be1-title", defaultText:"STRATEGY", className:"be-title-huge", style:{ top:50, left:120, width:800, zIndex:4 } },
    { type:"text", key:"be1-sub", defaultText:"VOL. 11 — THE LEADERSHIP ISSUE", className:"be-sub", style:{ top:1160, left:120, width:500, zIndex:4 } },
    
    { type:"static", key:"be1-barcode", className:"be-barcode-dark", style:{ top:1160, left:800, width:100, height:40, zIndex:4 }, content:"" },
    { type:"text", key:"be1-barcode-text", defaultText:"ISSN 1928-3746", className:"be-sub", style:{ top:1210, left:800, width:100, fontSize: 9, textAlign:"center", letterSpacing: "0.1em", zIndex:4 } },
  ],
  // PAGE 2 — Editor's Note
  [
    { type:"static", key:"be2-bg", className:"be-bg-navy", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"be2-grid", className:"be-grid-line-light", style:{ top:500, left:100, width:800, height:1 }, content:"" },
    
    { type:"text", key:"be2-sub", defaultText:"EDITOR'S DESK", className:"be-sub be-sub-light", style:{ top:160, left:100, width:400, zIndex:4 } },
    { type:"text", key:"be2-heading", defaultText:"The Blueprint for Growth.", className:"be-heading be-heading-light", style:{ top:200, left:100, width:400, zIndex:4 } },
    
    { type:"text", key:"be2-body", defaultText:"Adaptability is no longer a soft skill; it is the absolute metric for survival. In this issue, we sit down with the architects of modern industry to deconstruct the frameworks of scalable growth. \n\nWe strip away the corporate jargon and look closely at the math, the execution, and the human element required to turn a vision into an empire.", className:"be-body be-body-light", style:{ top:600, left:100, width:400, zIndex:4 } },
    
    { type:"slot", key:"be2-hero", label:"editorial portrait", style:{ top:160, left:560, width:340, height:900, zIndex: 1 } },
  ],
  // PAGE 3 — The Data
  [
    { type:"static", key:"be3-bg", className:"be-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"be3-grid-h", className:"be-grid-line-h", style:{ top:700, left:0, width:1000, height:1 }, content:"" },
    { type:"static", key:"be3-grid-v", className:"be-grid-line-v", style:{ top:700, left:500, width:1, height:633 }, content:"" },
    
    { type:"slot", key:"be3-hero", label:"wide corporate shot", style:{ top:0, left:0, width:1000, height:700, zIndex: 1 } },
    
    { type:"text", key:"be3-stat1", defaultText:"240%", className:"be-stat", style:{ top:860, left:100, width:300, zIndex:4 } },
    { type:"text", key:"be3-stat1-label", defaultText:"YEAR OVER YEAR GROWTH", className:"be-stat-label", style:{ top:980, left:100, width:300, zIndex:4 } },
    { type:"text", key:"be3-stat1-body", defaultText:"The exact trajectory of companies that successfully pivot their core operational structures within an 18-month window.", className:"be-body", style:{ top:1040, left:100, width:300, zIndex:4, fontSize: 13 } },
    
    { type:"text", key:"be3-stat2", defaultText:"14M", className:"be-stat", style:{ top:860, left:600, width:300, zIndex:4 } },
    { type:"text", key:"be3-stat2-label", defaultText:"ACTIVE GLOBAL USERS", className:"be-stat-label", style:{ top:980, left:600, width:300, zIndex:4 } },
    { type:"text", key:"be3-stat2-body", defaultText:"A staggering retention metric achieved strictly through localized, human-centric design thinking.", className:"be-body", style:{ top:1040, left:600, width:300, zIndex:4, fontSize: 13 } },
  ],
  // PAGE 4 — Massive Pull Quote
  [
    { type:"static", key:"be4-bg", className:"be-bg-blueprint", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"be4-rule-top", className:"be-grid-line-light", style:{ top:500, left:200, width:600, height:1, zIndex:4 }, content:"" },
    
    { type:"text", key:"be4-quote", defaultText:"“Leadership is the capacity to translate vision into reality.”", className:"be-quote be-heading-light", style:{ top:560, left:100, width:800, zIndex:4, textAlign: "center", fontSize: 56 } },
    
    { type:"static", key:"be4-rule-bot", className:"be-grid-line-light", style:{ top:760, left:200, width:600, height:1, zIndex:4 }, content:"" },
    { type:"text", key:"be4-author", defaultText:"— WARREN BENNIS", className:"be-sub-center be-sub-light", style:{ top:840, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 5 — The Profile
  [
    { type:"static", key:"be5-bg", className:"be-bg-slate", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"be5-sub", defaultText:"EXECUTIVE PROFILE", className:"be-sub", style:{ top:120, left:100, width:800, zIndex:4 } },
    { type:"text", key:"be5-heading", defaultText:"Mastering the Pivot.", className:"be-heading", style:{ top:160, left:100, width:800, zIndex:4, fontSize: 72 } },
    
    { type:"slot", key:"be5-p1", label:"portrait primary", className:"be-photo-border", style:{ top:340, left:100, width:400, height:500, zIndex: 1 } },
    { type:"slot", key:"be5-p2", label:"detail shot", className:"be-photo-border", style:{ top:540, left:540, width:360, height:450, zIndex: 2 } },
    
    { type:"text", key:"be5-body", defaultText:"When the market shifted drastically in Q3, the immediate instinct across the board was to freeze assets. But freezing is just a slow death. Instead, the focus was shifted entirely to restructuring the mid-tier operational flow, allowing for rapid deployment of beta concepts. \n\nThe result? A 40% reduction in bloat and a team that was finally empowered to move fast.", className:"be-body", style:{ top:900, left:100, width:400, zIndex:4 } },
  ],
  // PAGE 6 — Clean Two-Column Layout
  [
    { type:"static", key:"be6-bg", className:"be-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"be6-hero", label:"wide corporate shot", style:{ top:100, left:100, width:800, height:460, zIndex: 1 } },
    
    { type:"text", key:"be6-col1", defaultText:"The architecture of a great company is rarely visible from the outside. Consumers see the polish, the branding, the final product. But internally, true scale is built on unglamorous things: redundant systems, rigorous compliance protocols, and a culture of radical transparency. \n\nIf you want to build something that outlasts the current trend cycle, you have to be willing to look at the structural integrity of your team.", className:"be-body", style:{ top:660, left:100, width:380, zIndex:4 } },
    
    { type:"text", key:"be6-col2", defaultText:"Innovation does not happen in a vacuum. It happens in the margins. It happens when cross-departmental silos are torn down and data is democratized. \n\nThe companies that will dominate the next decade are the ones that treat their internal communications infrastructure with the exact same reverence as their external marketing campaigns. Scale requires speed, and speed requires absolute alignment.", className:"be-body", style:{ top:660, left:520, width:380, zIndex:4 } },
  ],
  // PAGE 7 — The Product
  [
    { type:"static", key:"be7-bg", className:"be-bg-slate", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"be7-hero", label:"product or architecture", className:"be-photo-border", style:{ top:160, left:250, width:500, height:650, zIndex: 1 } },
    
    { type:"text", key:"be7-sub", defaultText:"THE PROTOTYPE", className:"be-sub-center", style:{ top:900, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"be7-heading", defaultText:"Form Meets Function.", className:"be-heading-center", style:{ top:940, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 8 — Navy Blue Fade
  [
    { type:"static", key:"be8-bg", className:"be-bg-navy", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"be8-hero", label:"dark full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"be8-fade", className:"be-fade-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"be8-heading", defaultText:"The Future is Built.", className:"be-title-huge be-title-light", style:{ top:1100, left:0, width:1000, zIndex:4, fontSize: 100, textAlign:"center" } },
  ],
  // PAGE 9 — Case Study Split
  [
    { type:"static", key:"be9-bg", className:"be-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"be9-left", label:"tall portrait", style:{ top:0, left:0, width:480, height:1414, zIndex: 1 } },
    { type:"slot", key:"be9-right", label:"tall landscape or texture", style:{ top:0, left:520, width:480, height:1414, zIndex: 1 } },
  ],
  // PAGE 10 — The Vision
  [
    { type:"static", key:"be10-bg", className:"be-bg-slate", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"be10-heading", defaultText:"THE VISION", className:"be-title-huge", style:{ top:120, left:100, width:800, zIndex:4 } },
    { type:"slot", key:"be10-hero", label:"wide horizontal", style:{ top:300, left:100, width:800, height:600, zIndex: 1 } },
    { type:"text", key:"be10-body", defaultText:"Looking ahead, the road map requires an unflinching dedication to core principles while remaining entirely flexible on the execution. The vision is set.", className:"be-body", style:{ top:1000, left:100, width:600, zIndex:4, fontSize: 18, lineHeight: 1.6 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"be11-bg-solid", className:"be-bg-white", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"be11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity: 0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"be11-fade", className:"be-fade-white-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"be11-eyebrow", defaultText:"DIGITAL RESOURCES", className:"be-sub-center", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"be11-heading", defaultText:"Scan & Tap", className:"be-title-huge", style:{ top:240, left:0, width:1000, zIndex: 10, fontSize: 100, textAlign:"center" } },
    { type:"text", key:"be11-body", defaultText:"Scan to view the comprehensive financial breakdown, or tap the NFC tag below to download the full executive slide deck.", className:"be-body-center", style:{ top:380, left:250, width:500, zIndex: 10 } },
    
    { type:"qr", key:"be11-qr1", label:"paste video/data link", shapeClass:"be-qr-frame", style:{ top:520, left:220, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"be11-qr1-label", defaultText:"SCAN FOR DATA", className:"be-sub-center", style:{ top:785, left:220, width:240, zIndex: 10 } },
    
    { type:"qr", key:"be11-qr2", label:"paste gallery link", shapeClass:"be-qr-frame", style:{ top:520, left:540, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"be11-qr2-label", defaultText:"SCAN FOR GALLERY", className:"be-sub-center", style:{ top:785, left:540, width:240, zIndex: 10 } },
    
    { type:"qr", key:"be11-nfc", shapeClass:"be-qr-frame border-circle", shape:"circle", label:"paste NFC link", style:{ top:900, left:380, width:240, height:240, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"be11-nfc-label", defaultText:"Tap to unlock the slide deck", className:"be-body-center", style:{ top:1180, left:100, width:800, fontStyle:"italic", zIndex: 10, fontWeight: 700 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"be12-bg", className:"be-bg-navy", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"be12-hero", label:"closing full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"be12-fade", className:"be-fade-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"be12-title", defaultText:"STRATEGY", className:"be-title-huge be-title-light", style:{ top:1040, left:0, width:1000, zIndex:4, fontSize: 64, textAlign:"center" } },
    
    { type:"static", key:"be12-barcode", className:"be-barcode-light", style:{ top:1160, left:450, width:100, height:40, zIndex:4 }, content:"" },
    { type:"text", key:"be12-barcode-text", defaultText:"ISSN 1928-3746", className:"be-sub-center be-sub-light", style:{ top:1210, left:450, width:100, fontSize: 9, textAlign:"center", letterSpacing: "0.1em", zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"be11-fall-bg", className:"be-bg-navy", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"static", key:"be11-fall-grid", className:"be-grid-line-light", style:{ top:180, left:0, width:1000, height:1, zIndex:1 }, content:"" },
  { type:"text", key:"be11-fall-heading", defaultText:"THE VAULT.", className:"be-title-huge be-title-light", style:{ top:50, left:60, width:880, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"be11-fall-sub", defaultText:"UNPUBLISHED METRICS & OUTTAKES", className:"be-sub be-sub-light", style:{ top:220, left:60, width:880, zIndex: 5 } },
  
  { type:"slot", key:"be11-fall-1", label:"executive outtake", className:"be-photo-border", style:{ top:320, left:60, width:460, height:640, zIndex: 2 } },
  { type:"slot", key:"be11-fall-2", label:"data visualization", className:"be-photo-border", style:{ top:320, left:560, width:380, height:380, zIndex: 3 } },
  { type:"slot", key:"be11-fall-3", label:"candid detail", className:"be-photo-border", style:{ top:740, left:560, width:380, height:480, zIndex: 4 } },
  
  { type:"text", key:"be11-fall-body", defaultText:"Raw performance data and unedited strategic alignments.", className:"be-body be-body-light", style:{ top:1020, left:60, width:400, zIndex: 5 } }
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"1px solid rgba(0,0,0,0.1)", color:"#0b132b", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: shapeClass.includes("dark") ? "rgba(255,255,255,0.05)" : "#f4f5f7", borderRadius: shapeClass.includes("circle") ? "50%" : "0" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className={shapeClass.includes("dark") ? "be-slot-empty be-slot-empty-dark" : "be-slot-empty"} onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(28,60,118,0.2)", borderTopColor:"#1c3c76", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="be-slot-label" style={{ marginTop:8, color:"#1c3c76" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="be-slot-label" style={{ color:"#e74c3c", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="be-slot-plus">+</span><span className="be-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(244,245,247,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(28,60,118,0.2)", borderTopColor:"#1c3c76", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#1c3c76", fontSize:12, fontFamily:"'Montserrat',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ddd", boxShadow:"0 4px 12px rgba(0,0,0,0.1)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#0b132b", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(244,245,247,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#0b132b", fontSize:11, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#0b132b"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#0b132b", color: "#fff", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #888", background:"transparent", color: "#0b132b", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#f4f5f7" : "#fff", border: connected ? "2px solid #0b132b" : "1px solid rgba(0,0,0,0.1)", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 36, color: "#0b132b" }}>Tap</div>
          {editable && isLinked && <div style={{ fontSize: 10, color: "#0b132b", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>✓ Link connected</div>}
          {editable && isMediaPending && <div style={{ fontSize: 10, color: "#0b132b", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>{nfcValue.mediaType} uploaded</div>}
          {editable && isMediaReady && <div style={{ fontSize: 10, color: "#0b132b", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>✓ NFC ready</div>}
          {editable && !connected && <div style={{ fontSize: 10, color: "#0b132b", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>{label}</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10, background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "1px solid #333", borderRadius: 4 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#0b132b" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 32, fontWeight:300, color: "rgba(0,0,0,0.3)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#0b132b", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'Montserrat', sans-serif", fontWeight:600 }}>{label}</div>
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
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: bgOpacityOverride ?? (el.imageOpacity || 0.15), pointerEvents: "none", backgroundColor: "#ffffff" }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
          </div>
        </div>,
        editable && !photos[el.key] ? (
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid rgba(0,0,0,0.1)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#0b132b", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#0b132b", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid rgba(0,0,0,0.1)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#0b132b", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#0b132b", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Edit BG</span>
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

function BusinessEditorialTemplate({ 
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
            : <span style={{ fontSize:11, color:"#0b132b", fontFamily:"'Montserrat',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #ccc", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

BusinessEditorialTemplate.PAGE_COUNT = BUSINESS_EDITORIAL_PAGE_COUNT;
BusinessEditorialTemplate.PAGES = PAGES;
BusinessEditorialTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default BusinessEditorialTemplate;