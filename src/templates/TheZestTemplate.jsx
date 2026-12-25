import { useState } from "react";
import "./TheZestTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_ZEST_PAGE_COUNT = 12;

const FONTS = [
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Playfair",   value: "'Playfair Display', serif" },
  { label: "DM Sans",    value: "'DM Sans', sans-serif" },
  { label: "Caveat",     value: "'Caveat', cursive" },
];

function TextFormattingBar({ fieldKey, textStyles, onTextStyleChange, onTextChange }) {
  if (!fieldKey) return null;
  const ts = textStyles?.[fieldKey] || {};
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, background:"#2d2c2a", border:"2px solid #2d2c2a", borderRadius:12, padding:"6px 10px", boxShadow:"6px 6px 0px #e64833", flexWrap:"wrap" }}>
      <span style={{ fontSize:10, color:"#fff", letterSpacing:"0.1em", marginRight:4, fontWeight:700 }}>FORMAT</span>
      <select value={ts.fontFamily || FONTS[0].value} onChange={e => onTextStyleChange(fieldKey, { fontFamily: e.target.value })}
        style={{ background:"#fff", border:"2px solid #2d2c2a", color:"#2d2c2a", borderRadius:6, fontSize:11, padding:"2px 6px", cursor:"pointer", fontWeight:600 }}>
        {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
      </select>
      <div style={{ width:2, height:20, background:"#555" }} />
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontWeight: ts.fontWeight === "500" ? "900" : "500" })}
        style={{ background: ts.fontWeight==="500" ? "#fff" : "#fad74e", border:"2px solid #2d2c2a", color: "#2d2c2a", fontWeight:"900", width:28, height:28, borderRadius:6, cursor:"pointer", fontSize:13 }}>B</button>
      <button onMouseDown={e => e.preventDefault()} onClick={() => onTextStyleChange(fieldKey, { fontStyle: ts.fontStyle === "italic" ? "normal" : "italic" })}
        style={{ background: ts.fontStyle==="italic" ? "#c5d8a4" : "#fff", border:"2px solid #2d2c2a", color: "#2d2c2a", fontStyle:"italic", width:28, height:28, borderRadius:6, cursor:"pointer", fontSize:13, fontWeight:900 }}>I</button>
      <div style={{ width:2, height:20, background:"#555" }} />
      <select value={ts.fontSize || ""} onChange={e => onTextStyleChange(fieldKey, { fontSize: e.target.value })}
        style={{ background:"#fff", border:"2px solid #2d2c2a", color:"#2d2c2a", borderRadius:6, fontSize:11, padding:"2px 6px", cursor:"pointer", fontWeight:600 }}>
        <option value="">Size</option>
        {["12","14","16","18","24","32","42","48","64","84","100","130","160"].map(s => <option key={s} value={s}>{s}px</option>)}
      </select>
      <div style={{ width:2, height:20, background:"#555" }} />
      <div style={{ display:"flex", gap:4 }}>
        {["left","center","right"].map(a => (
          <button key={a} onClick={() => onTextStyleChange(fieldKey, { textAlign: a })}
            style={{ background: (ts.textAlign||"left")===a ? "#e64833" : "#fff", border:"2px solid #2d2c2a", color: (ts.textAlign||"left")===a ? "#fff":"#2d2c2a", width:26, height:26, borderRadius:6, cursor:"pointer", fontSize:11, fontWeight:900 }}>
            {a==="left"?"⇤":a==="center"?"↔":"⇥"}
          </button>
        ))}
      </div>
      <div style={{ width:2, height:20, background:"#555" }} />
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
        <div style={{ width:18, height:18, borderRadius:4, background: ts.color || "#2d2c2a", border:"2px solid #fff" }} />
        <span style={{ fontSize:11, color:"#fff", fontWeight:700 }}>Color</span>
        <input type="color" value={ts.color || "#2d2c2a"} onChange={e => onTextStyleChange(fieldKey, { color: e.target.value })}
          style={{ position:"absolute", inset:0, opacity:0, cursor:"pointer", width:"100%", height:"100%" }} />
      </div>
      <div style={{ width:2, height:20, background:"#555" }} />
      <AiTextButton onApply={(text) => onTextChange(fieldKey, text)} />
    </div>
  );
}

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"tz1-bg", className:"tz-bg-cherry", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tz1-hero", label:"hero food shot", shapeClass:"tz-squircle-solid-shadow", style:{ top:120, left:100, width:800, height:750, zIndex: 1 } },
    { type:"text", key:"tz1-sub", defaultText:"VOL. 01 — BOLD FLAVORS", className:"tz-sub-center tz-sub-light", style:{ top:960, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tz1-title", defaultText:"THE ZEST", className:"tz-title-center tz-title-light", style:{ top:1000, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tz1-hand", defaultText:"eat up.", className:"tz-handwritten-center", style:{ top:1160, left:0, width:1000, zIndex:4, color:"#fad74e" } },
  ],
  // PAGE 2 — The Menu
  [
    { type:"static", key:"tz2-bg", className:"tz-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tz2-sub", defaultText:"WHAT'S ON", className:"tz-sub", style:{ top:160, left:100, width:400, zIndex:4 } },
    { type:"text", key:"tz2-heading", defaultText:"The Menu", className:"tz-title", style:{ top:200, left:90, width:400, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tz2-caption", defaultText:"Forget the diet. We are here for the flavor, the crunch, and the sheer joy of eating something incredible.", className:"tz-caption", style:{ top:360, left:100, width:350, zIndex:4 } },
    
    { type:"slot", key:"tz2-p1", label:"dish prep", shapeClass:"tz-squircle-solid-shadow", rotation: -4, style:{ top:160, left:500, width:400, height:460, zIndex: 2 } },
    { type:"slot", key:"tz2-p2", label:"dish detail", shapeClass:"tz-squircle-solid-shadow", rotation: 6, style:{ top:680, left:200, width:600, height:460, zIndex: 1 } },
  ],
  // PAGE 3 — Fresh Prep
  [
    { type:"static", key:"tz3-bg", className:"tz-bg-matcha", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tz3-heading", defaultText:"Fresh Prep", className:"tz-title-center", style:{ top:120, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"slot", key:"tz3-hero", label:"ingredients shot", shapeClass:"tz-arch", style:{ top:300, left:150, width:700, height:1033, zIndex: 1 } },
  ],
  // PAGE 4 — RECIPE I
  [
    { type:"static", key:"tz4-bg", className:"tz-bg-lemon", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tz4-hero", label:"finished dish", shapeClass:"tz-squircle", style:{ top:60, left:60, width:880, height:500, zIndex: 1 } },
    
    { type:"static", key:"tz4-panel", className:"tz-solid-panel", style:{ top:600, left:60, width:880, height:670 }, content:"" },
    { type:"text", key:"tz4-rtitle", defaultText:"Spicy Vodka Rigatoni", className:"tz-recipe-title", style:{ top:650, left:100, width:800, zIndex:4 } },
    { type:"text", key:"tz4-rdesc", defaultText:"Creamy, perfectly spicy, and impossible to put down. The ultimate comfort bowl.", className:"tz-caption", style:{ top:700, left:100, width:800, zIndex:4 } },
    
    // Ingredients
    { type:"text", key:"tz4-ing-title", defaultText:"THE GROCERIES", className:"tz-sub", style:{ top:800, left:100, width:350, zIndex:4 } },
    { type:"text", key:"tz4-ing-list", defaultText:"• 1 lb Rigatoni\n• 1 large shallot, minced\n• 3 cloves garlic, smashed\n• 1/2 cup tomato paste\n• 2 tbsp Calabrian chili paste\n• 2 oz vodka\n• 3/4 cup heavy cream\n• 1/2 cup parmesan, grated\n• Fresh basil", className:"tz-recipe-text", style:{ top:840, left:100, width:350, zIndex:4 } },
    
    // Method
    { type:"text", key:"tz4-meth-title", defaultText:"THE METHOD", className:"tz-sub", style:{ top:800, left:500, width:380, zIndex:4 } },
    { type:"text", key:"tz4-meth-list", defaultText:"1. Sauté shallot and garlic in olive oil until soft. \n2. Add tomato paste and chili paste. Cook until it darkens in color (about 5 mins). \n3. Deglaze with vodka, stirring until it evaporates completely.\n4. Stir in heavy cream and simmer. \n5. Toss in al dente pasta with 1/2 cup of pasta water. \n6. Kill the heat, aggressively stir in parmesan and basil until glossy.", className:"tz-recipe-text", style:{ top:840, left:500, width:380, zIndex:4 } },
  ],
  // PAGE 5 — The Process
  [
    { type:"static", key:"tz5-bg", className:"tz-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tz5-heading", defaultText:"THE PROCESS", className:"tz-title", style:{ top:120, left:80, width:840, zIndex:4, fontSize:90 } },
    
    { type:"slot", key:"tz5-g1", label:"step 1", shapeClass:"tz-squircle", style:{ top:260, left:80, width:400, height:440, zIndex: 1 } },
    { type:"slot", key:"tz5-g2", label:"step 2", shapeClass:"tz-squircle", style:{ top:260, left:520, width:400, height:440, zIndex: 1 } },
    { type:"slot", key:"tz5-g3", label:"step 3", shapeClass:"tz-squircle", style:{ top:740, left:80, width:840, height:460, zIndex: 1 } },
  ],
  // PAGE 6 — RECIPE II
  [
    { type:"static", key:"tz6-bg", className:"tz-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tz6-hero", label:"full page dish photo", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    // Floating Solid Card
    { type:"static", key:"tz6-card", className:"tz-recipe-card", style:{ top:460, left:100, width:800, height:700 }, content:"" },
    
    { type:"text", key:"tz6-rtitle", defaultText:"Matcha Yuzu Tart", className:"tz-recipe-title", style:{ top:520, left:150, width:700, zIndex:4 } },
    { type:"text", key:"tz6-rdesc", defaultText:"A buttery shortbread crust filled with a zingy yuzu curd and topped with a delicate matcha chantilly cream.", className:"tz-caption", style:{ top:570, left:150, width:700, zIndex:4 } },
    
    { type:"text", key:"tz6-ing-title", defaultText:"INGREDIENTS", className:"tz-sub", style:{ top:660, left:150, width:300, zIndex:4 } },
    { type:"text", key:"tz6-ing-list", defaultText:"• 1 sweet tart shell (baked)\n• 1/2 cup yuzu juice\n• 3/4 cup sugar\n• 4 large eggs\n• 1/2 cup butter, cubed\n• 1 cup heavy cream\n• 1 tbsp culinary matcha\n• 1 tbsp powdered sugar", className:"tz-recipe-text", style:{ top:700, left:150, width:300, zIndex:4 } },
    
    { type:"text", key:"tz6-meth-title", defaultText:"THE METHOD", className:"tz-sub", style:{ top:660, left:500, width:350, zIndex:4 } },
    { type:"text", key:"tz6-meth-list", defaultText:"1. Make the curd: Whisk yuzu juice, sugar, and eggs over a double boiler until thickened (170°F). Remove from heat and blend in the butter until perfectly smooth. \n2. Pour into the baked shell and chill for 4 hours until set.\n3. Whip heavy cream, matcha, and powdered sugar until soft peaks form.\n4. Dollop matcha cream over the tart and serve chilled.", className:"tz-recipe-text", style:{ top:700, left:500, width:350, zIndex:4 } },
  ],
  // PAGE 7 — The Spread
  [
    { type:"static", key:"tz7-bg", className:"tz-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tz7-hero", label:"table spread full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tz7-fade", className:"tz-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tz7-heading", defaultText:"THE SPREAD", className:"tz-title-center tz-title-light", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 8 — Sweet Spot
  [
    { type:"static", key:"tz8-bg", className:"tz-bg-cherry", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tz8-heading", defaultText:"Sweet Spot.", className:"tz-heading-center tz-heading-light", style:{ top:160, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"tz8-hero", label:"dessert shot", shapeClass:"tz-circle", style:{ top:300, left:150, width:700, height:700, zIndex: 1 } },
  ],
  // PAGE 9 — Late Night Bites
  [
    { type:"static", key:"tz9-bg", className:"tz-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tz9-hero", label:"late night food shot", shapeClass:"tz-squircle", style:{ top:150, left:200, width:600, height:800, zIndex: 1 } },
    { type:"text", key:"tz9-heading", defaultText:"LATE NIGHT", className:"tz-title-center tz-title-light", style:{ top:1040, left:0, width:1000, zIndex:4, fontSize: 110 } },
    { type:"text", key:"tz9-sub", defaultText:"THE BEST BITES", className:"tz-sub-center tz-sub-light", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 10 — The Review
  [
    { type:"static", key:"tz10-bg", className:"tz-bg-matcha", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tz10-quote", defaultText:"“Absolutely unreal. \n10 out of 10. \nNo notes.”", className:"tz-title", style:{ top:260, left:100, width:800, zIndex:4, fontSize: 90, color:"#fff", textTransform:"none", letterSpacing:"normal" } },
    { type:"slot", key:"tz10-hero", label:"happy eating shot", shapeClass:"tz-squircle-solid-shadow", style:{ top:700, left:460, width:440, height:500, zIndex: 1 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"tz11-bg-solid", className:"tz-bg-lemon", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tz11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity: 0.5, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"text", key:"tz11-eyebrow", defaultText:"THE DIGITAL MENU", className:"tz-sub-center", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tz11-heading", defaultText:"SCAN & TAP", className:"tz-title-center", style:{ top:240, left:0, width:1000, zIndex: 10, fontSize: 90 } },
    { type:"text", key:"tz11-body", defaultText:"Scan to watch the cooking process reels, or tap the NFC tag below to view the full culinary gallery.", className:"tz-caption-center", style:{ top:360, left:250, width:500, zIndex: 10 } },
    
    { type:"qr", key:"tz11-qr1", label:"paste recipe video link", shapeClass:"tz-qr-frame", style:{ top:500, left:220, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tz11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"tz-sub-center", style:{ top:765, left:220, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tz11-qr2", label:"paste gallery link", shapeClass:"tz-qr-frame", style:{ top:500, left:540, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tz11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"tz-sub-center", style:{ top:765, left:540, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tz11-nfc", shapeClass:"tz-qr-frame", shape:"circle", label:"paste NFC link", style:{ top:880, left:380, width:240, height:240, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"tz11-nfc-label", defaultText:"Tap to unlock the gallery", className:"tz-handwritten-center", style:{ top:1160, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10, color:"#e64833" } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tz12-bg", className:"tz-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tz12-hero", label:"center portrait", shapeClass:"tz-squircle-solid-shadow", style:{ top:260, left:250, width:500, height:650, zIndex: 1 } },
    { type:"text", key:"tz12-title", defaultText:"THE ZEST", className:"tz-title-center", style:{ top:1020, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tz12-sub", defaultText:"VOL. 01 — BOLD FLAVORS", className:"tz-sub-center", style:{ top:1120, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tz11-fall-bg", className:"tz-bg-matcha", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tz11-fall-heading", defaultText:"The Pantry.", className:"tz-title-center tz-title-light", style:{ top:120, left:0, width:1000, zIndex: 5, fontSize: 110 } },
  { type:"text", key:"tz11-fall-sub", defaultText:"RAW CUTS & BLOOPERS", className:"tz-sub-center tz-sub-light", style:{ top:240, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"tz11-fall-1", label:"kitchen wide", shapeClass:"tz-squircle-solid-shadow", rotation: -2, style:{ top:360, left:100, width:800, height:440, zIndex: 1 } },
  { type:"slot", key:"tz11-fall-2", label:"prep close", shapeClass:"tz-squircle-solid-shadow", rotation: 4, style:{ top:840, left:150, width:400, height:380, zIndex: 2 } },
  { type:"slot", key:"tz11-fall-3", label:"detail", shapeClass:"tz-squircle-solid-shadow", rotation: -3, style:{ top:860, left:600, width:250, height:340, zIndex: 3 } },
];

function PhotoSlot({ slotKey, photos, onPhotoSlotClick, onPhotoFromTray, editable, style, label, uploadStatus, photoTray, imageOpacity, shapeClass = "", rotation }) {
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

  const btnStyle = { background:"rgba(255,255,255,0.95)", border:"2px solid #2d2c2a", color:"#2d2c2a", borderRadius:6, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontWeight:700 };

  const rotationStyle = rotation ? { transform: `rotate(${rotation}deg)` } : {};

  return (
    <div className={shapeClass} style={{ ...style, ...rotationStyle, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow: shapeClass.includes("shadow") ? "visible" : "hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#fff", borderRadius: shapeClass.includes("circle") ? "50%" : shapeClass.includes("squircle") ? "40px" : shapeClass.includes("arch") ? "500px 500px 0 0" : "0" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tz-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"4px solid rgba(45,44,42,0.2)", borderTopColor:"#2d2c2a", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tz-slot-label" style={{ marginTop:8, color:"#2d2c2a" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tz-slot-label" style={{ color:"#e64833", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tz-slot-plus">+</span><span className="tz-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(255,252,245,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"4px solid rgba(45,44,42,0.2)", borderTopColor:"#2d2c2a", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#2d2c2a", fontSize:12, fontFamily:"'Montserrat',sans-serif", fontWeight: 700 }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(255,255,255,0.95)", borderRadius:8, padding:"5px 8px", zIndex:10, alignItems:"center", border:"2px solid #2d2c2a", boxShadow:"4px 4px 0px #e64833" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#2d2c2a", fontSize:10, minWidth:34, textAlign:"center", fontWeight:700 }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:2, height:16, background:"#2d2c2a", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:2, height:16, background:"#2d2c2a", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(255,252,245,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#2d2c2a", fontSize:11, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase", fontWeight:700 }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:8, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#e64833"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"8px 12px", borderRadius:6, border:"2px solid #2d2c2a", background: "#e64833", color: "#fff", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"700", boxShadow:"2px 2px 0px #2d2c2a" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"8px 12px", borderRadius:6, border:"2px solid #2d2c2a", background:"#fff", color: "#2d2c2a", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"700", boxShadow:"2px 2px 0px #2d2c2a" }}>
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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #2d2c2a" : "2px dashed #888", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 800, fontSize: 26, color: connected ? "#2d2c2a" : "#fff", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#2d2c2a", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#2d2c2a", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#2d2c2a", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#888", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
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
          <ShapeQR url={url} color="#2d2c2a" size="100%" bgColor="#ffffff" />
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,252,245,0.95)", border: "2px solid #2d2c2a", borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "4px 4px 0px #e64833", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#2d2c2a", lineHeight: 1, fontWeight:800 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#2d2c2a", fontWeight: 800, fontFamily:"'Montserrat', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,252,245,0.95)", border: "2px solid #2d2c2a", borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "4px 4px 0px #e64833", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#2d2c2a", lineHeight: 1, fontWeight:800 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#2d2c2a", fontWeight: 800, fontFamily:"'Montserrat', sans-serif" }}>Edit BG</span>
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

function TheZestTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#fffcf5", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#2d2c2a", fontFamily:"'Montserrat',sans-serif", fontWeight:800, background:"rgba(255,252,245,0.9)", border:"2px solid #2d2c2a", padding:"6px 10px", borderRadius:6, boxShadow:"4px 4px 0px #fad74e" }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheZestTemplate.PAGE_COUNT = THE_ZEST_PAGE_COUNT;
TheZestTemplate.PAGES = PAGES;
TheZestTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheZestTemplate;