import { useState } from "react";
import "./TheSendOffTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_SEND_OFF_PAGE_COUNT = 12;

const FONTS = [
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#0c0c0c", border:"1px solid #333", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.5)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#b89c72", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#1a1a1a", border:"1px solid #333", color:"#f7f4ec", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#333" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#b89c72" : "transparent", border:"1px solid #333", color: ts.fontWeight==="700" ? "#0c0c0c" : "#f7f4ec", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#b89c72" : "transparent", border:"1px solid #333", color: ts.fontStyle==="italic" ? "#0c0c0c" : "#f7f4ec", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#333" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#1a1a1a", border:"1px solid #333", color:"#f7f4ec", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","48","64","84","100","120","140","180"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#333" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#b89c72" : "transparent", border:"1px solid #333", color: (ts.textAlign||"left")===a ? "#0c0c0c":"#f7f4ec", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#333" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#b89c72", border:"1px solid #555" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#b89c72"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"so1-bg", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"so1-hero", label:"cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"so1-overlay", className:"so-overlay-gradient", style:{ top:0, left:0, width:1000, height:1414, zIndex:2 }, content:"" },
    { type:"text", key:"so1-sub", defaultText:"THE MATRIC DANCE", className:"so-sub-center", style:{ top:1040, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"so1-title", defaultText:"The Send-Off", className:"so-title-center", style:{ top:1080, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 2 — The Crowd
  [
    { type:"static", key:"so2-bg", className:"so-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"so2-top", label:"the crowd", shapeClass:"so-clip-diag-left", style:{ top:0, left:0, width:1000, height:800, zIndex: 1 } },
    { type:"text", key:"so2-heading", defaultText:"THE CROWD", className:"so-heading", style:{ top:880, left:80, width:800, zIndex: 4 } },
    { type:"text", key:"so2-caption", defaultText:"When the whole neighborhood shows up to celebrate the moment.", className:"so-caption", style:{ top:980, left:80, width:400, zIndex: 4 } },
    { type:"slot", key:"so2-detail", label:"family reaction", style:{ top:880, left:540, width:380, height:380, zIndex: 1 } },
  ],
  // PAGE 3 — The Fit
  [
    { type:"static", key:"so3-bg", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"so3-glow", className:"so-overlay-gold", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 }, content:"" },
    { type:"text", key:"so3-heading", defaultText:"THE FIT", className:"so-heading-center so-heading-light", style:{ top:80, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"so3-hero", label:"full body portrait", dark:true, style:{ top:200, left:100, width:800, height:1033, zIndex:3 } },
  ],
  // PAGE 4 — Full Bleed 
  [
    { type:"static", key:"so4-bg", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"so4-hero", label:"full bleed imagery", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
  ],
  // PAGE 5 — The Ride
  [
    { type:"static", key:"so5-bg", className:"so-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"so5-heading", defaultText:"THE RIDE", className:"so-heading", style:{ top:100, left:80, width:800, zIndex: 4 } },
    { type:"slot", key:"so5-detail", label:"car detail", style:{ top:200, left:80, width:380, height:380, zIndex: 1 } },
    { type:"text", key:"so5-caption", defaultText:"Rolling up in style. Engine loud, music louder.", className:"so-caption", style:{ top:200, left:500, width:420, zIndex: 4 } },
    { type:"slot", key:"so5-bot", label:"the wheels", shapeClass:"so-clip-diag-right", style:{ top:500, left:0, width:1000, height:833, zIndex: 1 } },
  ],
  // PAGE 6 — Diamond Grid
  [
    { type:"static", key:"so6-bg", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"so6-sub", defaultText:"THE DETAILS", className:"so-sub-center", style:{ top:100, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"so6-d1", label:"diamond 1", dark:true, shapeClass:"so-clip-diamond", style:{ top:180, left:200, width:600, height:600, zIndex:2 } },
    { type:"slot", key:"so6-d2", label:"diamond 2", dark:true, shapeClass:"so-clip-diamond", style:{ top:600, left:20, width:500, height:500, zIndex:3 } },
    { type:"slot", key:"so6-d3", label:"diamond 3", dark:true, shapeClass:"so-clip-diamond", style:{ top:600, left:480, width:500, height:500, zIndex:4 } },
  ],
  // PAGE 7 — The Arrival
  [
    { type:"static", key:"so7-bg", className:"so-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"so7-heading", defaultText:"THE ARRIVAL", className:"so-heading-center", style:{ top:80, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"so7-p1", label:"arrival 1", style:{ top:180, left:60, width:420, height:500, zIndex: 1 } },
    { type:"slot", key:"so7-p2", label:"arrival 2", style:{ top:180, left:520, width:420, height:500, zIndex: 1 } },
    { type:"slot", key:"so7-p3", label:"red carpet", style:{ top:720, left:60, width:880, height:540, zIndex: 1 } },
  ],
  // PAGE 8 — The Date
  [
    { type:"static", key:"so8-bg", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"so8-hero", label:"couple portrait", dark:true, style:{ top:60, left:60, width:880, height:960, zIndex: 1 } },
    { type:"text", key:"so8-heading", defaultText:"THE DATE", className:"so-heading-center so-heading-light", style:{ top:1080, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"so8-sub", defaultText:"A NIGHT TO REMEMBER", className:"so-sub-center", style:{ top:1170, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 9 — The Dancefloor
  [
    { type:"static", key:"so9-bg", className:"so-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"so9-p1", label:"candid 1", style:{ top:60, left:60, width:420, height:380, zIndex: 1 } },
    { type:"slot", key:"vg9-p2", label:"candid 2", style:{ top:60, left:520, width:420, height:380, zIndex: 1 } },
    { type:"slot", key:"so9-p3", label:"candid 3", style:{ top:480, left:60, width:420, height:380, zIndex: 1 } },
    { type:"slot", key:"so9-p4", label:"candid 4", style:{ top:480, left:520, width:420, height:380, zIndex: 1 } },
    { type:"slot", key:"so9-p5", label:"dancefloor wide", style:{ top:900, left:60, width:880, height:373, zIndex: 1 } },
  ],
  // PAGE 10 — Afterparty
  [
    { type:"static", key:"so10-bg", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"so10-photo", label:"late night photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"so10-overlay", className:"so-overlay-gradient", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"so10-caption", defaultText:"THE AFTERPARTY", className:"so-title-center", style:{ top:1120, left:0, width:1000, fontSize:100, zIndex: 4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"so11-bg-solid", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"so11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"so11-eyebrow", defaultText:"THE ARCHIVE", className:"so-sub-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"so11-heading", defaultText:"SCAN & TAP", className:"so-heading-center so-heading-light", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"so11-body", defaultText:"Relive the send-off and the dance. Scan to watch the video, or tap to view the full photo gallery.", className:"so-caption-center", style:{ top:290, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"so11-qr1", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"so11-qr1-label", defaultText:"SCAN FOR THE REEL", className:"so-sub-center", style:{ top:795, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"so11-qr2", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"so11-qr2-label", defaultText:"SCAN FOR THE ALBUM", className:"so-sub-center", style:{ top:795, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"so11-nfc", shape:"circle", label:"paste NFC link", style:{ top:880, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"so11-nfc-label", defaultText:"Tap to unlock memories", className:"so-title-center", style:{ top:1200, left:100, width:800, fontSize:52, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"so12-bg", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"so12-photo", label:"closing full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"so12-overlay", className:"so-overlay-gradient", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"so12-title", defaultText:"The Send-Off", className:"so-title-center", style:{ top:1120, left:0, width:1000, zIndex: 4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"so11-fall-bg", className:"so-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"so11-fall-heading", defaultText:"THE ENCORE", className:"so-title-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 110 } },
  { type:"text", key:"so11-fall-sub", defaultText:"UNSEEN & UNFILTERED", className:"so-sub-center", style:{ top:240, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"so11-fall-1", label:"archive left", dark:true, shapeClass:"so-clip-diag-left", style:{ top:360, left:60, width:400, height:560, zIndex: 1 } },
  { type:"slot", key:"so11-fall-2", label:"archive right", dark:true, shapeClass:"so-clip-diamond", style:{ top:460, left:440, width:500, height:500, zIndex: 2 } },
  { type:"slot", key:"so11-fall-3", label:"archive bottom left", dark:true, style:{ top:960, left:180, width:320, height:260, zIndex: 3 } },
  { type:"slot", key:"so11-fall-4", label:"archive bottom right", dark:true, shapeClass:"so-clip-diag-right", style:{ top:960, left:540, width:400, height:260, zIndex: 4 } },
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

  const btnStyle = { background:"rgba(255,255,255,0.9)", border:"1px solid rgba(0,0,0,0.1)", color:"#111", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  const emptyClass = dark ? "so-slot-empty so-slot-empty-dark" : "so-slot-empty";
  const labelClass = dark ? "so-slot-label so-slot-label-dark" : "so-slot-label";
  const plusClass = dark ? "so-slot-plus so-slot-plus-dark" : "so-slot-plus";

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: dark ? "#1a1a1a" : "#e8e3d8" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className={emptyClass} onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(184,156,114,0.3)", borderTopColor:"#b89c72", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className={labelClass} style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className={labelClass} style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className={plusClass}>+</span><span className={labelClass}>{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background: dark ? "rgba(26,26,26,0.9)" : "rgba(255,255,255,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(184,156,114,0.3)", borderTopColor:"#b89c72", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: dark ? "#b89c72" : "#8a7a63", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ccc", boxShadow:"0 4px 12px rgba(0,0,0,0.15)" }}>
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
          <div style={{ position:"absolute", inset:0, background: dark ? "rgba(26,26,26,0.97)" : "rgba(247,244,236,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border: dark ? "1px solid #444" : "1px solid #ccc" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: dark ? "#fff" : "#111", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.8 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = dark ? "#fff" : "#111"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: dark ? "#fff" : "#111", color: dark ? "#111" : "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border: dark ? "1px solid #555" : "1px solid #ccc", background:"transparent", color: dark ? "#fff" : "#111", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        className="so-qr-frame"
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #b89c72" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Cormorant Garamond',serif", fontStyle:"italic", fontWeight: 600, fontSize: 28, color: connected ? "#b89c72" : "#b89c72", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className="so-qr-frame"
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", background: url ? "transparent" : "rgba(0,0,0,0.03)", border: url ? "none" : "1px solid #ccc", borderRadius: 4, zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#0c0c0c" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "#b89c72", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#777", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(26,26,26,0.95)", border: "1px solid #b89c72", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.3)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#b89c72", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#b89c72", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(26,26,26,0.95)", border: "1px solid #b89c72", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.3)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#b89c72", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#b89c72", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} dark={el.dark} />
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

function TheSendOffTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#f7f4ec", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#888", fontFamily:"'DM Sans',sans-serif", background:"rgba(26,26,26,0.9)", border:"1px solid #444", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheSendOffTemplate.PAGE_COUNT = THE_SEND_OFF_PAGE_COUNT;
TheSendOffTemplate.PAGES = PAGES;
TheSendOffTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheSendOffTemplate;