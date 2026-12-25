import { useState } from "react";
import "./CapGloryTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const CAP_GLORY_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', Georgia, serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fff", border:"1px solid #ddd", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 12px rgba(0,0,0,0.1)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ddd", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#c9a04e" : "transparent", border:"1px solid #ddd", color: ts.fontWeight==="700" ? "#fff" : "#111", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#c9a04e" : "transparent", border:"1px solid #ddd", color: ts.fontStyle==="italic" ? "#fff" : "#111", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ddd", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","12","13","14","16","18","20","24","32","42","56","64","84"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#c9a04e" : "transparent", border:"1px solid #ddd", color: (ts.textAlign||"left")===a ? "#fff":"#111", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#1a1a1a", border:"1px solid #ddd" }} />
        <span style={{ fontSize:11, color:"#999" }}>Color</span>
        <input type="color" value={ts.color || "#1a1a1a"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"cg1-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cg1-hero", label:"full bleed cover", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"cg1-banner", className:"cg-banner", style:{ top:86, left:0, width:1000, height: 44, zIndex: 3, pointerEvents: "none" }, content:null },
    { type:"text", key:"cg1-classyear", defaultText:"class of 2026", className:"cg-banner-text", style:{ top:98, left:0, width:1000, zIndex: 4 } },
    { type:"static", key:"cg1-gradient", style:{ top:800, left:0, width:1000, height:533, background:"linear-gradient(to top, #fff 0%, rgba(255,255,255,0) 100%)", zIndex: 2, pointerEvents: "none" }, content:"" },
    { type:"text", key:"cg1-name", defaultText:"Your Name Here", className:"cg-cover-title", style:{ top:1080, left:80, width:840, zIndex: 4, textAlign:"center" } },
    { type:"text", key:"cg1-sub", defaultText:"bsc real estate & property science", className:"cg-cover-sub", style:{ top:1160, left:80, width:840, zIndex: 4, textAlign:"center" } },
  ],
  // PAGE 2 — The Letter (2 Photos)
  [
    { type:"static", key:"cg2-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cg2-label", defaultText:"a letter, before the cap comes off", className:"cg-label", style:{ top:120, left:80, width:400 } },
    { type:"text", key:"cg2-body", defaultText:"Dear future me — by the time you read this, the gown will be packed away. But right now, every late night feels worth it.", className:"cg-long-body", style:{ top:175, left:80, width:400 } },
    { type:"slot", key:"cg2-portrait", label:"main portrait", shapeClass:"cg-arch", style:{ top:107, left:540, width:380, height:800, zIndex: 2 } },
    { type:"slot", key:"cg2-candid", label:"small candid", shapeClass:"cg-gold-border", style:{ top:800, left:460, width:320, height:400, zIndex: 3 } },
  ],
  // PAGE 3 — The Highlights
  [
    { type:"static", key:"cg3-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cg3-heading", defaultText:"THE HIGHLIGHTS", className:"cg-heading-center", style:{ top:80, left:0, width:1000, zIndex: 3 } },
    { type:"slot", key:"cg3-p1", label:"portrait left", style:{ top:180, left:60, width:420, height:560, zIndex: 1 } },
    { type:"slot", key:"cg3-p2", label:"portrait right", style:{ top:180, left:520, width:420, height:560, zIndex: 1 } },
    { type:"slot", key:"cg3-p3", label:"wide moment", style:{ top:780, left:60, width:880, height:460, zIndex: 1 } },
  ],
  // PAGE 4 — Memories
  [
    { type:"static", key:"cg4-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cg4-label", defaultText:"moments to remember", className:"cg-label", style:{ top:80, left:80, width:800 } },
    { type:"slot", key:"cg4-p1", label:"memory one", shapeClass:"cg-polaroid", rotation:-4, style:{ top:180, left:80, width:400, height:460, zIndex: 2 } },
    { type:"slot", key:"cg4-p2", label:"memory two", shapeClass:"cg-polaroid", rotation:6, style:{ top:260, left:520, width:400, height:460, zIndex: 3 } },
    { type:"slot", key:"cg4-p3", label:"memory three", shapeClass:"cg-polaroid", rotation:-2, style:{ top:700, left:120, width:420, height:480, zIndex: 4 } },
    { type:"slot", key:"cg4-p4", label:"memory four", shapeClass:"cg-polaroid", rotation:5, style:{ top:760, left:540, width:380, height:440, zIndex: 5 } },
  ],
  // PAGE 5 — Quote
  [
    { type:"static", key:"cg5-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cg5-circle", label:"the big moment", shapeClass:"cg-circle", style:{ top:120, left:200, width:600, height:600, zIndex: 2 } },
    { type:"slot", key:"cg5-detail", label:"tassel / detail", shapeClass:"cg-gold-border", style:{ top:600, left:660, width:240, height:280, zIndex: 3 } },
    { type:"text", key:"cg5-quote", defaultText:'"You did it. Not because it was easy, but because you refused to stop."', className:"cg-quote", style:{ top:900, left:130, width:740 } },
  ],
  // PAGE 6 — Messages
  [
    { type:"static", key:"cg6-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cg6-label", defaultText:"messages from family & friends", className:"cg-label-center", style:{ top:80, left:60, width:880 } },
    
    { type:"static", key:"cg6-card1", className:"cg-cert-card", style:{ top:180, left:80, width:840, height:300 }, content:null },
    { type:"slot", key:"cg6-avatar1", label:"person 1", shapeClass:"cg-circle", style:{ top:230, left:130, width:160, height:160, zIndex:2 } },
    { type:"text", key:"cg6-msg1", defaultText:"We always knew you'd get here. So proud of the person you've become.", className:"cg-cert-text", style:{ top:260, left:330, width:540, textAlign:"left" } },
    
    { type:"static", key:"cg6-card2", className:"cg-cert-card", style:{ top:520, left:80, width:840, height:300 }, content:null },
    { type:"slot", key:"cg6-avatar2", label:"person 2", shapeClass:"cg-circle", style:{ top:570, left:130, width:160, height:160, zIndex:2 } },
    { type:"text", key:"cg6-msg2", defaultText:"From homework battles to this — what a journey it's been.", className:"cg-cert-text", style:{ top:600, left:330, width:540, textAlign:"left" } },
    
    { type:"static", key:"cg6-card3", className:"cg-cert-card", style:{ top:860, left:80, width:840, height:300 }, content:null },
    { type:"slot", key:"cg6-avatar3", label:"person 3", shapeClass:"cg-circle", style:{ top:910, left:130, width:160, height:160, zIndex:2 } },
    { type:"text", key:"cg6-msg3", defaultText:"Here's to the next chapter — we'll be cheering you on every step.", className:"cg-cert-text", style:{ top:940, left:330, width:540, textAlign:"left" } },
  ],
  // PAGE 7 — The Memories
  [
    { type:"static", key:"cg7-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cg7-heading", defaultText:"THE MEMORIES", className:"cg-heading-center", style:{ top:80, left:0, width:1000, zIndex: 3 } },
    { type:"slot", key:"cg7-p1", label:"wide hero shot", style:{ top:180, left:60, width:880, height:600, zIndex: 1 } },
    { type:"slot", key:"cg7-p2", label:"detail left", style:{ top:820, left:60, width:420, height:440, zIndex: 1 } },
    { type:"slot", key:"cg7-p3", label:"detail right", style:{ top:820, left:520, width:420, height:440, zIndex: 1 } },
  ],
  // PAGE 8 — Six-Frame Grid
  [
    { type:"static", key:"cg8-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cg8-label", defaultText:"A FEW MOMENTS WORTH KEEPING", className:"cg-label-center", style:{ top:80, left:60, width:880 } },
    { type:"static", key:"cg8-rule", className:"cg-rule", style:{ top:120, left:60, width:880, height: 1 }, content:"" },
    
    { type:"slot", key:"cg8-1", label:"pic 1", style:{ top:180, left:80, width:260, height:340 } },
    { type:"slot", key:"cg8-2", label:"pic 2", style:{ top:180, left:370, width:260, height:340 } },
    { type:"slot", key:"cg8-3", label:"pic 3", style:{ top:180, left:660, width:260, height:340 } },
    
    { type:"slot", key:"cg8-4", label:"pic 4", style:{ top:550, left:80, width:260, height:340 } },
    { type:"slot", key:"cg8-5", label:"pic 5", style:{ top:550, left:370, width:260, height:340 } },
    { type:"slot", key:"cg8-6", label:"pic 6", style:{ top:550, left:660, width:260, height:340 } },
    
    { type:"text", key:"cg8-caption", defaultText:"From the early mornings to the final walk across the stage.", className:"cg-body", style:{ top:960, left:100, width:800, textAlign:"center" } },
  ],
  // PAGE 9 — Scrapbook
  [
    { type:"static", key:"cg9-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cg9-s1", label:"scrapbook 1", shapeClass:"cg-polaroid", rotation:-6, style:{ top:100, left:80, width:460, height:520, zIndex: 2 } },
    { type:"slot", key:"cg9-s2", label:"scrapbook 2", shapeClass:"cg-gold-border", rotation:8, style:{ top:160, left:460, width:460, height:560, zIndex: 3 } },
    { type:"slot", key:"cg9-s3", label:"scrapbook 3", shapeClass:"cg-polaroid", rotation:-2, style:{ top:580, left:220, width:560, height:620, zIndex: 4 } },
    { type:"text", key:"cg9-caption", defaultText:'"this one\'s going on the wall"', className:"cg-handwritten", style:{ top:1240, left:180, width:640 } },
  ],
  // PAGE 10 — Closing Portrait
  [
    { type:"static", key:"cg10-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cg10-closing", label:"closing portrait", shapeClass:"cg-circle", style:{ top:120, left:250, width:500, height:500, zIndex: 2 } },
    { type:"static", key:"cg10-presented", className:"cg-label-center", style:{ top:760, left:100, width:800 }, content:"presented to" },
    { type:"text", key:"cg10-name", defaultText:"Your Name Here", className:"cg-cert-name", style:{ top:800, left:100, width:800 } },
    { type:"text", key:"cg10-closing-line", defaultText:"University of Pretoria — onward", className:"cg-closing-line", style:{ top:880, left:100, width:800 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"cg11-bg-solid", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"cg11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.08, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"cg11-label", defaultText:"SCAN & TAP TO RELIVE IT", className:"cg-label-center", style:{ top:140, left:60, width:880, zIndex: 10 } },
    
    { type:"qr", key:"cg11-qr-1", label:"paste album link", style:{ top:300, left:110, width:320, height:320, zIndex: 10 } },
    { type:"text", key:"cg11-qr1-label", defaultText:"SCAN FOR THE ALBUM", className:"cg-label-center", style:{ top:660, left:110, width:320, zIndex: 10 } },
    
    { type:"qr", key:"cg11-qr-2", label:"paste video link", style:{ top:300, left:570, width:320, height:320, zIndex: 10 } },
    { type:"text", key:"cg11-qr2-label", defaultText:"SCAN FOR THE VIDEO", className:"cg-label-center", style:{ top:660, left:570, width:320, zIndex: 10 } },
    
    { type:"qr", key:"cg11-nfc", shape:"circle", label:"paste NFC link", style:{ top:800, left:335, width:330, height:330, zIndex: 10 } },
    { type:"text", key:"cg11-nfc-caption", defaultText:"TAP TO OPEN THE GALLERY", className:"cg-label-center", style:{ top:1170, left:60, width:880, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"cg12-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cg12-photo", label:"back cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"cg12-overlay", style:{ top:0, left:0, width:1000, height:1414, background:"rgba(0,0,0,0.6)", zIndex: 2, pointerEvents: "none" }, content:"" },
    { type:"text", key:"cg12-thankyou", defaultText:"thank you for being part of the story", className:"cg-quote", style:{ top:600, left:130, width:740, color:"#fff", zIndex: 3 } },
    { type:"static", key:"cg12-rule-bottom", className:"cg-rule", style:{ top:760, left:150, width:700, height: 1, zIndex: 3, pointerEvents: "none" }, content:"" },
    { type:"text", key:"cg12-classline", defaultText:"class of 2026", className:"cg-label-center", style:{ top:800, left:60, width:880, zIndex: 3 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"cg11-fall-bg", className:"cg-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"cg11-fall-heading", defaultText:"The Epilogue.", className:"cg-heading-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"cg11-fall-sub", defaultText:"BEYOND THE CAP & GOWN", className:"cg-label-center", style:{ top:260, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"cg11-fall-1", label:"polaroid left", shapeClass:"cg-polaroid", rotation: -6, style:{ top:360, left:100, width:420, height:500, zIndex: 2 } },
  { type:"slot", key:"cg11-fall-2", label:"gold frame right", shapeClass:"cg-gold-border", rotation: 4, style:{ top:460, left:480, width:460, height:580, zIndex: 3 } },
  
  { type:"text", key:"cg11-fall-hand", defaultText:"Off the record.", className:"cg-handwritten", style:{ top:1100, left:400, width:600, zIndex: 5, fontSize: 60 } },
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"1px solid rgba(201, 160, 78, 0.4)", color:"#c9a04e", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  const rotationStyle = rotation ? { transform: `rotate(${rotation}deg)` } : {};

  return (
    <div className={shapeClass} style={{ ...style, ...rotationStyle, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#fafafa" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="cg-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(201, 160, 78, 0.3)", borderTopColor:"#c9a04e", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="cg-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="cg-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — retry</span></>
            ) : (
              <><span className="cg-slot-plus">+</span><span className="cg-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(250,250,250,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(201, 160, 78, 0.3)", borderTopColor:"#c9a04e", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#c9a04e", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid rgba(201, 160, 78, 0.3)", boxShadow:"0 4px 12px rgba(0,0,0,0.1)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#1a1a1a", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:16, background:"rgba(201, 160, 78, 0.2)", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:16, background:"rgba(201, 160, 78, 0.2)", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(250,250,250,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid rgba(201, 160, 78, 0.4)" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#c9a04e", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#c9a04e"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#c9a04e", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #c9a04e", background:"transparent", color: "#c9a04e", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
  const isCircle = shape === "circle" || slotKey.toLowerCase().includes("nfc") || label.toLowerCase().includes("nfc");
  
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #c9a04e" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#c9a04e" : "#c9a04e", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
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
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "2px dashed #888", borderRadius: 4, zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#1a1a1a" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "#c9a04e", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#c9a04e", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid rgba(201,160,78,0.4)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#c9a04e", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#c9a04e", fontWeight: 700 }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid rgba(201,160,78,0.4)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#c9a04e", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#c9a04e", fontWeight: 700 }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} rotation={el.rotation} />
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shapeClass={el.shapeClass} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "nfc") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shapeClass={el.shapeClass} shape="circle" label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height || "auto", zIndex: el.style.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function CapGloryTemplate({ 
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
            : <span style={{ fontSize:11, color:"#888", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid rgba(201,160,78,0.4)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

CapGloryTemplate.PAGE_COUNT = CAP_GLORY_PAGE_COUNT;
CapGloryTemplate.PAGES = PAGES;
CapGloryTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default CapGloryTemplate;