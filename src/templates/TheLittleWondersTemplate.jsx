import { useState } from "react";
import "./TheLittleWondersTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_LITTLE_WONDERS_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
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
        style={{ background: ts.fontWeight==="700" ? "#5a4b45" : "transparent", border:"1px solid #ccc", color: ts.fontWeight==="700" ? "#fff" : "#5a4b45", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#5a4b45" : "transparent", border:"1px solid #ccc", color: ts.fontStyle==="italic" ? "#fff" : "#5a4b45", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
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
            style={{ background: (ts.textAlign||"left")===a ? "#5a4b45" : "transparent", border:"1px solid #ccc", color: (ts.textAlign||"left")===a ? "#fff":"#5a4b45", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#5a4b45", border:"1px solid #ccc" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#5a4b45"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"lw1-bg", className:"lw-bg-blush", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lw1-hero", label:"cover portrait", shapeClass:"lw-soft-card", style:{ top:140, left:150, width:700, height:750, zIndex: 1 } },
    { type:"text", key:"lw1-sub", defaultText:"VOL. 01 — WELCOME BABY", className:"lw-sub-center", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"lw1-title", defaultText:"Little Wonders", className:"lw-title-center", style:{ top:1020, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"lw1-hand", defaultText:"Our greatest adventure.", className:"lw-handwritten-center", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 2 — The Journey
  [
    { type:"static", key:"lw2-bg", className:"lw-bg-oat", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"lw2-heading", defaultText:"The Journey", className:"lw-heading", style:{ top:120, left:100, width:800, zIndex:4 } },
    { type:"text", key:"lw2-caption", defaultText:"Watching you grow before we even met you.", className:"lw-caption", style:{ top:220, left:100, width:500, zIndex:4 } },
    
    { type:"slot", key:"lw2-p1", label:"bump photo 1", shapeClass:"lw-soft-card", rotation: -3, style:{ top:340, left:80, width:420, height:500, zIndex: 2 } },
    { type:"slot", key:"lw2-p2", label:"bump photo 2", shapeClass:"lw-soft-card", rotation: 4, style:{ top:680, left:460, width:460, height:560, zIndex: 3 } },
  ],
  // PAGE 3 — The Details
  [
    { type:"static", key:"lw3-bg", className:"lw-bg-blush", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"lw3-hand", defaultText:"The little details...", className:"lw-handwritten-center", style:{ top:120, left:0, width:1000, zIndex:4 } },
    
    { type:"slot", key:"lw3-d1", label:"detail shot 1", shapeClass:"lw-soft-bleed", style:{ top:260, left:80, width:400, height:400, zIndex: 1 } },
    { type:"slot", key:"lw3-d2", label:"detail shot 2", shapeClass:"lw-soft-bleed", style:{ top:260, left:520, width:400, height:400, zIndex: 1 } },
    { type:"slot", key:"lw3-d3", label:"detail shot 3", shapeClass:"lw-soft-bleed", style:{ top:700, left:80, width:400, height:400, zIndex: 1 } },
    { type:"slot", key:"lw3-d4", label:"detail shot 4", shapeClass:"lw-soft-bleed", style:{ top:700, left:520, width:400, height:400, zIndex: 1 } },
  ],
  // PAGE 4 — The Shower
  [
    { type:"static", key:"lw4-bg", className:"lw-bg-oat", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lw4-hero", label:"shower wide shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"lw4-fade", className:"lw-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"lw4-heading", defaultText:"The Shower", className:"lw-title-center lw-heading-light", style:{ top:1120, left:0, width:1000, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 5 — Family & Friends
  [
    { type:"static", key:"lw5-bg", className:"lw-bg-blush", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"lw5-panel", className:"lw-glass-panel", style:{ top:100, left:100, width:800, height:200 }, showIf: ["lw5-heading", "lw5-caption"], content:"" },
    { type:"text", key:"lw5-heading", defaultText:"Family & Friends", className:"lw-heading-center", style:{ top:140, left:100, width:800, zIndex:4 } },
    { type:"text", key:"lw5-caption", defaultText:"So incredibly loved, already.", className:"lw-caption-center", style:{ top:220, left:200, width:600, zIndex:4 } },
    
    { type:"slot", key:"lw5-p1", label:"group shot 1", shapeClass:"lw-soft-card", style:{ top:360, left:100, width:800, height:400, zIndex: 1 } },
    { type:"slot", key:"lw5-p2", label:"group shot 2", shapeClass:"lw-soft-card", style:{ top:800, left:100, width:800, height:400, zIndex: 1 } },
  ],
  // PAGE 6 — Oh Baby (Circles)
  [
    { type:"static", key:"lw6-bg", className:"lw-bg-oat", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"lw6-title", defaultText:"Oh Baby!", className:"lw-title", style:{ top:160, left:120, width:600, zIndex:4 } },
    
    { type:"slot", key:"lw6-c1", label:"fun moment 1", shapeClass:"lw-circle", style:{ top:360, left:120, width:400, height:400, zIndex: 1 } },
    { type:"slot", key:"lw6-c2", label:"fun moment 2", shapeClass:"lw-circle", style:{ top:700, left:460, width:440, height:440, zIndex: 2 } },
  ],
  // PAGE 7 — Sweet Moments
  [
    { type:"static", key:"lw7-bg", className:"lw-bg-blush", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lw7-top", label:"sweet moment top", shapeClass:"lw-soft-bleed", style:{ top:80, left:80, width:840, height:600, zIndex: 1 } },
    { type:"slot", key:"lw7-bot", label:"sweet moment bottom", shapeClass:"lw-soft-bleed", style:{ top:720, left:80, width:840, height:520, zIndex: 1 } },
  ],
  // PAGE 8 — A Letter to You
  [
    { type:"static", key:"lw8-bg", className:"lw-bg-oat", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lw8-hero", label:"ultrasound or parents", shapeClass:"lw-soft-card", rotation: -2, style:{ top:120, left:120, width:400, height:400, zIndex: 2 } },
    
    { type:"static", key:"lw8-panel", className:"lw-glass-panel", style:{ top:440, left:250, width:600, height:760 }, showIf: ["lw8-heading", "lw8-letter"], content:"" },
    { type:"text", key:"lw8-heading", defaultText:"A Letter to You", className:"lw-heading", style:{ top:500, left:300, width:500, zIndex:4 } },
    { type:"text", key:"lw8-letter", defaultText:"We’ve spent months dreaming about who you will be. Every little kick, every flutter, has been a reminder of the beautiful miracle growing right here. We've set up your room, washed all your tiny clothes, and read all the books. But mostly, we have just been pouring all of our love into waiting for you. \n\nYou are already the best thing we have ever done. We can't wait to meet you, hold you, and show you the world.", className:"lw-caption", style:{ top:620, left:300, width:500, height:500, zIndex:4 } },
  ],
  // PAGE 9 — The Nursery
  [
    { type:"static", key:"lw9-bg", className:"lw-bg-blush", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lw9-hero", label:"nursery full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"lw9-panel", className:"lw-glass-panel", style:{ bottom:80, left:80, width:460, height:240 }, showIf: ["lw9-heading", "lw9-caption"], content:"" },
    { type:"text", key:"lw9-heading", defaultText:"The Nursery", className:"lw-heading", style:{ top:1040, left:120, width:380, zIndex:4 } },
    { type:"text", key:"lw9-caption", defaultText:"A quiet room, waiting to be filled with laughter.", className:"lw-caption", style:{ top:1130, left:120, width:380, zIndex:4 } },
  ],
  // PAGE 10 — Growing Love
  [
    { type:"static", key:"lw10-bg", className:"lw-bg-oat", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lw10-hero", label:"center portrait", shapeClass:"lw-soft-bleed", style:{ top:200, left:150, width:700, height:850, zIndex: 1 } },
    { type:"text", key:"lw10-hand", defaultText:"Our hearts are so full.", className:"lw-handwritten-center", style:{ top:1140, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"lw11-bg-solid", className:"lw-bg-oat", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"lw11-bg-photo", label:"background photo", isBackground: true, imageOpacity:0.25, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"lw11-eyebrow", defaultText:"THE DIGITAL ALBUM", className:"lw-sub-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"lw11-heading", defaultText:"Scan & Tap", className:"lw-title-center", style:{ top:200, left:0, width:1000, zIndex: 10, fontSize: 84 } },
    { type:"text", key:"lw11-body", defaultText:"Scan to watch the baby shower video reel, or tap the NFC tag below to view the full camera roll.", className:"lw-caption-center", style:{ top:300, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"lw11-qr1", label:"paste video link", shapeClass:"lw-qr-frame", style:{ top:480, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"lw11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"lw-sub-center", style:{ top:815, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"lw11-qr2", label:"paste gallery link", shapeClass:"lw-qr-frame", style:{ top:480, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"lw11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"lw-sub-center", style:{ top:815, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"lw11-nfc", shape:"circle", label:"paste NFC link", shapeClass:"lw-qr-frame", style:{ top:900, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"lw11-nfc-label", defaultText:"Tap to unlock the gallery", className:"lw-handwritten-center", style:{ top:1230, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"lw12-bg", className:"lw-bg-blush", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lw12-hero", label:"center portrait", shapeClass:"lw-circle", style:{ top:360, left:250, width:500, height:500, zIndex: 1 } },
    { type:"text", key:"lw12-title", defaultText:"Little Wonders", className:"lw-title-center", style:{ top:980, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"text", key:"lw12-sub", defaultText:"VOL. 01 — WELCOME BABY", className:"lw-sub-center", style:{ top:1100, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"lw11-fall-bg", className:"lw-bg-oat", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"lw11-fall-title", defaultText:"Little Details.", className:"lw-title", style:{ top:120, left:100, width:800, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"lw11-fall-sub", defaultText:"THE UNSEEN SCRAPBOOK", className:"lw-sub", style:{ top:240, left:100, width:800, zIndex: 5 } },
  { type:"slot", key:"lw11-fall-1", label:"scrapbook 1", shapeClass:"lw-polaroid", tape:"top", rotation: -6, style:{ top:360, left:80, width:400, height:480, zIndex: 3 } },
  { type:"slot", key:"lw11-fall-2", label:"scrapbook 2", shapeClass:"lw-soft-card", rotation: 4, style:{ top:440, left:500, width:440, height:580, zIndex: 2 } },
  { type:"slot", key:"lw11-fall-3", label:"scrapbook 3", shapeClass:"lw-circle", rotation: 0, style:{ top:820, left:180, width:380, height:380, zIndex: 4 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass, tape, pin }) {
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"1px solid rgba(0,0,0,0.1)", color:"#5a4b45", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      {tape && <div className={`lw-tape lw-tape-${tape}`} />}
      {pin && <div className="lw-pin" />}

      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#fcfaf8", borderRadius: shapeClass === "lw-circle" ? "50%" : shapeClass === "lw-soft-card" ? "16px" : shapeClass === "lw-soft-bleed" ? "40px" : "0" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="lw-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(90,75,69,0.2)", borderTopColor:"#5a4b45", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="lw-slot-label" style={{ marginTop:8, color:"#5a4b45" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="lw-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="lw-slot-plus">+</span><span className="lw-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(252,250,248,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(90,75,69,0.2)", borderTopColor:"#5a4b45", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#5a4b45", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ccc", boxShadow:"0 4px 12px rgba(0,0,0,0.1)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#5a4b45", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(252,250,248,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#5a4b45", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#5a4b45"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#5a4b45", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #aaa", background:"transparent", color: "#5a4b45", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shapeClass = "", label = "add link" }) {
  const raw = textValues?.[slotKey] || "";
  const isCircle = slotKey.toLowerCase().includes("nfc") || shapeClass.includes("circle");
  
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(0,0,0,0.03)", border: connected ? "2px solid #5a4b45" : "2px dashed #999", transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic", fontSize: 20, color: "#5a4b45", letterSpacing: "0.05em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#5a4b45", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#5a4b45", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#5a4b45", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#5a4b45" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(90,75,69,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(90,75,69,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height, rotation: el.rotation || 0, zIndex: el.style.zIndex || 1 };
    
    return (
      <DraggablePhotoSlot key={el.key} slotKey={el.key} box={box} editable={editable} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onRequestUpload={() => onPhotoSlotClick && onPhotoSlotClick(el.key)}>
        <PhotoSlot slotKey={el.key} photos={photos} onPhotoSlotClick={onPhotoSlotClick} onPhotoFromTray={onPhotoFromTray}
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} tape={el.tape} pin={el.pin} />
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shapeClass={el.shapeClass} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height || "auto", zIndex: el.style.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function TheLittleWondersTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#fcfaf8", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#5a4b45", fontFamily:"'DM Sans',sans-serif", background:"rgba(252,250,248,0.9)", border:"1px solid #d4c8c4", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheLittleWondersTemplate.PAGE_COUNT = THE_LITTLE_WONDERS_PAGE_COUNT;
TheLittleWondersTemplate.PAGES = PAGES;
TheLittleWondersTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheLittleWondersTemplate;