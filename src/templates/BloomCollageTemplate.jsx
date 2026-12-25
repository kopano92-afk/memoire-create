import { useState } from "react";
import "./BloomCollageTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const BLOOM_COLLAGE_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fafafa", border:"1px solid #eee", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 12px rgba(0,0,0,0.08)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#fff", border:"1px solid #ddd", color:"#222", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#d9a0aa" : "transparent", border:"1px solid #ddd", color: ts.fontWeight==="700" ? "#fff" : "#222", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#d9a0aa" : "transparent", border:"1px solid #ddd", color: ts.fontStyle==="italic" ? "#fff" : "#222", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#fff", border:"1px solid #ddd", color:"#222", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","11","12","13","14","16","18","24","32","48","56","64","72","84","100"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#d9a0aa" : "transparent", border:"1px solid #ddd", color: (ts.textAlign||"left")===a ? "#fff":"#222", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#222222", border:"1px solid #ddd" }} />
        <span style={{ fontSize:11, color:"#999" }}>Color</span>
        <input type="color" value={ts.color || "#222222"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"slot", key:"bc1-hero", label:"cover floral photo, full bleed", style:{ top:0, left:0, width:1000, height:1000, zIndex: 1 } },
    { type:"static", key:"bc1-bg-lower", className:"bc-cream-bg", style:{ top:1000, left:0, width:1000, height:333, zIndex: 2 }, content:"" },
    { type:"text", key:"bc1-title", defaultText:"APPEASEMENT", className:"bc-cover-title", style:{ top:1050, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"bc1-sub", defaultText:"AESTHETIC MAGAZINE", className:"bc-cover-sub", style:{ top:1130, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"bc1-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit.", className:"bc-small-center", style:{ top:1200, left:200, width:600, zIndex: 4 } },
  ],
  // PAGE 2
  [
    { type:"slot", key:"bc2-photo", label:"driftwood & flowers", style:{ top:100, left:100, width:800, height:490, zIndex: 1 } },
    { type:"text", key:"bc2-heading", defaultText:"Live Your Life", className:"bc-stacked-heading", style:{ top:600, left:100, width:500, zIndex: 4 } },
    { type:"text", key:"bc2-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit. Donec at arcu metus. Aenean ullamcorper eu purus eget vehicula.", className:"bc-body", style:{ top:900, left:480, width:420, zIndex: 4 } },
  ],
  // PAGE 3
  [
    { type:"slot", key:"bc3-photo", label:"dried flower close-up", style:{ top:180, left:100, width:460, height:600, zIndex: 1 } },
    { type:"text", key:"bc3-heading", defaultText:"Kindness Is Beautiful", className:"bc-heading-tall-right", style:{ top:80, left:600, width:340, zIndex: 4 } },
    { type:"text", key:"bc3-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit. Donec at arcu metus.", className:"bc-body", style:{ top:820, left:100, width:460, zIndex: 4 } },
  ],
  // PAGE 4
  [
    { type:"text", key:"bc4-heading", defaultText:"Today, I Will", className:"bc-heading-large", style:{ top:80, left:100, width:600, zIndex: 4 } },
    { type:"slot", key:"bc4-photo-main", label:"lifestyle portrait", style:{ top:340, left:100, width:560, height:640, zIndex: 1 } },
    { type:"slot", key:"bc4-photo-a", label:"detail photo one", style:{ top:340, left:680, width:250, height:250, zIndex: 1 } },
    { type:"slot", key:"bc4-photo-b", label:"detail photo two", style:{ top:610, left:680, width:250, height:370, zIndex: 1 } },
    { type:"text", key:"bc4-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit. Donec at arcu metus.", className:"bc-body", style:{ top:1010, left:100, width:830, zIndex: 4 } },
  ],
  // PAGE 5
  [
    { type:"text", key:"bc5-heading", defaultText:"Bloom", className:"bc-heading-large", style:{ top:70, left:70, width:500, zIndex: 4 } },
    { type:"slot", key:"bc5-photo-main", label:"main floral photo", style:{ top:220, left:70, width:660, height:500, zIndex: 1 } },
    { type:"slot", key:"bc5-photo-corner", label:"corner accent photo", style:{ top:130, left:660, width:270, height:400, zIndex: 2 } },
    { type:"text", key:"bc5-body-l", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit. Donec at arcu metus.", className:"bc-body", style:{ top:770, left:70, width:400, zIndex: 4 } },
    { type:"text", key:"bc5-body-r", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit. Donec at arcu metus.", className:"bc-body", style:{ top:770, left:500, width:430, zIndex: 4 } },
  ],
  // PAGE 6
  [
    { type:"slot", key:"bc6-polaroid-a", label:"polaroid one", style:{ top:80, left:100, width:400, height:400, zIndex: 1 }, polaroid:true },
    { type:"text", key:"bc6-caption-a", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis.", className:"bc-small-right", style:{ top:150, left:560, width:340, zIndex: 4 } },
    { type:"slot", key:"bc6-polaroid-b", label:"polaroid two", style:{ top:640, left:520, width:400, height:400, zIndex: 1 }, polaroid:true },
    { type:"text", key:"bc6-caption-b", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis.", className:"bc-small-left", style:{ top:700, left:100, width:340, zIndex: 4 } },
  ],
  // PAGE 7
  [
    { type:"static", key:"bc7-bg", className:"bc-tan-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"text", key:"bc7-site", defaultText:"YOURMAGAZINE.COM", className:"bc-eyebrow-dark-center", style:{ top:60, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"bc7-title", defaultText:"Street & Stitch", className:"bc-script-title", style:{ top:90, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"bc7-p1", label:"photo 1", style:{ top:220, left:80, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc7-p2", label:"photo 2", style:{ top:220, left:375, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc7-p3", label:"photo 3", style:{ top:220, left:670, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc7-p4", label:"photo 4", style:{ top:480, left:80, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc7-p5", label:"photo 5", style:{ top:480, left:375, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc7-p6", label:"photo 6", style:{ top:480, left:670, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc7-p7", label:"photo 7", style:{ top:740, left:80, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc7-p8", label:"photo 8", style:{ top:740, left:375, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc7-p9", label:"photo 9", style:{ top:740, left:670, width:250, height:230, zIndex: 1 }, polaroid:true },
    { type:"text", key:"bc7-cap1", defaultText:"NEW COLLECTION IN HOUSE!", className:"bc-caption-bold-center", style:{ top:1020, left:80, width:250, zIndex: 4 } },
    { type:"text", key:"bc7-cap2", defaultText:"THE EVOLUTION OF STYLE", className:"bc-caption-bold-center", style:{ top:1020, left:375, width:250, zIndex: 4 } },
    { type:"text", key:"bc7-cap3", defaultText:"THE FUN IN DRESSING UP", className:"bc-caption-bold-center", style:{ top:1020, left:670, width:250, zIndex: 4 } },
  ],
  // PAGE 8
  [
    { type:"slot", key:"bc8-photo", label:"full bleed travel photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"bc8-title-box", className:"bc-white-title-box", style:{ top:140, left:100, width:700, height:280, zIndex: 2 }, content:"" },
    { type:"text", key:"bc8-title", defaultText:"WANDER MAGAZINE", className:"bc-title-serif-dark", style:{ top:200, left:140, width:620, zIndex: 4 } },
    { type:"text", key:"bc8-credit", defaultText:"Photo by Sacha Dubois", className:"bc-small-light", style:{ top:1250, left:100, width:300, zIndex: 4 } },
    { type:"text", key:"bc8-date", defaultText:"Issue No. 01", className:"bc-small-light-right", style:{ top:1250, left:600, width:300, zIndex: 4 } },
  ],
  // PAGE 9
  [
    { type:"text", key:"bc9-heading", defaultText:"Moments Collected", className:"bc-heading-large", style:{ top:70, left:70, width:700, zIndex: 4 } },
    { type:"slot", key:"bc9-p1", label:"photo 1", style:{ top:220, left:70, width:280, height:340, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc9-p2", label:"photo 2", style:{ top:220, left:370, width:280, height:340, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc9-p3", label:"photo 3", style:{ top:220, left:670, width:280, height:340, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc9-p4", label:"photo 4", style:{ top:600, left:70, width:280, height:340, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc9-p5", label:"photo 5", style:{ top:600, left:370, width:280, height:340, zIndex: 1 }, polaroid:true },
    { type:"slot", key:"bc9-p6", label:"photo 6", style:{ top:600, left:670, width:280, height:340, zIndex: 1 }, polaroid:true },
    { type:"text", key:"bc9-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit. Donec at arcu metus.", className:"bc-body-center", style:{ top:1000, left:150, width:700, zIndex: 4 } },
  ],
  // PAGE 10
  [
    { type:"slot", key:"bc10-photo-a", label:"photo one", style:{ top:70, left:70, width:420, height:340, zIndex: 1 } },
    { type:"slot", key:"bc10-photo-b", label:"photo two", style:{ top:70, left:510, width:420, height:340, zIndex: 1 } },
    { type:"slot", key:"bc10-photo-c", label:"photo three", style:{ top:430, left:70, width:420, height:340, zIndex: 1 } },
    { type:"slot", key:"bc10-photo-d", label:"photo four", style:{ top:430, left:510, width:420, height:340, zIndex: 1 } },
    { type:"text", key:"bc10-body-l", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit.", className:"bc-body", style:{ top:830, left:70, width:420, zIndex: 4 } },
    { type:"text", key:"bc10-body-r", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus vitae placerat turpis, efficitur malesuada velit.", className:"bc-body", style:{ top:830, left:510, width:420, zIndex: 4 } },
  ],
  // PAGE 11 (Scan & Tap)
  [
    { type:"slot-locked", key:"bc11-bg-photo", label:"background photo (optional)", isBackground: true, fallbackBg: "#ffffff", imageOpacity:0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 } },

    { type:"text", key:"bc11-eyebrow", defaultText:"CONNECT WITH US", className:"bc-eyebrow-dark-center", style:{ top:110, left:0, width:1000, zIndex: 5 } },
    { type:"text", key:"bc11-heading", defaultText:"SCAN & TAP", className:"bc-heading-xl-center", style:{ top:160, left:0, width:1000, zIndex: 5 } },
    { type:"text", key:"bc11-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam commodo molestie lectus, vel dapibus leo fermentum non.", className:"bc-body-center", style:{ top:290, left:200, width:600, zIndex: 5 } },

    { type:"qr", key:"bc11-qr1", label:"paste video link", style:{ top:460, left:140, width:300, height:300, zIndex: 5 } },
    { type:"text", key:"bc11-qr1-label", defaultText:"Scan to watch the video", className:"bc-caption-center", style:{ top:775, left:140, width:300, zIndex: 5 } },

    { type:"qr", key:"bc11-qr2", label:"paste gallery link", style:{ top:460, left:560, width:300, height:300, zIndex: 5 } },
    { type:"text", key:"bc11-qr2-label", defaultText:"Scan to view the playlist", className:"bc-caption-center", style:{ top:775, left:560, width:300, zIndex: 5 } },

    { type:"nfc", key:"bc11-nfc", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 5 } },
    { type:"text", key:"bc11-nfc-label", defaultText:"Tap to relive the moment", className:"bc-heading-small-center", style:{ top:1195, left:200, width:600, zIndex: 5 } },
    { type:"text", key:"bc11-nfc-note", defaultText:"This magazine includes an embedded NFC tag — hold your phone near this page to instantly play our video.", className:"bc-small-dark-center", style:{ top:1250, left:150, width:700, zIndex: 5 } },
  ],
  // PAGE 12
  [
    { type:"slot", key:"bc12-photo", label:"closing full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"text", key:"bc12-heading", defaultText:"Until Next Time", className:"bc-cover-title-dark-bg", style:{ top:1080, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"bc12-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit.", className:"bc-small-center-light", style:{ top:1180, left:200, width:600, zIndex: 4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"bc11-fall-bg", className:"bc-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"bc11-fall-heading", defaultText:"Bloom & Grow", className:"bc-cover-title", style:{ top:120, left:480, width:440, zIndex: 5, fontSize: 80 } },
  { type:"text", key:"bc11-fall-sub", defaultText:"THE UNSEEN ARCHIVE", className:"bc-eyebrow-dark-center", style:{ top:220, left:480, width:440, zIndex: 5, textAlign: "left" } },
  
  // Mixed asymmetric layout
  { type:"slot", key:"bc11-fall-1", label:"photo 1", style:{ top:100, left:80, width:360, height:420, zIndex: 1 }, polaroid:true },
  { type:"slot", key:"bc11-fall-2", label:"photo 2", style:{ top:300, left:480, width:440, height:500, zIndex: 2 }, polaroid:false }, 
  { type:"slot", key:"bc11-fall-3", label:"photo 3", style:{ top:560, left:100, width:340, height:340, zIndex: 3 }, polaroid:true },
  { type:"slot", key:"bc11-fall-4", label:"photo 4", style:{ top:840, left:480, width:440, height:400, zIndex: 4 }, polaroid:true },
  { type:"slot", key:"bc11-fall-5", label:"photo 5", style:{ top:940, left:100, width:340, height:260, zIndex: 5 }, polaroid:false }, 
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, rounded, polaroid }) {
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
    <div className={polaroid ? "bc-slot-polaroid" : ""} style={{ ...style, position: "absolute", borderRadius: rounded || 0, cursor: editable && !isUploading ? "pointer" : "default", overflow: polaroid ? "visible" : "hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: polaroid ? "transparent" : "#f5f5f5" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="bc-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(17,17,17,0.2)", borderTopColor:"#111", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="bc-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="bc-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="bc-slot-plus">+</span><span className="bc-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(17,17,17,0.2)", borderTopColor:"#111", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#111", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #ccc" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#111", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.8 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#111"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#111", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #ccc", background:"transparent", color: "#111", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, label = "add link" }) {
  const url = textValues?.[slotKey] || "";
  
  return (
    <div 
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", background: url ? "transparent" : "rgba(0,0,0,0.03)", border: url ? "none" : "2px dashed #d6cfc7", borderRadius: 4, zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#222" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 32, fontWeight:300, color: "#ccc", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Add {label} URL</div>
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
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: bgOpacityOverride ?? (el.imageOpacity || 0.15), pointerEvents: "none", backgroundColor: el.fallbackBg || "transparent" }}>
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
      zIndex: el.style?.zIndex || 1,
      rotation: el.rotation || 0
    };

    return (
      <DraggablePhotoSlot key={el.key} slotKey={el.key} box={box} editable={editable} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onRequestUpload={() => onPhotoSlotClick && onPhotoSlotClick(el.key)}>
        <PhotoSlot slotKey={el.key} photos={photos} onPhotoSlotClick={onPhotoSlotClick} onPhotoFromTray={onPhotoFromTray}
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} polaroid={el.polaroid} rounded={el.rounded} />
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "nfc") {
    const raw = textValues[el.key];
    
    let nfcValue = null;
    if (raw) {
      try { nfcValue = JSON.parse(raw); } catch { nfcValue = { type: "link", url: raw }; }
    }
    const isLinked = nfcValue?.type === "link" && nfcValue.url;
    const isMediaPending = nfcValue?.type === "media" && nfcValue.status !== "ready";
    const isMediaReady = nfcValue?.type === "media" && nfcValue.status === "ready";
    const connected = isLinked || isMediaPending || isMediaReady;

    return (
      <div key={el.key} className="bc-nfc-frame" 
        style={{ ...el.style, position: "absolute", cursor: editable ? "pointer" : "default", background: connected ? "#111" : "#fafafa", border: connected ? "2px solid #111" : "2px dashed #111", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transition: "all 0.3s", zIndex: el.style.zIndex || 10, borderRadius: "50%" }} 
        onClick={() => editable && onLinkClick && onLinkClick(el.key, el.label, raw, true)}>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, color: connected ? "white" : "#111", letterSpacing: "0.05em", fontWeight:700 }}>))) NFC</div>
        {editable && isLinked && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 8, fontWeight:700 }}>✓ Link connected</div>}
        {editable && isMediaPending && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 8, fontWeight:700 }}>{nfcValue.mediaType} uploaded</div>}
        {editable && isMediaReady && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 8, fontWeight:700 }}>✓ NFC ready</div>}
        {editable && !connected && <div style={{ fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 8, fontWeight:700 }}>Tap to Add Media</div>}
      </div>
    );
  }

  if (el.type === "text") {
    const box = { x: el.style?.left, y: el.style?.top, width: el.style?.width, height: el.style?.height || "auto", zIndex: el.style?.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function BloomCollageTemplate({ 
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
            : <span style={{ fontSize:11, color:"#999", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #eee", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

BloomCollageTemplate.PAGE_COUNT = BLOOM_COLLAGE_PAGE_COUNT;
BloomCollageTemplate.PAGES = PAGES;
BloomCollageTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
BloomCollageTemplate.PAPER = "#ffffff";
export default BloomCollageTemplate;