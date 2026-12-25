import { useState } from "react";
import "./TheChefsTableTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_CHEFS_TABLE_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#1a1a1a", border:"1px solid #333", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.8)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#888", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#0c0c0c", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#c48b64" : "transparent", border:"1px solid #444", color: ts.fontWeight==="700" ? "#0c0c0c" : "#fff", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#c48b64" : "transparent", border:"1px solid #444", color: ts.fontStyle==="italic" ? "#0c0c0c" : "#fff", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#444" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#0c0c0c", border:"1px solid #444", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","42","48","64","84","100","120","140","160","200"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#444" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#c48b64" : "transparent", border:"1px solid #444", color: (ts.textAlign||"left")===a ? "#0c0c0c":"#fff", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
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

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"tct1-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct1-hero", label:"full page cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct1-fade", className:"tct-grad-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct1-sub", defaultText:"VOL. 01 — THE TASTING MENU", className:"tct-sub-center", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tct1-title", defaultText:"The Chef's Table", className:"tct-title-center", style:{ top:1020, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tct1-hand", defaultText:"An exclusive experience.", className:"tct-handwritten-center", style:{ top:1180, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 2 — The Philosophy
  [
    { type:"static", key:"tct2-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct2-hero", label:"full page chef or prep shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct2-fade", className:"tct-grad-left", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct2-sub", defaultText:"THE PHILOSOPHY", className:"tct-sub", style:{ top:160, left:100, width:400, zIndex:4 } },
    { type:"text", key:"tct2-heading", defaultText:"Respect the ingredients.", className:"tct-heading", style:{ top:200, left:100, width:450, zIndex:4 } },
    { type:"text", key:"tct2-caption", defaultText:"We believe that the best food doesn't need to be complicated, it just needs to be honest. We source from local farmers, foragers, and fishermen who care as much as we do. When you start with perfect ingredients, the chef's only job is not to mess them up.", className:"tct-caption", style:{ top:360, left:100, width:400, zIndex:4 } },
  ],
  // PAGE 3 — Amuse-Bouche
  [
    { type:"static", key:"tct3-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct3-hero", label:"full page macro food shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct3-fade", className:"tct-grad-top", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct3-sub", defaultText:"CHAPTER I", className:"tct-sub-center", style:{ top:100, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tct3-heading", defaultText:"Amuse-Bouche", className:"tct-title-center", style:{ top:140, left:0, width:1000, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 4 — First Course
  [
    { type:"static", key:"tct4-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct4-hero", label:"full page dish", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct4-fade", className:"tct-wash-dark", style:{ zIndex:2 }, content:"" },
    
    { type:"static", key:"tct4-glass", className:"tct-glass-menu", style:{ top:260, left:200, width:600, height:800 }, content:"" },
    
    { type:"text", key:"tct4-heading", defaultText:"First Course", className:"tct-heading-center tct-heading-copper", style:{ top:340, left:250, width:500, zIndex:4 } },
    { type:"static", key:"tct4-line", className:"tct-fine-line", style:{ top:440, left:300, width:400, height:1, zIndex:4 }, content:"" },
    
    { type:"text", key:"tct4-item1", defaultText:"HOKKAIDO SCALLOP CRUDO", className:"tct-menu-item", style:{ top:520, left:250, width:500, zIndex:4, textAlign:"center" } },
    { type:"text", key:"tct4-desc1", defaultText:"White ponzu, finger lime, daikon, shiso oil", className:"tct-menu-desc", style:{ top:550, left:250, width:500, zIndex:4, textAlign:"center" } },
    
    { type:"text", key:"tct4-item2", defaultText:"WAGYU TARTARE", className:"tct-menu-item", style:{ top:640, left:250, width:500, zIndex:4, textAlign:"center" } },
    { type:"text", key:"tct4-desc2", defaultText:"Cured egg yolk, black truffle shavings, brioche toast", className:"tct-menu-desc", style:{ top:670, left:250, width:500, zIndex:4, textAlign:"center" } },
    
    { type:"text", key:"tct4-item3", defaultText:"SMOKED BEETROOT", className:"tct-menu-item", style:{ top:760, left:250, width:500, zIndex:4, textAlign:"center" } },
    { type:"text", key:"tct4-desc3", defaultText:"Goat cheese mousse, pistachio hazelnut crumble", className:"tct-menu-desc", style:{ top:790, left:250, width:500, zIndex:4, textAlign:"center" } },
  ],
  // PAGE 5 — The Pairing
  [
    { type:"static", key:"tct5-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct5-hero", label:"full page wine pour", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct5-fade", className:"tct-grad-right", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct5-sub", defaultText:"THE PAIRING", className:"tct-sub", style:{ top:1000, left:500, width:400, zIndex:4, textAlign:"right" } },
    { type:"text", key:"tct5-heading", defaultText:"A perfect balance.", className:"tct-heading", style:{ top:1040, left:500, width:400, zIndex:4, textAlign:"right" } },
  ],
  // PAGE 6 — The Main Event
  [
    { type:"static", key:"tct6-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct6-hero", label:"full page main course", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct6-fade", className:"tct-grad-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct6-sub", defaultText:"CHAPTER II", className:"tct-sub-center", style:{ top:1040, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tct6-heading", defaultText:"The Main Event", className:"tct-title-center", style:{ top:1080, left:0, width:1000, zIndex:4, fontSize: 90 } },
  ],
  // PAGE 7 — Behind the Line
  [
    { type:"static", key:"tct7-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct7-hero", label:"full page kitchen action", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct7-fade", className:"tct-grad-left", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct7-sub", defaultText:"BEHIND THE LINE", className:"tct-sub", style:{ top:600, left:100, width:400, zIndex:4 } },
    { type:"text", key:"tct7-heading", defaultText:"The heat of the kitchen.", className:"tct-heading", style:{ top:640, left:100, width:450, zIndex:4 } },
    { type:"text", key:"tct7-caption", defaultText:"Precision, timing, and controlled chaos. Every plate that leaves the pass is a culmination of hours of meticulous preparation.", className:"tct-caption", style:{ top:760, left:100, width:350, zIndex:4 } },
  ],
  // PAGE 8 — The Details
  [
    { type:"static", key:"tct8-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct8-hero", label:"full page detail shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct8-fade", className:"tct-wash-dark", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct8-heading", defaultText:"“Perfection is not just about control. It’s also about letting go.”", className:"tct-title-center tct-title-copper", style:{ top:500, left:100, width:800, zIndex:4, fontSize: 72, fontStyle:"italic", textTransform:"none", letterSpacing:"normal" } },
  ],
  // PAGE 9 — Dessert
  [
    { type:"static", key:"tct9-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct9-hero", label:"full page dessert", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct9-fade", className:"tct-grad-top", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct9-sub", defaultText:"CHAPTER III", className:"tct-sub-center", style:{ top:100, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tct9-heading", defaultText:"Dessert", className:"tct-title-center", style:{ top:140, left:0, width:1000, zIndex:4, fontSize: 84 } },
  ],
  // PAGE 10 — Digestif
  [
    { type:"static", key:"tct10-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct10-hero", label:"full page espresso or drink", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct10-fade", className:"tct-grad-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tct10-heading", defaultText:"Digestif.", className:"tct-heading-center tct-heading-copper", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 11 — Scan & Tap (Background slot injected here)
  [
    { type:"static", key:"tct11-bg-solid", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tct11-bg-photo", label:"restaurant background photo", isBackground: true, imageOpacity:0.6, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct11-fade", className:"tct-wash-dark", style:{ zIndex: 2 }, content:"" }, 
    
    { type:"text", key:"tct11-eyebrow", defaultText:"THE DIGITAL MENU", className:"tct-sub-center", style:{ top:240, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tct11-heading", defaultText:"Scan & Tap", className:"tct-title-center", style:{ top:280, left:0, width:1000, zIndex: 10, fontSize: 90 } },
    { type:"text", key:"tct11-body", defaultText:"Scan to reserve a table at the Chef's counter, or tap the NFC tag below to view the full seasonal menu and wine pairings.", className:"tct-caption-center", style:{ top:400, left:250, width:500, zIndex: 10 } },
    
    { type:"qr", key:"tct11-qr1", label:"paste reservations link", shapeClass:"tct-qr-frame", style:{ top:560, left:220, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tct11-qr1-label", defaultText:"RESERVE A TABLE", className:"tct-sub-center", style:{ top:825, left:220, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tct11-qr2", label:"paste menu link", shapeClass:"tct-qr-frame", style:{ top:560, left:540, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tct11-qr2-label", defaultText:"VIEW THE MENU", className:"tct-sub-center", style:{ top:825, left:540, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tct11-nfc", shapeClass:"tct-qr-frame", shape:"circle", label:"paste NFC link", style:{ top:960, left:380, width:240, height:240, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"tct11-nfc-label", defaultText:"Tap for the seasonal menu", className:"tct-handwritten-center", style:{ top:1240, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tct12-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tct12-hero", label:"full page photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tct12-fade", className:"tct-wash-dark", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tct12-title", defaultText:"The Chef's Table", className:"tct-title-center", style:{ top:600, left:0, width:1000, zIndex:4, fontSize: 90 } },
    { type:"text", key:"tct12-sub", defaultText:"VOL. 01 — THE TASTING MENU", className:"tct-sub-center", style:{ top:700, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tct11-fall-bg", className:"tct-bg-truffle", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tct11-fall-heading", defaultText:"The Epilogue", className:"tct-title-center", style:{ top:140, left:0, width:1000, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"tct11-fall-sub", defaultText:"UNSEEN INGREDIENTS & RAW CUTS", className:"tct-sub-center", style:{ top:260, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"tct11-fall-1", label:"kitchen wide", style:{ top:360, left:80, width:840, height:460, zIndex: 1 } },
  { type:"slot", key:"tct11-fall-2", label:"ingredient detail", style:{ top:860, left:80, width:400, height:400, zIndex: 2 } },
  { type:"slot", key:"tct11-fall-3", label:"plating close-up", style:{ top:860, left:520, width:400, height:400, zIndex: 3 } },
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

  const btnStyle = { background:"rgba(0,0,0,0.85)", border:"1px solid rgba(255,255,255,0.2)", color:"#c48b64", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#0c0c0c" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tct-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#c48b64", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tct-slot-label" style={{ marginTop:8, color:"#c48b64" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tct-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tct-slot-plus">+</span><span className="tct-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(12,12,12,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#c48b64", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#c48b64", fontSize:12, fontFamily:"'Montserrat',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(12,12,12,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #333", boxShadow:"0 4px 12px rgba(0,0,0,0.8)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#c48b64", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:16, background:"rgba(255,255,255,0.2)", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:16, background:"rgba(255,255,255,0.2)", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(12,12,12,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#c48b64", fontSize:11, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#c48b64"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #c48b64", background: "#c48b64", color: "#0c0c0c", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #666", background:"transparent", color: "#fff", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #0c0c0c" : "2px dashed #666", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#0c0c0c" : "#fff", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#0c0c0c", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#0c0c0c", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#0c0c0c", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "2px dashed #666", borderRadius: 4, transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#0c0c0c" size="100%" bgColor="#ffffff" />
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(12,12,12,0.95)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.5)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#c48b64", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#c48b64", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(12,12,12,0.95)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.5)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#c48b64", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#c48b64", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Edit BG</span>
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
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shapeClass={el.shapeClass} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "text") {
    const box = { x: el.style?.left, y: el.style?.top, width: el.style?.width, height: el.style?.height || "auto", zIndex: el.style?.zIndex || 15 };
    return (
      <DraggableText key={el.key} fieldKey={el.key} box={box} editable={editable} defaultText={el.defaultText} className={el.className} textValues={textValues} textStyles={textStyles} onTextChange={onTextChange} isSelected={selectedField === el.key} onSelect={() => setSelectedField(el.key)} onFocusField={() => setSelectedField(el.key)} />
    );
  }

  return null;
}

function TheChefsTableTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#0c0c0c", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#fff", fontFamily:"'Montserrat',sans-serif", background:"rgba(12,12,12,0.9)", border:"1px solid rgba(255,255,255,0.2)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheChefsTableTemplate.PAGE_COUNT = THE_CHEFS_TABLE_PAGE_COUNT;
TheChefsTableTemplate.PAGES = PAGES;
TheChefsTableTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheChefsTableTemplate;