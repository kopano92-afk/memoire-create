import { useState } from "react";
import "./TheEpicureanTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import AiTextButton from "../components/AiTextButton"; 
import { useMagazineDesign } from "../magazine/design";

export const THE_EPICUREAN_PAGE_COUNT = 12;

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

const PAGES = [
  // PAGE 1 — Cover
  [
    { type:"static", key:"tep1-bg", className:"tep-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tep1-hero", label:"hero food shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tep1-fade", className:"tep-fade-bottom", style:{ zIndex:2 }, content:"" },
    
    { type:"text", key:"tep1-masthead", defaultText:"EPICUREAN", className:"tep-title-center tep-title-light", style:{ top:80, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tep1-sub", defaultText:"VOL. 01 — THE TASTING MENU", className:"tep-sub-center tep-sub-light", style:{ top:1160, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tep1-hand", defaultText:"bon appétit", className:"tep-handwritten-center", style:{ top:1200, left:0, width:1000, zIndex:4, color:"#f9f6f0" } },
  ],
  // PAGE 2 — Editor's Note
  [
    { type:"static", key:"tep2-bg", className:"tep-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tep2-sub", defaultText:"EDITOR'S NOTE", className:"tep-sub", style:{ top:140, left:100, width:800, zIndex:4 } },
    { type:"text", key:"tep2-heading", defaultText:"A Feast for the Senses", className:"tep-heading", style:{ top:180, left:100, width:500, zIndex:4 } },
    { type:"text", key:"tep2-caption", defaultText:"Food is more than just sustenance; it is a story. It is the history of a culture, the warmth of a home, and the passion of the hands that prepare it. \n\nIn this collection, we celebrate the raw ingredients, the messy countertops, and the beautiful chaos that comes together to create something unforgettable. Pull up a chair, pour a glass of wine, and let's dig in.", className:"tep-caption", style:{ top:360, left:100, width:400, zIndex:4 } },
    
    { type:"slot", key:"tep2-hero", label:"author or ingredient", shapeClass:"tep-circle", style:{ top:180, left:560, width:340, height:340, zIndex: 1 } },
  ],
  // PAGE 3 — Amuse-Bouche
  [
    { type:"static", key:"tep3-bg", className:"tep-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tep3-hero", label:"dark moody food shot", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tep3-fade", className:"tep-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tep3-heading", defaultText:"The Appetizer", className:"tep-heading-center tep-heading-light", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 4 — SIGNATURE RECIPE I
  [
    { type:"static", key:"tep4-bg", className:"tep-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tep4-hero", label:"finished dish", style:{ top:0, left:0, width:450, height:1414, zIndex: 1 } },
    
    { type:"text", key:"tep4-rtitle", defaultText:"Heirloom Tomato Galette", className:"tep-recipe-title", style:{ top:120, left:520, width:420, zIndex:4 } },
    { type:"text", key:"tep4-rdesc", defaultText:"A rustic, buttery crust filled with ricotta, fresh herbs, and peak-season tomatoes.", className:"tep-caption", style:{ top:220, left:520, width:420, zIndex:4 } },
    
    { type:"static", key:"tep4-line1", className:"tep-fine-line", style:{ top:340, left:520, width:420, height:1 }, content:"" },
    
    { type:"text", key:"tep4-ing-title", defaultText:"INGREDIENTS", className:"tep-sub", style:{ top:380, left:520, width:420, zIndex:4 } },
    { type:"text", key:"tep4-ing-list", defaultText:"• 1 1/4 cups all-purpose flour\n• 1/2 cup unsalted butter, cold\n• 1/4 cup ice water\n• 1 cup whole milk ricotta\n• 2 lbs heirloom tomatoes, sliced\n• Fresh thyme & basil\n• Flaky sea salt & black pepper\n• 1 egg (for egg wash)", className:"tep-recipe-block", style:{ top:420, left:520, width:420, zIndex:4 } },
    
    { type:"static", key:"tep4-line2", className:"tep-fine-line", style:{ top:720, left:520, width:420, height:1 }, content:"" },
    
    { type:"text", key:"tep4-meth-title", defaultText:"THE METHOD", className:"tep-sub", style:{ top:760, left:520, width:420, zIndex:4 } },
    { type:"text", key:"tep4-meth-list", defaultText:"1. Make the dough: Pulse flour and cold butter until pea-sized. Add ice water until it comes together. Chill for 1 hour.\n2. Prep the filling: Whisk ricotta with chopped herbs, salt, and pepper.\n3. Assemble: Roll out the dough. Spread ricotta leaving a 2-inch border. Shingle the tomatoes on top.\n4. Fold & Bake: Fold the edges over the tomatoes. Brush with egg wash. Bake at 400°F (200°C) for 35-40 minutes until deeply golden.", className:"tep-recipe-block", style:{ top:800, left:520, width:420, zIndex:4 } },
  ],
  // PAGE 5 — SIGNATURE RECIPE II
  [
    { type:"static", key:"tep5-bg", className:"tep-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tep5-hero", label:"finished dish", style:{ top:80, left:80, width:840, height:500, zIndex: 1 } },
    
    { type:"text", key:"tep5-rtitle", defaultText:"Charred Citrus Salmon", className:"tep-recipe-title", style:{ top:640, left:80, width:840, zIndex:4, textAlign:"center" } },
    { type:"static", key:"tep5-line1", className:"tep-fine-line", style:{ top:720, left:80, width:840, height:1 }, content:"" },
    
    { type:"text", key:"tep5-ing-title", defaultText:"INGREDIENTS", className:"tep-sub", style:{ top:760, left:80, width:380, zIndex:4 } },
    { type:"text", key:"tep5-ing-list", defaultText:"• 2 large salmon fillets\n• 2 blood oranges, halved\n• 1 lemon, thinly sliced\n• 3 tbsp olive oil\n• 1 tbsp honey\n• 2 cloves garlic, smashed\n• Fresh dill & fennel\n• Sea salt & cracked pepper", className:"tep-recipe-block", style:{ top:800, left:80, width:380, zIndex:4 } },
    
    { type:"text", key:"tep5-meth-title", defaultText:"THE METHOD", className:"tep-sub", style:{ top:760, left:540, width:380, zIndex:4 } },
    { type:"text", key:"tep5-meth-list", defaultText:"1. Preheat your cast iron skillet over medium-high heat until smoking hot.\n2. Sear the citrus: Place the blood orange and lemon halves flesh-side down in the dry skillet until deeply charred (about 3 minutes). Set aside.\n3. In a bowl, whisk the olive oil, honey, garlic, and the juice of one charred orange half.\n4. Sear the salmon skin-side down for 4 minutes until crispy. Flip, pour the glaze over, and cook for 2 more minutes, basting constantly.\n5. Serve immediately garnished with fresh dill.", className:"tep-recipe-block", style:{ top:800, left:540, width:380, zIndex:4 } },
  ],
  // PAGE 6 — The Ingredients
  [
    { type:"static", key:"tep6-bg", className:"tep-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tep6-heading", defaultText:"Raw Materials", className:"tep-heading", style:{ top:120, left:80, width:840, zIndex:4 } },
    
    { type:"slot", key:"tep6-g1", label:"ingredient prep", shapeClass:"tep-photo-border", style:{ top:260, left:80, width:400, height:500, zIndex: 1 } },
    { type:"slot", key:"tep6-g2", label:"close up detail", shapeClass:"tep-photo-border", style:{ top:260, left:520, width:400, height:500, zIndex: 1 } },
    { type:"slot", key:"tep6-g3", label:"wide prep shot", shapeClass:"tep-photo-border", style:{ top:800, left:80, width:840, height:400, zIndex: 1 } },
  ],
  // PAGE 7 — Chef's Quote
  [
    { type:"static", key:"tep7-bg", className:"tep-bg-sage", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tep7-quote", defaultText:"“Cooking is like painting or writing a song. Just as there are only so many notes or colors, there are only so many flavors—it’s how you combine them that sets you apart.”", className:"tep-title-center tep-title-light", style:{ top:360, left:100, width:800, zIndex:4, fontSize: 64, textTransform:"none", letterSpacing:"normal", fontStyle:"italic" } },
    { type:"static", key:"tep7-line", className:"tep-fine-line-light", style:{ top:840, left:400, width:200, height:1 }, content:"" },
  ],
  // PAGE 8 — The Main Course
  [
    { type:"static", key:"tep8-bg", className:"tep-bg-terracotta", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"text", key:"tep8-sub", defaultText:"THE MAIN EVENT", className:"tep-sub-center tep-sub-light", style:{ top:160, left:0, width:1000, zIndex:4 } },
    { type:"text", key:"tep8-heading", defaultText:"Plated to Perfection", className:"tep-heading-center tep-heading-light", style:{ top:200, left:0, width:1000, zIndex:4 } },
    { type:"slot", key:"tep8-hero", label:"main course", shapeClass:"tep-photo-border", style:{ top:340, left:150, width:700, height:800, zIndex: 1 } },
  ],
  // PAGE 9 — The Feast
  [
    { type:"static", key:"tep9-bg", className:"tep-bg-charcoal", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tep9-hero", label:"table spread full bleed", style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"tep9-fade", className:"tep-fade-bottom", style:{ zIndex:2 }, content:"" },
    { type:"text", key:"tep9-heading", defaultText:"The Feast.", className:"tep-heading-center tep-heading-light", style:{ top:1160, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 10 — Sweet Tooth
  [
    { type:"static", key:"tep10-bg", className:"tep-bg-cream", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tep10-hero", label:"dessert shot", shapeClass:"tep-circle", style:{ top:200, left:200, width:600, height:600, zIndex: 1 } },
    { type:"text", key:"tep10-hand", defaultText:"Always save room.", className:"tep-handwritten-center", style:{ top:900, left:0, width:1000, zIndex:4 } },
  ],
  // PAGE 11 — Scan & Tap (LOCKED POSITIONS)
  [
    { type:"static", key:"tep11-bg-solid", className:"tep-bg-cream", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
    { type:"slot-locked", key:"tep11-bg-photo", label:"kitchen background photo", isBackground: true, imageOpacity: 0.8, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    
    { type:"static", key:"tep11-fade", style:{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(34,34,34,0.8) 0%, rgba(34,34,34,0.4) 100%)", zIndex: 2 }, content:"" }, 
    
    { type:"text", key:"tep11-eyebrow", defaultText:"THE DIGITAL KITCHEN", className:"tep-sub-center tep-sub-light", style:{ top:200, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"tep11-heading", defaultText:"Scan & Tap", className:"tep-title-center tep-title-light", style:{ top:240, left:0, width:1000, zIndex: 10, fontSize: 90 } },
    { type:"text", key:"tep11-body", defaultText:"Scan to watch the recipe video reels, or tap the NFC tag below to view the full culinary photo gallery.", className:"tep-caption-center tep-caption-light", style:{ top:380, left:250, width:500, zIndex: 10, background:"transparent" } },
    
    { type:"qr", key:"tep11-qr1", label:"paste recipe video link", shapeClass:"tep-qr-frame", style:{ top:500, left:220, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tep11-qr1-label", defaultText:"SCAN FOR VIDEO", className:"tep-sub-center tep-sub-light", style:{ top:765, left:220, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tep11-qr2", label:"paste gallery link", shapeClass:"tep-qr-frame", style:{ top:500, left:540, width:240, height:240, zIndex: 10 } },
    { type:"text", key:"tep11-qr2-label", defaultText:"SCAN FOR ALBUM", className:"tep-sub-center tep-sub-light", style:{ top:765, left:540, width:240, zIndex: 10 } },
    
    { type:"qr", key:"tep11-nfc", shapeClass:"tep-qr-frame", shape:"circle", label:"paste NFC link", style:{ top:880, left:380, width:240, height:240, zIndex: 10, borderRadius:"50%" } },
    { type:"text", key:"tep11-nfc-label", defaultText:"Tap to unlock the gallery", className:"tep-handwritten-center", style:{ top:1160, left:100, width:800, fontSize:48, transform:"rotate(0deg)", zIndex: 10, color:"#f9f6f0" } },
  ],
  // PAGE 12 — Back Cover
  [
    { type:"static", key:"tep12-bg", className:"tep-bg-terracotta", style:{ top:0, left:0, width:1000, height:1414 }, content:"" },
    { type:"slot", key:"tep12-hero", label:"center portrait", shapeClass:"tep-photo-border", style:{ top:260, left:250, width:500, height:650, zIndex: 1 } },
    { type:"text", key:"tep12-title", defaultText:"EPICUREAN", className:"tep-title-center tep-title-light", style:{ top:1020, left:0, width:1000, zIndex:4, fontSize: 84 } },
    { type:"text", key:"tep12-sub", defaultText:"VOL. 01 — THE TASTING MENU", className:"tep-sub-center tep-sub-light", style:{ top:1120, left:0, width:1000, zIndex:4 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"tep11-fall-bg", className:"tep-bg-truffle", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"tep11-fall-heading", defaultText:"The Epilogue", className:"tep-title-center", style:{ top:140, left:0, width:1000, zIndex: 5, fontSize: 100 } },
  { type:"text", key:"tep11-fall-sub", defaultText:"UNSEEN INGREDIENTS & RAW CUTS", className:"tep-sub-center", style:{ top:260, left:0, width:1000, zIndex: 5 } },
  
  { type:"slot", key:"tep11-fall-1", label:"kitchen wide", style:{ top:360, left:80, width:840, height:460, zIndex: 1 } },
  { type:"slot", key:"tep11-fall-2", label:"ingredient detail", style:{ top:860, left:80, width:400, height:400, zIndex: 2 } },
  { type:"slot", key:"tep11-fall-3", label:"plating close-up", style:{ top:860, left:520, width:400, height:400, zIndex: 3 } },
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

  const btnStyle = { background:"rgba(0,0,0,0.85)", border:"1px solid rgba(255,255,255,0.2)", color:"#c48b64", borderRadius:3, width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 };

  return (
    <div className={shapeClass} style={{ ...style, position: "absolute", cursor: editable && !isUploading ? "pointer" : "default", overflow:"hidden" }}
      onMouseEnter={() => url && setShowControls(true)} onMouseLeave={() => setShowControls(false)}>
      
      <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "#0c0c0c" }}>
        {url ? (
          <img src={url} alt={label}
            style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:`${posX}% ${posY}%`, transform:`scale(${zoom})`, transformOrigin:"center center", transition:"transform 0.15s", opacity: imageOpacity ?? 1 }} />
        ) : (
          <div className="tep-slot-empty" onClick={handleClick}>
            {isUploading ? (
              <><div style={{ width:28, height:28, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#c48b64", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} /><span className="tep-slot-label" style={{ marginTop:8, color:"#c48b64" }}>Uploading…</span></>
            ) : hasError ? (
              <><span style={{ fontSize:20 }}>⚠️</span><span className="tep-slot-label" style={{ color:"#c0392b", marginTop:6 }}>Failed — tap to retry</span></>
            ) : (
              <><span className="tep-slot-plus">+</span><span className="tep-slot-label">{label}</span></>
            )}
          </div>
        )}

        {isUploading && url && (
          <div style={{ position:"absolute", inset:0, background:"rgba(12,12,12,0.85)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
            <div style={{ width:34, height:34, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#c48b64", borderRadius:"50%", animation:"cf-spin 0.8s linear infinite" }} />
            <span style={{ color: "#c48b64", fontSize:12, fontFamily:"'Montserrat',sans-serif" }}>Uploading…</span>
          </div>
        )}

        {url && showControls && editable && !isUploading && !showTrayPicker && (
          <div style={{ position:"absolute", bottom:8, left:"50%", transform:"translateX(-50%)", display:"flex", gap:4, background:"rgba(12,12,12,0.95)", borderRadius:4, padding:"5px 8px", zIndex:10, alignItems:"center", border:"1px solid #333", boxShadow:"0 4px 12px rgba(0,0,0,0.8)" }}>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.max(1, parseFloat((z-0.25).toFixed(2)))); }}>−</button>
            <span style={{ color:"#c48b64", fontSize:10, minWidth:34, textAlign:"center", fontWeight:600 }}>{Math.round(zoom*100)}%</span>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setZoom(z => Math.min(3, parseFloat((z+0.25).toFixed(2)))); }}>+</button>
            <div style={{ width:1, height:16, background:"rgba(255,255,255,0.2)", margin:"0 2px" }} />
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.max(0, y-10)); }}>↑</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosY(y => Math.min(100, y+10)); }}>↓</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.max(0, x-10)); }}>←</button>
            <button style={btnStyle} onClick={e => { e.stopPropagation(); setPosX(x => Math.min(100, x+10)); }}>→</button>
            <div style={{ width:1, height:16, background:"rgba(255,255,255,0.2)", margin:"0 2px" }} />
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setZoom(1); setPosX(50); setPosY(50); }}>↺</button>
            <button style={{ ...btnStyle, fontSize:10, width:"auto", padding:"0 6px" }} onClick={e => { e.stopPropagation(); setShowTrayPicker(true); }}>✎</button>
          </div>
        )}

        {showTrayPicker && (
          <div style={{ position:"absolute", inset:0, background:"rgba(12,12,12,0.95)", zIndex:20, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:14, gap:10 }}
            onClick={e => e.stopPropagation()}>
            <span style={{ color: "#c48b64", fontSize:11, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Choose a photo</span>
            {hasTray && (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", maxHeight:160, overflowY:"auto" }}>
                {photoTray.map(item => (
                  <img key={item.id} src={item.dataUrl} alt={item.name}
                    onClick={() => { onPhotoFromTray && onPhotoFromTray(slotKey, item); setShowTrayPicker(false); setShowControls(false); }}
                    style={{ width:56, height:56, objectFit:"cover", cursor:"pointer", borderRadius:2, border:"2px solid transparent" }}
                    onMouseEnter={e => e.target.style.borderColor = "#c48b64"} onMouseLeave={e => e.target.style.borderColor="transparent"} />
                ))}
              </div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={() => { onPhotoSlotClick && onPhotoSlotClick(slotKey); setShowTrayPicker(false); }}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #c48b64", background: "#c48b64", color: "#0c0c0c", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer", fontWeight:"600" }}>
                Browse files
              </button>
              <button onClick={() => setShowTrayPicker(false)}
                style={{ padding:"6px 12px", borderRadius:3, border:"1px solid #666", background:"transparent", color: "#fff", fontFamily:"'Montserrat',sans-serif", fontSize:11, cursor:"pointer" }}>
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
      <div className={shapeClass}
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#fff" : "rgba(255,255,255,0.03)", border: connected ? "2px solid #0c0c0c" : "2px dashed #666", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 18, color: connected ? "#0c0c0c" : "#fff", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: "#0c0c0c", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: "#0c0c0c", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: "#0c0c0c", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: url ? "transparent" : "rgba(255,255,255,0.03)", border: url ? "none" : "2px dashed #666", borderRadius: 4, transition: "all 0.2s", zIndex: style.zIndex || 10 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box" }}>
          <ShapeQR url={url} color="#0c0c0c" size="100%" bgColor="#ffffff" />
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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(12,12,12,0.95)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.5)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#c48b64", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#c48b64", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(12,12,12,0.95)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.5)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#c48b64", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#c48b64", fontWeight: 700, fontFamily:"'Montserrat',sans-serif" }}>Edit BG</span>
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
          editable={editable} style={{ width:"100%", height:"100%" }} label={el.label} uploadStatus={ctx.uploadStatus} photoTray={ctx.photoTray} shapeClass={el.shapeClass} />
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

function TheEpicureanTemplate({ 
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#0c0c0c", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
      
      {editable && (
        <div style={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 200, display: "flex", pointerEvents: selectedField ? "auto" : "none" }}>
          {selectedField && textValues[selectedField] !== undefined
            ? <TextFormattingBar fieldKey={selectedField} textStyles={textStyles} onTextStyleChange={onTextStyleChange} onTextChange={onTextChange} />
            : <span style={{ fontSize:11, color:"#fff", fontFamily:"'Montserrat',sans-serif", background:"rgba(12,12,12,0.9)", border:"1px solid rgba(255,255,255,0.2)", padding:"4px 8px", borderRadius:3 }}>Tap any text to format · Hover a photo to zoom or reposition</span>}
        </div>
      )}
    </div>
  );
}

TheEpicureanTemplate.PAGE_COUNT = THE_EPICUREAN_PAGE_COUNT;
TheEpicureanTemplate.PAGES = PAGES;
TheEpicureanTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
export default TheEpicureanTemplate;