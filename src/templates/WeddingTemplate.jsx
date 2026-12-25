import { useState } from "react";
import "./WeddingTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const WEDDING_PAGE_COUNT = 12;

const FONTS = [
  { label: "Cormorant",  value: "'Cormorant Garamond', serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Georgia",    value: "Georgia, serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#fafafa", border:"1px solid #d6cfc7", borderRadius:4, padding:"6px 10px", boxShadow:"0 2px 8px rgba(0,0,0,0.06)", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#9a9186", letterSpacing:"0.1em", marginRight:4 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"white", border:"1px solid #d6cfc7", color:"#1a1714", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#d6cfc7" }} />
      <button onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "700" ? "400" : "700" })}
        style={{ background: ts.fontWeight==="700" ? "#c9a96e" : "transparent", border:"1px solid #d6cfc7", color: ts.fontWeight==="700" ? "white" : "#1a1714", fontWeight:"bold", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()}
        onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#c9a96e" : "transparent", border:"1px solid #d6cfc7", color: ts.fontStyle==="italic" ? "white" : "#1a1714", fontStyle:"italic", width:28, height:28, borderRadius:3, cursor:"pointer", fontSize:13 }}>I</button>
      <div style={{ width:1, height:20, background:"#d6cfc7" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"white", border:"1px solid #d6cfc7", color:"#1a1714", borderRadius:3, fontSize:11, padding:"2px 6px", cursor:"pointer" }}>
        <option value="">Size</option>
        {["12","14","16","18","20","24","28","32","36","42","48","56","64","72","90","110","130","142"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:1, height:20, background:"#d6cfc7" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#c9a96e" : "transparent", border:"1px solid #d6cfc7", color: (ts.textAlign||"left")===a ? "white":"#1a1714", width:26, height:26, borderRadius:3, cursor:"pointer", fontSize:11 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:1, height:20, background:"#d6cfc7" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:3, background: ts.color || "#1a1714", border:"2px solid #d6cfc7" }} />
        <span style={{ fontSize:11, color:"#9a9186" }}>Color</span>
        <input type="color" value={ts.color || "#1a1714"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:1, height:20, background:"#d6cfc7" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"slot", key:"w0-photo", label:"cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"w0-overlay", className:"w-cover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"w0-title", defaultText:"WEDDING", className:"w-cover-title", style:{ top:80, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"w0-subtitle", defaultText:"THE PERFECT\nWEDDING", className:"w-cover-sub", style:{ top:1020, left:60, width:600, zIndex: 4 } },
    { type:"text", key:"w0-issue", defaultText:"VOL. 1 ISSUE 2\nMARCH 2026", className:"w-cover-issue", style:{ top:1130, left:60, width:600, zIndex: 4 } },
    { type:"text", key:"w0-site", defaultText:"WWW.REALLYGREATSITE.COM", className:"w-cover-site", style:{ top:1270, left:60, width:600, zIndex: 4 } },
  ],
  // PAGE 2 — Planner
  [
    { type:"text", key:"w1-name", defaultText:"Olivia Wilson", className:"w-planner-name", style:{ top:120, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"w1-role", defaultText:"WEDDING PLANNER", className:"w-planner-role", style:{ top:190, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"w1-loc", defaultText:"ANY CITY, ST", className:"w-planner-loc", style:{ top:240, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"w1-photoA", label:"photo left", className:"w-mono", style:{ top:330, left:75, width:410, height:780, zIndex: 1 } },
    { type:"slot", key:"w1-photoB", label:"photo right", style:{ top:330, left:515, width:410, height:780, zIndex: 1 } },
    { type:"static", key:"w1-line1", className:"w-line", style:{ top:1160, left:350, width:300, height:1, zIndex: 2 }, content:"" },
    { type:"text", key:"w1-site", defaultText:"WWW.REALLYGREATSITE.COM", className:"w-planner-site", style:{ top:1190, left:0, width:1000, zIndex: 4 } },
    { type:"static", key:"w1-line2", className:"w-line", style:{ top:1240, left:350, width:300, height:1, zIndex: 2 }, content:"" },
    { type:"text", key:"w1-contact", defaultText:"ph: 123.456.7890 | email: hello@reallygreatsite.com", className:"w-planner-contact", style:{ top:1270, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 3 — Moments Grid
  [
    { type:"slot", key:"w2-p1", label:"photo 1", style:{ top:70, left:75, width:410, height:510, zIndex: 1 } },
    { type:"slot", key:"w2-p2", label:"photo 2", style:{ top:70, left:515, width:410, height:510, zIndex: 1 } },
    { type:"slot", key:"w2-p3", label:"photo 3", style:{ top:610, left:75, width:410, height:510, zIndex: 1 } },
    { type:"slot", key:"w2-p4", label:"photo 4", style:{ top:610, left:515, width:410, height:510, zIndex: 1 } },
    { type:"text", key:"w2-heading", defaultText:"Moments", className:"w-moments-heading", style:{ top:1140, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"w2-sub1", defaultText:"A Story", className:"w-moments-sub", style:{ top:1190, left:125, width:300, textAlign:"left", zIndex: 4 } },
    { type:"text", key:"w2-sub2", defaultText:"Of Love", className:"w-moments-sub", style:{ top:1190, left:575, width:300, textAlign:"right", zIndex: 4 } },
    { type:"text", key:"w2-line1", defaultText:"Romantic Ideas for Your Special Day", className:"w-moments-lines", style:{ top:1260, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"w2-line2", defaultText:"How to Create Unforgettable Memories", className:"w-moments-lines", style:{ top:1290, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 4 — Collage
  [
    { type:"text", key:"w3-heading", defaultText:"Our Wedding Photo", className:"w-collage-heading", style:{ top:90, left:0, width:1000, zIndex: 4 } },
    { type:"slot", key:"w3-p1", label:"photo 1", polaroid:true, rotation:-4, style:{ top:210, left:100, width:350, height:400, zIndex: 1 } },
    { type:"slot", key:"w3-p2", label:"photo 2", polaroid:true, rotation:3, style:{ top:280, left:560, width:350, height:400, zIndex: 2 } },
    { type:"slot", key:"w3-p7", label:"photo 7", polaroid:true, rotation:5, style:{ top:480, left:60, width:350, height:400, zIndex: 3 } },
    { type:"slot", key:"w3-p3", label:"photo 3", polaroid:true, rotation:-2, style:{ top:600, left:560, width:350, height:400, zIndex: 4 } },
    { type:"slot", key:"w3-p4", label:"photo 4", polaroid:true, rotation:4, style:{ top:920, left:560, width:350, height:400, zIndex: 5 } },
    { type:"slot", key:"w3-p6", label:"photo 6", polaroid:true, rotation:2, style:{ top:1080, left:125, width:350, height:400, zIndex: 6 } },
    { type:"slot", key:"w3-p5", label:"photo 5", polaroid:true, rotation:-3, style:{ top:1160, left:500, width:350, height:400, zIndex: 7 } },
  ],
  // PAGE 5 — We said YES
  [
    { type:"slot", key:"w4-photo", label:"full bleed photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"w4-overlay", className:"w-yes-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"w4-heading", defaultText:"We said \"YES\"", className:"w-yes-heading", style:{ top:90, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"w4-date", defaultText:"12\n22", className:"w-yes-date", style:{ top:1060, left:680, width:250, zIndex: 4 } },
    { type:"text", key:"w4-year", defaultText:"2026", className:"w-yes-year", style:{ top:990, left:780, width:125, zIndex: 4 } },
    { type:"text", key:"w4-names", defaultText:"Ryuhei and Sara", className:"w-yes-names", style:{ top:1060, left:950, width:50, zIndex: 4 } },
  ],
  // PAGE 6 — This is it
  [
    { type:"slot", key:"w5-photo", label:"tall photo", style:{ top:90, left:75, width:410, height:1153, zIndex: 1 } },
    { type:"text", key:"w5-eyebrow", defaultText:"THIS IS IT!", className:"w-article-eyebrow", style:{ top:90, left:520, width:400, zIndex: 4 } },
    { type:"text", key:"w5-col1", defaultText:"A wedding is a ceremony where two people are united in marriage. Wedding traditions and customs vary greatly between cultures, ethnic groups, religions, countries, and social classes.\n\nMost wedding ceremonies involve an exchange of vows, presentation of a gift, and a public proclamation of marriage.", className:"w-article-body", style:{ top:160, left:520, width:420, zIndex: 4 } },
    { type:"text", key:"w5-col2", defaultText:"Some cultures have adopted the traditional Western custom of the white wedding, in which a bride wears a white wedding dress and veil.\n\nThe use of a wedding ring has long been part of religious weddings in Europe and America.", className:"w-article-body", style:{ top:480, left:520, width:420, zIndex: 4 } },
  ],
  // PAGE 7 — Flower bouquet
  [
    { type:"slot", key:"w6-photo", label:"landscape photo", style:{ top:90, left:75, width:850, height:640, zIndex: 1 } },
    { type:"text", key:"w6-body1", defaultText:"A flower bouquet is a collection of flowers in a creative arrangement. Flower bouquets can be arranged for the decor of homes or public buildings, or may be handheld.", className:"w-article-body", style:{ top:800, left:75, width:400, zIndex: 4 } },
    { type:"text", key:"w6-body2", defaultText:"The arrangement of flowers for home or building decor has a long history throughout the world, dating back to 2500 BCE.", className:"w-article-body", style:{ top:800, left:525, width:400, zIndex: 4 } },
    { type:"static", key:"w6-line", className:"w-line", style:{ top:1040, left:75, width:850, height:1, zIndex: 2 }, content:"" },
    { type:"text", key:"w6-label1", defaultText:"COLOR SCHEME", className:"w-footer-label", style:{ top:1090, left:75, width:260, zIndex: 4 } },
    { type:"text", key:"w6-text1", defaultText:"Flower symbolism is common in many cultures — white plum blossoms represent winter, lotus represents summer.", className:"w-article-body", style:{ top:1130, left:75, width:260, zIndex: 4 } },
    { type:"text", key:"w6-label2", defaultText:"FLOWER CHOICE", className:"w-footer-label", style:{ top:1090, left:370, width:260, zIndex: 4 } },
    { type:"text", key:"w6-text2", defaultText:"Flower symbolism originated in Asia and the Middle East, where flowers like the lotus were considered sacred.", className:"w-article-body", style:{ top:1130, left:370, width:260, zIndex: 4 } },
    { type:"text", key:"w6-label3", defaultText:"SHAPE", className:"w-footer-label", style:{ top:1090, left:665, width:260, zIndex: 4 } },
    { type:"text", key:"w6-text3", defaultText:"A bouquet may seem simple, but there are many bridal bouquet styles to choose from, each with its own look.", className:"w-article-body", style:{ top:1130, left:665, width:260, zIndex: 4 } },
  ],
  // PAGE 8 — Fairytale quote
  [
    { type:"slot", key:"w7-p1", label:"small photo 1", style:{ top:90, left:75, width:400, height:500, zIndex: 1 } },
    { type:"slot", key:"w7-p2", label:"small photo 2", style:{ top:640, left:75, width:400, height:500, zIndex: 1 } },
    { type:"slot", key:"w7-p3", label:"big photo", style:{ top:90, left:525, width:400, height:1153, zIndex: 1 } },
    { type:"text", key:"w7-quote", defaultText:"Create a day that feels like a fairytale — effortlessly yours", className:"w-quote-caption", style:{ top:1040, left:450, width:400, zIndex: 4 } },
  ],
  // PAGE 9 — Lorem collage
  [
    { type:"slot", key:"w8-p1", label:"tall photo", style:{ top:90, left:75, width:400, height:520, zIndex: 1 } },
    { type:"slot", key:"w8-p2", label:"small photo", style:{ top:660, left:75, width:400, height:350, zIndex: 1 } },
    { type:"text", key:"w8-body1", defaultText:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse hendrerit tellus orci, vitae mattis leo faucibus egestas.", className:"w-article-body", style:{ top:90, left:525, width:400, zIndex: 4 } },
    { type:"slot", key:"w8-p3", label:"frame photo", style:{ top:260, left:525, width:400, height:600, zIndex: 1 } },
    { type:"text", key:"w8-body2", defaultText:"Integer laoreet erat tortor, quis sollicitudin augue fermentum in. Aliquam finibus, lacus rutrum efficitur ultricies.", className:"w-article-body", style:{ top:900, left:525, width:400, zIndex: 4 } },
  ],
  // PAGE 10 — Engaged
  [
    { type:"static", key:"w9-bg", className:"w-engaged-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"text", key:"w9-heading", defaultText:"Engaged", className:"w-engaged-heading", style:{ top:90, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"w9-date", defaultText:"01.02.2026", className:"w-engaged-date", style:{ top:200, left:0, width:1000, zIndex: 4 } },
    { type:"text", key:"w9-names", defaultText:"Jake & Amy", className:"w-engaged-names", style:{ top:230, left:350, width:300, zIndex: 4 } },
    { type:"slot", key:"w9-p1", label:"tall photo", style:{ top:350, left:75, width:410, height:610, zIndex: 1 } },
    { type:"slot", key:"w9-p2", label:"big photo", style:{ top:350, left:515, width:410, height:610, zIndex: 1 } },
    { type:"slot", key:"w9-p3", label:"small photo", style:{ top:1000, left:75, width:410, height:310, zIndex: 1 } },
    { type:"slot", key:"w9-p4", label:"wide photo", style:{ top:1000, left:515, width:410, height:310, zIndex: 1 } },
    { type:"text", key:"w9-caption", defaultText:"Promise to dance through life with you", className:"w-engaged-caption", style:{ top:1380, left:0, width:1000, zIndex: 4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"w11-bg", className:"w-engaged-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"w11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.1, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"w11-eyebrow", defaultText:"CONNECT WITH US", className:"w-article-eyebrow", style:{ top:110, left:0, width:1000, textAlign: "center", zIndex: 10 } },
    { type:"text", key:"w11-heading", defaultText:"Scan & Tap", className:"w-engaged-heading", style:{ top:150, left:0, width:1000, textAlign: "center", zIndex: 10 } },
    { type:"text", key:"w11-body", defaultText:"A few more ways to relive the day — scan for the video, or tap for something extra.", className:"w-article-body", style:{ top:280, left:200, width:600, textAlign: "center", zIndex: 10 } },
    
    { type:"qr", key:"w11-qr1", shapeClass:"w-qr-frame", label:"paste video link", style:{ top:440, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"w11-qr1-label", defaultText:"SCAN TO WATCH THE VIDEO", className:"w-footer-label", style:{ top:765, left:170, width:300, textAlign: "center", zIndex: 10 } },
    
    { type:"qr", key:"w11-qr2", shapeClass:"w-qr-frame", label:"paste gallery link", style:{ top:440, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"w11-qr2-label", defaultText:"SCAN FOR THE FULL ALBUM", className:"w-footer-label", style:{ top:765, left:530, width:300, textAlign: "center", zIndex: 10 } },
    
    { type:"qr", key:"w11-nfc", shape:"circle", shapeClass:"w-qr-frame", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"w11-nfc-label", defaultText:"Tap to relive the moment", className:"w-engaged-caption", style:{ top:1195, left:200, width:600, textAlign: "center", zIndex: 10 } },
    { type:"text", key:"w11-nfc-note", defaultText:"Hold your phone near this page to unlock a little more.", className:"w-article-body", style:{ top:1250, left:150, width:700, textAlign: "center", zIndex: 10 } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"slot", key:"w12-photo", label:"back cover photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"w12-overlay", className:"w-backcover-overlay", style:{ top:0, left:0, width:1000, height:1414, zIndex: 2 }, content:"" },
    { type:"text", key:"w12-eyebrow", defaultText:"the perfect", className:"w-backcover-eyebrow", style:{ top:300, left:150, width:600, zIndex: 4 } },
    { type:"text", key:"w12-title", defaultText:"WEDDING", className:"w-backcover-title", style:{ top:360, left:0, width:1000, zIndex: 4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"w11-fall-bg", className:"w-engaged-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"w11-fall-heading", defaultText:"The Album.", className:"w-engaged-heading", style:{ top:120, left:0, width:1000, textAlign:"center", zIndex: 5, fontSize: 100 } },
  { type:"text", key:"w11-fall-sub", defaultText:"CURATED MOMENTS", className:"w-article-eyebrow", style:{ top:240, left:0, width:1000, textAlign:"center", zIndex: 5 } },
  
  { type:"slot", key:"w11-fall-1", label:"album polaroid", polaroid:true, rotation: -4, style:{ top:360, left:100, width:420, height:480, zIndex: 2 } },
  { type:"slot", key:"w11-fall-2", label:"album tall", className:"w-mono", rotation: 2, style:{ top:420, left:560, width:340, height:500, zIndex: 3 } },
  { type:"slot", key:"w11-fall-3", label:"album wide", style:{ top:940, left:160, width:680, height:300, zIndex: 4 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, rounded, uploadStatus, photoTray, imageOpacity, polaroid, mono, rotation }) {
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

  const btnStyle = { background:"rgba(26,23,20,0.85)", border:"1px solid rgba(255,255,255,0.25)", color:"white", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  const rotationStyle = rotation ? { transform: `rotate(${rotation}deg)` } : {};

  return (
    <div className={`${polaroid ? "w-slot-polaroid" : ""} ${mono ? "w-mono" : ""}`} style={{ ...style, ...rotationStyle, position: "absolute", borderRadius: rounded || 0, cursor: editable && !isUploading ? "pointer" : "default", overflow: polaroid ? "visible" : "hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: polaroid ? "transparent" : "#f2ede7" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="w-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(201,169,110,0.25)", borderTopColor:"#c9a96e", borderRadius:"50%", animation:"w-spin 0.8s linear infinite" }} /><span className="w-slot-label" style={{ marginTop:8 }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="w-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="w-slot-plus">+</span><span className="w-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(242,237,231,0.9)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(201,169,110,0.25)", borderTopColor:"#c9a96e", borderRadius:"50%", animation:"w-spin 0.8s linear infinite" }} />
            <span style={{ color:"#1a1714", fontSize:12, fontFamily:"'DM Sans',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(26,23,20,0.9)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center" }}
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
          <div style={{ position:"absolute", inset:0, background:"rgba(242,237,231,0.97)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10, border:"1px solid #d6cfc7" }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color:"#1a1714", fontSize:11, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", opacity:0.65 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor="#c9a96e"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #d6cfc7", background:"white", color:"#1a1714", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"none", background:"#e8e1d7", color:"#1a1714", fontFamily:"'DM Sans',sans-serif", fontSize:11, cursor:"pointer" }}>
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #1a1714" : "2px dashed #9a9186", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#1a1714" : "#1a1714", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#1a1714", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#1a1714", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#1a1714", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10, background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "2px dashed #9a9186", borderRadius: 4 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#1a1714" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "rgba(26,23,20,0.5)", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "rgba(26,23,20,0.7)", textTransform: "uppercase", letterSpacing: "0.2em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #d6cfc7", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#1a1714", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#1a1714", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #d6cfc7", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#1a1714", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#1a1714", fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} polaroid={el.polaroid} mono={el.className === "w-mono" || el.mono} rounded={el.rounded} rotation={el.rotation} />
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

function WeddingTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#fff", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#8a8178", fontFamily:"'DM Sans',sans-serif", background:"rgba(255,255,255,0.85)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

WeddingTemplate.PAGE_COUNT = WEDDING_PAGE_COUNT;
WeddingTemplate.PAGES = PAGES;
WeddingTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
WeddingTemplate.PAPER = "#ffffff";
export default WeddingTemplate;