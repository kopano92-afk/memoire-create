import { useState } from "react";
import "./FoodMagazineTemplate.css";
import ShapeQR from "../components/ShapeQR";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

// This is the template's real, native canvas size. Personalisation.jsx's
// A4Stage reads these off the component (see the static assignment at the
// bottom of this file) and does ALL scaling itself — this template renders
// at exactly this resolution and never scales itself. Do not reintroduce a
// ResizeObserver/useScale hook here; that caused a double-scaling bug where
// the canvas rendered small and stranded in a corner of the page.
const DESIGN_WIDTH = 1000;
const DESIGN_HEIGHT = 1414;
export const FOOD_MAGAZINE_PAGE_COUNT = 12;

const SPIN_STYLE = `@keyframes fm2-spin { to { transform: rotate(360deg); } }`;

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

// Fixed-position photo slot. Position/size come from the layout array and never change.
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
    <div className="fm2-slot"
      style={{ position:"absolute", ...style, cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}>

      {url ? (
        <img className="fm2-slot-img" src={url} alt={label}
          style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
      ) : (
        <div className="fm2-slot-empty" onClick={handleClick}>
          {isUploading ? (
            <><div style={{ width:30, height:30, border:"3px solid rgba(17,17,17,0.25)", borderTopColor:"#111", borderRadius:"50%", animation:"fm2-spin 0.8s linear infinite" }} /><span className="fm2-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
          ) : hasError ? (
            <><span style={{ fontSize:20 }}>⚠️</span><span className="fm2-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
          ) : (
            <><span className="fm2-slot-plus">+</span><span className="fm2-slot-label">{label}</span></>
          )}
        </div>
      )}

      {isUploading && url && (
        <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12 }}>
          <div style={{ width:38, height:38, border:"3px solid rgba(17,17,17,0.25)", borderTopColor:"#111", borderRadius:"50%", animation:"fm2-spin 0.8s linear infinite" }} />
          <span style={{ color:"#111", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
        </div>
      )}

      {url && showControls && editable && !isUploading && !showTrayPicker && (
        <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.9)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #ddd" }}
          onMouseEnter={() => setShowControls(true)}>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }} title="Zoom out">−</button>
          <span style={{ color:"#111", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }} title="Zoom in">+</button>
          <div style={{ width:1, height:16, background:"rgba(0,0,0,0.1)", margin:"0 2px" }} />
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }} title="Pan up">↑</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }} title="Pan down">↓</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }} title="Pan left">←</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }} title="Pan right">→</button>
          <div style={{ width:1, height:16, background:"rgba(0,0,0,0.1)", margin:"0 2px" }} />
          <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }} title="Reset">↺</button>
          <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }} title="Change photo">✎</button>
        </div>
      )}

      {showTrayPicker && (
        <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:16, gap:12, border:"1px solid #e2e2e2" }}
          onClick={e => e.stopPropagation()}>
          <span style={{ color:"#111", fontSize:12, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.6 }}>Choose a photo</span>
          {hasTray && (
            <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:180, overflowY:"auto" }}>
              {photoTray.map(item => (
                <img key={item.id} src={item.dataUrl} alt={item.name}
                  onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                  style={{ width:64, height:64, objectFit:"cover", cursor:"pointer", borderRadius:3, border:"2px solid transparent", transition:"border-color 0.15s" }}
                  onMouseEnter={e => e.target.style.borderColor="#111"}
                  onMouseLeave={e => e.target.style.borderColor="transparent"} />
              ))}
            </div>
          )}
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
              style={{ padding:"7px 14px", borderRadius:3, border:"1px solid #111", background:"#111", color:"white", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
              Browse files
            </button>
            <button onClick={() => setShowTrayPicker(false)}
              style={{ padding:"7px 14px", borderRadius:3, border:"none", background:"#eee", color:"#111", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shape = "square", label = "add link" }) {
  const raw = textValues?.[slotKey] || "";
  const [hover, setHover] = useState(false);
  const isCircle = shape === "circle" || slotKey.toLowerCase().includes("nfc") || label.toLowerCase().includes("nfc");

  const openEditor = () => editable && onLinkClick && onLinkClick(slotKey, label, raw, isCircle);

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
        className="fm2-slot"
        style={{
          position: "absolute", ...style,
          borderRadius: "50%",
          border: connected ? "2px solid #111" : "2px dashed #999",
          background: connected ? "#fff" : "rgba(0,0,0,0.03)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: editable ? "pointer" : "default",
          overflow: "hidden",
          transition: "all 0.2s"
        }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onClick={openEditor}
      >
        <div className="fm2-slot-empty" style={{ gap:4, background:"transparent", textAlign:"center" }}>
          <span style={{ fontFamily:"'Playfair Display', serif", fontWeight:900, fontSize:24, color:"#111", letterSpacing:"0.04em", marginBottom: 4 }}>))) NFC</span>
          {editable && isLinked && <span style={{ fontFamily:"'DM Sans', sans-serif", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", color:"#111", marginTop:4, fontWeight:700 }}>✓ Link connected</span>}
          {editable && isMediaPending && <span style={{ fontFamily:"'DM Sans', sans-serif", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", color:"#111", marginTop:4, fontWeight:700 }}>{nfcValue.mediaType} uploaded</span>}
          {editable && isMediaReady && <span style={{ fontFamily:"'DM Sans', sans-serif", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", color:"#111", marginTop:4, fontWeight:700 }}>✓ NFC ready</span>}
          {editable && !connected && <span style={{ fontFamily:"'DM Sans', sans-serif", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", color:"#111", marginTop:4, fontWeight:700 }}>Tap to add media</span>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div
      className="fm2-slot"
      style={{
        position: "absolute", ...style,
        borderRadius: 0,
        border: url ? "none" : "1px solid rgba(0,0,0,0.08)",
        background: url ? "transparent" : "rgba(0,0,0,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: editable ? "pointer" : "default",
        overflow: "hidden",
        transition: "all 0.2s"
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={openEditor}
    >
      {url ? (
        <div style={{ width: "100%", height: "100%", display:"flex", alignItems:"center", justifyContent:"center", background:"#fff", padding:6, boxSizing: "border-box", borderRadius: 4 }}>
          <ShapeQR url={url} size="100%" color="#111" bgColor="#ffffff" />
        </div>
      ) : (
        <div className="fm2-slot-empty">
          <span className="fm2-slot-plus">+</span>
          <span className="fm2-slot-label">{label}</span>
        </div>
      )}

      {url && editable && hover && (
        <span style={{ position:"absolute", bottom:6, left:"50%", transform:"translateX(-50%)", background:"rgba(17,17,17,0.85)", color:"white", fontSize:10, padding:"4px 10px", borderRadius:10 }}>
          tap to edit link
        </span>
      )}
    </div>
  );
}

// Fixed-position text field — click to edit or clear existing copy.
function LockedText({ fieldKey, textValues, onTextChange, editable, defaultText, className, textStyles, onFocusField, style }) {
  const value = textValues[fieldKey] ?? defaultText ?? "";
  const ts = textStyles?.[fieldKey] || {};
  const [hover, setHover] = useState(false);
  const appliedStyle = {
    ...(ts.fontFamily ? { fontFamily: ts.fontFamily } : {}),
    ...(ts.fontWeight ? { fontWeight: ts.fontWeight } : {}),
    ...(ts.fontStyle ? { fontStyle: ts.fontStyle } : {}),
    ...(ts.fontSize ? { fontSize: `${ts.fontSize}px` } : {}),
    ...(ts.color ? { color: ts.color } : {}),
    ...(ts.textAlign ? { textAlign: ts.textAlign } : {}),
  };

  return (
    <div
      style={{ position: "absolute", ...style }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div
        className={className || "fm2-body-serif"}
        style={appliedStyle}
        contentEditable={editable}
        suppressContentEditableWarning
        onFocus={() => editable && onFocusField && onFocusField(fieldKey)}
        onBlur={e => onTextChange && onTextChange(fieldKey, e.currentTarget.innerText)}
      >
        {value}
      </div>
      {editable && hover && value && (
        <button
          onMouseDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); onTextChange && onTextChange(fieldKey, ""); }}
          title="Clear this text (click the field again to re-add it)"
          style={{ position:"absolute", top:-10, right:-10, width:18, height:18, borderRadius:"50%", background:"#111", color:"white", border:"none", fontSize:10, cursor:"pointer", zIndex:5, display:"flex", alignItems:"center", justifyContent:"center", lineHeight:1 }}
        >✕</button>
      )}
    </div>
  );
}

function StaticBlock({ style, className, children }) {
  return <div className={className} style={{ position:"absolute", ...style }}>{children}</div>;
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"fm2-1-bg", className:"fm2-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: -1 }, content:"" },
    { type:"text", key:"fm2-1-eyebrow", defaultText:"THE DESSERT ISSUE", className:"fm2-eyebrow-bold", style:{ top:110, left:60, width:400 } },
    { type:"text", key:"fm2-1-month", defaultText:"MONTH\nYEAR", className:"fm2-eyebrow-right", style:{ top:105, left:680, width:120 } },
    { type:"text", key:"fm2-1-issue", defaultText:"ISSUE\nNUMBER", className:"fm2-eyebrow-right", style:{ top:105, left:850, width:110 } },
    { type:"text", key:"fm2-1-title-top", defaultText:"COUNTERTOP", className:"fm2-huge-title", style:{ top:190, left:50, width:900 } },
    { type:"slot", key:"fm2-1-photo", label:"cover food photo", style:{ top:400, left:60, width:880, height:540 } },
    { type:"text", key:"fm2-1-title-bottom", defaultText:"MAGAZINE", className:"fm2-huge-title", style:{ top:960, left:130, width:900 } },
    { type:"text", key:"fm2-1-pill1", defaultText:"OUR FOOLPROOF CHOCOLATE CAKE RECIPE", className:"fm2-pill-text", style:{ top:1240, left:60, width:220 } },
    { type:"text", key:"fm2-1-pill2", defaultText:"EUROPE'S #1 PASTRY CHEF", className:"fm2-pill-text", style:{ top:1240, left:295, width:170 } },
    { type:"text", key:"fm2-1-pill3", defaultText:"BROWNIES TO DIE FOR", className:"fm2-pill-text", style:{ top:1240, left:480, width:170 } },
    { type:"text", key:"fm2-1-pill4", defaultText:"INSIDE THE WORLD'S MOST FAMOUS ICE CREAM BRAND", className:"fm2-pill-text", style:{ top:1240, left:665, width:275 } },
  ],
  // PAGE 2
  [
    { type:"text", key:"fm2-2-heading", defaultText:"FROM THE\nEDITOR", className:"fm2-heading-huge", style:{ top:80, left:60, width:700 } },
    { type:"slot", key:"fm2-2-photo", label:"editor portrait", style:{ top:390, left:60, width:880, height:520 } },
    { type:"text", key:"fm2-2-body1", defaultText:"An editor's letter is a message written for a variety of purposes, from friendly to formal. They can help the reader understand the content and creative direction of a certain issue.", className:"fm2-body-serif", style:{ top:960, left:500, width:440 } },
    { type:"text", key:"fm2-2-body2", defaultText:"If you're thinking of writing an editor's letter yourself, make your intentions clear from the start. For the main content, there are often three main parts: the introduction, main paragraph, and conclusion.", className:"fm2-body-serif", style:{ top:1130, left:500, width:440 } },
  ],
  // PAGE 3
  [
    { type:"static", key:"fm2-3-bg", className:"fm2-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: -1 }, content:"" },
    { type:"text", key:"fm2-3-heading", defaultText:"JUST\nDESSERTS", className:"fm2-heading-huge", style:{ top:100, left:60, width:600 } },
    { type:"static", key:"fm2-3-circle", className:"fm2-circle-outline", style:{ top:120, left:750, width:200, height:200 }, content:"" },
    { type:"text", key:"fm2-3-num", defaultText:"01", className:"fm2-circle-num", style:{ top:170, left:750, width:200 } },
    { type:"text", key:"fm2-3-kicker", defaultText:"A short intro or kicker of the article will go here. This part acts as a bridge between the headline and the article itself.", className:"fm2-small-bold", style:{ top:420, left:60, width:600 } },
    { type:"slot", key:"fm2-3-photo", label:"dessert photo", style:{ top:520, left:60, width:880, height:540 } },
    { type:"text", key:"fm2-3-byline", defaultText:"BY MARGARITA PEREZ.\nPHOTOGRAPHY BY FRANCOIS MERCER", className:"fm2-byline", style:{ top:1090, left:60, width:700 } },
  ],
  // PAGE 4
  [
    { type:"slot", key:"fm2-4-photo-main", label:"bagel grid photo", style:{ top:80, left:60, width:880, height:520 } },
    { type:"slot", key:"fm2-4-photo-small", label:"dessert plate photo", style:{ top:660, left:60, width:420, height:340 } },
    { type:"text", key:"fm2-4-body", defaultText:"A magazine is a periodical publication, which can either be printed or published electronically. It is issued regularly, usually every week or every month.", className:"fm2-body-serif", style:{ top:660, left:520, width:420 } },
    { type:"text", key:"fm2-4-caption", defaultText:"Here, you can place a caption for the photo. It can be a short description or it can credit the production team.", className:"fm2-caption-plain", style:{ top:1020, left:60, width:880 } },
  ],
  // PAGE 5
  [
    { type:"text", key:"fm2-5-heading", defaultText:"TRISTAN CLOUSSO", className:"fm2-heading-wide", style:{ top:80, left:60, width:900 } },
    { type:"text", key:"fm2-5-byline", defaultText:"BY NOAH SCHUMACHER\nPHOTOGRAPHY BY FRANCISCO ANDRADE", className:"fm2-byline", style:{ top:230, left:60, width:700 } },
    { type:"slot", key:"fm2-5-photo", label:"portrait photo", style:{ top:330, left:60, width:880, height:520 } },
    { type:"static", key:"fm2-5-circle", className:"fm2-circle-outline", style:{ top:900, left:60, width:200, height:200 }, content:"" },
    { type:"text", key:"fm2-5-num", defaultText:"02", className:"fm2-circle-num", style:{ top:950, left:60, width:200 } },
    { type:"text", key:"fm2-5-body", defaultText:"A magazine is a periodical publication, which can either be printed or published electronically. It is issued regularly, containing articles, stories, photographs, and advertisements.", className:"fm2-body-serif", style:{ top:900, left:320, width:620 } },
  ],
  // PAGE 6
  [
    { type:"slot", key:"fm2-6-photo", label:"full bleed texture photo", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"text", key:"fm2-6-byline-top", defaultText:"BY ROSA MARIA AGUADO", className:"fm2-byline-overlay-center", style:{ top:110, left:0, width:1000 } },
    { type:"static", key:"fm2-6-circle", className:"fm2-circle-outline-dark", style:{ top:270, left:400, width:200, height:200 }, content:"" },
    { type:"text", key:"fm2-6-num", defaultText:"03", className:"fm2-circle-num", style:{ top:320, left:400, width:200 } },
    { type:"text", key:"fm2-6-heading", defaultText:"INSIDE THE\nBELLARMINE\nICE CREAM CO.", className:"fm2-heading-huge-center", style:{ top:530, left:100, width:800 } },
    { type:"text", key:"fm2-6-byline-bottom", defaultText:"PHOTOGRAPHY BY HANNAH MORALES", className:"fm2-byline-overlay-center", style:{ top:960, left:0, width:1000 } },
  ],
  // PAGE 7
  [
    { type:"static", key:"fm2-7-circle", className:"fm2-circle-outline", style:{ top:80, left:60, width:200, height:200 }, content:"" },
    { type:"text", key:"fm2-7-num", defaultText:"04", className:"fm2-circle-num", style:{ top:130, left:60, width:200 } },
    { type:"slot", key:"fm2-7-photo", label:"brownie stack photo", style:{ top:80, left:340, width:600, height:560 } },
    { type:"text", key:"fm2-7-heading", defaultText:"THE BIG BAKE:\nDUBOIS BROWNIES", className:"fm2-heading-large", style:{ top:670, left:60, width:880 } },
    { type:"text", key:"fm2-7-byline", defaultText:"BY CARLY FERRIS\nPHOTOGRAPHY BY HANNAH MORALES", className:"fm2-byline", style:{ top:900, left:60, width:700 } },
  ],
  // PAGE 8
  [
    { type:"slot", key:"fm2-8-photo", label:"brownie bite photo", style:{ top:80, left:60, width:880, height:560 } },
    { type:"text", key:"fm2-8-heading", defaultText:"A SHORT INTRO OR KICKER OF THE ARTICLE WILL GO HERE.", className:"fm2-heading-medium", style:{ top:670, left:60, width:400 } },
    { type:"text", key:"fm2-8-body", defaultText:"A magazine is a periodical publication, which can either be printed or published electronically. It is issued regularly and contains articles, stories, photographs, and advertisements.", className:"fm2-body-serif", style:{ top:670, left:500, width:440 } },
  ],
  // PAGE 9
  [
    { type:"slot", key:"fm2-9-photo", label:"knife spread full bleed", style:{ top:0, left:480, width:520, height:1414 } },
    { type:"text", key:"fm2-9-heading", defaultText:"SPREAD\nOF THE\nMONTH", className:"fm2-heading-huge", style:{ top:100, left:60, width:400 } },
    { type:"text", key:"fm2-9-kicker", defaultText:"A short intro or kicker of the article will go here. This part acts as a bridge between the headline and the article itself.", className:"fm2-small-bold", style:{ top:560, left:60, width:400 } },
    { type:"text", key:"fm2-9-byline", defaultText:"BY PHYLLIS SCHWAIGER\nPHOTOGRAPHY BY JIN AE SOO", className:"fm2-byline", style:{ top:1100, left:60, width:400 } },
  ],
  // PAGE 10
  [
    { type:"slot", key:"fm2-10-p1", label:"photo one", style:{ top:80, left:60, width:400, height:400 } },
    { type:"slot", key:"fm2-10-p2", label:"photo two", style:{ top:80, left:540, width:400, height:400 } },
    { type:"text", key:"fm2-10-cap1", defaultText:"Photo caption. Include short description or credits.", className:"fm2-caption-center", style:{ top:495, left:60, width:400 } },
    { type:"text", key:"fm2-10-cap2", defaultText:"Photo caption. Include short description or credits.", className:"fm2-caption-center", style:{ top:495, left:540, width:400 } },
    { type:"slot", key:"fm2-10-p3", label:"photo three", style:{ top:560, left:60, width:400, height:400 } },
    { type:"slot", key:"fm2-10-p4", label:"photo four", style:{ top:560, left:540, width:400, height:400 } },
    { type:"text", key:"fm2-10-cap3", defaultText:"Photo caption. Include short description or credits.", className:"fm2-caption-center", style:{ top:975, left:60, width:400 } },
    { type:"text", key:"fm2-10-cap4", defaultText:"Photo caption. Include short description or credits.", className:"fm2-caption-center", style:{ top:975, left:540, width:400 } },
  ],
  // PAGE 11 — Scan & Tap
  [
    { type:"slot-locked", key:"fm2-11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex:0 } },
    { type:"text", key:"fm2-11-eyebrow", defaultText:"CONNECT WITH US", className:"fm2-eyebrow-dark-center", style:{ top:110, left:0, width:1000, zIndex:10 } },
    { type:"text", key:"fm2-11-heading", defaultText:"SCAN & TAP", className:"fm2-heading-xl-center", style:{ top:160, left:0, width:1000, zIndex:10 } },
    { type:"text", key:"fm2-11-body", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam commodo molestie lectus, vel dapibus leo fermentum non.", className:"fm2-body-center", style:{ top:290, left:200, width:600, zIndex:10 } },
    
    { type:"qr", key:"fm2-11-qr1", shape:"square", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex:10 } },
    { type:"text", key:"fm2-11-qr1-label", defaultText:"Scan to watch the video", className:"fm2-caption-center", style:{ top:775, left:170, width:300, zIndex:10 } },
    
    { type:"qr", key:"fm2-11-qr2", shape:"square", label:"paste playlist link", style:{ top:460, left:530, width:300, height:300, zIndex:10 } },
    { type:"text", key:"fm2-11-qr2-label", defaultText:"Scan to view the playlist", className:"fm2-caption-center", style:{ top:775, left:530, width:300, zIndex:10 } },
    
    { type:"qr", key:"fm2-11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex:10 } },
    { type:"text", key:"fm2-11-nfc-label", defaultText:"Tap to relive the moment", className:"fm2-heading-small-center", style:{ top:1195, left:200, width:600, zIndex:10 } },
    { type:"text", key:"fm2-11-nfc-note", defaultText:"This magazine includes an embedded NFC tag — hold your phone near this page to instantly play our video.", className:"fm2-small-dark-center", style:{ top:1250, left:150, width:700, zIndex:10 } },
  ],
  // PAGE 12
  [
    { type:"text", key:"fm2-12-heading", defaultText:"FOOLPROOF\nCHOCOLATE CAKE", className:"fm2-heading-large", style:{ top:80, left:60, width:600 } },
    { type:"text", key:"fm2-12-byline", defaultText:"BY AARON LOEB\nPHOTOGRAPHY BY\nJIN AE SOO", className:"fm2-byline", style:{ top:340, left:60, width:400 } },
    { type:"slot", key:"fm2-12-photo", label:"cake photo", style:{ top:390, left:520, width:420, height:560 } },
    { type:"text", key:"fm2-12-ingredients-heading", defaultText:"INGREDIENTS:", className:"fm2-small-heading", style:{ top:640, left:60, width:400 } },
    { type:"text", key:"fm2-12-ingredients", defaultText:"1 kg main ingredient\n1 1/2 l superior stock\n2 Tbsp secret sauce\n1/4 c garnish\nA dash of seasoning", className:"fm2-body-serif", style:{ top:700, left:60, width:400 } },
    { type:"text", key:"fm2-12-body", defaultText:"Passed down from generation to generation, the classic recipe card is an honored tradition that brings families together. List down the ingredients and steps for preparation.", className:"fm2-body-serif", style:{ top:900, left:60, width:400 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"fm11-fall-bg", className:"fm2-cream-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"fm11-fall-eyebrow", defaultText:"BEHIND THE SCENES", className:"fm2-eyebrow-bold", style:{ top:100, left:60, width:880, zIndex: 5, textAlign: "center" } },
  { type:"text", key:"fm11-fall-heading", defaultText:"THE TASTING MENU", className:"fm2-heading-huge", style:{ top:140, left:60, width:880, zIndex: 5, textAlign: "center", fontSize: 72 } },
  
  { type:"slot", key:"fm11-fall-1", label:"main tasting plate", style:{ top:280, left:60, width:880, height:500, zIndex: 1 } },
  
  { type:"slot", key:"fm11-fall-2", label:"detail one", style:{ top:820, left:60, width:420, height:380, zIndex: 1 } },
  { type:"slot", key:"fm11-fall-3", label:"detail two", style:{ top:820, left:520, width:420, height:380, zIndex: 1 } },
  
  { type:"text", key:"fm11-fall-footer", defaultText:"Exclusive outtakes from the culinary team's final plating session.", className:"fm2-caption-plain", style:{ top:1240, left:60, width:880, zIndex: 5, textAlign: "center" } },
];

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, onFocusField, editable, uploadStatus, photoTray, onLinkClick, bgOpacityOverride } = ctx;

  if (el.type === "slot-locked") {
    if (el.isBackground) {
      return [
        <div key={`${el.key}-img`} style={{ ...el.style, position: "absolute", zIndex: el.style.zIndex || 0 }}>
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: bgOpacityOverride ?? (el.imageOpacity || 0.15), pointerEvents: "none" }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
          </div>
        </div>,
        editable && !photos[el.key] ? (
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#111", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Edit BG</span>
          </div>
        ) : null
      ];
    }
  }

  if (el.type === "slot") {
    return (
      <PhotoSlot key={el.key} slotKey={el.key} photos={photos} onPhotoSlotClick={onPhotoSlotClick} onPhotoFromTray={onPhotoFromTray}
        editable={editable} style={el.style} label={el.label} rounded={el.rounded}
        uploadStatus={uploadStatus} photoTray={photoTray} imageOpacity={el.imageOpacity} />
    );
  }
  if (el.type === "qr") {
    return (
      <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable}
        shape={el.shape} label={el.label} style={el.style} />
    );
  }
  if (el.type === "text") {
    return (
      <LockedText key={el.key} fieldKey={el.key} textValues={textValues} onTextChange={onTextChange}
        editable={editable} defaultText={el.defaultText} className={el.className} textStyles={textStyles}
        onFocusField={onFocusField} style={el.style} />
    );
  }
  if (el.type === "static") return <StaticBlock key={el.key} style={el.style} className={el.className}>{el.content}</StaticBlock>;
  return null;
}

// ── MAIN ────────────────────────────────────────────────────────────
export default function FoodMagazineTemplate({ photos={}, textValues={}, textStyles={}, onPhotoSlotClick, onTextChange, onTextStyleChange, editable=true, initialPage=0, photoUploadStatus={}, photoTray=[], onPhotoFromTray, onLinkClick, bgOpacityOverride, showNfcPage=true }) {
  const page = Math.min(Math.max(initialPage, 0), PAGES.length - 1);
  const [focusedField, setFocusedField] = useState(null);
  const ctx = { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, onFocusField: setFocusedField, editable, uploadStatus: photoUploadStatus, photoTray, onLinkClick, bgOpacityOverride };

  let elementsToRender = PAGES[page];
  if (page === 10 && showNfcPage === false) {
    elementsToRender = GALLERY_FALLBACK_PAGE;
  }
  elementsToRender = useMagazineDesign(elementsToRender, page);

  return (
    <div className="fm2-wrapper" style={{ position: "relative", width: DESIGN_WIDTH, height: DESIGN_HEIGHT, maxWidth: "none", minWidth: 0, margin: 0, padding: 0 }}>
      <style>{SPIN_STYLE}</style>
      <div className={`fm2-canvas`} style={{ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, maxWidth: "none", minWidth: 0, margin: 0, padding: 0, position: "relative", isolation: "isolate" }}>
        {elementsToRender.map(el => renderElement(el, ctx))}
      </div>

      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: focusedField ? "auto" : "none" }}>
          {focusedField
            ? <TextFormattingBar fieldKey={focusedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#111", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.85)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition · Tap a QR/NFC circle to set its link</span>}
        </div>
      )}
    </div>
  );
}

FoodMagazineTemplate.PAGE_COUNT = FOOD_MAGAZINE_PAGE_COUNT;
FoodMagazineTemplate.PAGES = PAGES;
FoodMagazineTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;