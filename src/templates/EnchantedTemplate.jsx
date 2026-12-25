import { useState } from "react";
import "./EnchantedTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const ENCHANTED_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fafafa", border:"1px solid #eee", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 12px rgba(0,0,0,0.08)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#fff", border:"1px solid #ddd", color:"#222", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#d9a0aa" : "transparent", border:"1px solid #ddd", color: ts.fontWeight==="700" ? "#fff" : "#222", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#d9a0aa" : "transparent", border:"1px solid #ddd", color: ts.fontStyle==="italic" ? "#fff" : "#222", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#fff", border:"1px solid #ddd", color:"#222", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","11","12","13","14","16","18","24","32","48","56","64","72","84","100"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#d9a0aa" : "transparent", border:"1px solid #ddd", color: (ts.textAlign||"left")===a ? "#fff":"#222", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#222222", border:"1px solid #ddd" }} />
        <span style={{ fontSize:11, color:"#999" }}>Color</span>
        <input type="color" value={ts.color || "#222222"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"en1-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en1-hero", label:"cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"en1-overlay", className:"en-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"en1-sub", defaultText:"THE MATRIC DANCE EDITION", className:"en-sub-center", style:{ top:1120, left:100, width:800, zIndex: 4 } },
    { type:"text", key:"en1-title", defaultText:"The MD Diary", className:"en-title-center", style:{ top:1160, left:100, width:800, zIndex: 4 } },
  ],
  // PAGE 2 — Dense Getting Ready
  [
    { type:"static", key:"en2-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"en2-heading", defaultText:"Glam", className:"en-heading", style:{ top:80, left:60, width:880, zIndex: 4 } },
    { type:"slot", key:"en2-p1", label:"hair & makeup", style:{ top:180, left:60, width:430, height:500, zIndex: 1 } },
    { type:"slot", key:"en2-p2", label:"the shoes", style:{ top:180, left:510, width:430, height:500, zIndex: 1 } },
    { type:"slot", key:"en2-p3", label:"wide preparation shot", style:{ top:700, left:60, width:880, height:570, zIndex: 1 } },
  ],
  // PAGE 3 — The Dress
  [
    { type:"static", key:"en3-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en3-hero", label:"the dress full length", style:{ top:60, left:60, width:460, height:1213, zIndex: 1 } },
    { type:"text", key:"en3-heading", defaultText:"The Dress", className:"en-heading", style:{ top:60, left:560, width:380, zIndex: 4 } },
    { type:"text", key:"en3-sub", defaultText:"EVERY LITTLE DETAIL", className:"en-sub", style:{ top:150, left:560, width:380, zIndex: 4 } },
    { type:"slot", key:"en3-detail1", label:"detail shot one", style:{ top:220, left:560, width:380, height:500, zIndex: 1 } },
    { type:"slot", key:"en3-detail2", label:"detail shot two", style:{ top:740, left:560, width:380, height:533, zIndex: 1 } },
  ],
  // PAGE 4 — Full Bleed Portrait
  [
    { type:"static", key:"en4-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en4-hero", label:"full bleed portrait", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
  ],
  // PAGE 5 — The Girls
  [
    { type:"static", key:"en5-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"en5-script", defaultText:"the girls", className:"en-heading-script", style:{ top:80, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"en5-p1", label:"squad one", style:{ top:180, left:60, width:430, height:530, zIndex: 1 } },
    { type:"slot", key:"en5-p2", label:"squad two", style:{ top:180, left:510, width:430, height:530, zIndex: 1 } },
    { type:"slot", key:"en5-p3", label:"squad three", style:{ top:730, left:60, width:430, height:530, zIndex: 1 } },
    { type:"slot", key:"en5-p4", label:"squad four", style:{ top:730, left:510, width:430, height:530, zIndex: 1 } },
  ],
  // PAGE 6 — Golden Hour Feature
  [
    { type:"static", key:"en6-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en6-photo", label:"golden hour wide", style:{ top:200, left:0, width:1000, height:700, zIndex: 1 } },
    { type:"text", key:"en6-heading", defaultText:"Before the Night", className:"en-heading-center", style:{ top:1000, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"en6-caption", defaultText:"Capturing the last light before the real magic begins.", className:"en-caption-center", style:{ top:1080, left:200, width:600, zIndex: 4 } },
  ],
  // PAGE 7 — Dense Asymmetric Stack
  [
    { type:"static", key:"en7-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en7-large", label:"large portrait", style:{ top:60, left:60, width:880, height:700, zIndex: 1 } },
    { type:"slot", key:"en7-small1", label:"small detail", style:{ top:780, left:60, width:430, height:493, zIndex: 1 } },
    { type:"slot", key:"en7-small2", label:"small candid", style:{ top:780, left:510, width:430, height:493, zIndex: 1 } },
  ],
  // PAGE 8 — Pure 6-Photo Mosaic
  [
    { type:"static", key:"en8-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en8-p1", label:"pic 1", style:{ top:60, left:60, width:280, height:380, zIndex: 1 } },
    { type:"slot", key:"en8-p2", label:"pic 2", style:{ top:60, left:360, width:280, height:380, zIndex: 1 } },
    { type:"slot", key:"en8-p3", label:"pic 3", style:{ top:60, left:660, width:280, height:380, zIndex: 1 } },
    { type:"slot", key:"en8-p4", label:"pic 4", style:{ top:460, left:60, width:430, height:440, zIndex: 1 } },
    { type:"slot", key:"en8-p5", label:"pic 5", style:{ top:460, left:510, width:430, height:440, zIndex: 1 } },
    { type:"slot", key:"en8-p6", label:"wide bottom", style:{ top:920, left:60, width:880, height:353, zIndex: 1 } },
  ],
  // PAGE 9 — The Date / Partner
  [
    { type:"static", key:"en9-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en9-hero", label:"couple portrait", style:{ top:60, left:60, width:880, height:960, zIndex: 1 } },
    { type:"text", key:"en9-heading", defaultText:"The Perfect Match", className:"en-heading-center", style:{ top:1080, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"en9-sub", defaultText:"READY FOR THE DANCEFLOOR", className:"en-sub-center", style:{ top:1170, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 10 — Late Night
  [
    { type:"static", key:"en10-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en10-photo", label:"late night full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"en10-overlay", className:"en-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"en10-caption", defaultText:"when the music fades", className:"en-heading-script", style:{ top:1160, left:0, width:1000, color:"#fff", zIndex: 4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"en11-bg-solid", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"en11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.08, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"en11-eyebrow", defaultText:"KEEPSAKES", className:"en-eyebrow-center", style:{ top:140, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"en11-heading", defaultText:"Scan & Tap", className:"en-heading-center", style:{ top:180, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"en11-body", defaultText:"A few more ways to relive the night — scan for the pre-drinks video, or tap to view the full camera roll.", className:"en-caption-center", style:{ top:260, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"en11-qr1", shape:"square", label:"paste video link", style:{ top:440, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"en11-qr1-label", defaultText:"SCAN FOR THE REEL", className:"en-sub-center", style:{ top:775, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"en11-qr2", shape:"square", label:"paste gallery link", style:{ top:440, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"en11-qr2-label", defaultText:"SCAN FOR THE ALBUM", className:"en-sub-center", style:{ top:775, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"en11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"en11-nfc-label", defaultText:"Tap to unlock the memories", className:"en-heading-script", style:{ top:1195, left:100, width:800, fontSize:48, zIndex: 10, color:"#222" } },
    { type:"text", key:"en11-nfc-note", defaultText:"Hold your phone near this page to instantly load the digital folder.", className:"en-caption-center", style:{ top:1260, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"en12-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"en12-photo", label:"closing full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"en12-overlay", className:"en-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"en12-title", defaultText:"The MD Diary", className:"en-title-center", style:{ top:1160, left:100, width:800, zIndex: 4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"en11-fall-bg", className:"en-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"en11-fall-heading", defaultText:"After Hours", className:"en-title-center", style:{ top:120, left:0, width:1000, zIndex: 5 } },
  { type:"text", key:"en11-fall-sub", defaultText:"THE MEMORIES CONTINUE", className:"en-sub-center", style:{ top:220, left:0, width:1000, zIndex: 5 } },
  { type:"slot", key:"en11-fall-1", label:"glam portrait", style:{ top:320, left:250, width:500, height:650, zIndex: 1 } },
  { type:"slot", key:"en11-fall-2", label:"detail 1", style:{ top:500, left:80, width:300, height:380, zIndex: 2 } },
  { type:"slot", key:"en11-fall-3", label:"detail 2", style:{ top:650, left:620, width:300, height:380, zIndex: 3 } },
  { type:"slot", key:"en11-fall-4", label:"candid", style:{ top:1020, left:200, width:600, height:220, zIndex: 4 } },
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

  const btnStyle = { background:"rgba(255,255,255,0.9)", border:"1px solid rgba(0,0,0,0.1)", color:"#222", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#fdfafb" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="en-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(217,160,170,0.3)", borderTopColor:"#d9a0aa", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="en-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="en-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="en-slot-plus">+</span><span className="en-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(253,250,251,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(217,160,170,0.3)", borderTopColor:"#d9a0aa", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color:"#222", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #eee", boxShadow:"0 4px 12px rgba(0,0,0,0.08)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#222", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(253,250,251,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #f0e6e8" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color:"#222", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.65 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor="#d9a0aa"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background:"#222", color:"#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"500" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #ddd", background:"transparent", color:"#222", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#222" : "rgba(0,0,0,0.03)", border: connected ? "2px solid #222" : "2px dashed #d9a0aa", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#fff" : "#222", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#222", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#222", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#222", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#b08d93", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10, background: url ? "transparent" : "rgba(0,0,0,0.03)", border: url ? "none" : "2px dashed #d9a0aa", borderRadius: 4 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#222222" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "#d9a0aa", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#b08d93", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #f0e6e8", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#d9a0aa", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#d9a0aa", fontWeight: 700 }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #f0e6e8", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#d9a0aa", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#d9a0aa", fontWeight: 700 }}>Edit BG</span>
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

function EnchantedTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#fdfafb", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#999", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #eee", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

EnchantedTemplate.PAGE_COUNT = ENCHANTED_PAGE_COUNT;
EnchantedTemplate.PAGES = PAGES;
EnchantedTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default EnchantedTemplate;