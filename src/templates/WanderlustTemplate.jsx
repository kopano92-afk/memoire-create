import { useState } from "react";
import "./WanderlustTemplate.css";
import ShapeQR from "../components/ShapeQR"; 
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const WANDERLUST_PAGE_COUNT = 12;

const FONTS = [
  { label: "Caveat",     value: "'Caveat', cursive" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Georgia",    value: "Georgia, serif" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fbf6ec", border:"1px solid #ddceb0", borderRadius:4, padding:"6px 10px", boxShadow:"0 2px 8px rgba(0,0,0,0.06)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#9c8a68", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"white", border:"1px solid #ddceb0", color:"#3a2e1e", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddceb0" }} />
      <button onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#b5651d" : "transparent", border:"1px solid #ddceb0", color: ts.fontWeight==="700" ? "white" : "#3a2e1e", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#b5651d" : "transparent", border:"1px solid #ddceb0", color: ts.fontStyle==="italic" ? "white" : "#3a2e1e", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ddceb0" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"white", border:"1px solid #ddceb0", color:"#3a2e1e", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","20","24","28","32","36","42","48","56","64","72"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddceb0" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#b5651d" : "transparent", border:"1px solid #ddceb0", color: (ts.textAlign||"left")===a ? "white":"#3a2e1e", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ddceb0" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#3a2e1e", border:"2px solid #ddceb0" }} />
        <span style={{ fontSize:11, color:"#9c8a68" }}>Color</span>
        <input type="color" value={ts.color || "#3a2e1e"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#ddceb0" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1
  [
    { type:"static", key:"wl1-kraft", className:"wl-kraft-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wl1-hero", label:"cover photo", polaroid:true, style:{ top:80, left:150, width:700, height:820 } },
    { type:"text", key:"wl1-title", defaultText:"our little adventures", className:"wl-title", style:{ top:960, left:100, width:800 } },
    { type:"text", key:"wl1-sub", defaultText:"a scrapbook of the road", className:"wl-sub", style:{ top:1050, left:100, width:800 } },
    { type:"static", key:"wl1-stamp", className:"wl-stamp", style:{ top:100, left:800, width:120, height:120 }, content:"AIR MAIL" },
  ],
  // PAGE 2
  [
    { type:"slot", key:"wl2-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"wl2-tape", className:"wl-tape wl-tape-top", style:{ top:0, left:420, width:160, height:50 }, content:"" },
  ],
  // PAGE 3
  [
    { type:"static", key:"wl3-kraft", className:"wl-kraft-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wl3-p1", label:"photo one", polaroid:true, style:{ top:80, left:80, width:340, height:400 } },
    { type:"slot", key:"wl3-p2", label:"photo two", polaroid:true, style:{ top:130, left:560, width:340, height:400 } },
    { type:"slot", key:"wl3-p3", label:"photo three", polaroid:true, style:{ top:600, left:280, width:340, height:400 } },
    { type:"slot", key:"wl3-p4", label:"photo four", polaroid:true, style:{ top:900, left:60, width:300, height:360 } },
  ],
  // PAGE 4
  [
    { type:"slot", key:"wl4-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"wl4-scrim", className:"wl-bottom-scrim", style:{ top:1080, left:0, width:1000, height:253 }, content:"" },
    { type:"text", key:"wl4-caption", defaultText:"wish you were here", className:"wl-caption-light", style:{ top:1210, left:80, width:600 } },
    { type:"static", key:"wl4-stamp", className:"wl-stamp wl-stamp-light", style:{ top:1170, left:800, width:110, height:110 }, content:"POSTED" },
  ],
  // PAGE 5
  [
    { type:"static", key:"wl5-kraft", className:"wl-kraft-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wl5-left", label:"photo one", polaroid:true, style:{ top:250, left:60, width:420, height:520 } },
    { type:"slot", key:"wl5-right", label:"photo two", polaroid:true, style:{ top:400, left:520, width:420, height:520 } },
    { type:"text", key:"wl5-caption", defaultText:"two days, two towns", className:"wl-caption-dark-center", style:{ top:1020, left:0, width:1000 } },
  ],
  // PAGE 6
  [
    { type:"slot", key:"wl6-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"wl6-postmark", className:"wl-postmark", style:{ top:90, left:790, width:130, height:130 }, content:"" },
    { type:"text", key:"wl6-date", defaultText:"july, somewhere new", className:"wl-postmark-text", style:{ top:135, left:790, width:130 } },
  ],
  // PAGE 7
  [
    { type:"static", key:"wl7-kraft", className:"wl-kraft-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wl7-a", label:"photo one", polaroid:true, style:{ top:70, left:100, width:380, height:440 } },
    { type:"slot", key:"wl7-b", label:"photo two", polaroid:true, style:{ top:120, left:540, width:360, height:420 } },
    { type:"slot", key:"wl7-c", label:"photo three", polaroid:true, style:{ top:620, left:80, width:360, height:420 } },
    { type:"slot", key:"wl7-d", label:"photo four", polaroid:true, style:{ top:680, left:540, width:380, height:440 } },
  ],
  // PAGE 8
  [
    { type:"slot", key:"wl8-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"wl8-note-bg", className:"wl-note-strip", style:{ top:1100, left:60, width:600, height:160 }, content:"" },
    { type:"text", key:"wl8-note", defaultText:"got lost on purpose today", className:"wl-note-text", style:{ top:1140, left:100, width:520 } },
  ],
  // PAGE 9
  [
    { type:"static", key:"wl9-kraft", className:"wl-kraft-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wl9-p1", label:"photo one", polaroid:true, style:{ top:60, left:70, width:400, height:480 } },
    { type:"slot", key:"wl9-p2", label:"photo two", polaroid:true, style:{ top:60, left:530, width:400, height:480 } },
    { type:"slot", key:"wl9-p3", label:"photo three", polaroid:true, style:{ top:600, left:70, width:400, height:480 } },
    { type:"slot", key:"wl9-p4", label:"photo four", polaroid:true, style:{ top:600, left:530, width:400, height:480 } },
  ],
  // PAGE 10
  [
    { type:"slot", key:"wl10-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"wl10-scrim", className:"wl-bottom-scrim", style:{ top:1080, left:0, width:1000, height:253 }, content:"" },
    { type:"text", key:"wl10-label", defaultText:"until the next trip", className:"wl-caption-light-center", style:{ top:1200, left:0, width:1000 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"wl11-kraft", className:"wl-kraft-bg-under", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"wl11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.14, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },

    { type:"text", key:"wl11-eyebrow", defaultText:"CONNECT WITH US", className:"wl-eyebrow-center", style:{ top:110, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"wl11-heading", defaultText:"Scan & Tap", className:"wl-heading-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"wl11-body", defaultText:"A few more ways to relive the trip — scan for the video, or tap for something extra.", className:"wl-body-center", style:{ top:290, left:200, width:600, zIndex: 10 } },

    { type:"qr", key:"wl11-qr1", shape:"square", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"wl11-qr1-label", defaultText:"scan to watch the video", className:"wl-caption-dark-center", style:{ top:775, left:170, width:300, zIndex: 10 } },

    { type:"qr", key:"wl11-qr2", shape:"square", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"wl11-qr2-label", defaultText:"scan for the full album", className:"wl-caption-dark-center", style:{ top:775, left:530, width:300, zIndex: 10 } },

    { type:"qr", key:"wl11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"wl11-nfc-label", defaultText:"tap to relive the moment", className:"wl-heading-small-center", style:{ top:1195, left:200, width:600, zIndex: 10 } },
    { type:"text", key:"wl11-nfc-note", defaultText:"hold your phone near this page to unlock a little more.", className:"wl-body-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12
  [
    { type:"static", key:"wl12-kraft", className:"wl-kraft-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"wl12-photo", label:"closing photo", polaroid:true, style:{ top:180, left:250, width:500, height:600 } },
    { type:"text", key:"wl12-title", defaultText:"our little adventures", className:"wl-title-center", style:{ top:840, left:100, width:800 } },
    { type:"text", key:"wl12-closing", defaultText:"the end (for now)", className:"wl-caption-dark-center", style:{ top:930, left:100, width:800 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"wl11-fall-kraft", className:"wl-kraft-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"wl11-fall-heading", defaultText:"the unseen path", className:"wl-title", style:{ top:120, left:100, width:800, zIndex: 5, fontSize: 90 } },
  { type:"text", key:"wl11-fall-sub", defaultText:"OUTTAKES & DETOURS", className:"wl-sub", style:{ top:240, left:100, width:800, zIndex: 5 } },
  
  { type:"slot", key:"wl11-fall-1", label:"polaroid left", polaroid:true, style:{ top:360, left:80, width:400, height:480, zIndex: 2 } },
  { type:"slot", key:"wl11-fall-2", label:"polaroid right", polaroid:true, style:{ top:500, left:480, width:440, height:520, zIndex: 3 } },
  { type:"slot", key:"wl11-fall-3", label:"polaroid bottom", polaroid:true, style:{ top:880, left:140, width:380, height:400, zIndex: 4 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, label, uploadStatus, photoTray, imageOpacity, rounded, polaroid }) {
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

  const btnStyle = { background:"rgba(50,35,20,0.85)", border:"1px solid rgba(255,255,255,0.25)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={`wl-slot ${polaroid ? "wl-slot-polaroid" : ""}`} style={{ width: "100%", height: "100%", borderRadius: rounded || 0, cursor: editable && !isUploading ? "pointer" : "default" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div className="wl-slot-inner" style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: polaroid ? "transparent" : "#fbf6ec" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="wl-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(181,101,29,0.25)", borderTopColor:"#b5651d", borderRadius:"50%", animation:"wl-spin 0.8s linear infinite" }} /><span className="wl-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="wl-slot-label" style={{ color:"#a5432b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="wl-slot-plus">+</span><span className="wl-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(250,244,230,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(181,101,29,0.25)", borderTopColor:"#b5651d", borderRadius:"50%", animation:"wl-spin 0.8s linear infinite" }} />
            <span style={{ color:"#3a2e1e", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:6, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(50,35,20,0.9)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center" }}
            onMouseEnter={() => setShowControls(true)}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"white", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(250,244,230,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #ddceb0" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color:"#3a2e1e", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.65 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor="#b5651d"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #ddceb0", background:"white", color:"#3a2e1e", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background:"#f0e6d2", color:"#3a2e1e", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
      {polaroid && <div className="wl-tape wl-tape-tl" />}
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: connected ? "white" : "rgba(181,101,29,0.05)", border: connected ? "2px solid #b5651d" : "2px dashed #b5651d", borderRadius: "50%", transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Caveat',cursive", fontWeight: 700, fontSize: 24, color: "#b5651d" }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#3a2e1e", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#3a2e1e", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#3a2e1e", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#9c8a68", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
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
          <ShapeQR url={url} color="#3a2e1e" size="100%" bgColor="#ffffff" />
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ddceb0", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.12)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#b5651d", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#b5651d", fontWeight: 700 }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ddceb0", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.12)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#b5651d", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#b5651d", fontWeight: 700 }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} polaroid={el.polaroid} rounded={el.rounded} />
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

  return null;
}

function WanderlustTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#f4ecd8", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#9c8a68", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.85)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

WanderlustTemplate.PAGE_COUNT = WANDERLUST_PAGE_COUNT;
WanderlustTemplate.PAGES = PAGES;
WanderlustTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
WanderlustTemplate.PAPER = "#f4ecd8";
export default WanderlustTemplate;