import { useState } from "react";
import "./CommencementTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const COMMENCEMENT_PAGE_COUNT = 12;

const FONTS = [
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Georgia",    value: "Georgia, serif" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#f7f3ea", border:"1px solid #d8cfb8", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(27,67,50,0.15)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#8a8368", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"white", border:"1px solid #d8cfb8", color:"#1b4332", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#d8cfb8" }} />
      <button onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#1b4332" : "transparent", border:"1px solid #d8cfb8", color: ts.fontWeight==="700" ? "white" : "#1b4332", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#1b4332" : "transparent", border:"1px solid #d8cfb8", color: ts.fontStyle==="italic" ? "white" : "#1b4332", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#d8cfb8" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"white", border:"1px solid #d8cfb8", color:"#1b4332", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","20","24","28","32","36","42","48","56","64","72","90","110","130"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#d8cfb8" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#1b4332" : "transparent", border:"1px solid #d8cfb8", color: (ts.textAlign||"left")===a ? "white":"#1b4332", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#d8cfb8" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#1b4332", border:"2px solid #d8cfb8" }} />
        <span style={{ fontSize:11, color:"#8a8368" }}>Color</span>
        <input type="color" value={ts.color || "#1b4332"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#d8cfb8" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"cm1-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm1-hero", label:"cover photo, full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },
    { type:"static", key:"cm1-scrim", className:"cm-bottom-scrim", style:{ top:950, left:0, width:1000, height:383, zIndex:2 }, content:"" },
    { type:"static", key:"cm1-seal", className:"cm-seal", style:{ top:70, left:800, width:130, height:130, zIndex:3 }, content:"" },
    { type:"text", key:"cm1-seal-year", defaultText:"'25", className:"cm-seal-text", style:{ top:110, left:800, width:130, zIndex:4 } },
    { type:"text", key:"cm1-title", defaultText:"CLASS OF 2025", className:"cm-cover-title", style:{ top:1000, left:60, width:880, zIndex:4 } },
    { type:"text", key:"cm1-sub", defaultText:"commencement keepsake", className:"cm-cover-sub", style:{ top:1110, left:60, width:880, zIndex:4 } },
  ],
  // PAGE 2
  [
    { type:"static", key:"cm2-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm2-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },
    { type:"static", key:"cm2-ribbon", className:"cm-corner-ribbon", style:{ top:0, left:0, width:140, height:140, zIndex:3 }, content:"" },
  ],
  // PAGE 3
  [
    { type:"static", key:"cm3-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"text", key:"cm3-heading", defaultText:"CAP TOSS", className:"cm-heading", style:{ top:70, left:60, width:700, zIndex:4 } },
    { type:"slot", key:"cm3-p1", label:"photo one", style:{ top:180, left:60, width:420, height:440, zIndex:1 } },
    { type:"slot", key:"cm3-p2", label:"photo two", style:{ top:180, left:520, width:420, height:440, zIndex:1 } },
    { type:"slot", key:"cm3-p3", label:"photo three", style:{ top:650, left:60, width:420, height:440, zIndex:1 } },
    { type:"slot", key:"cm3-p4", label:"photo four", style:{ top:650, left:520, width:420, height:440, zIndex:1 } },
  ],
  // PAGE 4
  [
    { type:"static", key:"cm4-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm4-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },
    { type:"static", key:"cm4-scrim", className:"cm-bottom-scrim", style:{ top:1000, left:0, width:1000, height:333, zIndex:2 }, content:"" },
    { type:"text", key:"cm4-heading", defaultText:"Four Years In The Making", className:"cm-heading-light", style:{ top:1070, left:60, width:800, zIndex:4 } },
    { type:"text", key:"cm4-caption", defaultText:"worth every late night", className:"cm-caption-light", style:{ top:1160, left:62, width:700, zIndex:4 } },
  ],
  // PAGE 5
  [
    { type:"static", key:"cm5-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm5-left", label:"photo one", style:{ top:187, left:60, width:420, height:960, zIndex:1 } },
    { type:"slot", key:"cm5-right", label:"photo two", style:{ top:187, left:520, width:420, height:960, zIndex:1 } },
    { type:"text", key:"cm5-caption", defaultText:"before & after the ceremony", className:"cm-caption-dark-center", style:{ top:1180, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 6
  [
    { type:"static", key:"cm6-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm6-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },
    { type:"static", key:"cm6-badge", className:"cm-seal-large", style:{ top:90, left:800, width:130, height:130, zIndex:3 }, content:"" },
    { type:"text", key:"cm6-year", defaultText:"2025", className:"cm-seal-large-text", style:{ top:130, left:800, width:130, zIndex:4 } },
    { type:"static", key:"cm6-scrim", className:"cm-bottom-scrim", style:{ top:1050, left:0, width:1000, height:283, zIndex:2 }, content:"" },
    { type:"text", key:"cm6-heading", defaultText:"Here's To Us", className:"cm-heading-light", style:{ top:1130, left:60, width:700, zIndex:4 } },
  ],
  // PAGE 7
  [
    { type:"static", key:"cm7-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm7-a", label:"photo one", style:{ top:70, left:100, width:380, height:440, zIndex:1 } },
    { type:"slot", key:"cm7-b", label:"photo two", style:{ top:120, left:540, width:360, height:420, zIndex:1 } },
    { type:"slot", key:"cm7-c", label:"photo three", style:{ top:620, left:80, width:360, height:420, zIndex:1 } },
    { type:"slot", key:"cm7-d", label:"photo four", style:{ top:680, left:540, width:380, height:440, zIndex:1 } },
  ],
  // PAGE 8
  [
    { type:"static", key:"cm8-basebg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm8-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:760, zIndex:1 } },
    { type:"static", key:"cm8-bg", className:"cm-cream-bg", style:{ top:760, left:0, width:1000, height:573, zIndex:2 }, content:"" },
    { type:"text", key:"cm8-heading", defaultText:"Dear Graduate", className:"cm-heading", style:{ top:820, left:100, width:800, zIndex:4 } },
    { type:"text", key:"cm8-body", defaultText:"You did it — every early class, every group project, every last-minute study session led here. Whatever comes next, carry this same determination with you.", className:"cm-body-center", style:{ top:920, left:150, width:700, zIndex:4 } },
  ],
  // PAGE 9
  [
    { type:"static", key:"cm9-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"text", key:"cm9-heading", defaultText:"THE SQUAD", className:"cm-heading-center", style:{ top:70, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"cm9-p1", label:"photo one", style:{ top:200, left:60, width:280, height:900, zIndex:1 } },
    { type:"slot", key:"cm9-p2", label:"photo two", style:{ top:200, left:360, width:280, height:900, zIndex:1 } },
    { type:"slot", key:"cm9-p3", label:"photo three", style:{ top:200, left:660, width:280, height:900, zIndex:1 } },
  ],
  // PAGE 10
  [
    { type:"static", key:"cm10-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm10-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },
    { type:"static", key:"cm10-scrim", className:"cm-bottom-scrim", style:{ top:1000, left:0, width:1000, height:333, zIndex:2 }, content:"" },
    { type:"text", key:"cm10-heading", defaultText:"Here's To What's Next", className:"cm-heading-light-center", style:{ top:1080, left:60, width:880, zIndex:4 } },
    { type:"text", key:"cm10-caption", defaultText:"class of 2025, onward", className:"cm-caption-light-center", style:{ top:1170, left:100, width:800, zIndex:4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"cm11-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot-locked", key:"cm11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.12, style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },

    { type:"text", key:"cm11-eyebrow", defaultText:"CONNECT WITH US", className:"cm-eyebrow-center", style:{ top:110, left:0, width:1000, zIndex:10 } },
    { type:"text", key:"cm11-heading", defaultText:"SCAN & TAP", className:"cm-heading-xl-center", style:{ top:160, left:0, width:1000, zIndex:10 } },
    { type:"text", key:"cm11-body", defaultText:"A few more ways to relive the day — scan for the video, or tap for something extra.", className:"cm-body-center", style:{ top:290, left:200, width:600, zIndex:10 } },

    { type:"qr", key:"cm11-qr1", shape:"square", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex:10 } },
    { type:"text", key:"cm11-qr1-label", defaultText:"scan to watch the video", className:"cm-caption-dark-center", style:{ top:775, left:170, width:300, zIndex:10 } },

    { type:"qr", key:"cm11-qr2", shape:"square", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex:10 } },
    { type:"text", key:"cm11-qr2-label", defaultText:"scan for the full album", className:"cm-caption-dark-center", style:{ top:775, left:530, width:300, zIndex:10 } },

    { type:"qr", key:"cm11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex:10 } },
    { type:"text", key:"cm11-nfc-label", defaultText:"tap to relive the moment", className:"cm-heading-small-center", style:{ top:1195, left:200, width:600, zIndex:10 } },
    { type:"text", key:"cm11-nfc-note", defaultText:"hold your phone near this page to unlock a little more.", className:"cm-body-center", style:{ top:1250, left:150, width:700, zIndex:10 } },
  ],
  // PAGE 12
  [
    { type:"static", key:"cm12-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex:0 }, content:"" },
    { type:"slot", key:"cm12-photo", label:"closing full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },
    { type:"static", key:"cm12-scrim", className:"cm-bottom-scrim", style:{ top:1000, left:0, width:1000, height:333, zIndex:2 }, content:"" },
    { type:"text", key:"cm12-title", defaultText:"CLASS OF 2025", className:"cm-cover-title-center", style:{ top:1080, left:100, width:800, zIndex:4 } },
    { type:"text", key:"cm12-closing", defaultText:"onward and upward", className:"cm-caption-light-center", style:{ top:1180, left:100, width:800, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"cm11-fall-bg", className:"cm-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"cm11-fall-heading", defaultText:"The Alumni.", className:"cm-heading-xl-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 110 } },
  { type:"text", key:"cm11-fall-sub", defaultText:"BEYOND THE GATES", className:"cm-eyebrow-center", style:{ top:260, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"cm11-fall-1", label:"alumni portrait", style:{ top:360, left:80, width:440, height:600, zIndex: 1 } },
  { type:"slot", key:"cm11-fall-2", label:"alumni wide", style:{ top:500, left:460, width:460, height:350, zIndex: 2 } },
  { type:"slot", key:"cm11-fall-3", label:"alumni detail", style:{ top:900, left:540, width:380, height:340, zIndex: 3 } },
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

  const btnStyle = { background:"rgba(27,67,50,0.88)", border:"1px solid rgba(255,255,255,0.25)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#e9e5db" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="cm-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(27,67,50,0.2)", borderTopColor:"#1b4332", borderRadius:"50%", animation:"cm-spin 0.8s linear infinite" }} /><span className="cm-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="cm-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="cm-slot-plus">+</span><span className="cm-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(247,243,234,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(27,67,50,0.2)", borderTopColor:"#1b4332", borderRadius:"50%", animation:"cm-spin 0.8s linear infinite" }} />
            <span style={{ color:"#1b4332", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(27,67,50,0.92)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", boxShadow:"0 4px 12px rgba(0,0,0,0.15)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"white", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(247,243,234,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #d8cfb8" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color:"#1b4332", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#1b4332"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#1b4332", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #777", background:"transparent", color: "#1b4332", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shape = "square", label = "add link" }) {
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(27,67,50,0.03)", border: connected ? "2px solid #1b4332" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#1b4332" : "#1b4332", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#1b4332", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#1b4332", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#1b4332", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", background: url ? "transparent" : "rgba(27,67,50,0.03)", border: url ? "none" : "2px dashed #888", borderRadius: 4, zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#1b4332" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(27,67,50,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(27,67,50,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #d8cfb8", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#1b4332", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#1b4332", fontWeight: 700, fontFamily:"'DM Sans',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #d8cfb8", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#1b4332", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#1b4332", fontWeight: 700, fontFamily:"'DM Sans',sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} />
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style?.left, y: el.style?.top, width: el.style?.width, height: el.style?.height || "auto", zIndex: el.style?.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function CommencementTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#f7f3ea", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#8a8368", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #d8cfb8", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

CommencementTemplate.PAGE_COUNT = COMMENCEMENT_PAGE_COUNT;
CommencementTemplate.PAGES = PAGES;
CommencementTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default CommencementTemplate;