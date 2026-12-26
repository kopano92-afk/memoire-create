import { useState } from "react";
import "./DishDineTemplate.css";
import ShapeQR from "../components/ShapeQR";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

// Native canvas size. NOT read off this component by A4Stage — looked up from
// Personalisation.jsx's TEMPLATE_CANVAS_SIZES table (templateId: 26) instead.
// Do not reintroduce internal scaling, and do not let wrapper CSS (max-width,
// flex-centering, etc.) constrain this below its real pixel size.
const DESIGN_WIDTH = 1000;
const DESIGN_HEIGHT = 1414;
export const DISH_DINE_PAGE_COUNT = 12;

const SPIN_STYLE = `@keyframes dd-spin { to { transform: rotate(360deg); } }`;

const FONTS = [
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Georgia",    value: "Georgia, serif" },
  { label: "Mono",       value: "'Courier New', monospace" },
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fafafa", border:"1px solid #e2e2e2", borderRadius:4, padding:"6px 10px", boxShadow:"0 2px 8px rgba(0,0,0,0.06)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#999", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"white", border:"1px solid #e2e2e2", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#111" : "transparent", border:"1px solid #e2e2e2", color: ts.fontWeight==="700" ? "white" : "#111", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#111" : "transparent", border:"1px solid #e2e2e2", color: ts.fontStyle==="italic" ? "white" : "#111", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"white", border:"1px solid #e2e2e2", color:"#111", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["10","11","12","13","14","16","18","20","24","28","32","36","42","48","56","64","72"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#111" : "transparent", border:"1px solid #e2e2e2", color: (ts.textAlign||"left")===a ? "white":"#111", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:12 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#111", border:"2px solid #e2e2e2" }} />
        <span style={{ fontSize:11, color:"#999" }}>Color</span>
        <input type="color" value={ts.color || "#111111"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#e2e2e2" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, rounded, uploadStatus, photoTray, imageOpacity }) {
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

  const btnStyle = { background:"rgba(30,20,10,0.85)", border:"1px solid rgba(255,255,255,0.2)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className="dd-slot"
      style={{ ...style, borderRadius: rounded || 0, cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}>

      {url ? (
        <img className="dd-slot-img" src={url} alt={label}
          style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
      ) : (
        <div className="dd-slot-empty" onClick={handleClick}>
          {isUploading ? (
            <><div style={{ width:30, height:30, border:"3px solid rgba(150,120,90,0.25)", borderTopColor:"#8a5a3a", borderRadius:"50%", animation:"dd-spin 0.8s linear infinite" }} /><span className="dd-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
          ) : hasError ? (
            <><span style={{ fontSize:20 }}>⚠️</span><span className="dd-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
          ) : (
            <><span className="dd-slot-plus">+</span><span className="dd-slot-label">{label}</span></>
          )}
        </div>
      )}

      {isUploading && url && (
        <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12 }}>
          <div style={{ width:38, height:38, border:"3px solid rgba(150,120,90,0.25)", borderTopColor:"#8a5a3a", borderRadius:"50%", animation:"dd-spin 0.8s linear infinite" }} />
          <span style={{ color:"#111", fontSize:13, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
        </div>
      )}

      {url && showControls && editable && !isUploading && !showTrayPicker && (
        <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(30,20,10,0.9)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center" }}
          onMouseEnter={() => setShowControls(true)}>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
          <span style={{ color:"white", fontSize:10, minWidth:34, textAlign:"center" }}>{Math.round(zoom*100)}%</span>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
          <div style={{ width:1, height:16, background:"rgba(255,255,255,0.25)", margin:"0 2px" }} />
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
          <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
          <div style={{ width:1, height:16, background:"rgba(255,255,255,0.25)", margin:"0 2px" }} />
          <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
          <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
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
                  onMouseEnter={e => e.target.style.borderColor="#8a5a3a"}
                  onMouseLeave={e => e.target.style.borderColor="transparent"} />
              ))}
            </div>
          )}
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
              style={{ padding:"7px 14px", borderRadius:3, border:"1px solid #d0d0d0", background:"white", color:"#111", fontFamily:"'DM Sans',sans-serif", fontSize:12, cursor:"pointer" }}>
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

function QRSlot({ slotKey, textValues, onLinkClick, editable, style, shape = "square", label = "add link", fgColor = "#3a2a1c" }) {
  const raw = textValues?.[slotKey] || "";
  const [, setHover] = useState(false);
  const isCircle = shape === "circle";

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
      <div className="dd-slot"
        style={{
          ...style, borderRadius: "50%", border: connected ? "2px solid #b08050" : "2px dashed #b08050",
          background: connected ? "#fff" : "rgba(0,0,0,0.03)", display: "flex", alignItems: "center", justifyContent: "center",
          cursor: editable ? "pointer" : "default", overflow: "hidden", transition: "all 0.2s"
        }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={openEditor}>
        <div className="dd-slot-empty" style={{ gap:4, background:"transparent" }}>
          <span style={{ fontFamily:"Arial, sans-serif", fontWeight:900, fontSize:20, color:"#b08050", letterSpacing:"0.04em" }}>))) NFC</span>
          {editable && isLinked && <span style={{ fontFamily:"'DM Sans', sans-serif", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", color:"#b08050", marginTop:4, fontWeight:700 }}>✓ Link connected</span>}
          {editable && isMediaPending && <span style={{ fontFamily:"'DM Sans', sans-serif", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", color:"#b08050", marginTop:4, fontWeight:700 }}>{nfcValue.mediaType} uploaded</span>}
          {editable && isMediaReady && <span style={{ fontFamily:"'DM Sans', sans-serif", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", color:"#b08050", marginTop:4, fontWeight:700 }}>✓ NFC ready</span>}
          {editable && !connected && <span style={{ fontFamily:"'DM Sans', sans-serif", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase", color:"#b08050", marginTop:4, fontWeight:700 }}>Tap to add media</span>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div className="dd-slot"
      style={{
        ...style, borderRadius: 0, border: url ? "none" : "1px solid rgba(0,0,0,0.08)",
        background: url ? "transparent" : "rgba(0,0,0,0.06)", display: "flex", alignItems: "center", justifyContent: "center",
        cursor: editable ? "pointer" : "default", overflow: "hidden",
      }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={openEditor}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display:"flex", alignItems:"center", justifyContent:"center", background:"#fff", padding:6, boxSizing: "border-box" }}>
          <ShapeQR url={url} size="100%" color={fgColor} bgColor="#ffffff" />
        </div>
      ) : (
        <div className="dd-slot-empty">
          <span className="dd-slot-plus">+</span>
          <span className="dd-slot-label">{label}</span>
        </div>
      )}
    </div>
  );
}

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
        className={className || "dd-body"}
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
  return <div className={className} style={style}>{children}</div>;
}

const PAGE_THEMES = ["pink","yellow","orange-dark","olive","cream","orange","pink-frame","olive","olive","yellow","cream","grey"];

const PAGES = [
  [
    { type:"text", key:"dd1-eyebrow-l", defaultText:"MONTH YEAR", className:"dd-eyebrow-orange", style:{ top:40, left:60, width:300 } },
    { type:"text", key:"dd1-eyebrow-r", defaultText:"ISSUE NUMBER", className:"dd-eyebrow-orange-right", style:{ top:40, left:640, width:300 } },
    { type:"text", key:"dd1-masthead", defaultText:"DISH&DINE", className:"dd-masthead-cover", style:{ top:105, left:60, width:880 } },
    { type:"text", key:"dd1-sub1", defaultText:"MASTER THE ART", className:"dd-cover-sub", style:{ top:330, left:150, width:700 } },
    { type:"text", key:"dd1-sub2", defaultText:"OF CHOCOLATE CAKE", className:"dd-cover-sub", style:{ top:378, left:150, width:700 } },
    { type:"text", key:"dd1-support", defaultText:"Supporting text for the cover story goes here", className:"dd-cover-support", style:{ top:432, left:150, width:700 } },
    { type:"slot", key:"dd1-photo", label:"cover photo", style:{ top:490, left:0, width:1000, height:640 } },
    { type:"text", key:"dd1-caption", defaultText:"Soleil Dining: Inside the world's best restaurant", className:"dd-cover-caption", style:{ top:1175, left:60, width:880 } },
  ],
  [
    { type:"slot", key:"dd2-photo1", label:"photo one", style:{ top:60, left:50, width:400, height:640 } },
    { type:"slot", key:"dd2-photo2", label:"photo two", style:{ top:60, left:490, width:400, height:330 } },
    { type:"slot", key:"dd2-photo3", label:"photo three", rounded:400, style:{ top:410, left:490, width:400, height:400 } },
    { type:"text", key:"dd2-num1", defaultText:"01", className:"dd-num-badge", style:{ top:60, left:60, width:100 } },
    { type:"text", key:"dd2-num2", defaultText:"02", className:"dd-num-badge", style:{ top:60, left:840, width:100 } },
    { type:"text", key:"dd2-num3", defaultText:"03", className:"dd-num-badge", style:{ top:410, left:840, width:100 } },
    { type:"text", key:"dd2-heading", defaultText:"THIS MONTH", className:"dd-section-heading", style:{ top:1075, left:50, width:400 } },
    { type:"text", key:"dd2-body", defaultText:"Give your readers a peek at how your magazine comes to life. Feature behind the scenes photos from your shoots and interviews.", className:"dd-body-sm", style:{ top:1145, left:50, width:400 } },
    { type:"text", key:"dd2-cap1", defaultText:"01  PLACE A PHOTO CAPTION HERE.", className:"dd-caption-num", style:{ top:1075, left:490, width:400 } },
    { type:"text", key:"dd2-cap2", defaultText:"02  PLACE A PHOTO CAPTION HERE.", className:"dd-caption-num", style:{ top:1110, left:490, width:400 } },
    { type:"text", key:"dd2-cap3", defaultText:"03  PLACE A PHOTO CAPTION HERE.", className:"dd-caption-num", style:{ top:1145, left:490, width:400 } },
  ],
  [
    { type:"slot", key:"dd3-photo", label:"advertisement photo", style:{ top:0, left:0, width:1000, height:1414 } },
    { type:"text", key:"dd3-label", defaultText:"ADVERTISEMENT", className:"dd-ad-label", style:{ top:380, left:150, width:700 } },
  ],
  [
    { type:"text", key:"dd4-eyebrow", defaultText:"Subtle and sure:", className:"dd-eyebrow-center", style:{ top:55, left:150, width:700 } },
    { type:"text", key:"dd4-title", defaultText:"CHOCOLATE CAKE", className:"dd-feature-title-center", style:{ top:100, left:60, width:880 } },
    { type:"slot", key:"dd4-photo", label:"feature photo", style:{ top:225, left:60, width:880, height:800 } },
    { type:"text", key:"dd4-byline", defaultText:"By Author Name\nPhotography by Photographer Name", className:"dd-byline-center-bold", style:{ top:1090, left:150, width:700 } },
    { type:"text", key:"dd4-kicker", defaultText:"A short intro or kicker of the article goes here, bridging the headline and the story.", className:"dd-kicker-center", style:{ top:1170, left:150, width:700 } },
  ],
  [
    { type:"slot", key:"dd5-photo1", label:"photo 1", style:{ top:60, left:60, width:280, height:330 } },
    { type:"slot", key:"dd5-photo2", label:"photo 2", style:{ top:60, left:360, width:280, height:330 } },
    { type:"slot", key:"dd5-photo3", label:"photo 3", style:{ top:60, left:660, width:280, height:330 } },
    { type:"slot", key:"dd5-photo4", label:"photo 4", style:{ top:410, left:60, width:280, height:330 } },
    { type:"slot", key:"dd5-photo5", label:"photo 5", style:{ top:410, left:360, width:280, height:330 } },
    { type:"slot", key:"dd5-photo6", label:"photo 6", style:{ top:410, left:660, width:280, height:330 } },
    { type:"slot", key:"dd5-photo7", label:"photo 7", style:{ top:760, left:60, width:280, height:330 } },
    { type:"slot", key:"dd5-photo8", label:"photo 8", style:{ top:760, left:360, width:280, height:330 } },
    { type:"slot", key:"dd5-photo9", label:"photo 9", style:{ top:760, left:660, width:280, height:330 } },
    { type:"text", key:"dd5-caption", defaultText:"Nine frames from the shoot", className:"dd-caption-center", style:{ top:1120, left:60, width:880 } },
  ],
  [
    { type:"slot", key:"dd6-photo-main", label:"main photo", style:{ top:0, left:0, width:650, height:1414 } },
    { type:"text", key:"dd6-caption", defaultText:"Here, you can place a caption for the photo. It can be a short description or it can credit the production team.", className:"dd-caption-bold-white", style:{ top:60, left:690, width:270 } },
    { type:"slot", key:"dd6-photo-circle", label:"small photo", rounded:270, style:{ top:850, left:690, width:270, height:270 } },
    { type:"text", key:"dd6-body", defaultText:"Not your style? Simply include some contact information and tell your audience how to reach you.", className:"dd-body-sm-white", style:{ top:400, left:690, width:270 } },
  ],
  [
    { type:"slot", key:"dd7-photo", label:"full bleed dessert photo", style:{ top:40, left:40, width:920, height:1250 } },
  ],
  [
    { type:"text", key:"dd8-title", defaultText:"RESTAURANTS\nOF THE MONTH", className:"dd-section-title-lg", style:{ top:55, left:60, width:600 } },
    { type:"text", key:"dd8-byline", defaultText:"By Author Name\nPhotography by Photographer Name", className:"dd-byline-sm-bold", style:{ top:225, left:60, width:600 } },
    { type:"text", key:"dd8-intro", defaultText:"A short intro or kicker of the article goes here. This part acts as a bridge between the headline and the article itself.", className:"dd-body-sm", style:{ top:270, left:60, width:880 } },
    { type:"slot", key:"dd8-photo1", label:"photo one", rounded:400, style:{ top:400, left:60, width:400, height:400 } },
    { type:"slot", key:"dd8-photo2", label:"photo two", rounded:400, style:{ top:400, left:530, width:400, height:400 } },
    { type:"text", key:"dd8-h1", defaultText:"SEOUL HOOD", className:"dd-restaurant-heading", style:{ top:830, left:60, width:350 } },
    { type:"text", key:"dd8-n1", defaultText:"1", className:"dd-restaurant-num", style:{ top:830, left:410, width:50 } },
    { type:"text", key:"dd8-b1", defaultText:"A magazine is a periodical publication, which can either be printed or published electronically. It contains a variety of content.", className:"dd-body-sm", style:{ top:880, left:60, width:400 } },
    { type:"text", key:"dd8-h2", defaultText:"FROM FARM", className:"dd-restaurant-heading", style:{ top:830, left:530, width:350 } },
    { type:"text", key:"dd8-n2", defaultText:"2", className:"dd-restaurant-num", style:{ top:830, left:880, width:50 } },
    { type:"text", key:"dd8-b2", defaultText:"A magazine is a periodical publication, which can either be printed or published electronically. It contains a variety of content.", className:"dd-body-sm", style:{ top:880, left:530, width:400 } },
  ],
  [
    { type:"slot", key:"dd9-photo3", label:"photo three", rounded:400, style:{ top:60, left:60, width:400, height:400 } },
    { type:"slot", key:"dd9-photo4", label:"photo four", rounded:400, style:{ top:60, left:530, width:400, height:400 } },
    { type:"text", key:"dd9-h3", defaultText:"CORNER EATERY", className:"dd-restaurant-heading", style:{ top:500, left:60, width:350 } },
    { type:"text", key:"dd9-n3", defaultText:"3", className:"dd-restaurant-num", style:{ top:500, left:410, width:50 } },
    { type:"text", key:"dd9-b3", defaultText:"A magazine is a periodical publication, which can either be printed or published electronically. It contains a variety of content.", className:"dd-body-sm", style:{ top:550, left:60, width:400 } },
    { type:"text", key:"dd9-h4", defaultText:"IKIGAI SUSHI AND RAMEN", className:"dd-restaurant-heading", style:{ top:500, left:530, width:420 } },
    { type:"text", key:"dd9-n4", defaultText:"4", className:"dd-restaurant-num", style:{ top:500, left:930, width:50 } },
    { type:"text", key:"dd9-b4", defaultText:"A magazine is a periodical publication, which can either be printed or published electronically. It contains a variety of content.", className:"dd-body-sm", style:{ top:550, left:530, width:400 } },
  ],
  [
    { type:"slot", key:"dd10-photo1", label:"step one photo", style:{ top:55, left:60, width:420, height:340 } },
    { type:"text", key:"dd10-h1", defaultText:"STEP 01", className:"dd-step-heading", style:{ top:415, left:60, width:400 } },
    { type:"text", key:"dd10-b1", defaultText:"When writing a recipe, break down the instructions into easy-to-follow steps so your readers can cook along with ease.", className:"dd-body-sm", style:{ top:465, left:60, width:400 } },
    { type:"slot", key:"dd10-photo2", label:"step two photo", style:{ top:55, left:520, width:420, height:340 } },
    { type:"text", key:"dd10-h2", defaultText:"STEP 02", className:"dd-step-heading", style:{ top:415, left:520, width:400 } },
    { type:"text", key:"dd10-b2", defaultText:"Break the recipe down into logical steps, indicating which ingredients are used and how they're prepared.", className:"dd-body-sm", style:{ top:465, left:520, width:400 } },
    { type:"slot", key:"dd10-photo3", label:"step three photo", style:{ top:650, left:60, width:420, height:340 } },
    { type:"text", key:"dd10-h3", defaultText:"STEP 03", className:"dd-step-heading", style:{ top:1010, left:60, width:400 } },
    { type:"text", key:"dd10-b3", defaultText:"When writing a recipe, break down the instructions into easy-to-follow steps so your readers can cook along with ease.", className:"dd-body-sm", style:{ top:1060, left:60, width:400 } },
    { type:"slot", key:"dd10-photo4", label:"step four photo", style:{ top:650, left:520, width:420, height:340 } },
    { type:"text", key:"dd10-h4", defaultText:"STEP 04", className:"dd-step-heading", style:{ top:1010, left:520, width:400 } },
    { type:"text", key:"dd10-b4", defaultText:"Break the recipe down into logical steps, indicating which ingredients are used and how they're prepared.", className:"dd-body-sm", style:{ top:1060, left:520, width:400 } },
  ],
  [
    { type:"slot-locked", key:"dd11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.16, style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 } },
    { type:"text", key:"dd11-eyebrow", defaultText:"STAY CONNECTED", className:"dd-scan-eyebrow", style:{ top:110, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"dd11-heading", defaultText:"SCAN & SUBSCRIBE", className:"dd-scan-heading", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"dd11-body", defaultText:"Follow Dish&Dine wherever you go — subscribe to the print edition, catch every issue online, and tap for exclusive extras.", className:"dd-scan-body", style:{ top:290, left:200, width:600, zIndex: 10 } },
    { type:"qr", key:"dd11-qr-1", shape:"square", label:"paste subscribe link", style:{ top:460, left:140, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"dd11-qr1-caption", defaultText:"Scan to subscribe", className:"dd-scan-qr-caption", style:{ top:775, left:140, width:300, zIndex: 10 } },
    { type:"qr", key:"dd11-qr-2", shape:"square", label:"paste edition link", style:{ top:460, left:560, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"dd11-qr2-caption", defaultText:"Scan for the online edition", className:"dd-scan-qr-caption", style:{ top:775, left:560, width:300, zIndex: 10 } },
    { type:"qr", key:"dd11-nfc-circle", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"dd11-nfc-heading", defaultText:"Tap to Explore", className:"dd-nfc-heading-center", style:{ top:1195, left:200, width:600, zIndex: 10 } },
    { type:"text", key:"dd11-nfc-note", defaultText:"Hold your phone near this page to unlock exclusive behind-the-scenes content.", className:"dd-nfc-note-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
  ],
  [
    { type:"slot", key:"dd12-photo", label:"back cover photo", style:{ top:150, left:220, width:560, height:800 } },
    { type:"text", key:"dd12-masthead", defaultText:"DISH&DINE", className:"dd-masthead-back", style:{ top:1000, left:150, width:700 } },
    { type:"static", key:"dd12-barcode", className:"dd-barcode-center", style:{ top:1115, left:400, width:200 }, content:"▌▌▐▌▐▌▐▌▌▐▌" },
  ],
];

// Fallback gallery without the background image
const GALLERY_FALLBACK_PAGE = [
  { type:"slot", key:"dd11-fall-1", label:"main dish", style:{ top:80, left:80, width:540, height:600, zIndex: 1 } },
  { type:"slot", key:"dd11-fall-2", label:"ingredient detail", rounded: 400, style:{ top:120, left:660, width:260, height:260, zIndex: 1 } },
  { type:"slot", key:"dd11-fall-3", label:"prep shot", style:{ top:420, left:660, width:260, height:380, zIndex: 1 } },
  { type:"slot", key:"dd11-fall-4", label:"table setting", style:{ top:720, left:80, width:540, height:500, zIndex: 1 } },
  { type:"slot", key:"dd11-fall-5", label:"texture / accent", rounded: 400, style:{ top:840, left:660, width:260, height:260, zIndex: 1 } }
];

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, onFocusField, editable, uploadStatus, photoTray, onLinkClick, bgOpacityOverride } = ctx;

  if (el.type === "slot-locked") {
    if (el.isBackground) {
      return (
        <div key={el.key} style={{ ...el.style, position: "absolute", zIndex: el.style.zIndex || 0 }}>
          <PhotoSlot slotKey={el.key} photos={photos} onPhotoSlotClick={onPhotoSlotClick} onPhotoFromTray={onPhotoFromTray}
            editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} rounded={el.rounded}
            uploadStatus={uploadStatus} photoTray={photoTray} imageOpacity={bgOpacityOverride ?? el.imageOpacity} />
          {editable && !photos[el.key] && (
            <button onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }}
              style={{ position: "absolute", bottom: 40, left: 40, zIndex: 20, padding: "10px 18px", background: "#fff", border: "1px solid #ddd", borderRadius: "4px", fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#111", letterSpacing: "0.1em", cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
              + BACKGROUND
            </button>
          )}
          {editable && photos[el.key] && (
            <button onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }}
              style={{ position: "absolute", bottom: 40, left: 40, zIndex: 20, padding: "10px 18px", background: "#fff", border: "1px solid #ddd", borderRadius: "4px", fontFamily: "'DM Sans', sans-serif", fontSize: "11px", fontWeight: 700, color: "#111", letterSpacing: "0.1em", cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
              ✎ EDIT BG
            </button>
          )}
        </div>
      );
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
export default function DishDineTemplate({ photos={}, textValues={}, textStyles={}, onPhotoSlotClick, onTextChange, onTextStyleChange, editable=true, initialPage=0, photoUploadStatus={}, photoTray=[], onPhotoFromTray, onLinkClick, bgOpacityOverride, showNfcPage=true }) {
  const page = Math.min(Math.max(initialPage, 0), PAGES.length - 1);
  const [focusedField, setFocusedField] = useState(null);
  const ctx = { photos, textValues, textStyles, onPhotoSlotClick, onPhotoFromTray, onTextChange, onFocusField: setFocusedField, editable, uploadStatus: photoUploadStatus, photoTray, onLinkClick, bgOpacityOverride };

  const theme = PAGE_THEMES[page] || "cream";
  
  let elementsToRender = PAGES[page];
  if (page === 10 && showNfcPage === false) {
    elementsToRender = GALLERY_FALLBACK_PAGE;
  }
  elementsToRender = useMagazineDesign(elementsToRender, page);

  return (
    <div className="dd-wrapper" style={{ position: "relative", width: DESIGN_WIDTH, height: DESIGN_HEIGHT, maxWidth: "none", minWidth: 0, margin: 0, padding: 0 }}>
      <style>{SPIN_STYLE}</style>
      <div className={`dd-canvas dd-theme-${theme}`} style={{ width: DESIGN_WIDTH, height: DESIGN_HEIGHT, maxWidth: "none", minWidth: 0, margin: 0, padding: 0, position: "relative" }}>
        {elementsToRender.map(el => renderElement(el, ctx))}
      </div>

      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: focusedField ? "auto" : "none" }}>
          {focusedField
            ? <TextFormattingBar fieldKey={focusedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#999", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.85)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition · Tap a QR/NFC circle to set its link</span>}
        </div>
      )}
    </div>
  );
}

DishDineTemplate.PAGE_COUNT = DISH_DINE_PAGE_COUNT;
DishDineTemplate.PAGES = PAGES;
DishDineTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;