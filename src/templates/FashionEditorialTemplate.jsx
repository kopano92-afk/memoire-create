import { useState } from "react";
import "./FashionEditorialTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const FASHION_EDITORIAL_PAGE_COUNT = 12;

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
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fff", border:"1px solid #ddd", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 16px rgba(0,0,0,0.1)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#888", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#111" : "transparent", border:"1px solid #ccc", color: ts.fontWeight==="700" ? "#fff" : "#111", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#111" : "transparent", border:"1px solid #ccc", color: ts.fontStyle==="italic" ? "#fff" : "#111", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#f9f9f9", border:"1px solid #ccc", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["9","10","12","14","16","18","24","32","42","48","64","84","100","140","200"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#111" : "transparent", border:"1px solid #ccc", color: (ts.textAlign||"left")===a ? "#fff":"#111", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ccc" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#111", border:"1px solid #ccc" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#111"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"fe1-bg", className:"fe-bg-black", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"fe1-hero", label:"cover portrait, full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"fe1-fade", className:"fe-fade-top", style:{ zIndex:2 }, content:"" },
    { type:"static", key:"fe1-fade-bot", className:"fe-fade-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"fe1-issue", defaultText:"ISSUE NO. 12", className:"fe-sub fe-sub-light", style:{ top:80, left:80, width:400, zIndex:4 } },
    { type:"text", key:"fe1-month", defaultText:"OCTOBER 2026", className:"fe-sub fe-sub-light", style:{ top:80, left:520, width:400, zIndex:4, textAlign: "right" } },
    { type:"text", key:"fe1-title", defaultText:"VANGUARD", className:"fe-title fe-title-light", style:{ top:140, left:0, width:1000, zIndex:4, textAlign: "center" } },
    
    { type:"static", key:"fe1-barcode", className:"fe-barcode-light", style:{ top:1200, left:80, width:100, height:40, zIndex:4 }, content:"" },
    { type:"text", key:"fe1-barcode-text", defaultText:"ISSN 1234-5678", className:"fe-sub fe-sub-light", style:{ top:1250, left:80, width:100, fontSize: 9, textAlign:"center", letterSpacing: "0.1em", zIndex:4 } },
    
    { type:"text", key:"fe1-feature", defaultText:"THE NEW SILHOUETTE", className:"fe-sub fe-sub-light", style:{ top:1220, left:520, width:400, zIndex:4, textAlign: "right", fontSize: 14 } },
  ],
  // PAGE 2 — Editor's Note (Minimalist)
  [
    { type:"static", key:"fe2-bg", className:"fe-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"fe2-hero", label:"editorial portrait", style:{ top:0, left:0, width:480, height:1414, zIndex: 1 } },
    
    { type:"text", key:"fe2-sub", defaultText:"LETTER FROM THE EDITOR", className:"fe-sub", style:{ top:200, left:560, width:360, zIndex:4 } },
    { type:"text", key:"fe2-heading", defaultText:"Redefining the Rules.", className:"fe-heading", style:{ top:240, left:560, width:380, zIndex:4, fontSize: 56 } },
    { type:"static", key:"fe2-rule", className:"fe-rule-dark", style:{ top:440, left:560, width:360, height:1, zIndex:4 }, content:"" },
    
    { type:"text", key:"fe2-body", defaultText:"Fashion is no longer about prescribing a uniform. It is about offering a language. \n\nIn this issue, we explore the stark contrasts between structure and fluidity, darkness and light, tradition and rebellion. The designers featured here are not just making clothes; they are shaping modern identity. \n\nWe strip away the excess to focus purely on form. Welcome to the new vanguard.", className:"fe-body", style:{ top:500, left:560, width:360, zIndex:4 } },
  ],
  // PAGE 3 — Index
  [
    { type:"static", key:"fe3-bg", className:"fe-bg-stone", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"fe3-bg-num", defaultText:"03", className:"fe-number", style:{ top:80, left:80, width:300, zIndex:1 } },
    { type:"text", key:"fe3-heading", defaultText:"Index.", className:"fe-title", style:{ top:160, left:80, width:800, zIndex:4, fontSize: 100 } },
    { type:"slot", key:"fe3-p1", label:"index visual", style:{ top:400, left:80, width:300, height:400, zIndex: 2 } },
    { type:"slot", key:"fe3-p2", label:"index visual", style:{ top:840, left:300, width:260, height:360, zIndex: 2 } },
    { type:"text", key:"fe3-i1", defaultText:"04 — THE CAMPAIGN\n06 — IN FOCUS\n08 — STREET STYLE\n09 — THE ICON\n10 — MOOD", className:"fe-sub", style:{ top:400, left:460, width:400, zIndex:4, lineHeight: 3.5, fontSize: 12 } },
  ],
  // PAGE 4 — The Campaign
  [
    { type:"static", key:"fe4-bg", className:"fe-bg-black", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"fe4-hero", label:"campaign wide shot", style:{ top:0, left:300, width:700, height:1414, zIndex: 1 } },
    { type:"static", key:"fe4-fade", className:"fe-fade-left", style:{ position: "absolute", top: 0, left: 300, width: "40%", height: "100%", background: "linear-gradient(to right, rgba(17,17,17,1) 0%, rgba(17,17,17,0) 100%)", zIndex:2 }, content:"" },
    
    { type:"text", key:"fe4-title", defaultText:"THE\nCAMPAIGN", className:"fe-title fe-title-light", style:{ top:400, left:80, width:600, zIndex:4, fontSize: 120 } },
    { type:"text", key:"fe4-sub", defaultText:"FALL / WINTER", className:"fe-sub fe-sub-light", style:{ top:660, left:80, width:400, zIndex:4 } },
  ],
  // PAGE 5 — Minimalist Spread
  [
    { type:"static", key:"fe5-bg", className:"fe-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"fe5-hero", label:"full bleed editorial", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"fe5-fade", className:"fe-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"fe5-heading", defaultText:"Modern Structure.", className:"fe-heading fe-heading-light", style:{ top:1160, left:0, width:1000, zIndex:4, textAlign:"center" } },
  ],
  // PAGE 6 — In Focus
  [
    { type:"static", key:"fe6-bg", className:"fe-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"fe6-p1", label:"main look", style:{ top:100, left:100, width:500, height:700, zIndex: 1 } },
    { type:"slot", key:"fe6-p2", label:"detail shot", style:{ top:500, left:460, width:440, height:600, zIndex: 2 } },
    { type:"text", key:"fe6-sub", defaultText:"IN FOCUS", className:"fe-sub", style:{ top:1180, left:100, width:400, zIndex:4 } },
  ],
  // PAGE 7 — Massive Quote
  [
    { type:"static", key:"fe7-bg", className:"fe-bg-stone", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"fe7-quote", defaultText:"“Wear less. Mean it more.”", className:"fe-quote", style:{ top:560, left:100, width:800, zIndex:4, textAlign:"center", fontSize: 64 } },
    { type:"text", key:"fe7-author", defaultText:"THE HOUSE RULE", className:"fe-sub", style:{ top:760, left:0, width:1000, zIndex:4, textAlign:"center" } },
  ],
  // PAGE 8 — Street Style
  [
    { type:"static", key:"fe8-bg", className:"fe-bg-white", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"fe8-heading", defaultText:"Street Style", className:"fe-heading", style:{ top:100, left:80, width:800, zIndex:4 } },
    { type:"slot", key:"fe8-p1", label:"look 1", style:{ top:260, left:80, width:260, height:380, zIndex: 1 } },
    { type:"slot", key:"fe8-p2", label:"look 2", style:{ top:260, left:370, width:260, height:380, zIndex: 1 } },
    { type:"slot", key:"fe8-p3", label:"look 3", style:{ top:260, left:660, width:260, height:380, zIndex: 1 } },
    { type:"slot", key:"fe8-wide", label:"wide street shot", style:{ top:700, left:80, width:840, height:500, zIndex: 1 } },
  ],
  // PAGE 9 — The Feature
  [
    { type:"static", key:"fe9-bg", className:"fe-bg-crimson", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"fe9-title", defaultText:"ICON", className:"fe-title fe-title-light", style:{ top:160, left:80, width:800, zIndex:4, fontSize: 180, letterSpacing: "8px" } },
    { type:"slot", key:"fe9-hero", label:"feature portrait", style:{ top:440, left:250, width:670, height:800, zIndex: 1 } },
    { type:"text", key:"fe9-body", defaultText:"A masterclass in effortless drama.", className:"fe-sub fe-sub-light", style:{ top:440, left:80, width:140, zIndex:4, lineHeight: 1.8 } },
  ],
  // PAGE 10 — Mood
  [
    { type:"static", key:"fe10-bg", className:"fe-bg-black", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"fe10-hero", label:"mood shot", style:{ top:300, left:200, width:600, height:733, zIndex: 1 } },
    { type:"text", key:"fe10-sub", defaultText:"MOOD", className:"fe-sub fe-sub-light", style:{ top:1100, left:0, width:1000, zIndex:4, textAlign:"center" } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"fe11-bg-solid", className:"fe-bg-stone", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot-locked", key:"fe11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity: 0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"fe11-eyebrow", defaultText:"DIGITAL ARCHIVE", className:"fe-sub", style:{ top:200, left:0, width:1000, zIndex: 10, textAlign:"center" } },
    { type:"text", key:"fe11-heading", defaultText:"Scan & Tap", className:"fe-title", style:{ top:240, left:0, width:1000, zIndex: 10, fontSize: 100, textAlign:"center" } },
    { type:"text", key:"fe11-body", defaultText:"Scan to watch the behind-the-scenes film, or tap the NFC tag below to view the entire digital editorial.", className:"fe-body", style:{ top:380, left:250, width:500, zIndex: 10, textAlign:"center" } },
    
    { type:"qr", key:"fe11-qr1", label:"paste video link", shapeClass:"fe-qr-frame", style:{ top:520, left:220, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"fe11-qr1-label", defaultText:"SCAN FOR FILM", className:"fe-sub", style:{ top:785, left:220, width:240, zIndex: 10, textAlign:"center" } },
    
    { type:"qr", key:"fe11-qr2", label:"paste gallery link", shapeClass:"fe-qr-frame", style:{ top:520, left:540, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"fe11-qr2-label", defaultText:"SCAN FOR GALLERY", className:"fe-sub", style:{ top:785, left:540, width:240, zIndex: 10, textAlign:"center" } },
    
    { type:"qr", key:"fe11-nfc", shapeClass:"fe-qr-frame", shape:"circle", label:"paste NFC link", style:{ top:900, left:380, width:240, height:240, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"fe11-nfc-label", defaultText:"Tap to unlock the digital issue", className:"fe-body", style:{ top:1180, left:100, width:800, textAlign:"center", fontStyle:"italic", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"fe12-bg", className:"fe-bg-black", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"fe12-hero", label:"closing full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"fe12-fade", className:"fe-fade-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"fe12-title", defaultText:"VANGUARD", className:"fe-title fe-title-light", style:{ top:1040, left:0, width:1000, zIndex:4, fontSize: 64, textAlign:"center" } },
    
    { type:"static", key:"fe12-barcode", className:"fe-barcode-light", style:{ top:1200, left:80, width:100, height:40, zIndex:4 }, content:"" },
    { type:"text", key:"fe12-barcode-text", defaultText:"ISSN 1234-5678", className:"fe-sub fe-sub-light", style:{ top:1250, left:80, width:100, fontSize: 9, textAlign:"center", letterSpacing: "0.1em", zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"fe11-fall-bg", className:"fe-bg-stone", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"fe11-fall-heading", defaultText:"The Archive.", className:"fe-title", style:{ top:100, left:80, width:840, zIndex: 5, fontSize: 80, textAlign: "left" } },
  { type:"text", key:"fe11-fall-sub", defaultText:"UNSEEN LOOKS & OUTTAKES", className:"fe-sub", style:{ top:200, left:80, width:840, zIndex: 5, textAlign: "left" } },
  
  { type:"slot", key:"fe11-fall-1", label:"archive hero", style:{ top:300, left:80, width:560, height:720, zIndex: 1 } },
  { type:"slot", key:"fe11-fall-2", label:"archive detail", style:{ top:300, left:680, width:240, height:340, zIndex: 2 } },
  { type:"slot", key:"fe11-fall-3", label:"archive candid", style:{ top:680, left:680, width:240, height:340, zIndex: 2 } },
  
  { type:"text", key:"fe11-fall-body", defaultText:"Fashion is an ongoing dialogue. These captured moments represent the raw, unedited narrative of our latest collection.", className:"fe-body", style:{ top:1080, left:80, width:500, zIndex: 5 } }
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"1px solid rgba(0,0,0,0.1)", color:"#111", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#e8e6e1", borderRadius: shapeClass.includes("circle") ? "50%" : "0" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="fe-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(17,17,17,0.2)", borderTopColor:"#111", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="fe-slot-label" style={{ marginTop:8, color:"#111" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="fe-slot-label" style={{ color:"#bd2a2a", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="fe-slot-plus">+</span><span className="fe-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(232,230,225,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(17,17,17,0.2)", borderTopColor:"#111", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#111", fontSize:12, fontFamily:"'Montserrat',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.98)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ddd", boxShadow:"0 4px 12px rgba(0,0,0,0.1)" }}>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(232,230,225,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#111", fontSize:11, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.65 }}>Choose a photo</span>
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
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background: "#111", color: "#fff", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #888", background:"transparent", color: "#111", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer" }}>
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
  const isCircle = shape === "circle" || slotKey.toLowerCase().includes("nfc") || label.toLowerCase().includes("nfc") || style?.borderRadius === "50%" || shapeClass.includes("circle");
  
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #111" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#111" : "#fff", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Montserrat', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10, background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "2px dashed #888", borderRadius: 4 }} 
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#111", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} rotation={el.rotation} />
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

function FashionEditorialTemplate({ 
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
            : <span style={{ fontSize:11, color:"#111", fontFamily:"'Montserrat',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #ccc", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

FashionEditorialTemplate.PAGE_COUNT = FASHION_EDITORIAL_PAGE_COUNT;
FashionEditorialTemplate.PAGES = PAGES;
FashionEditorialTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default FashionEditorialTemplate;