import { useState } from "react";
import "./ExhibitTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import { useMagazineDesign } from "../magazine/design";

export const EXHIBIT_PAGE_COUNT = 12;

// ── PAGES: 12 spreads ──
const PAGES = [
  // PAGE 1
  [
    { type:"slot", key:"ex1-hero", label:"cover photo", style:{ top:110, left:150, width:700, height:820 } },
    { type:"text", key:"ex1-title", defaultText:"EXHIBIT", className:"ex-cover-title", style:{ top:990, left:0, width:1000 } },
    { type:"text", key:"ex1-sub", defaultText:"a collection, mounted and numbered", className:"ex-cover-sub", style:{ top:1050, left:0, width:1000 } },
  ],
  // PAGE 2
  [
    { type:"slot", key:"ex2-photo", label:"photo", style:{ top:150, left:130, width:740, height:920 } },
    { type:"text", key:"ex2-plate", defaultText:"PLATE 01", className:"ex-plate-center", style:{ top:1110, left:0, width:1000 } },
  ],
  // PAGE 3
  [
    { type:"slot", key:"ex3-left", label:"photo one", style:{ top:250, left:70, width:400, height:620 } },
    { type:"slot", key:"ex3-right", label:"photo two", style:{ top:250, left:530, width:400, height:620 } },
    { type:"text", key:"ex3-plate-l", defaultText:"PLATE 02", className:"ex-plate-center", style:{ top:920, left:70, width:400 } },
    { type:"text", key:"ex3-plate-r", defaultText:"PLATE 03", className:"ex-plate-center", style:{ top:920, left:530, width:400 } },
  ],
  // PAGE 4
  [
    { type:"slot", key:"ex4-photo", label:"photo", style:{ top:130, left:130, width:740, height:900 } },
    { type:"text", key:"ex4-plate", defaultText:"PLATE 04", className:"ex-plate-center", style:{ top:1080, left:0, width:1000 } },
    { type:"text", key:"ex4-caption", defaultText:"morning, somewhere quiet", className:"ex-caption-center", style:{ top:1120, left:0, width:1000 } },
  ],
  // PAGE 5
  [
    { type:"slot", key:"ex5-p1", label:"photo one", style:{ top:220, left:70, width:270, height:900 } },
    { type:"slot", key:"ex5-p2", label:"photo two", style:{ top:220, left:365, width:270, height:900 } },
    { type:"slot", key:"ex5-p3", label:"photo three", style:{ top:220, left:660, width:270, height:900 } },
    { type:"text", key:"ex5-plates", defaultText:"PLATES 05 – 07", className:"ex-plate-center", style:{ top:1170, left:0, width:1000 } },
  ],
  // PAGE 6
  [
    { type:"slot", key:"ex6-photo", label:"photo", style:{ top:100, left:230, width:540, height:820 } },
    { type:"text", key:"ex6-quote", defaultText:"“the frame decides what matters”", className:"ex-quote-center", style:{ top:970, left:100, width:800 } },
  ],
  // PAGE 7
  [
    { type:"slot", key:"ex7-p1", label:"photo one", style:{ top:70, left:70, width:400, height:520 } },
    { type:"slot", key:"ex7-p2", label:"photo two", style:{ top:70, left:530, width:400, height:520 } },
    { type:"slot", key:"ex7-p3", label:"photo three", style:{ top:630, left:70, width:400, height:520 } },
    { type:"slot", key:"ex7-p4", label:"photo four", style:{ top:630, left:530, width:400, height:520 } },
    { type:"text", key:"ex7-plates", defaultText:"PLATES 08 – 11", className:"ex-plate-center", style:{ top:1200, left:0, width:1000 } },
  ],
  // PAGE 8
  [
    { type:"slot", key:"ex8-photo", label:"photo", style:{ top:130, left:130, width:740, height:900 } },
    { type:"text", key:"ex8-plate", defaultText:"PLATE 12", className:"ex-plate-center", style:{ top:1080, left:0, width:1000 } },
    { type:"text", key:"ex8-caption", defaultText:"held, briefly", className:"ex-caption-center", style:{ top:1120, left:0, width:1000 } },
  ],
  // PAGE 9
  [
    { type:"slot", key:"ex9-top", label:"photo one", style:{ top:80, left:200, width:600, height:520 } },
    { type:"slot", key:"ex9-bottom", label:"photo two", style:{ top:660, left:200, width:600, height:520 } },
    { type:"text", key:"ex9-plates", defaultText:"PLATES 13 – 14", className:"ex-plate-center", style:{ top:1220, left:0, width:1000 } },
  ],
  // PAGE 10
  [
    { type:"slot", key:"ex10-photo", label:"photo", style:{ top:150, left:150, width:700, height:850 } },
    { type:"text", key:"ex10-closing", defaultText:"end of the collection", className:"ex-caption-center", style:{ top:1060, left:0, width:1000 } },
  ],
  // PAGE 11 (Scan & Tap)
  [
    { type:"slot-locked", key:"ex11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 } },

    { type:"text", key:"ex11-eyebrow", defaultText:"CONNECT WITH US", className:"ex-eyebrow-center", style:{ top:110, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"ex11-heading", defaultText:"SCAN & TAP", className:"ex-heading-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"ex11-body", defaultText:"A few more ways to see the collection — scan for the video, or tap for something extra.", className:"ex-body-center", style:{ top:290, left:200, width:600, zIndex: 10 } },

    { type:"qr", key:"ex11-qr1", shape:"square", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ex11-qr1-label", defaultText:"scan to watch the video", className:"ex-caption-center", style:{ top:775, left:170, width:300, zIndex: 10 } },

    { type:"qr", key:"ex11-qr2", shape:"square", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ex11-qr2-label", defaultText:"scan for the full gallery", className:"ex-caption-center", style:{ top:775, left:530, width:300, zIndex: 10 } },

    { type:"qr", key:"ex11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ex11-nfc-label", defaultText:"tap to relive the moment", className:"ex-heading-small-center", style:{ top:1195, left:200, width:600, zIndex: 10 } },
    { type:"text", key:"ex11-nfc-note", defaultText:"hold your phone near this page to unlock a little more.", className:"ex-body-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12
  [
    { type:"slot", key:"ex12-photo", label:"closing photo", style:{ top:180, left:230, width:540, height:660 } },
    { type:"text", key:"ex12-title", defaultText:"EXHIBIT", className:"ex-cover-title", style:{ top:900, left:0, width:1000 } },
    { type:"text", key:"ex12-closing", defaultText:"thank you for looking", className:"ex-caption-center", style:{ top:960, left:0, width:1000 } },
  ],
];

// ── Fallback gallery page if the user turns NFC OFF ──
const GALLERY_FALLBACK_PAGE = [
  { type:"text", key:"ex11-fall-heading", defaultText:"CURATED SIGHTS", className:"ex-cover-title", style:{ top:80, left:80, width:840, zIndex: 5, fontSize: 56, textAlign: "left" } },
  { type:"text", key:"ex11-fall-sub", defaultText:"extended collection", className:"ex-eyebrow-center", style:{ top:180, left:80, width:840, zIndex: 5, textAlign: "left" } },
  
  // Mounted museum frames
  { type:"slot", key:"ex11-fall-1", label:"exhibit large", style:{ top:280, left:80, width:520, height:640, zIndex: 1 } },
  { type:"slot", key:"ex11-fall-2", label:"exhibit top right", style:{ top:280, left:640, width:280, height:290, zIndex: 1 } },
  { type:"slot", key:"ex11-fall-3", label:"exhibit mid right", style:{ top:610, left:640, width:280, height:310, zIndex: 1 } },
  { type:"slot", key:"ex11-fall-4", label:"exhibit bottom wide", style:{ top:960, left:80, width:840, height:280, zIndex: 1 } },
];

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
        style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: connected ? "#111" : "rgba(0,0,0,0.02)", border: connected ? "2px solid #111" : "2px dashed #ccc", transition: "all 0.2s", zIndex: style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, raw, true)}>
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
           <div style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 18, color: connected ? "#fff" : "#111", letterSpacing:"0.1em", marginBottom: 4 }}>))) NFC</div>
           {editable && isLinked && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
           {editable && isMediaPending && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
           {editable && isMediaReady && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#888", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
           {editable && !connected && <div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
        </div>
      </div>
    );
  }

  const url = raw;
  return (
    <div 
      className={shapeClass}
      style={{ ...style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", zIndex: style.zIndex || 10, background: url ? "transparent" : "rgba(0,0,0,0.02)", border: url ? "none" : "2px dashed #ccc", borderRadius: 4 }} 
      onClick={() => editable && onLinkClick && onLinkClick(slotKey, label, url, false)}>
      {url ? (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, backgroundColor:"#fff", borderRadius: 4, boxSizing: "border-box", border: "1px solid #111" }}>
          <ShapeQR url={url} color="#111111" size="100%" bgColor="#ffffff" />
        </div>
      ) : (
        <div style={{ textAlign: "center", display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
           <div style={{ fontSize: 26, fontWeight:300, color: "#999", lineHeight:1 }}>+</div>
           <div style={{ fontSize: 11, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Add {label}</div>
        </div>
      )}
    </div>
  );
}

function StaticBlock({ style, className, children }) {
  return <div className={className} style={{ ...style, position: "absolute" }}>{children}</div>;
}

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onTextChange, editable, selectedField, setSelectedField, onLinkClick, bgOpacityOverride } = ctx;

  if (el.type === "slot-locked") {
    if (el.isBackground) {
      return (
        <div key={el.key} style={{ ...el.style, position: "absolute", zIndex: el.style.zIndex || 0 }}>
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: bgOpacityOverride ?? (el.imageOpacity || 0.15) }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div className="ex-slot-empty" style={{ background: "transparent", border: "1px dashed rgba(0,0,0,0.1)", pointerEvents: "none" }}></div>
            )}
          </div>
          {editable && !photos[el.key] && (
            <div onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
              <span style={{ fontSize: 16, color: "#111", lineHeight: 1 }}>+</span>
              <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700 }}>Background</span>
            </div>
          )}
          {editable && photos[el.key] && (
            <div onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
              <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
              <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700 }}>Edit BG</span>
            </div>
          )}
        </div>
      );
    }
  }

  if (el.type === "slot") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height, zIndex: el.style.zIndex || 1 };
    
    return (
      <DraggablePhotoSlot
        key={el.key}
        slotKey={el.key}
        box={box}
        editable={editable}
        isSelected={selectedField === el.key}
        onSelect={() => setSelectedField(el.key)}
        onRequestUpload={() => onPhotoSlotClick && onPhotoSlotClick(el.key)}
      >
        {el.fullBleed ? (
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: el.imageOpacity || 0.15 }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div className="ex-slot-empty" style={{ background: "transparent", border: "1px dashed rgba(0,0,0,0.1)" }}>
                <span className="ex-slot-plus">+</span>
                <span className="ex-slot-label">{el.label}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="ex-mat">
            <div className="ex-frame">
              {photos[el.key] ? (
                <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div className="ex-slot-empty">
                  <span className="ex-slot-plus">+</span>
                  <span className="ex-slot-label">{el.label}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "text") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height || "auto", zIndex: el.style.zIndex || 15 };
    
    return (
      <DraggableText
        key={el.key}
        fieldKey={el.key}
        box={box}
        editable={editable}
        defaultText={el.defaultText}
        className={el.className}
        textValues={textValues}
        textStyles={textStyles}
        onTextChange={onTextChange}
        isSelected={selectedField === el.key}
        onSelect={() => setSelectedField(el.key)}
        onFocusField={() => setSelectedField(el.key)}
      />
    );
  }

  if (el.type === "qr" || el.type === "nfc") {
    return <QRSlot key={el.key} slotKey={el.key} textValues={textValues} onLinkClick={onLinkClick} editable={editable} shape={el.shape} label={el.label} style={{ ...el.style, zIndex: el.style.zIndex || 10 }} />;
  }

  if (el.type === "static") {
    return <StaticBlock key={el.key} style={el.style} className={el.className}>{el.content}</StaticBlock>;
  }

  return null;
}

function ExhibitTemplate({ 
  photos = {}, 
  textValues = {}, 
  textStyles = {}, 
  onPhotoSlotClick, 
  onTextChange, 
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
    </div>
  );
}

ExhibitTemplate.PAGE_COUNT = EXHIBIT_PAGE_COUNT;
ExhibitTemplate.PAGES = PAGES;
ExhibitTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
ExhibitTemplate.PAPER = "#ffffff";
export default ExhibitTemplate;