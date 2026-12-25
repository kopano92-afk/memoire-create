import { useState } from "react";
import "./PinkConfettiTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import { useMagazineDesign } from "../magazine/design";

export const PINK_CONFETTI_PAGE_COUNT = 12;


const FONTS = [
{ label: "Caveat", value: "'Caveat', cursive" },
{ label: "Montserrat", value: "'Montserrat', sans-serif" },
{ label: "DM Sans", value: "'DM Sans', sans-serif" },
{ label: "Playfair", value: "'Playfair Display', serif" },
{ label: "Georgia", value: "Georgia, serif" },
{ label: "Cormorant", value: "'Cormorant Garamond', serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange }) {
if (!fieldKey) return null;
const ts = textStyles?.[fieldKey] || {};
return (
<div style={{ display:"flex", alignItems:"center", gap:6, background:"#fff5f9", border:"1px solid #f5c2dc", borderRadius:4, padding:"6px 10px", boxShadow:"0 2px 8px rgba(214,51,108,0.08)", flexWrap:"wrap" }}>
<span style={{ fontSize:10, color:"#c76a97", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
<select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
style={{ background:"white", border:"1px solid #f5c2dc", color:"#7a2249", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
{FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
</select>
<div style={{ width:1, height:20, background:"#f5c2dc" }} />
<button onMouseDown={e => e.preventDefault()}
onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
style={{ background: ts.fontWeight==="700" ? "#e0559a" : "transparent", border:"1px solid #f5c2dc", color: ts.fontWeight==="700" ? "white" : "#7a2249", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
<button onMouseDown={e => e.preventDefault()}
onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
style={{ background: ts.fontStyle==="italic" ? "#e0559a" : "transparent", border:"1px solid #f5c2dc", color: ts.fontStyle==="italic" ? "white" : "#7a2249", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
<div style={{ width:1, height:20, background:"#f5c2dc" }} />
<select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
style={{ background:"white", border:"1px solid #f5c2dc", color:"#7a2249", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
<option value="">Size</option>
{["12","14","16","18","20","24","28","32","36","42","48","56","64","72"].map(s => <option key={s} value={s}>{s}px</option>)}
</select>
<div style={{ width:1, height:20, background:"#f5c2dc" }} />
<div style={{ display:"flex", gap:4 }}>
{["left","center","right"].map(a => (
<button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
style={{ background: (ts.textAlign||"left")===a ? "#e0559a" : "transparent", border:"1px solid #f5c2dc", color: (ts.textAlign||"left")===a ? "white":"#7a2249", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
{a==="left"?"⇤":a==="center"?"↔":"⇥"}
</button>
))}
</div>
<div style={{ width:1, height:20, background:"#f5c2dc" }} />
<div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
<div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#7a2249", border:"2px solid #f5c2dc" }} />
<span style={{ fontSize:11, color:"#c76a97" }}>Color</span>
<input type="color" value={ts.color || "#7a2249"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
</div>
</div>
);
}

const PAGES = [
// PAGE 1
[
{ type:"slot", key:"pc1-hero", label:"cover photo, full bleed", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"static", key:"pc1-scrim", className:"pc-bottom-scrim", style:{ top:950, left:0, width:1000, height:383 }, content:"" },
{ type:"static", key:"pc1-dot1", className:"pc-confetti-dot pc-dot-a", style:{ top:70, left:90, width:22, height:22 }, content:"" },
{ type:"static", key:"pc1-dot2", className:"pc-confetti-dot pc-dot-b", style:{ top:140, left:850, width:16, height:16 }, content:"" },
{ type:"static", key:"pc1-dot3", className:"pc-confetti-dot pc-dot-c", style:{ top:60, left:600, width:14, height:14 }, content:"" },
{ type:"text", key:"pc1-heading", defaultText:"Happy Birthday!", className:"pc-cover-title", style:{ top:1010, left:60, width:880 } },
{ type:"text", key:"pc1-sub", defaultText:"to the sweetest girl turning another year fabulous", className:"pc-cover-sub", style:{ top:1140, left:100, width:800 } },
],
// PAGE 2
[
{ type:"slot", key:"pc2-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"static", key:"pc2-dot1", className:"pc-confetti-dot pc-dot-b", style:{ top:60, left:60, width:20, height:20 }, content:"" },
{ type:"static", key:"pc2-dot2", className:"pc-confetti-dot pc-dot-c", style:{ top:110, left:110, width:12, height:12 }, content:"" },
],
// PAGE 3
[
{ type:"static", key:"pc3-bg", className:"pc-blush-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
{ type:"text", key:"pc3-heading", defaultText:"Squad Goals", className:"pc-heading", style:{ top:70, left:60, width:700 } },
{ type:"text", key:"pc3-sub", defaultText:"the people who made it unforgettable", className:"pc-sub", style:{ top:150, left:60, width:700 } },
{ type:"slot", key:"pc3-p1", label:"photo one", rounded:20, style:{ top:250, left:60, width:420, height:400 } },
{ type:"slot", key:"pc3-p2", label:"photo two", rounded:20, style:{ top:250, left:520, width:420, height:400 } },
{ type:"slot", key:"pc3-p3", label:"photo three", rounded:20, style:{ top:690, left:60, width:420, height:400 } },
{ type:"slot", key:"pc3-p4", label:"photo four", rounded:20, style:{ top:690, left:520, width:420, height:400 } },
],
// PAGE 4
[
{ type:"slot", key:"pc4-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"static", key:"pc4-scrim", className:"pc-bottom-scrim", style:{ top:1000, left:0, width:1000, height:333 }, content:"" },
{ type:"text", key:"pc4-heading", defaultText:"Level Up", className:"pc-heading-light", style:{ top:1060, left:60, width:700 } },
{ type:"text", key:"pc4-caption", defaultText:"another year of chaos, cake, and confetti", className:"pc-caption-light", style:{ top:1150, left:62, width:700 } },
],
// PAGE 5
[
{ type:"static", key:"pc5-bg", className:"pc-blush-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
{ type:"slot", key:"pc5-left", label:"photo one", rounded:20, style:{ top:187, left:60, width:420, height:960 } },
{ type:"slot", key:"pc5-right", label:"photo two", rounded:20, style:{ top:187, left:520, width:420, height:960 } },
{ type:"text", key:"pc5-caption", defaultText:"before the cake, after the cake", className:"pc-caption-dark-center", style:{ top:1180, left:0, width:1000 } },
],
// PAGE 6
[
{ type:"slot", key:"pc6-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"static", key:"pc6-badge", className:"pc-age-badge", style:{ top:90, left:800, width:130, height:130 }, content:"" },
{ type:"text", key:"pc6-age", defaultText:"18", className:"pc-age-num", style:{ top:130, left:800, width:130 } },
{ type:"static", key:"pc6-scrim", className:"pc-bottom-scrim", style:{ top:1050, left:0, width:1000, height:283 }, content:"" },
{ type:"text", key:"pc6-heading", defaultText:"Cheers to Us", className:"pc-heading-light", style:{ top:1130, left:60, width:700 } },
],
// PAGE 7
[
{ type:"static", key:"pc7-bg", className:"pc-blush-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
{ type:"slot", key:"pc7-a", label:"photo one", rounded:20, style:{ top:70, left:100, width:380, height:440 } },
{ type:"slot", key:"pc7-b", label:"photo two", rounded:20, style:{ top:120, left:540, width:360, height:420 } },
{ type:"slot", key:"pc7-c", label:"photo three", rounded:20, style:{ top:620, left:80, width:360, height:420 } },
{ type:"slot", key:"pc7-d", label:"photo four", rounded:20, style:{ top:680, left:540, width:380, height:440 } },
{ type:"static", key:"pc7-dot1", className:"pc-confetti-dot pc-dot-a", style:{ top:490, left:500, width:18, height:18 }, content:"" },
],
// PAGE 8
[
{ type:"slot", key:"pc8-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:760 } },
{ type:"static", key:"pc8-bg", className:"pc-blush-bg", style:{ top:760, left:0, width:1000, height:573 }, content:"" },
{ type:"text", key:"pc8-heading", defaultText:"Wishes For The Year Ahead", className:"pc-heading", style:{ top:820, left:100, width:800 } },
{ type:"text", key:"pc8-body", defaultText:"Here's to another year of big laughs, bigger dreams, and all the sparkle you deserve. May this year bring you closer to everything you're hoping for — and a few happy surprises along the way.", className:"pc-body-center", style:{ top:920, left:150, width:700 } },
],
// PAGE 9
[
{ type:"text", key:"pc9-heading", defaultText:"Cake, Candles & Chaos", className:"pc-heading-center", style:{ top:70, left:0, width:1000 } },
{ type:"slot", key:"pc9-p1", label:"photo one", rounded:20, style:{ top:200, left:60, width:280, height:900 } },
{ type:"slot", key:"pc9-p2", label:"photo two", rounded:20, style:{ top:200, left:360, width:280, height:900 } },
{ type:"slot", key:"pc9-p3", label:"photo three", rounded:20, style:{ top:200, left:660, width:280, height:900 } },
],
// PAGE 10
[
{ type:"slot", key:"pc10-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"static", key:"pc10-scrim", className:"pc-bottom-scrim", style:{ top:1000, left:0, width:1000, height:333 }, content:"" },
{ type:"text", key:"pc10-heading", defaultText:"Thank You For Celebrating With Me", className:"pc-heading-light-center", style:{ top:1080, left:60, width:880 } },
{ type:"text", key:"pc10-caption", defaultText:"here's to the next one being just as sweet", className:"pc-caption-light-center", style:{ top:1170, left:100, width:800 } },
],
// PAGE 11 — Scan & Tap (LOCKED POSITIONS)
[
{ type:"static", key:"pc11-bg-solid", className:"pc-blush-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
{ type:"slot-locked", key:"pc11-bg-photo", label:"background photo", isBackground: true, imageOpacity:0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },

{ type:"text", key:"pc11-eyebrow", defaultText:"CONNECT WITH US", className:"pc-eyebrow-center", style:{ top:110, left:0, width:1000, zIndex: 10 } },
{ type:"text", key:"pc11-heading", defaultText:"Scan & Tap", className:"pc-heading-xl-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
{ type:"text", key:"pc11-body", defaultText:"A few more ways to relive the party — scan for the video, or tap for something extra.", className:"pc-body-center", style:{ top:290, left:200, width:600, zIndex: 10 } },

{ type:"qr", key:"pc11-qr1", shape:"square", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
{ type:"text", key:"pc11-qr1-label", defaultText:"scan to watch the video", className:"pc-caption-dark-center", style:{ top:775, left:170, width:300, zIndex: 10 } },

{ type:"qr", key:"pc11-qr2", shape:"square", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
{ type:"text", key:"pc11-qr2-label", defaultText:"scan for the full album", className:"pc-caption-dark-center", style:{ top:775, left:530, width:300, zIndex: 10 } },

{ type:"qr", key:"pc11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
{ type:"text", key:"pc11-nfc-label", defaultText:"tap to relive the moment", className:"pc-heading-small-center", style:{ top:1195, left:200, width:600, zIndex: 10 } },
{ type:"text", key:"pc11-nfc-note", defaultText:"hold your phone near this page to unlock a little more.", className:"pc-body-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
],
// PAGE 12
[
{ type:"slot", key:"pc12-photo", label:"closing full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"static", key:"pc12-scrim", className:"pc-bottom-scrim", style:{ top:1000, left:0, width:1000, height:333 }, content:"" },
{ type:"text", key:"pc12-title", defaultText:"Happy Birthday!", className:"pc-cover-title-center", style:{ top:1080, left:100, width:800 } },
{ type:"text", key:"pc12-closing", defaultText:"until next year's celebration", className:"pc-caption-light-center", style:{ top:1180, left:100, width:800 } },
],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"pc11-fall-bg", className:"pc-blush-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"pc11-fall-heading", defaultText:"The Afterparty", className:"pc-heading-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"pc11-fall-sub", defaultText:"PHOTO BOOTH OUTTAKES", className:"pc-caption-dark-center", style:{ top:240, left:0, width:1000, zIndex: 5 } },
  { type:"slot", key:"pc11-fall-1", label:"polaroid 1", rounded:12, rotation: -4, style:{ top:340, left:100, width:360, height:420, zIndex: 3 } },
  { type:"slot", key:"pc11-fall-2", label:"polaroid 2", rounded:12, rotation: 6, style:{ top:400, left:500, width:400, height:480, zIndex: 2 } },
  { type:"slot", key:"pc11-fall-3", label:"polaroid 3", rounded:12, rotation: -2, style:{ top:780, left:160, width:380, height:440, zIndex: 4 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, rounded, rotation }) {
const url = photos[slotKey];
const isUploading = uploadStatus?.[slotKey] === "uploading";
const hasError = uploadStatus?.[slotKey] === "error";
const [showControls, setShowControls] = useState(false);
const [showTrayPicker, setShowTrayPicker] = useState(false);
const [zoom, setZoom] = useState(1);
const [posX, setPosX] = useState(50);
const [posY, setPosY] = useState(50);
const hasTray = photoTray && photoTray.length > 0;

const handleClick = () => {
if (!editable || isUploading) return;
if (hasTray) setShowTrayPicker(true);
else onPhotoSlotClick && onPhotoSlotClick(slotKey);
};

const btnStyle = { background:"rgba(122,34,73,0.85)", border:"1px solid rgba(255,255,255,0.3)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

const rotationStyle = rotation ? { transform: `rotate(${rotation}deg)` } : {};

return (
<div style={{ ...style, ...rotationStyle, cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden", borderRadius: rounded || 0 }}
onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
{url ? (
<img src={url} alt={label}
style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
) : (
<div className="pc-slot-empty" onClick={handleClick}>
{isUploading ? (
<><div style={{ width:28, height:28, border:"3px solid rgba(224,85,154,0.25)", borderTopColor:"#e0559a", borderRadius:"50%", animation:"pc-spin 0.8s linear infinite" }} /><span className="pc-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
) : hasError ? (
<><span style={{ fontSize:20 }}>⚠️</span><span className="pc-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
) : (
<><span className="pc-slot-plus">+</span><span className="pc-slot-label">{label}</span></>
)}
</div>
)}

{isUploading && url && (
<div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.88)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
<div style={{ width:34, height:34, border:"3px solid rgba(224,85,154,0.25)", borderTopColor:"#e0559a", borderRadius:"50%", animation:"pc-spin 0.8s linear infinite" }} />
<span style={{ color:"#7a2249", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
</div>
)}

{url && showControls && editable && !isUploading && !showTrayPicker && (
<div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(122,34,73,0.9)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center" }}
onMouseEnter={() => setShowControls(true)}>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
<span style={{ color:"white", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
<div style={{ width:1, height:16, background:"rgba(255,255,255,0.3)", margin:"0 2px" }} />
<button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
<div style={{ width:1, height:16, background:"rgba(255,255,255,0.3)", margin:"0 2px" }} />
<button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
<button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
</div>
)}

{showTrayPicker && (
<div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #f5c2dc" }}
onClick={e => e.stopPropagation()}>
<span style={{ color:"#7a2249", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.7 }}>Choose a photo</span>
{hasTray && (
<div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
{photoTray.map(item => (
<img key={item.id} src={item.dataUrl} alt={item.name}
onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:6, border:"2px solid transparent" }}
onMouseEnter={e => e.target.style.borderColor="#e0559a"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
))}
</div>
)}
<div style={{ display:"flex", gap:8 }}>
<button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
style={{ padding:"6px 12px", borderRadius:20, border:"1px solid #f5c2dc", background:"white", color:"#7a2249", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
Browse files
</button>
<button onClick={() => setShowTrayPicker(false)}
style={{ padding:"6px 12px", borderRadius:20, border:"none", background:"#fce4ef", color:"#7a2249", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
Cancel
</button>
</div>
</div>
)}
</div>
);
}

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shape = "square", label = "add link" }) {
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
    <div 
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "#fafafa", border: connected ? "2px solid #7a2249" : "2px dashed #e0559a", transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
      <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
         <div style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic", fontSize: 20, color: "#7a2249", letterSpacing: "0.05em", marginBottom: 4 }}>))) NFC</div>
         {editable && isLinked && <div style={{ fontSize: 10, color: "#7a2249", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
         {editable && isMediaPending && <div style={{ fontSize: 10, color: "#7a2249", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
         {editable && isMediaReady && <div style={{ fontSize: 10, color: "#7a2249", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
         {editable && !connected && <div style={{ fontSize: 10, color: "#e0559a", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
      </div>
    </div>
  );
}

const url = raw;
return (
<div 
style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: url ? "transparent" : "#e8e8e8", border: url ? "none" : "1px solid #e6e6e6", borderRadius: 0, transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
{url ? (
<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
<ShapeQR url={url} color="#7a2249" size="100%" bgColor="#ffffff" />
</div>
) : (
<div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
<div style={{ fontSize: 32, color: "#b8b0a4", marginBottom: 8, fontWeight: 300 }}>+</div>
<div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em" }}>Add {label}</div>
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
        <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #f5c2dc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(214,51,108,0.15)", pointerEvents: "auto" }}>
          <span style={{ fontSize: 16, color: "#7a2249", lineHeight: 1 }}>+</span>
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#7a2249", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
        </div>
      ) : null,
      editable && photos[el.key] ? (
        <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #f5c2dc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(214,51,108,0.15)", pointerEvents: "auto" }}>
          <span style={{ fontSize: 12, color: "#7a2249", lineHeight: 1 }}>✎</span>
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#7a2249", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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
editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} rounded={el.rounded} rotation={el.rotation} />
</DraggablePhotoSlot>
);
}

if (el.type === "qr") {
return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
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

function PinkConfettiTemplate({ 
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
<div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#fffafc", overflow: "hidden" }}>
{elementsToRender?.map(el => renderElement(el, ctx))}

{editable && (
<div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
{selectedField && textValues[selectedField] !== undefined
? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
: <span style={{ fontSize:11, color:"#c76a97", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,245,249,0.9)", border:"1px solid #f5c2dc", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
</div>
)}
</div>
);
}

PinkConfettiTemplate.PAGE_COUNT = PINK_CONFETTI_PAGE_COUNT;
PinkConfettiTemplate.PAGES = PAGES;
PinkConfettiTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
PinkConfettiTemplate.PAPER = "#fffafc";
export default PinkConfettiTemplate;