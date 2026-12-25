import { useState } from "react";
import "./CinematicFramesTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const CINEMATIC_FRAMES_PAGE_COUNT = 12;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#1a1a1a", border:"1px solid #333", borderRadius:4, padding:"6px 10px", boxShadow:"0 4px 12px rgba(0,0,0,0.5)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#888", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#080808", border:"1px solid #333", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#333" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#fff" : "transparent", border:"1px solid #333", color: ts.fontWeight==="700" ? "#000" : "#fff", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#fff" : "transparent", border:"1px solid #333", color: ts.fontStyle==="italic" ? "#000" : "#fff", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#333" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#080808", border:"1px solid #333", color:"#fff", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","12","14","16","18","24","32","48","56","64","84","110"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#333" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#fff" : "transparent", border:"1px solid #333", color: (ts.textAlign||"left")===a ? "#000":"#fff", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#333" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#ffffff", border:"1px solid #555" }} />
        <span style={{ fontSize:11, color:"#888" }}>Color</span>
        <input type="color" value={ts.color || "#ffffff"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#333" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"cf1-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf1-hero", label:"cover photo", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"cf1-overlay", className:"cf-cover-overlay", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cf1-sub", defaultText:"A VISUAL COLLECTION", className:"cf-sub", style:{ top:1080, left:80, width:840 } },
    { type:"text", key:"cf1-title", defaultText:"Cinematic\nFrames", className:"cf-title", style:{ top:1120, left:80, width:840 } },
  ],
  // PAGE 2 — Stacked Landscapes
  [
    { type:"static", key:"cf2-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf2-p1", label:"landscape one", style:{ top:120, left:80, width:840, height:480 } },
    { type:"slot", key:"cf2-p2", label:"landscape two", style:{ top:660, left:80, width:840, height:480 } },
    { type:"text", key:"cf2-caption", defaultText:"01 // WIDE SHOTS", className:"cf-caption", style:{ top:1200, left:80, width:840 } },
  ],
  // PAGE 3 — Portrait Focus
  [
    { type:"static", key:"cf3-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf3-hero", label:"portrait focus", style:{ top:120, left:180, width:640, height:960 } },
    { type:"text", key:"cf3-eyebrow", defaultText:"THE SUBJECT", className:"cf-eyebrow-center", style:{ top:1140, left:180, width:640 } },
    { type:"text", key:"cf3-body", defaultText:"A singular focus, separating the subject from the noise of the background.", className:"cf-body-center", style:{ top:1180, left:250, width:500 } },
  ],
  // PAGE 4 — 4-Frame Grid
  [
    { type:"static", key:"cf4-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf4-p1", label:"frame 1", style:{ top:120, left:80, width:400, height:500 } },
    { type:"slot", key:"cf4-p2", label:"frame 2", style:{ top:120, left:520, width:400, height:500 } },
    { type:"slot", key:"cf4-p3", label:"frame 3", style:{ top:660, left:80, width:400, height:500 } },
    { type:"slot", key:"cf4-p4", label:"frame 4", style:{ top:660, left:520, width:400, height:500 } },
    { type:"text", key:"cf4-caption", defaultText:"02 // THE DETAILS", className:"cf-caption", style:{ top:1220, left:80, width:840 } },
  ],
  // PAGE 5 — Full Bleed
  [
    { type:"static", key:"cf5-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf5-hero", label:"full bleed imagery", style:{ top:0, left:0, width:1000, height:1414 } },
  ],
  // PAGE 6 — Film Strip
  [
    { type:"static", key:"cf6-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cf6-heading", defaultText:"In Sequence", className:"cf-heading-center", style:{ top:120, left:0, width:1000 } },
    { type:"slot", key:"cf6-p1", label:"sequence 1", style:{ top:260, left:280, width:440, height:280 } },
    { type:"slot", key:"cf6-p2", label:"sequence 2", style:{ top:580, left:280, width:440, height:280 } },
    { type:"slot", key:"cf6-p3", label:"sequence 3", style:{ top:900, left:280, width:440, height:280 } },
  ],
  // PAGE 7 — Asymmetric Layout
  [
    { type:"static", key:"cf7-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf7-large", label:"large frame", style:{ top:120, left:80, width:540, height:720 } },
    { type:"slot", key:"cf7-small1", label:"small upper", style:{ top:120, left:660, width:260, height:340 } },
    { type:"slot", key:"cf7-small2", label:"small lower", style:{ top:500, left:660, width:260, height:340 } },
    { type:"text", key:"cf7-body", defaultText:"Balance is found not in perfect symmetry, but in the tension between weight and empty space.", className:"cf-body", style:{ top:920, left:80, width:400 } },
  ],
  // PAGE 8 — Focus & Blur
  [
    { type:"static", key:"cf8-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf8-left", label:"left frame", style:{ top:240, left:80, width:400, height:600 } },
    { type:"slot", key:"cf8-right", label:"right frame", style:{ top:480, left:520, width:400, height:600 } },
    { type:"text", key:"cf8-caption", defaultText:"03 // DEPTH OF FIELD", className:"cf-caption", style:{ top:1160, left:520, width:400 } },
  ],
  // PAGE 9 — Triptych
  [
    { type:"static", key:"cf9-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf9-p1", label:"panel one", style:{ top:120, left:60, width:266, height:1093 } },
    { type:"slot", key:"cf9-p2", label:"panel two", style:{ top:120, left:366, width:266, height:1093 } },
    { type:"slot", key:"cf9-p3", label:"panel three", style:{ top:120, left:672, width:266, height:1093 } },
  ],
  // PAGE 10 — Quote & Hero
  [
    { type:"static", key:"cf10-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf10-hero", label:"full bleed image", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"cf10-scrim", className:"cf-scrim-bottom", style:{ top:800, left:0, width:1000, height:533 }, content:"" },
    { type:"text", key:"cf10-quote", defaultText:"“Photography is the story I fail to put into words.”", className:"cf-quote", style:{ top:1100, left:100, width:800 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"cf11-bg-solid", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"cf11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.1, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"cf11-eyebrow", defaultText:"CONNECT WITH US", className:"cf-eyebrow-center", style:{ top:110, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"cf11-heading", defaultText:"Scan & Tap", className:"cf-heading-center", style:{ top:150, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"cf11-body", defaultText:"A few more ways to view the collection — scan for the reel, or tap for the digital gallery.", className:"cf-body-center", style:{ top:260, left:200, width:600, zIndex: 10 } },
    
    { type:"qr", key:"cf11-qr1", shape:"square", label:"paste reel link", style:{ top:440, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"cf11-qr1-label", defaultText:"SCAN FOR THE REEL", className:"cf-sub-center", style:{ top:775, left:170, width:300, zIndex: 10 } },
    
    { type:"qr", key:"cf11-qr2", shape:"square", label:"paste gallery link", style:{ top:440, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"cf11-qr2-label", defaultText:"SCAN FOR GALLERY", className:"cf-sub-center", style:{ top:775, left:530, width:300, zIndex: 10 } },
    
    { type:"qr", key:"cf11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"cf11-nfc-label", defaultText:"Tap to unlock the archive", className:"cf-quote", style:{ top:1195, left:200, width:600, fontSize:26, zIndex: 10 } },
    { type:"text", key:"cf11-nfc-note", defaultText:"Hold your phone near this page to instantly load the digital portfolio.", className:"cf-body-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"cf12-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"cf12-photo", label:"closing full bleed", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"static", key:"cf12-overlay", className:"cf-cover-overlay", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"cf12-title", defaultText:"Cinematic\nFrames", className:"cf-title-center", style:{ top:1080, left:100, width:800 } },
  ],
];

// Fallback gallery without the background image
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"cf11-fall-bg", className:"cf-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"slot", key:"cf11-fall-1", label:"cinematic wide", style:{ top:100, left:100, width:800, height:450, zIndex: 2 } }, 
  { type:"slot", key:"cf11-fall-2", label:"portrait detail", style:{ top:600, left:100, width:380, height:600, zIndex: 2 } }, 
  { type:"slot", key:"cf11-fall-3", label:"b-roll 1", style:{ top:600, left:520, width:380, height:280, zIndex: 2 } }, 
  { type:"slot", key:"cf11-fall-4", label:"b-roll 2", style:{ top:920, left:520, width:380, height:280, zIndex: 2 } }, 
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

  const btnStyle = { background:"rgba(20,20,20,0.85)", border:"1px solid rgba(255,255,255,0.25)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#141414" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="cf-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(255,255,255,0.1)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="cf-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="cf-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="cf-slot-plus">+</span><span className="cf-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(20,20,20,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(255,255,255,0.1)", borderTopColor:"#fff", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color:"#aaa", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(20,20,20,0.9)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #333" }}>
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
          <div style={{ position:"absolute", inset:0, background:"rgba(20,20,20,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #333" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color:"#fff", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.65 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor="#fff"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #555", background:"#fff", color:"#000", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"500" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #333", background:"transparent", color:"#fff", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
  const isCircle = shape === "circle";
  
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
      <div className="cf-qr-frame"
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "transparent", border: connected ? "2px solid #fff" : "2px dashed #555", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 18, color: connected ? "#000" : "#fff", letterSpacing:"0.1em" }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#000", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight:700 }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#000", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight:700 }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#000", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif", fontWeight:700 }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className="cf-qr-frame"
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4, transition: "all 0.2s", background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "1px solid #333", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div className="cf-qr-inner" style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, borderRadius: 4, boxSizing: "border-box", background: "#fff" }}>
          <ShapeQR url={url} color="#000" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "#555", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(26,26,26,0.95)", border: "1px solid #444", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.5)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#fff", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#fff", fontWeight: 700 }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(26,26,26,0.95)", border: "1px solid #444", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.5)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#fff", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#fff", fontWeight: 700 }}>Edit BG</span>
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

function CinematicFramesTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#080808", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#888", fontFamily:"'DM Sans',sans-serif", background:"rgba(20,20,20,0.9)", border:"1px solid #333", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

CinematicFramesTemplate.PAGE_COUNT = CINEMATIC_FRAMES_PAGE_COUNT;
CinematicFramesTemplate.PAGES = PAGES;
CinematicFramesTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default CinematicFramesTemplate;