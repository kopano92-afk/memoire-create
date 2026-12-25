import { useState } from "react";
import "./MidnightCelestialTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton";
import { useMagazineDesign } from "../magazine/design";

export const MIDNIGHT_CELESTIAL_PAGE_COUNT = 12;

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
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#131a31", border:"1px solid #d4af37", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 24px rgba(0,0,0,0.5)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#d4af37", letterSpacing:"0.1em", marginRight:4 }}>STYLE</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#0a1128", border:"1px solid rgba(212,175,55,0.3)", color:"#fdfbf7", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"rgba(212,175,55,0.2)" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "300" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#d4af37" : "transparent", border:"1px solid rgba(212,175,55,0.3)", color: ts.fontWeight==="700" ? "#0a1128" : "#d4af37", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#d4af37" : "transparent", border:"1px solid rgba(212,175,55,0.3)", color: ts.fontStyle==="italic" ? "#0a1128" : "#d4af37", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"rgba(212,175,55,0.2)" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#0a1128", border:"1px solid rgba(212,175,55,0.3)", color:"#fdfbf7", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","16","20","24","32","48","64","84","96","110","130","160"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"rgba(212,175,55,0.2)" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#d4af37" : "transparent", border:"1px solid rgba(212,175,55,0.3)", color: (ts.textAlign||"left")===a ? "#0a1128":"#d4af37", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"rgba(212,175,55,0.2)" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#d4af37", border:"1px solid rgba(255,255,255,0.2)" }} />
        <span style={{ fontSize:11, color:"#d4af37" }}>Color</span>
        <input type="color" value={ts.color || "#d4af37"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"rgba(212,175,55,0.2)" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"mc1-bg", className:"mc-bg-navy", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"mc1-hero", label:"cover portrait", shapeClass:"mc-oval", style:{ top:140, left:250, width:500, height:800, zIndex:2 } },
    { type:"text", key:"mc1-title", defaultText:"A STAR\nIS BORN", className:"mc-title-center", style:{ top:1020, left:0, width:1000, zIndex:3 } },
    { type:"text", key:"mc1-sub", defaultText:"THE CELESTIAL BABY SHOWER", className:"mc-sub-center", style:{ top:60, left:0, width:1000, zIndex:3, color:"#d4af37" } },
  ],
  // PAGE 2 — The Constellation
  [
    { type:"static", key:"mc2-bg", className:"mc-bg-midnight", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"mc2-line1", className:"mc-line", style:{ top:80, left:500, width:1, height:1173 }, content:"" },
    { type:"static", key:"mc2-line2", className:"mc-line", style:{ top:666, left:80, width:840, height:1 }, content:"" },
    { type:"text", key:"mc2-heading", defaultText:"Constellations", className:"mc-heading-center mc-heading-gold", style:{ top:120, left:0, width:1000, zIndex:3 } },
    { type:"slot", key:"mc2-p1", label:"detail one", shapeClass:"mc-border-gold", style:{ top:260, left:120, width:320, height:320, zIndex:2 } },
    { type:"slot", key:"mc2-p2", label:"detail two", shapeClass:"mc-border-gold", style:{ top:260, left:560, width:320, height:320, zIndex:2 } },
    { type:"slot", key:"mc2-p3", label:"detail three", shapeClass:"mc-border-gold", style:{ top:760, left:120, width:320, height:320, zIndex:2 } },
    { type:"slot", key:"mc2-p4", label:"detail four", shapeClass:"mc-border-gold", style:{ top:760, left:560, width:320, height:320, zIndex:2 } },
  ],
  // PAGE 3 — Moonlit Focus
  [
    { type:"static", key:"mc3-bg", className:"mc-bg-pearl", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"mc3-sub", defaultText:"MAMA IN HER ORBIT", className:"mc-sub mc-sub-gold", style:{ top:140, left:120, width:800, zIndex:1 } },
    { type:"text", key:"mc3-title", defaultText:"Radiant", className:"mc-title-navy", style:{ top:180, left:115, width:800, zIndex:1 } },
    { type:"slot", key:"mc3-p1", label:"mama to be", shapeClass:"mc-border-gold", style:{ top:360, left:120, width:500, height:750, zIndex:2 } },
    { type:"slot", key:"mc3-p2", label:"accent", shapeClass:"mc-circle", style:{ top:700, left:540, width:320, height:320, zIndex:3 } },
  ],
  // PAGE 4 — Full Bleed
  [
    { type:"static", key:"mc4-bg", className:"mc-bg-navy", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"mc4-hero", label:"full bleed portrait", style:{ top:0, left:0, width:1000, height:1414, zIndex:1 } },
    { type:"static", key:"mc4-overlay", className:"mc-vignette", style:{ top:0, left:0, width:1000, height:1414, zIndex:2 }, content:"" },
    { type:"text", key:"mc4-text", defaultText:"written in the stars", className:"mc-heading-center", style:{ top:1100, left:0, width:1000, zIndex:3 } },
  ],
  // PAGE 5 — Golden Hour
  [
    { type:"static", key:"mc5-bg", className:"mc-bg-gold", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"mc5-p1", label:"editorial shot", shapeClass:"mc-border-white", style:{ top:120, left:120, width:760, height:600, zIndex:2 } },
    { type:"text", key:"mc5-title", defaultText:"THE VILLAGE", className:"mc-title-pearl", style:{ top:840, left:120, width:800, zIndex:3 } },
    { type:"text", key:"mc5-body", defaultText:"Surrounded by those who will guide you, protect you, and love you unconditionally. This is your universe.", className:"mc-body-navy", style:{ top:980, left:120, width:500, zIndex:3 } },
  ],
  // PAGE 6 — Stardust
  [
    { type:"static", key:"mc6-bg", className:"mc-bg-navy", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"mc6-heading", defaultText:"Magic Moments", className:"mc-heading-center mc-heading-gold", style:{ top:160, left:0, width:1000, zIndex:1 } },
    { type:"slot", key:"mc6-p1", label:"circle one", shapeClass:"mc-circle", style:{ top:360, left:140, width:400, height:400, zIndex:2 } },
    { type:"slot", key:"mc6-p2", label:"circle two", shapeClass:"mc-circle", style:{ top:560, left:460, width:440, height:440, zIndex:3 } },
    { type:"slot", key:"mc6-p3", label:"circle three", shapeClass:"mc-circle", style:{ top:840, left:200, width:360, height:360, zIndex:4 } },
  ],
  // PAGE 7 — The Orbit
  [
    { type:"static", key:"mc7-bg", className:"mc-bg-midnight", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"mc7-line", className:"mc-line", style:{ top:200, left:200, width:600, height:1 }, content:"" },
    { type:"slot", key:"mc7-p1", label:"portrait left", shapeClass:"mc-border-gold", style:{ top:260, left:100, width:420, height:600, zIndex:2 } },
    { type:"slot", key:"mc7-p2", label:"portrait right", shapeClass:"mc-border-gold", style:{ top:460, left:480, width:420, height:600, zIndex:3 } },
    { type:"text", key:"mc7-sub", defaultText:"A LOVE THAT ECLIPSES ALL", className:"mc-sub-center mc-sub-gold", style:{ top:1140, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 8 — Pillars of Light
  [
    { type:"static", key:"mc8-bg", className:"mc-bg-pearl", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"mc8-p1", label:"pillar one", shapeClass:"mc-border-gold", style:{ top:240, left:80, width:260, height:700, zIndex:2 } },
    { type:"slot", key:"mc8-p2", label:"pillar two", shapeClass:"mc-border-gold", style:{ top:160, left:370, width:260, height:700, zIndex:3 } },
    { type:"slot", key:"mc8-p3", label:"pillar three", shapeClass:"mc-border-gold", style:{ top:320, left:660, width:260, height:700, zIndex:4 } },
    { type:"text", key:"mc8-heading", defaultText:"Little Details", className:"mc-title-navy", style:{ top:1120, left:0, width:1000, textAlign:"center", fontSize:80, zIndex:5 } },
  ],
  // PAGE 9 — The Eclipse
  [
    { type:"static", key:"mc9-bg", className:"mc-bg-navy", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"mc9-hero", label:"grand arch", shapeClass:"mc-arch", style:{ top:200, left:150, width:700, height:900, zIndex:2 } },
    { type:"text", key:"mc9-title", defaultText:"HEAVEN SENT", className:"mc-title-center", style:{ top:70, left:0, width:1000, zIndex:3, color:"rgba(212, 175, 55, 0.2)" } },
    { type:"text", key:"mc9-body", defaultText:"Waiting for you is the hardest and most beautiful thing we've ever done.", className:"mc-body-center", style:{ top:1160, left:200, width:600, zIndex:4 } },
  ],
  // PAGE 10 — Radiance
  [
    { type:"static", key:"mc10-bg", className:"mc-bg-gold", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"mc10-hero", label:"center circle", shapeClass:"mc-circle", style:{ top:266, left:100, width:800, height:800, zIndex:2, border:"4px solid #fff" } },
    { type:"text", key:"mc10-heading", defaultText:"Almost time...", className:"mc-heading-center", style:{ top:1140, left:0, width:1000, color:"#0a1128", zIndex:3 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"mc11-bg-solid", className:"mc-bg-midnight", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"mc11-bg-photo", label:"background (optional)", isBackground: true, imageOpacity:0.1, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"mc11-eyebrow", defaultText:"DIGITAL ARCHIVE", className:"mc-sub-center mc-sub-gold", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"mc11-heading", defaultText:"The Constellation", className:"mc-title-center", style:{ top:200, left:0, width:1000, fontSize:72, zIndex: 10 } },
    { type:"text", key:"mc11-body", defaultText:"Scan the codes below to view the cinematic highlights and the complete gallery from this beautiful day.", className:"mc-body-center", style:{ top:300, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"mc11-qr1", shape:"square", label:"paste video link", style:{ top:480, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"mc11-qr1-label", defaultText:"THE HIGHLIGHT FILM", className:"mc-sub-center mc-sub-gold", style:{ top:815, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"mc11-qr2", shape:"square", label:"paste gallery link", style:{ top:480, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"mc11-qr2-label", defaultText:"THE FULL GALLERY", className:"mc-sub-center mc-sub-gold", style:{ top:815, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"mc11-nfc", shape:"circle", label:"paste NFC link", style:{ top:920, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"mc11-nfc-label", defaultText:"Tap phone here to unlock", className:"mc-heading-center mc-heading-gold", style:{ top:1180, left:100, width:800, fontSize:42, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"mc12-bg", className:"mc-bg-navy", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"static", key:"mc12-star", className:"mc-star", style:{ top:600, left:498 }, content:"" },
    { type:"text", key:"mc12-title", defaultText:"Midnight Celestial", className:"mc-sub-center mc-sub-gold", style:{ top:660, left:0, width:1000, zIndex:3, letterSpacing:"0.5em" } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"mc11-fall-bg", className:"mc-bg-midnight", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"mc11-fall-heading", defaultText:"Unseen Constellations", className:"mc-title-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 72, color: "#d4af37" } },
  { type:"text", key:"mc11-fall-sub", defaultText:"THE COMPLETE ARCHIVE", className:"mc-sub-center mc-sub-gold", style:{ top:240, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"mc11-fall-1", label:"archive circle", shapeClass:"mc-circle", style:{ top:360, left:100, width:340, height:340, zIndex: 2 } },
  { type:"slot", key:"mc11-fall-2", label:"archive tall", shapeClass:"mc-border-gold", style:{ top:360, left:500, width:400, height:560, zIndex: 1 } },
  { type:"slot", key:"mc11-fall-3", label:"archive wide", shapeClass:"mc-border-gold", style:{ top:760, left:100, width:340, height:420, zIndex: 3 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass }) {
  const url = photos[slotKey];
  const isUploading = uploadStatus?.[slotKey] === "uploading";
  const hasError = uploadStatus?.[slotKey] === "error";
  const [showControls, setShowControls] = useState(false);
  const [showTrayPicker, setShowTrayPicker] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const hasTray = photoTray && photoTray.length > 0;
  
  const isDarkSlot = shapeClass?.includes("white"); 

  const handleClick = (e) => {
    e.stopPropagation();
    if (!editable || isUploading) return;
    if (hasTray) setShowTrayPicker(true);
    else onPhotoSlotClick && onPhotoSlotClick(slotKey);
  };

  const btnStyle = { background:"#131a31", border:"1px solid rgba(212,175,55,0.4)", color:"#d4af37", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1, filter: "grayscale(20%) contrast(120%)" }} />
        ) : (
          <div className="mc-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"2px solid rgba(212,175,55,0.2)", borderTopColor:"#d4af37", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className={`mc-slot-label ${isDarkSlot ? 'mc-slot-label-dark' : ''}`} style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="mc-slot-label" style={{ color:"#e74c3c", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="mc-slot-plus">+</span><span className={`mc-slot-label ${isDarkSlot ? 'mc-slot-label-dark' : ''}`}>{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(10,17,40,0.8)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"2px solid rgba(212,175,55,0.2)", borderTopColor:"#d4af37", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#d4af37", fontSize:11, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em" }}>UPLOADING</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(10,17,40,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid rgba(212,175,55,0.4)", boxShadow:"0 4px 16px rgba(0,0,0,0.5)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#d4af37", fontSize:10, minWidth:34, textAlign:"center", fontWeight:400, fontFamily:"'Montserrat',sans-serif" }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:16, background:"rgba(212,175,55,0.2)", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:16, background:"rgba(212,175,55,0.2)", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(10,17,40,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #d4af37" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#d4af37", fontSize:10, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.15em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#d4af37"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #d4af37", background: "#d4af37", color: "#0a1128", fontFamily:"'Montserrat',sans-serif", fontSize:10, cursor:"pointer", fontWeight:"600", letterSpacing:"0.05em" }}>
                BROWSE FILES
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid rgba(212,175,55,0.4)", background:"transparent", color: "#d4af37", fontFamily:"'Montserrat',sans-serif", fontSize:10, cursor:"pointer", letterSpacing:"0.05em" }}>
                CANCEL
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
      <div className="mc-qr-frame"
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #0a1128" : "2px dashed #d4af37", transition: "all 0.2s" }} 
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontStyle:"italic", fontSize: 32, color: connected ? "#0a1128" : "#d4af37" }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#0a1128", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Montserrat', sans-serif", fontWeight:700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#0a1128", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Montserrat', sans-serif", fontWeight:700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#0a1128", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Montserrat', sans-serif", fontWeight:700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'Montserrat', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className="mc-qr-frame"
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4, transition: "all 0.2s", background: url ? "transparent" : "rgba(255,255,255,0.03)" }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#0a1128" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(212,175,55,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'Montserrat', sans-serif" }}>Add {label}</div>
        </div>
      )}
    </div>
  );
}

function StaticBlock({ style, className, children }) {
  return <div className={className} style={{ ...style, position: "absolute" }}>{children}</div>;
}

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, selectedField, setSelectedField, onLinkClick, editable, bgOpacityOverride } = ctx;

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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(10,17,40,0.9)", border: "1px solid #d4af37", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.3)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#d4af37", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#d4af37", fontWeight: 400, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(10,17,40,0.9)", border: "1px solid #d4af37", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.3)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#d4af37", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#d4af37", fontWeight: 400, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} />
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

function MidnightCelestialTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#0a1128", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:10, color:"#d4af37", fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em", background:"rgba(10,17,40,0.9)", border:"1px solid rgba(212,175,55,0.4)", padding:"6px 10px", borderRadius:3 }}>TAP TEXT TO FORMAT · HOVER PHOTO TO ZOOM/PAN</span>}
        </div>
      )}
    </div>
  );
}

MidnightCelestialTemplate.PAGE_COUNT = MIDNIGHT_CELESTIAL_PAGE_COUNT;
MidnightCelestialTemplate.PAGES = PAGES;
MidnightCelestialTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default MidnightCelestialTemplate;