import { useState } from "react";
import "./LucidFramesTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const LUCID_FRAMES_PAGE_COUNT = 12;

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
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fafafa", border:"1px solid #e0e0e0", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 12px rgba(0,0,0,0.08)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#fff", border:"1px solid #ddd", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#111" : "transparent", border:"1px solid #ddd", color: ts.fontWeight==="700" ? "#fff" : "#111", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#111" : "transparent", border:"1px solid #ddd", color: ts.fontStyle==="italic" ? "#fff" : "#111", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#fff", border:"1px solid #ddd", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","12","14","16","18","24","32","48","56","64","84","96","110"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#111" : "transparent", border:"1px solid #ddd", color: (ts.textAlign||"left")===a ? "#fff":"#111", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#ddd" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#111111", border:"1px solid #ddd" }} />
        <span style={{ fontSize:11, color:"#999" }}>Color</span>
        <input type="color" value={ts.color || "#111111"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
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
    { type:"static", key:"lf1-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lf1-hero", label:"cover photo", style:{ top:120, left:100, width:800, height:800 } },
    { type:"text", key:"lf1-sub", defaultText:"VOL. 01 — THE GALLERY EDITION", className:"lf-sub-center", style:{ top:1040, left:100, width:800 } },
    { type:"text", key:"lf1-title", defaultText:"Lucid Frames", className:"lf-title-center", style:{ top:1080, left:100, width:800 } },
  ],
  // PAGE 2 — Full Bleed
  [
    { type:"static", key:"lf2-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lf2-p1", label:"full bleed imagery", style:{ top:0, left:0, width:1000, height:1414 } },
  ],
  // PAGE 3 — Gallery Mount (Generous padding)
  [
    { type:"static", key:"lf3-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lf3-hero", label:"gallery mount", style:{ top:180, left:150, width:700, height:880 } },
    { type:"text", key:"lf3-caption", defaultText:"01 // QUIET OBSERVATION", className:"lf-caption-center", style:{ top:1140, left:150, width:700 } },
  ],
  // PAGE 4 — Diptych
  [
    { type:"static", key:"lf4-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"lf4-heading", defaultText:"Diptych", className:"lf-heading-center", style:{ top:140, left:0, width:1000 } },
    { type:"slot", key:"lf4-p1", label:"frame left", style:{ top:300, left:100, width:380, height:800 } },
    { type:"slot", key:"lf4-p2", label:"frame right", style:{ top:300, left:520, width:380, height:800 } },
  ],
  // PAGE 5 — Asymmetric Trio
  [
    { type:"static", key:"lf5-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lf5-p1", label:"large frame", style:{ top:120, left:100, width:800, height:500 } },
    { type:"slot", key:"lf5-p2", label:"small frame 1", style:{ top:660, left:100, width:380, height:480 } },
    { type:"slot", key:"lf5-p3", label:"small frame 2", style:{ top:660, left:520, width:380, height:480 } },
    { type:"text", key:"lf5-caption", defaultText:"A STUDY IN PROPORTION", className:"lf-sub-center", style:{ top:1200, left:0, width:1000 } },
  ],
  // PAGE 6 — Title & Subject
  [
    { type:"static", key:"lf6-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"lf6-heading", defaultText:"The Subject", className:"lf-heading", style:{ top:240, left:150, width:700 } },
    { type:"text", key:"lf6-sub", defaultText:"ISOLATING THE MOMENT", className:"lf-sub", style:{ top:200, left:150, width:700 } },
    { type:"slot", key:"lf6-photo", label:"portrait focus", style:{ top:360, left:150, width:700, height:780 } },
  ],
  // PAGE 7 — Full Bleed II
  [
    { type:"static", key:"lf7-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lf7-hero", label:"full bleed imagery", style:{ top:0, left:0, width:1000, height:1414 } },
  ],
  // PAGE 8 — Clean Grid
  [
    { type:"static", key:"lf8-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"lf8-heading", defaultText:"Selected Works", className:"lf-heading-center", style:{ top:120, left:0, width:1000 } },
    { type:"slot", key:"lf8-p1", label:"grid 1", style:{ top:260, left:120, width:360, height:400 } },
    { type:"slot", key:"lf8-p2", label:"grid 2", style:{ top:260, left:520, width:360, height:400 } },
    { type:"slot", key:"lf8-p3", label:"grid 3", style:{ top:700, left:120, width:360, height:400 } },
    { type:"slot", key:"lf8-p4", label:"grid 4", style:{ top:700, left:520, width:360, height:400 } },
  ],
  // PAGE 9 — Tall Portraits
  [
    { type:"static", key:"lf9-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lf9-p1", label:"tall left", style:{ top:120, left:80, width:400, height:960 } },
    { type:"slot", key:"lf9-p2", label:"tall right", style:{ top:240, left:520, width:400, height:960 } },
  ],
  // PAGE 10 — Landscape Feature
  [
    { type:"static", key:"lf10-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lf10-photo", label:"landscape feature", style:{ top:240, left:0, width:1000, height:600 } },
    { type:"text", key:"lf10-sub", defaultText:"02 // THE WIDE SHOT", className:"lf-sub-center", style:{ top:940, left:0, width:1000 } },
    { type:"text", key:"lf10-heading", defaultText:"Stepping Back", className:"lf-heading-center", style:{ top:980, left:0, width:1000 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"lf11-bg-solid", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"lf11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.1, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"lf11-eyebrow", defaultText:"CONNECT WITH US", className:"lf-eyebrow-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"lf11-heading", defaultText:"Scan & Tap", className:"lf-heading-center", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    
    { type:"qr", key:"lf11-qr1", shape:"square", label:"paste reel link", style:{ top:440, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"lf11-qr1-label", defaultText:"SCAN FOR THE REEL", className:"lf-sub-center", style:{ top:775, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"lf11-qr2", shape:"square", label:"paste gallery link", style:{ top:440, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"lf11-qr2-label", defaultText:"SCAN FOR GALLERY", className:"lf-sub-center", style:{ top:775, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"lf11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"lf11-nfc-label", defaultText:"Tap to unlock the archive", className:"lf-heading-center", style:{ top:1195, left:100, width:800, fontSize:36, zIndex: 10 } },
    { type:"text", key:"lf11-nfc-note", defaultText:"Hold your phone near this page to instantly load the digital portfolio.", className:"lf-caption-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"lf12-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"lf12-photo", label:"closing full bleed", style:{ top:200, left:150, width:700, height:700 } },
    { type:"text", key:"lf12-title", defaultText:"Lucid Frames", className:"lf-title-center", style:{ top:1040, left:100, width:800 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"lf11-fall-bg", className:"lf-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"lf11-fall-heading", defaultText:"The Gallery.", className:"lf-title-center", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 96 } },
  { type:"text", key:"lf11-fall-sub", defaultText:"EXHIBITION OUTTAKES", className:"lf-sub-center", style:{ top:240, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"lf11-fall-1", label:"exhibition left", style:{ top:360, left:100, width:380, height:520, zIndex: 2 } },
  { type:"slot", key:"lf11-fall-2", label:"exhibition right", style:{ top:440, left:520, width:380, height:520, zIndex: 3 } },
  { type:"slot", key:"lf11-fall-3", label:"exhibition bottom", style:{ top:1000, left:260, width:480, height:260, zIndex: 4 } },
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

  const btnStyle = { background:"rgba(255,255,255,0.9)", border:"1px solid rgba(0,0,0,0.1)", color:"#111", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#f9f9f9" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="lf-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(0,0,0,0.1)", borderTopColor:"#111", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="lf-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="lf-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="lf-slot-plus">+</span><span className="lf-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(0,0,0,0.1)", borderTopColor:"#111", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color:"#111", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #eee", boxShadow:"0 4px 12px rgba(0,0,0,0.08)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#111", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #ddd" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color:"#111", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.65 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor="#111"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #111", background:"#111", color:"#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"500" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #ddd", background:"transparent", color:"#111", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(0,0,0,0.03)", border: connected ? "2px solid #111" : "2px dashed #888", transition: "all 0.2s" }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 18, color: "#111", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em" }}>Tap to add media</div>}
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
           <div style={{ fontSize: 26, fontWeight:300, color: "#ccc", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #e0e0e0", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#111", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700 }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #e0e0e0", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700 }}>Edit BG</span>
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

function LucidFramesTemplate({ 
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
            : <span style={{ fontSize:11, color:"#999", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.9)", border:"1px solid #eee", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

LucidFramesTemplate.PAGE_COUNT = LUCID_FRAMES_PAGE_COUNT;
LucidFramesTemplate.PAGES = PAGES;
LucidFramesTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default LucidFramesTemplate;