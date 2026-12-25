import { useState } from "react";
import "./MinimalistFashionTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const MINIMALIST_FASHION_PAGE_COUNT = 12;


const FONTS = [
{ label: "Playfair", value: "'Playfair Display', serif" },
{ label: "DM Sans", value: "'DM Sans', sans-serif" },
{ label: "Georgia", value: "Georgia, serif" },
{ label: "Mono", value: "'Courier New', monospace" },
{ label: "Cormorant", value: "'Cormorant Garamond', serif" },
{ label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
if (!fieldKey) return null;
const ts = textStyles?.[fieldKey] || {};
return (
<div style={{ display:"flex", alignItems:"center", gap:6, background:"#fafafa", border:"1px solid #e6e6e6", borderRadius:4, padding:"6px 10px", boxShadow:"0 2px 8px rgba(0,0,0,0.06)", flexWrap:"wrap" }}>
<span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
<select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
style={{ background:"white", border:"1px solid #e6e6e6", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
{FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
</select>
<div style={{ width:1, height:20, background:"#e6e6e6" }} />
<button onMouseDown={e => e.preventDefault()}
onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
style={{ background: ts.fontWeight==="700" ? "#111" : "transparent", border:"1px solid #e6e6e6", color: ts.fontWeight==="700" ? "white" : "#111", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
<button onMouseDown={e => e.preventDefault()}
onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
style={{ background: ts.fontStyle==="italic" ? "#111" : "transparent", border:"1px solid #e6e6e6", color: ts.fontStyle==="italic" ? "white" : "#111", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
<div style={{ width:1, height:20, background:"#e6e6e6" }} />
<select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
style={{ background:"white", border:"1px solid #e6e6e6", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
<option value="">Size</option>
{["9","10","11","12","13","14","16","18","20","24","28","32","36","42","48","56","64"].map(s => <option key={s} value={s}>{s}px</option>)}
</select>
<div style={{ width:1, height:20, background:"#e6e6e6" }} />
<div style={{ display:"flex", gap:4 }}>
{["left","center","right"].map(a => (
<button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
style={{ background: (ts.textAlign||"left")===a ? "#111" : "transparent", border:"1px solid #e6e6e6", color: (ts.textAlign||"left")===a ? "white":"#111", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
{a==="left"?"⇤":a==="center"?"↔":"⇥"}
</button>
))}
</div>
<div style={{ width:1, height:20, background:"#e6e6e6" }} />
<div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
<div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#111", border:"2px solid #e6e6e6" }} />
<span style={{ fontSize:11, color:"#999" }}>Color</span>
<input type="color" value={ts.color || "#111111"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
</div>
<div style={{ width:1, height:20, background:"#e6e6e6" }} />
<AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
</div>
);
}

const PAGES = [
// PAGE 1 — Cover
[
{ type:"slot", key:"mf1-hero", label:"cover portrait, full bleed", style:{ top:0, left:0, width:1000, height:1000 } },
{ type:"static", key:"mf1-lower-bg", className:"mf-cream-bg", style:{ top:1000, left:0, width:1000, height:333 }, content:"" },
{ type:"text", key:"mf1-date", defaultText:"September 2030", className:"mf-eyebrow-center", style:{ top:1050, left:0, width:1000 } },
{ type:"text", key:"mf1-title", defaultText:"FASHIONIST", className:"mf-cover-title", style:{ top:1090, left:0, width:1000 } },
{ type:"text", key:"mf1-sub", defaultText:"FASHION MAGAZINE", className:"mf-cover-sub", style:{ top:1220, left:0, width:1000 } },
],
// PAGE 2
[
{ type:"slot", key:"mf2-p1", label:"photo 1", style:{ top:60, left:70, width:270, height:290 } },
{ type:"slot", key:"mf2-p2", label:"photo 2", style:{ top:60, left:350, width:270, height:290 } },
{ type:"slot", key:"mf2-p3", label:"photo 3", style:{ top:60, left:640, width:290, height:290 } },
{ type:"slot", key:"mf2-p4", label:"photo 4", style:{ top:360, left:70, width:270, height:270 } },
{ type:"slot", key:"mf2-p5", label:"photo 5", style:{ top:360, left:350, width:270, height:340 } },
{ type:"slot", key:"mf2-p6", label:"photo 6", style:{ top:360, left:640, width:290, height:270 } },
{ type:"slot", key:"mf2-p7", label:"photo 7", style:{ top:640, left:70, width:270, height:280 } },
{ type:"text", key:"mf2-heading", defaultText:"MINIMALIST", className:"mf-heading-tracking", style:{ top:970, left:0, width:1000 } },
{ type:"text", key:"mf2-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-small-center", style:{ top:1080, left:120, width:760 } },
],
// PAGE 3
[
{ type:"slot", key:"mf3-photo", label:"full width portrait", style:{ top:60, left:0, width:1000, height:660 } },
{ type:"text", key:"mf3-body-l", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-body", style:{ top:780, left:70, width:400 } },
{ type:"text", key:"mf3-body-r", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-body", style:{ top:780, left:530, width:400 } },
],
// PAGE 4
[
{ type:"static", key:"mf4-rule", className:"mf-rule", style:{ top:70, left:70, width:860 }, content:"" },
{ type:"text", key:"mf4-heading", defaultText:"WE ARE ALL WONDERFUL", className:"mf-heading-large", style:{ top:100, left:70, width:860 } },
{ type:"slot", key:"mf4-photo-a", label:"portrait tall", style:{ top:210, left:70, width:450, height:820 } },
{ type:"text", key:"mf4-body-r1", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-body", style:{ top:230, left:560, width:370 } },
{ type:"slot", key:"mf4-photo-b", label:"portrait laughing", style:{ top:460, left:560, width:370, height:460 } },
{ type:"text", key:"mf4-body-bottom", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-small-center", style:{ top:1080, left:100, width:800 } },
],
// PAGE 5
[
{ type:"slot", key:"mf5-photo", label:"full bleed environment photo", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"static", key:"mf5-panel", className:"mf-white-panel", style:{ top:390, left:190, width:620, height:560 }, content:"" },
{ type:"text", key:"mf5-heading", defaultText:"AESTHETIC", className:"mf-heading-panel", style:{ top:460, left:190, width:620 } },
{ type:"static", key:"mf5-divider", className:"mf-panel-rule", style:{ top:560, left:340, width:320 }, content:"" },
{ type:"text", key:"mf5-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-small-center-panel", style:{ top:610, left:250, width:500 } },
],
// PAGE 6
[
{ type:"slot", key:"mf6-photo", label:"close-up portrait, full bleed", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"text", key:"mf6-caption", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus.", className:"mf-small-overlay", style:{ top:1150, left:60, width:380 } },
],
// PAGE 7
[
{ type:"slot", key:"mf7-photo-a", label:"photo one", style:{ top:60, left:70, width:380, height:400 } },
{ type:"slot", key:"mf7-photo-b", label:"photo two", style:{ top:480, left:70, width:380, height:460 } },
{ type:"slot", key:"mf7-photo-c", label:"photo three", style:{ top:960, left:70, width:380, height:340 } },
{ type:"text", key:"mf7-heading", defaultText:"LIVE YOUR PURPOSE.", className:"mf-vertical-heading", style:{ top:230, left:530, width:80, height:820 } },
{ type:"text", key:"mf7-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-body", style:{ top:1000, left:670, width:280 } },
],
// PAGE 8
[
{ type:"slot", key:"mf8-photo-a", label:"photo one", style:{ top:70, left:70, width:420, height:520 } },
{ type:"slot", key:"mf8-photo-b", label:"photo two", style:{ top:70, left:510, width:420, height:520 } },
{ type:"text", key:"mf8-body-l", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-body", style:{ top:630, left:70, width:420 } },
{ type:"text", key:"mf8-body-r", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-body", style:{ top:630, left:510, width:420 } },
],
// PAGE 9
[
{ type:"slot", key:"mf9-photo", label:"wide feature photo", style:{ top:90, left:70, width:860, height:560 } },
{ type:"text", key:"mf9-heading", defaultText:"THE QUIET DETAIL", className:"mf-heading-large", style:{ top:690, left:70, width:860 } },
{ type:"text", key:"mf9-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus, vel malesuada urna nibh eget felis.", className:"mf-body", style:{ top:800, left:70, width:860 } },
],
// PAGE 10
[
{ type:"slot", key:"mf10-photo-a", label:"photo one", style:{ top:70, left:70, width:420, height:400 } },
{ type:"slot", key:"mf10-photo-b", label:"photo two", style:{ top:70, left:510, width:420, height:400 } },
{ type:"slot", key:"mf10-photo-c", label:"photo three", style:{ top:490, left:70, width:420, height:400 } },
{ type:"slot", key:"mf10-photo-d", label:"photo four", style:{ top:490, left:510, width:420, height:400 } },
{ type:"text", key:"mf10-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc tristique, ligula ut lobortis consequat, tortor purus ultricies risus.", className:"mf-small-center", style:{ top:930, left:150, width:700 } },
],
// PAGE 11 — Scan & Tap (LOCKED POSITIONS)
[
{ type:"static", key:"mf11-bg-solid", className:"mf-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
{ type:"slot-locked", key:"mf11-bg", label:"background photo (optional)", isBackground: true, imageOpacity:0.1, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
{ type:"text", key:"mf11-eyebrow", defaultText:"CONNECT WITH US", className:"mf-eyebrow-dark-center", style:{ top:110, left:0, width:1000, zIndex: 10 } },
{ type:"text", key:"mf11-heading", defaultText:"SCAN & TAP", className:"mf-heading-xl-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
{ type:"text", key:"mf11-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam commodo molestie lectus, vel dapibus leo fermentum non.", className:"mf-body-center", style:{ top:290, left:200, width:600, zIndex: 10 } },

{ type:"qr", key:"mf11-qr1", shape:"square", label:"paste video link", style:{ top:460, left:140, width:300, height:300, zIndex: 10 } },
{ type:"text", key:"mf11-qr1-label", defaultText:"Scan to watch the video", className:"mf-caption-center", style:{ top:775, left:140, width:300, zIndex: 10 } },

{ type:"qr", key:"mf11-qr2", shape:"square", label:"paste playlist link", style:{ top:460, left:560, width:300, height:300, zIndex: 10 } },
{ type:"text", key:"mf11-qr2-label", defaultText:"Scan to view the playlist", className:"mf-caption-center", style:{ top:775, left:560, width:300, zIndex: 10 } },

{ type:"qr", key:"mf11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
{ type:"text", key:"mf11-nfc-label", defaultText:"Tap to relive the moment", className:"mf-heading-small-center", style:{ top:1195, left:200, width:600, zIndex: 10 } },
{ type:"text", key:"mf11-nfc-note", defaultText:"This magazine includes an embedded NFC tag — hold your phone near this page to instantly play our video.", className:"mf-small-dark-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
],
// PAGE 12
[
{ type:"slot", key:"mf12-photo", label:"closing full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
{ type:"text", key:"mf12-heading", defaultText:"UNTIL NEXT SEASON", className:"mf-cover-title-dark", style:{ top:1120, left:0, width:1000 } },
],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"mf11-fall-bg", className:"mf-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"mf11-fall-heading", defaultText:"THE ARCHIVE.", className:"mf-heading-tracking", style:{ top:120, left:80, width:840, zIndex: 5, fontSize: 60 } },
  { type:"text", key:"mf11-fall-sub", defaultText:"UNSEEN LOOKS & OUTTAKES", className:"mf-small-center", style:{ top:200, left:80, width:840, zIndex: 5, textAlign: "left" } },
  { type:"slot", key:"mf11-fall-1", label:"archive left", style:{ top:320, left:80, width:400, height:600, zIndex: 1 } },
  { type:"slot", key:"mf11-fall-2", label:"archive top right", style:{ top:320, left:520, width:400, height:280, zIndex: 2 } },
  { type:"slot", key:"mf11-fall-3", label:"archive bottom right", style:{ top:640, left:520, width:400, height:500, zIndex: 3 } },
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

const handleClick = () => {
if (!editable || isUploading) return;
if (hasTray) setShowTrayPicker(true);
else onPhotoSlotClick && onPhotoSlotClick(slotKey);
};

const btnStyle = { background:"rgba(20,20,20,0.85)", border:"1px solid rgba(255,255,255,0.2)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

return (
<div style={{ ...style, cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
{url ? (
<img src={url} alt={label}
style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
) : (
<div className="mf-slot-empty" onClick={handleClick}>
{isUploading ? (
<><div style={{ width:30, height:30, border:"3px solid rgba(0,0,0,0.12)", borderTopColor:"#333", borderRadius:"50%", animation:"mf-spin 0.8s linear infinite" }} /><span className="mf-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
) : hasError ? (
<><span style={{ fontSize:20 }}>⚠️</span><span className="mf-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
) : (
<><span className="mf-slot-plus">+</span><span className="mf-slot-label">{label}</span></>
)}
</div>
)}

{isUploading && url && (
<div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12 }}>
<div style={{ width:38, height:38, border:"3px solid rgba(0,0,0,0.12)", borderTopColor:"#333", borderRadius:"50%", animation:"mf-spin 0.8s linear infinite" }} />
<span style={{ color:"#333", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
</div>
)}

{url && showControls && editable && !isUploading && !showTrayPicker && (
<div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(20,20,20,0.9)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center" }}
onMouseEnter={() => setShowControls(true)}>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
<span style={{ color:"white", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
<div style={{ width:1, height:16, background:"rgba(255,255,255,0.25)", margin:"0 2px" }} />
<button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
<button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
<div style={{ width:1, height:16, background:"rgba(255,255,255,0.25)", margin:"0 2px" }} />
<button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
<button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
</div>
)}

{showTrayPicker && (
<div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16, gap:12, border:"1px solid #e6e6e6" }}
onClick={e => e.stopPropagation()}>
<span style={{ color:"#111", fontSize:12, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.6 }}>Choose a photo</span>
{hasTray && (
<div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:180, overflowY:"auto" }}>
{photoTray.map(item => (
<img key={item.id} src={item.dataUrl} alt={item.name}
onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
style={{ width:64, height:64, objectFit:"cover", cursor:"pointer", borderRadius:3, border:"2px solid transparent", transition:"border-color 0.15s" }}
onMouseEnter={e => e.target.style.borderColor="#111"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
))}
</div>
)}
<div style={{ display:"flex", gap:8 }}>
<button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
style={{ padding:"7px 14px", borderRadius:3, border:"1px solid #d0d0d0", background:"white", color:"#111", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
Browse files
</button>
<button onClick={() => setShowTrayPicker(false)}
style={{ padding:"7px 14px", borderRadius:3, border:"none", background:"#eee", color:"#111", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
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
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "#fafafa", border: connected ? "2px solid #111" : "2px dashed #111", transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
      <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
         <div style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic", fontSize: 20, color: "#111", letterSpacing: "0.05em", marginBottom: 4 }}>))) NFC</div>
         {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
         {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
         {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
         {editable && !connected && <div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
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
<ShapeQR url={url} color="#111111" size="100%" bgColor="#ffffff" />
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
        <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
          <span style={{ fontSize: 16, color: "#111", lineHeight: 1 }}>+</span>
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
        </div>
      ) : null,
      editable && photos[el.key] ? (
        <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
          <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
          <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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

function MinimalistFashionTemplate({ 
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
: <span style={{ fontSize:11, color:"#999", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.85)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
</div>
)}
</div>
);
}

MinimalistFashionTemplate.PAGE_COUNT = MINIMALIST_FASHION_PAGE_COUNT;
MinimalistFashionTemplate.PAGES = PAGES;
MinimalistFashionTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
MinimalistFashionTemplate.PAPER = "#ffffff";
export default MinimalistFashionTemplate;