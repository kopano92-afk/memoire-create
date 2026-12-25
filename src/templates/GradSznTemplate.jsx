import { useState } from "react";
import "./GradSznTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const GRAD_SZN_PAGE_COUNT = 12;

const FONTS = [
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#111", border:"1px solid #333", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.5)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#888", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#222", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#fff" : "transparent", border:"1px solid #444", color: ts.fontWeight==="700" ? "#111" : "#fff", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#fff" : "transparent", border:"1px solid #444", color: ts.fontStyle==="italic" ? "#111" : "#fff", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#444" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#222", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","48","64","84","100","120","140","160","200"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#fff" : "transparent", border:"1px solid #444", color: (ts.textAlign||"left")===a ? "#111":"#fff", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#444" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#ffffff", border:"1px solid #666" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#ffffff"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#444" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

// 100% Full Bleed, Edge-Aligned "Streetwear" Color Blocks
const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"gz1-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz1-hero", label:"full bleed cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz1-overlay", className:"gz-block-yellow", style:{ top:40, left:40, width:640, height:380, zIndex:2 }, content:"" },
    { type:"text", key:"gz1-sub", defaultText:"VOL. 01 — CLASS OF 2026", className:"gz-sub gz-sub-dark", style:{ top:80, left:80, width:560, zIndex:3 } },
    { type:"text", key:"gz1-title", defaultText:"GRAD\nSZN", className:"gz-title gz-title-dark", style:{ top:120, left:80, width:560, zIndex:3 } },
  ],
  // PAGE 2 — The Degree
  [
    { type:"static", key:"gz2-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz2-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz2-overlay", className:"gz-block-black", style:{ bottom:40, left:40, width:600, height:280, zIndex:2 }, content:"" },
    { type:"text", key:"gz2-sub", defaultText:"CHAPTER ONE", className:"gz-sub", style:{ top:1080, left:80, width:520, zIndex:3 } },
    { type:"text", key:"gz2-heading", defaultText:"THE DEGREE", className:"gz-heading", style:{ top:1110, left:80, width:520, zIndex:3 } },
    { type:"text", key:"gz2-body", defaultText:"The paper is secured. Let the journey begin.", className:"gz-body", style:{ top:1180, left:80, width:520, zIndex:3 } },
  ],
  // PAGE 3 — The Campus
  [
    { type:"static", key:"gz3-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz3-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz3-overlay", className:"gz-block-blue", style:{ top:40, right:40, width:500, height:260, zIndex:2 }, content:"" },
    { type:"text", key:"gz3-heading", defaultText:"THE CAMPUS", className:"gz-heading", style:{ top:80, left:500, width:420, zIndex:3, textAlign:"right" } },
    { type:"text", key:"gz3-caption", defaultText:'"Countless steps across these grounds."', className:"gz-caption", style:{ top:160, left:460, width:460, zIndex:3, textAlign:"right" } },
  ],
  // PAGE 4 — The Squad
  [
    { type:"static", key:"gz4-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz4-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz4-overlay", className:"gz-block-red", style:{ bottom:40, right:40, width:640, height:240, zIndex:2 }, content:"" },
    { type:"text", key:"gz4-sub", defaultText:"DAY ONES", className:"gz-sub", style:{ top:1110, left:320, width:560, zIndex:3, textAlign:"right" } },
    { type:"text", key:"gz4-heading", defaultText:"THE SQUAD", className:"gz-heading", style:{ top:1140, left:320, width:560, zIndex:3, textAlign:"right" } },
  ],
  // PAGE 5 — The Fit
  [
    { type:"static", key:"gz5-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz5-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz5-overlay", className:"gz-block-black", style:{ top:40, left:40, width:400, height:220, zIndex:2 }, content:"" },
    { type:"text", key:"gz5-heading", defaultText:"THE FIT", className:"gz-heading", style:{ top:80, left:80, width:320, zIndex:3 } },
    { type:"text", key:"gz5-caption", defaultText:'"Dressed for the occasion."', className:"gz-caption", style:{ top:150, left:80, width:320, zIndex:3 } },
  ],
  // PAGE 6 — The Stage
  [
    { type:"static", key:"gz6-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz6-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz6-overlay", className:"gz-block-yellow", style:{ bottom:40, left:40, width:800, height:240, zIndex:2 }, content:"" },
    { type:"text", key:"gz6-sub", defaultText:"THE MOMENT", className:"gz-sub gz-sub-dark", style:{ top:1120, left:80, width:720, zIndex:3 } },
    { type:"text", key:"gz6-heading", defaultText:"THE STAGE", className:"gz-heading gz-heading-dark", style:{ top:1150, left:80, width:720, zIndex:3 } },
  ],
  // PAGE 7 — The Qualification
  [
    { type:"static", key:"gz7-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz7-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz7-overlay", className:"gz-block-black", style:{ top:40, left:40, width:800, height:240, zIndex:2 }, content:"" },
    { type:"text", key:"gz7-heading", defaultText:"THE QUALIFICATION", className:"gz-heading", style:{ top:80, left:80, width:720, zIndex:3 } },
    { type:"text", key:"gz7-caption", defaultText:'"Hard work pays off in full."', className:"gz-caption", style:{ top:160, left:80, width:720, zIndex:3 } },
  ],
  // PAGE 8 — The Celebration
  [
    { type:"static", key:"gz8-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz8-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz8-overlay", className:"gz-block-blue", style:{ bottom:40, right:40, width:600, height:220, zIndex:2 }, content:"" },
    { type:"text", key:"gz8-heading", defaultText:"CELEBRATE", className:"gz-heading", style:{ top:1120, left:360, width:520, zIndex:3, textAlign:"right" } },
    { type:"text", key:"gz8-caption", defaultText:'"We outside."', className:"gz-caption", style:{ top:1190, left:360, width:520, zIndex:3, textAlign:"right" } },
  ],
  // PAGE 9 — The Family
  [
    { type:"static", key:"gz9-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz9-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz9-overlay", className:"gz-block-red", style:{ top:40, right:40, width:700, height:260, zIndex:2 }, content:"" },
    { type:"text", key:"gz9-sub", defaultText:"THE SUPPORT SYSTEM", className:"gz-sub", style:{ top:80, left:260, width:620, zIndex:3, textAlign:"right" } },
    { type:"text", key:"gz9-heading", defaultText:"THE FAMILY", className:"gz-heading", style:{ top:110, left:260, width:620, zIndex:3, textAlign:"right" } },
    { type:"text", key:"gz9-body", defaultText:"This one is for everyone who made it possible.", className:"gz-body", style:{ top:180, left:260, width:620, zIndex:3, textAlign:"right" } },
  ],
  // PAGE 10 — Alumni
  [
    { type:"static", key:"gz10-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz10-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz10-overlay", className:"gz-block-black", style:{ bottom:40, left:40, width:400, height:200, zIndex:2 }, content:"" },
    { type:"text", key:"gz10-heading", defaultText:"ALUMNI", className:"gz-heading", style:{ top:1110, left:80, width:320, zIndex:3 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS + Editable Background)
  [
    { type:"static", key:"gz11-bg-solid", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"gz11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.4, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz11-overlay", className:"gz-block-black", style:{ top:40, left:40, width:920, height:1253, zIndex: 2 }, content:"" }, 
    
    { type:"text", key:"gz11-eyebrow", defaultText:"THE DIGITAL ARCHIVE", className:"gz-sub", style:{ top:120, left:80, width:840, zIndex: 10, textAlign:"center" } },
    { type:"text", key:"gz11-heading", defaultText:"SCAN & TAP", className:"gz-heading", style:{ top:160, left:80, width:840, zIndex: 10, textAlign:"center" } },
    { type:"text", key:"gz11-body", defaultText:"Scan to watch the video, or tap to view the full camera roll.", className:"gz-body", style:{ top:240, left:200, width:600, zIndex: 10, textAlign:"center", maxWidth: "100%" } },
    
    { type:"qr", key:"gz11-qr1", label:"paste video link", style:{ top:420, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"gz11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"gz-sub", style:{ top:765, left:170, width:300, zIndex: 10, textAlign:"center" } },
    
    { type:"qr", key:"gz11-qr2", label:"paste gallery link", style:{ top:420, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"gz11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"gz-sub", style:{ top:765, left:530, width:300, zIndex: 10, textAlign:"center" } },
    
    { type:"qr", key:"gz11-nfc", shape:"circle", shapeClass:"gz-qr-frame", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"gz11-nfc-label", defaultText:"Tap to unlock the gallery", className:"gz-caption", style:{ top:1190, left:100, width:800, zIndex: 10, textAlign:"center" } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"gz12-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"gz12-hero", label:"full bleed cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"gz12-overlay", className:"gz-block-yellow", style:{ bottom:40, right:40, width:540, height:240, zIndex:2 }, content:"" },
    { type:"text", key:"gz12-title", defaultText:"GRAD SZN", className:"gz-heading gz-heading-dark", style:{ top:1130, left:420, width:440, zIndex:3, textAlign:"right" } },
    { type:"text", key:"gz12-sub", defaultText:"VOL. 01 — CLASS OF 2026", className:"gz-sub gz-sub-dark", style:{ top:1200, left:420, width:440, zIndex:3, textAlign:"right" } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"gz11-fall-bg", className:"gz-bg-dark", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"static", key:"gz11-fall-block", className:"gz-block-red", style:{ top:100, left:100, width:800, height:200, zIndex: 1 }, content:"" },
  
  { type:"text", key:"gz11-fall-heading", defaultText:"THE ARCHIVE", className:"gz-heading", style:{ top:140, left:140, width:720, zIndex: 5, textAlign: "left", fontSize: 80 } },
  { type:"text", key:"gz11-fall-sub", defaultText:"UNSEEN CUTS & RAW MOMENTS", className:"gz-sub", style:{ top:240, left:140, width:720, zIndex: 5, textAlign: "left" } },
  
  { type:"slot", key:"gz11-fall-1", label:"archive wide", style:{ top:360, left:60, width:880, height:480, zIndex: 3 } },
  { type:"slot", key:"gz11-fall-2", label:"archive portrait 1", style:{ top:880, left:60, width:420, height:400, zIndex: 3 } },
  { type:"slot", key:"gz11-fall-3", label:"archive portrait 2", style:{ top:880, left:520, width:420, height:400, zIndex: 3 } }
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

  const btnStyle = { background:"rgba(255,255,255,0.9)", border:"1px solid rgba(0,0,0,0.2)", color:"#111", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#111111" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="gz-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="gz-slot-label" style={{ marginTop:8, color:"#fff" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="gz-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="gz-slot-plus">+</span><span className="gz-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(10,10,10,0.8)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#fff", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(10,10,10,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#fff", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#fff"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#fff", color: "#111", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #555", background:"transparent", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
  const isCircle = shape === "circle" || style?.borderRadius === "50%" || shapeClass.includes("circle");
  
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #fff" : "2px dashed rgba(255,255,255,0.3)", transition: "all 0.2s" }} 
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 800, fontSize: 26, color: connected ? "#111" : "#fff" }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif", fontWeight:700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif", fontWeight:700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif", fontWeight:700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#111111" size="100%" bgColor="#ffffff" />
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

function GradSznTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#000000", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#ccc", fontFamily:"'DM Sans',sans-serif", background:"rgba(10,10,10,0.85)", border:"1px solid #444", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

GradSznTemplate.PAGE_COUNT = GRAD_SZN_PAGE_COUNT;
GradSznTemplate.PAGES = PAGES;
GradSznTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default GradSznTemplate;