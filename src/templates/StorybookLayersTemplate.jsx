import { useState } from "react";
import "./StorybookLayersTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const STORYBOOK_LAYERS_PAGE_COUNT = 12;

const FONTS = [
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fff", border:"1px solid #ddd", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.1)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#f5f5f5", border:"1px solid #ccc", color:"#333", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#333" : "transparent", border:"1px solid #ddd", color: ts.fontWeight==="700" ? "#fff" : "#333", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#333" : "transparent", border:"1px solid #ddd", color: ts.fontStyle==="italic" ? "#fff" : "#333", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#f5f5f5", border:"1px solid #ccc", color:"#333", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","16","18","24","32","48","64","84","96","110","130","160"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#333" : "transparent", border:"1px solid #ddd", color: (ts.textAlign||"left")===a ? "#fff":"#333", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#3a4034", border:"1px solid #ddd" }} />
        <span style={{ fontSize:11, color:"#999" }}>Color</span>
        <input type="color" value={ts.color || "#3a4034"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"sl1-bg", className:"sbk-bg-sage", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"sl1-hero", label:"cover photo", shapeClass:"sbk-arch", style:{ top:240, left:100, width:800, height:1093, zIndex:2 } },
    { type:"text", key:"sl1-title", defaultText:"oh baby!", className:"sbk-heading-center", style:{ top:120, left:0, width:1000, zIndex:3, fontSize:160, color:"#c46d5e" } },
    { type:"text", key:"sl1-sub", defaultText:"THE SHOWER ARCHIVES", className:"sbk-sub-center", style:{ top:70, left:0, width:1000, zIndex:3 } },
  ],
  // PAGE 2 — Scattered Setup
  [
    { type:"static", key:"sl2-bg", className:"sbk-bg-butter", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"sl2-heading", defaultText:"Little Details", className:"sbk-title", style:{ top:80, left:60, width:880, zIndex:1 } },
    { type:"slot", key:"sl2-p1", label:"decor 1", shapeClass:"sbk-polaroid", tape:"top", rotation:-8, style:{ top:260, left:40, width:500, height:600, zIndex:3 } },
    { type:"slot", key:"sl2-p2", label:"decor 2", shapeClass:"sbk-polaroid", tape:"top", rotation:6, style:{ top:440, left:500, width:440, height:520, zIndex:2 } },
    { type:"slot", key:"sl2-p3", label:"decor 3", shapeClass:"sbk-polaroid", tape:"top", rotation:-3, style:{ top:800, left:120, width:600, height:480, zIndex:4 } },
  ],
  // PAGE 3 — Overlapping Circles
  [
    { type:"static", key:"sl3-bg", className:"sbk-bg-peach", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"sl3-p1", label:"circle top", shapeClass:"sbk-circle", style:{ top:100, left:160, width:680, height:680, zIndex:2 } },
    { type:"slot", key:"sl3-p2", label:"circle bottom", shapeClass:"sbk-circle", style:{ top:600, left:320, width:540, height:540, zIndex:3 } },
    { type:"text", key:"sl3-heading", defaultText:"Mama to be", className:"sbk-heading", style:{ top:1120, left:100, width:800, zIndex:4 } },
    { type:"text", key:"sl3-sub", defaultText:"GLOWING & GROWING", className:"sbk-sub", style:{ top:1090, left:115, width:800, zIndex:4 } },
  ],
  // PAGE 4 — Full Bleed Vignette
  [
    { type:"static", key:"sl4-bg", className:"sbk-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"sl4-hero", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },
    { type:"static", key:"sl4-overlay", className:"sbk-vignette", style:{ top:0, left:0, width:1000, height:1414, zIndex:2 }, content:"" },
  ],
  // PAGE 5 — The Moodboard
  [
    { type:"static", key:"sl5-bg", className:"sbk-bg-sky", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"sl5-sub", defaultText:"THE MOOD", className:"sbk-sub-center", style:{ top:80, left:0, width:1000, zIndex:1 } },
    { type:"slot", key:"sl5-p1", label:"arch photo", shapeClass:"sbk-arch", pin:true, rotation:-5, style:{ top:160, left:60, width:400, height:600, zIndex:2 } },
    { type:"slot", key:"sl5-p2", label:"square pinned", shapeClass:"sbk-border", pin:true, rotation:4, style:{ top:220, left:500, width:420, height:420, zIndex:3 } },
    { type:"slot", key:"sl5-p3", label:"circle pinned", shapeClass:"sbk-circle", pin:true, rotation:-2, style:{ top:680, left:180, width:340, height:340, zIndex:4 } },
    { type:"slot", key:"sl5-p4", label:"polaroid tape", shapeClass:"sbk-polaroid", tape:"tr", rotation:8, style:{ top:760, left:460, width:440, height:480, zIndex:5 } },
  ],
  // PAGE 6 — Text Intersection
  [
    { type:"static", key:"sl6-bg", className:"sbk-bg-sage", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"sl6-title", defaultText:"SO\nMUCH\nLOVE", className:"sbk-title", style:{ top:140, left:60, width:880, zIndex:1, fontSize:220, lineHeight:0.85, color:"#c5d1b7" } },
    { type:"slot", key:"sl6-photo", label:"hero overlay", shapeClass:"sbk-border", tape:"tl", rotation:-6, style:{ top:360, left:160, width:740, height:800, zIndex:3 } },
  ],
  // PAGE 7 — Dropped Stack
  [
    { type:"static", key:"sl7-bg", className:"sbk-bg-butter", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"sl7-heading", defaultText:"The Village", className:"sbk-heading-center", style:{ top:100, left:0, width:1000, zIndex:1 } },
    { type:"slot", key:"sl7-p1", label:"drop 1", shapeClass:"sbk-polaroid", rotation:-12, style:{ top:260, left:100, width:400, height:460, zIndex:2 } },
    { type:"slot", key:"sl7-p2", label:"drop 2", shapeClass:"sbk-polaroid", rotation:15, style:{ top:320, left:480, width:420, height:480, zIndex:3 } },
    { type:"slot", key:"sl7-p3", label:"drop 3", shapeClass:"sbk-polaroid", rotation:-5, style:{ top:620, left:260, width:440, height:500, zIndex:4 } },
    { type:"slot", key:"sl7-p4", label:"drop 4", shapeClass:"sbk-polaroid", rotation:8, style:{ top:800, left:80, width:400, height:460, zIndex:5 } },
    { type:"slot", key:"sl7-p5", label:"drop 5", shapeClass:"sbk-polaroid", rotation:-9, style:{ top:840, left:540, width:380, height:440, zIndex:6 } },
  ],
  // PAGE 8 — Angled Filmstrip
  [
    { type:"static", key:"sl8-bg", className:"sbk-bg-peach", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"sl8-p1", label:"strip 1", shapeClass:"sbk-border", rotation:-15, style:{ top:80, left:100, width:500, height:360, zIndex:2 } },
    { type:"slot", key:"sl8-p2", label:"strip 2", shapeClass:"sbk-border", rotation:-15, style:{ top:420, left:250, width:500, height:360, zIndex:3 } },
    { type:"slot", key:"sl8-p3", label:"strip 3", shapeClass:"sbk-border", rotation:-15, style:{ top:760, left:400, width:500, height:360, zIndex:4 } },
    { type:"text", key:"sl8-heading", defaultText:"sweet moments", className:"sbk-heading", style:{ top:1120, left:440, width:500, zIndex:5, rotation:-15 } },
  ],
  // PAGE 9 — The Hero Circle
  [
    { type:"static", key:"sl9-bg", className:"sbk-bg-sky", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"sl9-hero", label:"giant circle", shapeClass:"sbk-circle", style:{ top:260, left:60, width:880, height:880, zIndex:2 } },
    { type:"text", key:"sl9-title", defaultText:"DREAM", className:"sbk-title-center", style:{ top:80, left:0, width:1000, zIndex:1, color:"#b4ccd6" } },
    { type:"text", key:"sl9-body", defaultText:"Counting down the days until we meet you.", className:"sbk-body-center", style:{ top:1200, left:200, width:600, zIndex:3 } },
  ],
  // PAGE 10 — Twin Arches
  [
    { type:"static", key:"sl10-bg", className:"sbk-bg-sage", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"sl10-p1", label:"arch left", shapeClass:"sbk-arch", style:{ top:160, left:80, width:400, height:800, zIndex:2 } },
    { type:"slot", key:"sl10-p2", label:"arch right", shapeClass:"sbk-arch", style:{ top:360, left:520, width:400, height:800, zIndex:3 } },
    { type:"text", key:"sl10-caption", defaultText:"THE COUNTDOWN IS ON", className:"sbk-sub", style:{ top:1200, left:520, width:400, zIndex:4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"sl11-bg-solid", className:"sbk-bg-butter", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"sl11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.08, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"sl11-eyebrow", defaultText:"MEMORIES", className:"sbk-sub-center", style:{ top:140, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"sl11-heading", defaultText:"Scan & Tap", className:"sbk-title-center", style:{ top:180, left:0, width:1000, fontSize:84, zIndex: 10 } },
    { type:"text", key:"sl11-body", defaultText:"A few more ways to relive the day. Scan for the highlight reel, or tap to view the full camera roll.", className:"sbk-body-center", style:{ top:300, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"sl11-qr1", shape:"square", label:"paste video link", style:{ top:480, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sl11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"sbk-sub-center", style:{ top:815, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"sl11-qr2", shape:"square", label:"paste gallery link", style:{ top:480, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sl11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"sbk-sub-center", style:{ top:815, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"sl11-nfc", shape:"circle", label:"paste NFC link", style:{ top:900, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sl11-nfc-label", defaultText:"Tap to unlock the gallery", className:"sbk-heading-center", style:{ top:1180, left:100, width:800, fontSize:56, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"sl12-bg", className:"sbk-bg-peach", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"sl12-photo", label:"closing circle", shapeClass:"sbk-circle", style:{ top:360, left:200, width:600, height:600, zIndex:2 } },
    { type:"text", key:"sl12-title", defaultText:"Storybook Layers", className:"sbk-heading-center", style:{ top:1120, left:0, width:1000, zIndex:3, color:"#c46d5e" } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"sl11-fall-bg", className:"sbk-bg-butter", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"sl11-fall-title", defaultText:"Little Memories", className:"sbk-title-center", style:{ top:100, left:0, width:1000, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"sl11-fall-sub", defaultText:"THE UNSEEN SCRAPBOOK", className:"sbk-sub-center", style:{ top:220, left:0, width:1000, zIndex: 5 } },
  { type:"slot", key:"sl11-fall-1", label:"scrapbook 1", shapeClass:"sbk-polaroid", tape:"top", rotation: -6, style:{ top:340, left:100, width:400, height:480, zIndex: 2 } },
  { type:"slot", key:"sl11-fall-2", label:"scrapbook pin", shapeClass:"sbk-border", pin:true, rotation: 4, style:{ top:400, left:540, width:360, height:360, zIndex: 3 } },
  { type:"slot", key:"sl11-fall-3", label:"scrapbook arch", shapeClass:"sbk-arch", rotation: -2, style:{ top:800, left:500, width:380, height:460, zIndex: 4 } },
  { type:"slot", key:"sl11-fall-4", label:"scrapbook circle", shapeClass:"sbk-circle", rotation: 0, style:{ top:860, left:120, width:340, height:340, zIndex: 1 } },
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"1px solid rgba(0,0,0,0.1)", color:"#333", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      {tape && <div className={`sbk-tape sbk-tape-${tape}`} />}
      {pin && <div className="sbk-pin" />}

      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="sbk-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(0,0,0,0.1)", borderTopColor:"#333", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="sbk-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="sbk-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="sbk-slot-plus">+</span><span className="sbk-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(0,0,0,0.1)", borderTopColor:"#333", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#333", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ccc", boxShadow:"0 4px 12px rgba(0,0,0,0.15)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#333", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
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
            <span style={{ color: "#333", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.8 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#333"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#333", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #ccc", background:"transparent", color: "#333", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        className="sbk-qr-frame"
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(0,0,0,0.03)", border: connected ? "2px solid #3a4034" : "2px dashed #999", transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Caveat',cursive", fontWeight: 700, fontSize: 32, color: "#c46d5e", transform:"rotate(-3deg)" }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#3a4034", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#3a4034", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#3a4034", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#728461", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className="sbk-qr-frame"
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: url ? "transparent" : "rgba(0,0,0,0.03)", border: url ? "none" : "1px solid #dcdcdc", borderRadius: 0, transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#3a4034" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:400, color: "#ccc", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#728461", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
            <span style={{ fontSize: 16, color: "#333", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#333", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#333", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#333", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height || "auto", rotation: el.rotation || 0, zIndex: el.style.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  if (el.type === "static") return <StaticBlock key={el.key} style={el.style} className={el.className}>{el.content}</StaticBlock>;
  return null;
}

function StorybookLayersTemplate({ 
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
            : <span style={{ fontSize:11, color:"#999", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #ddd", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

StorybookLayersTemplate.PAGE_COUNT = STORYBOOK_LAYERS_PAGE_COUNT;
StorybookLayersTemplate.PAGES = PAGES;
StorybookLayersTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default StorybookLayersTemplate;