import { useState } from "react";
import "./GoldenHourTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

const DESIGN_WIDTH = 1000;
const DESIGN_HEIGHT = 1414;
export const GOLDEN_HOUR_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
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
        style={{ background: ts.fontWeight==="700" ? "#33281e" : "transparent", border:"1px solid #ccc", color: ts.fontWeight==="700" ? "#fff" : "#33281e", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#33281e" : "transparent", border:"1px solid #ccc", color: ts.fontStyle==="italic" ? "#fff" : "#33281e", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","42","48","64","84","100","120","140","160","200"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#33281e" : "transparent", border:"1px solid #ccc", color: (ts.textAlign||"left")===a ? "#fff":"#33281e", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#33281e", border:"1px solid #ccc" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#33281e"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  [
    { type:"static", key:"tgh1-bg", className:"tgh-bg-espresso", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tgh1-hero", label:"full page cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct1-fade", className:"tgh-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tgh1-sub", defaultText:"VOL. 01 — TRAVEL DIARY", className:"tgh-sub-center tgh-sub-light", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tgh1-title", defaultText:"Golden Hour", className:"tgh-title-center tgh-title-light", style:{ top:1000, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tgh1-hand", defaultText:"Chasing the sun.", className:"tgh-handwritten-center", style:{ top:1160, left:0, width:1000, zIndex:4, color:"#f4efe6" } },
  ],
  [
    { type:"static", key:"tgh2-bg", className:"tgh-bg-sand", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tgh2-sub", defaultText:"EDITOR'S NOTE", className:"tgh-sub", style:{ top:140, left:100, width:400, zIndex:4 } },
    { type:"text", key:"tgh2-heading", defaultText:"A summer to remember.", className:"tgh-heading", style:{ top:180, left:100, width:400, zIndex:4 } },
    { type:"text", key:"tgh2-caption", defaultText:"Some places stay with you long after you’ve unpacked your bags. The smell of salt water, the warmth of the cobblestones, the taste of wine at twilight. This is a collection of those fleeting, perfect moments.", className:"tgh-caption", style:{ top:360, left:100, width:350, zIndex:4 } },
    { type:"slot", key:"tgh2-hero", label:"travel portrait", shapeClass:"tgh-polaroid", rotation: 4, style:{ top:160, left:500, width:420, height:500, zIndex: 1 } },
  ],
  [
    { type:"static", key:"tgh3-bg", className:"tgh-bg-sand", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tgh3-hero", label:"wide landscape", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tgh3-fade", className:"tgh-fade-top", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tgh3-sub", defaultText:"THE DESTINATION", className:"tgh-sub-center", style:{ top:100, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tgh3-heading", defaultText:"Mediterranean Dreams", className:"tgh-title-center tgh-title-light", style:{ top:140, left:0, width:1000, zIndex:4, fontSize: 84 } },
  ],
  [
    { type:"static", key:"tgh4-bg", className:"tgh-bg-terracotta", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tgh4-hand", defaultText:"The little things.", className:"tgh-handwritten-center", style:{ top:120, left:0, width:1000, zIndex:4, color:"#33281e" } },
    { type:"slot", key:"tgh4-p1", label:"detail 1", shapeClass:"tgh-polaroid", rotation: -6, style:{ top:260, left:80, width:400, height:460, zIndex: 1 } },
    { type:"slot", key:"tgh4-p2", label:"detail 2", shapeClass:"tgh-polaroid", rotation: 5, style:{ top:440, left:500, width:420, height:480, zIndex: 2 } },
    { type:"slot", key:"tgh4-p3", label:"detail 3", shapeClass:"tgh-polaroid", rotation: -3, style:{ top:800, left:150, width:400, height:460, zIndex: 3 } },
  ],
  [
    { type:"static", key:"tgh5-bg", className:"tgh-bg-sand", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tgh5-heading", defaultText:"SUN-DRENCHED", className:"tgh-title", style:{ top:100, left:80, width:840, zIndex:4, fontSize: 90 } },
    { type:"slot", key:"tgh5-g1", label:"look 1", shapeClass:"tgh-fine-border", style:{ top:240, left:80, width:260, height:400, zIndex: 1 } },
    { type:"slot", key:"tgh5-g2", label:"look 2", shapeClass:"tgh-fine-border", style:{ top:240, left:360, width:260, height:400, zIndex: 1 } },
    { type:"slot", key:"tgh5-g3", label:"look 3", shapeClass:"tgh-fine-border", style:{ top:660, left:80, width:260, height:400, zIndex: 1 } },
    { type:"slot", key:"tgh5-g4", label:"look 4", shapeClass:"tgh-fine-border", style:{ top:660, left:360, width:260, height:400, zIndex: 1 } },
    { type:"slot", key:"tgh5-g5", label:"hero look", shapeClass:"tgh-thick-border", style:{ top:240, left:640, width:280, height:820, zIndex: 2 } },
  ],
  [
    { type:"static", key:"tgh6-bg", className:"tgh-bg-linen", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tgh6-quote", defaultText:"“We travel not to escape life, but for life not to escape us.”", className:"tgh-title-center", style:{ top:360, left:100, width:800, zIndex:4, fontSize: 72, textTransform:"none", letterSpacing:"normal" } },
    { type:"slot", key:"tgh6-hero", label:"quiet moment", shapeClass:"tgh-arch", style:{ top:800, left:300, width:400, height:533, zIndex: 1 } },
  ],
  [
    { type:"static", key:"tgh7-bg", className:"tgh-bg-sand", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tgh7-left", label:"tall portrait", style:{ top:0, left:0, width:480, height:1414, zIndex: 1 } },
    { type:"slot", key:"tgh7-right", label:"tall landscape", style:{ top:0, left:520, width:480, height:1414, zIndex: 1 } },
    { type:"text", key:"tgh7-caption", defaultText:"LOST IN THE VILLA", className:"tgh-sub-center", style:{ top:660, left:0, width:1000, zIndex:4, background:"#f4efe6", padding:"20px 0" } },
  ],
  [
    { type:"static", key:"tgh8-bg", className:"tgh-bg-sand", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tgh8-circle", label:"center focus", shapeClass:"tgh-circle", style:{ top:160, left:150, width:700, height:700, zIndex: 1 } },
    { type:"text", key:"tgh8-heading", defaultText:"The Golden Hour", className:"tgh-heading-center", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tgh8-caption", defaultText:"That perfect sliver of time when everything looks like magic.", className:"tgh-caption-center", style:{ top:1040, left:250, width:500, zIndex:4 } },
  ],
  [
    { type:"static", key:"tgh9-bg", className:"tgh-bg-terracotta", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tgh9-top", label:"wide horizontal", style:{ top:0, left:0, width:1000, height:666, zIndex: 1 } },
    { type:"text", key:"tgh9-heading", defaultText:"Out of Office.", className:"tgh-title-center", style:{ top:900, left:0, width:1000, zIndex:4, color:"#f4efe6" } },
  ],
  [
    { type:"static", key:"tgh10-bg", className:"tgh-bg-espresso", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tgh10-hero", label:"evening or sunset shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tgh10-fade", className:"tgh-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tgh10-hand", defaultText:"Until next time.", className:"tgh-handwritten-center", style:{ top:1160, left:0, width:1000, zIndex:4, color:"#f4efe6" } },
  ],
  [
    { type:"static", key:"tgh11-bg-solid", className:"tgh-bg-sand", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tgh11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.6, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"static", key:"tgh11-fade", style:{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(51,40,30,0.8) 0%, rgba(51,40,30,0.2) 100%)", zIndex: 2 }, content:"" }, 
    
    { type:"text", key:"tgh11-eyebrow", defaultText:"DIGITAL KEEPSAKES", className:"tgh-sub-center", style:{ top:200, left:0, width:1000, zIndex: 10, color:"#e5d3b3" } },
    { type:"text", key:"tgh11-heading", defaultText:"Scan & Tap", className:"tgh-title-center tgh-title-light", style:{ top:240, left:0, width:1000, zIndex: 10, fontSize: 90 } },
    { type:"text", key:"tgh11-body", defaultText:"Scan to watch the travel reel, or tap the NFC tag below to view the full camera roll.", className:"tgh-caption-center", style:{ top:360, left:250, width:500, zIndex: 10, color:"#f4efe6" } },
    
    { type:"qr", key:"tgh11-qr1", label:"paste video link", shapeClass:"tgh-qr-frame", style:{ top:500, left:220, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tgh11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"tgh-sub-center tgh-sub-light", style:{ top:765, left:220, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tgh11-qr2", label:"paste gallery link", shapeClass:"tgh-qr-frame", style:{ top:500, left:540, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tgh11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"tgh-sub-center tgh-sub-light", style:{ top:765, left:540, width:240, zIndex: 10 } },
    
    // Added shape="circle" explicitly so the QRSlot recognizes it as the NFC circle!
    { type:"qr", key:"tgh11-nfc", shape:"circle", shapeClass:"tgh-qr-frame", label:"paste NFC link", style:{ top:880, left:380, width:240, height:240, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"tgh11-nfc-label", defaultText:"Tap to unlock the gallery", className:"tgh-handwritten-center", style:{ top:1160, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10, color:"#f4efe6" } },
  ],
  [
    { type:"static", key:"tgh12-bg", className:"tgh-bg-sand", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tgh12-hero", label:"center portrait", shapeClass:"tgh-thick-border", style:{ top:260, left:250, width:500, height:650, zIndex: 1 } },
    { type:"text", key:"tgh12-title", defaultText:"Golden Hour", className:"tgh-title-center", style:{ top:1020, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tgh12-sub", defaultText:"VOL. 01 — TRAVEL DIARY", className:"tgh-sub-center", style:{ top:1120, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tgh11-fall-bg", className:"tgh-bg-sand", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tgh11-fall-heading", defaultText:"Travel Diary.", className:"tgh-title", style:{ top:120, left:80, width:840, zIndex: 5, fontSize: 80 } },
  { type:"text", key:"tgh11-fall-sub", defaultText:"UNSEEN MOMENTS & OUTTAKES", className:"tgh-sub", style:{ top:220, left:80, width:840, zIndex: 5 } },

  { type:"slot", key:"tgh11-fall-1", label:"main memory", shapeClass:"tgh-polaroid", rotation: -4, style:{ top:340, left:100, width:460, height:520, zIndex: 3 } },
  { type:"slot", key:"tgh11-fall-2", label:"scenic arch", shapeClass:"tgh-arch", style:{ top:300, left:600, width:320, height:480, zIndex: 2 } },
  { type:"slot", key:"tgh11-fall-3", label:"thick border detail", shapeClass:"tgh-thick-border", style:{ top:840, left:460, width:460, height:380, zIndex: 4 } },
  { type:"text", key:"tgh11-fall-hand", defaultText:"wish you were here", className:"tgh-handwritten-center", style:{ top:1200, left:100, width:300, zIndex: 5, color:"#33281e", transform: "rotate(-5deg)" } }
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"1px solid rgba(0,0,0,0.1)", color:"#33281e", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#f4efe6", borderRadius: shapeClass.includes("circle") ? "50%" : shapeClass.includes("arch") ? "500px 500px 0 0" : "0" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tgh-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(156,106,75,0.2)", borderTopColor:"#9c6a4b", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tgh-slot-label" style={{ marginTop:8, color:"#9c6a4b" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tgh-slot-label" style={{ color:"#e64833", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tgh-slot-plus">+</span><span className="tgh-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(244,239,230,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(156,106,75,0.2)", borderTopColor:"#9c6a4b", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#9c6a4b", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ddd", boxShadow:"0 4px 12px rgba(0,0,0,0.1)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#33281e", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(244,239,230,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#33281e", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#9c6a4b"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#9c6a4b", color: "#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #888", background:"transparent", color: "#33281e", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
  
  // Checking for circle logic using standard prop OR CSS class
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(0,0,0,0.03)", border: connected ? "2px solid #33281e" : "2px dashed #9c6a4b", transition: "all 0.2s" }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: "#33281e", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#33281e", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#33281e", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#33281e", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#9c6a4b", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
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
        // ── Whitespace: expanded to 100% with very minimal padding to accommodate standard border-radius ──
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#33281e" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(156,106,75,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(156,106,75,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(244,239,230,0.95)", border: "1px solid rgba(0,0,0,0.1)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#9c6a4b", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#9c6a4b", fontWeight: 700, fontFamily:"'DM Sans', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(244,239,230,0.95)", border: "1px solid rgba(0,0,0,0.1)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#9c6a4b", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#9c6a4b", fontWeight: 700, fontFamily:"'DM Sans', sans-serif" }}>Edit BG</span>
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
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} textStyles={textStyles} onLinkClick={onLinkClick} editable={editable} shapeClass={el.shapeClass} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style?.left, y: el.style?.top, width: el.style?.width, height: el.style?.height || "auto", zIndex: el.style?.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function GoldenHourTemplate({ 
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
    <div style={{ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, position: "relative", backgroundColor: "#f4efe6", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#33281e", fontFamily:"'DM Sans',sans-serif", background:"rgba(244,239,230,0.9)", border:"1px solid #ccc", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

GoldenHourTemplate.PAGE_COUNT = GOLDEN_HOUR_PAGE_COUNT;
GoldenHourTemplate.PAGES = PAGES;
GoldenHourTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default GoldenHourTemplate;