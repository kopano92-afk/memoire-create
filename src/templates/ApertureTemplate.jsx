import { useState } from "react";
import "./ApertureTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import { useMagazineDesign } from "../magazine/design";

export const APERTURE_PAGE_COUNT = 12;

// ── PAGES: 12 spreads ──
const PAGES = [
  // PAGE 1
  [
    { type:"slot", key:"ap1-hero", label:"cover photo, full bleed", fullBleed: true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ap1-scrim", className:"ap-bottom-scrim", style:{ top:1080, left:0, width:1000, height:253, zIndex: 2 }, content:"" },
    { type:"text", key:"ap1-title", defaultText:"Aperture", className:"ap-cover-title", style:{ top:1150, left:60, width:600, zIndex: 3 } },
    { type:"text", key:"ap1-sub", defaultText:"a collection of frames", className:"ap-cover-sub", style:{ top:1225, left:62, width:600, zIndex: 3 } },
  ],
  // PAGE 2 — 4-photo equal grid
  [
    { type:"slot", key:"ap2-p1", label:"photo one",   fullBleed: true, style:{ top:0,   left:0,   width:500, height:666, zIndex: 1 } },
    { type:"slot", key:"ap2-p2", label:"photo two",   fullBleed: true, style:{ top:0,   left:500, width:500, height:666, zIndex: 1 } },
    { type:"slot", key:"ap2-p3", label:"photo three", fullBleed: true, style:{ top:666, left:0,   width:500, height:667, zIndex: 1 } },
    { type:"slot", key:"ap2-p4", label:"photo four",  fullBleed: true, style:{ top:666, left:500, width:500, height:667, zIndex: 1 } },
  ],
  // PAGE 3
  [
    { type:"slot", key:"ap3-left", label:"photo one", style:{ top:187, left:60, width:420, height:960, zIndex: 1 } },
    { type:"slot", key:"ap3-right", label:"photo two", style:{ top:187, left:520, width:420, height:960, zIndex: 1 } },
    { type:"text", key:"ap3-caption", defaultText:"two, from the same roll", className:"ap-caption-center", style:{ top:1180, left:0, width:1000, zIndex: 3 } },
  ],
  // PAGE 4
  [
    { type:"slot", key:"ap4-photo", label:"full bleed photo", fullBleed: true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"text", key:"ap4-caption", defaultText:"morning light", className:"ap-caption-corner", style:{ top:1265, left:60, width:400, zIndex: 3 } },
  ],
  // PAGE 5
  [
    { type:"slot", key:"ap5-p1", label:"photo one", style:{ top:60, left:60, width:420, height:560, zIndex: 1 } },
    { type:"slot", key:"ap5-p2", label:"photo two", style:{ top:60, left:520, width:420, height:560, zIndex: 1 } },
    { type:"slot", key:"ap5-p3", label:"photo three", style:{ top:660, left:60, width:420, height:610, zIndex: 1 } },
    { type:"slot", key:"ap5-p4", label:"photo four", style:{ top:660, left:520, width:420, height:610, zIndex: 1 } },
  ],
  // PAGE 6
  [
    { type:"slot", key:"ap6-photo", label:"full bleed photo", fullBleed: true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ap6-scrim", className:"ap-bottom-scrim", style:{ top:1080, left:0, width:1000, height:253, zIndex: 2 }, content:"" },
    { type:"text", key:"ap6-quote", defaultText:'"the quiet ones are usually the best ones"', className:"ap-quote-light", style:{ top:1175, left:100, width:800, zIndex: 3 } },
  ],
  // PAGE 7
  [
    { type:"slot", key:"ap7-top", label:"photo one", style:{ top:80, left:150, width:700, height:560, zIndex: 1 } },
    { type:"slot", key:"ap7-bottom", label:"photo two", style:{ top:680, left:150, width:700, height:560, zIndex: 1 } },
    { type:"text", key:"ap7-caption", defaultText:"before / after", className:"ap-caption-center", style:{ top:1265, left:0, width:1000, zIndex: 3 } },
  ],
  // PAGE 8
  [
    { type:"slot", key:"ap8-photo", label:"full bleed photo", fullBleed: true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ap8-pagemark", className:"ap-pagemark", style:{ top:1285, left:900, width:60, zIndex: 3 }, content:"08" },
  ],
  // PAGE 9
  [
    { type:"slot", key:"ap9-a", label:"photo one", style:{ top:70, left:80, width:380, height:460, zIndex: 1 } },
    { type:"slot", key:"ap9-b", label:"photo two", style:{ top:100, left:540, width:380, height:320, zIndex: 1 } },
    { type:"slot", key:"ap9-c", label:"photo three", style:{ top:560, left:540, width:380, height:420, zIndex: 1 } },
    { type:"slot", key:"ap9-d", label:"photo four", style:{ top:610, left:80, width:380, height:640, zIndex: 1 } },
  ],
  // PAGE 10
  [
    { type:"slot", key:"ap10-photo", label:"full bleed photo", fullBleed: true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ap10-scrim", className:"ap-bottom-scrim", style:{ top:1080, left:0, width:1000, height:253, zIndex: 2 }, content:"" },
    { type:"text", key:"ap10-label", defaultText:"end of the roll", className:"ap-caption-light-center", style:{ top:1220, left:0, width:1000, zIndex: 3 } },
  ],
  // PAGE 11
  [
    { type:"slot-locked", key:"ap11-bg-photo", label:"background photo (optional)", isBackground: true, imageOpacity:0.12, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },

    { type:"text", key:"ap11-eyebrow", defaultText:"CONNECT WITH US", className:"ap-eyebrow-center", style:{ top:110, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"ap11-heading", defaultText:"SCAN & TAP", className:"ap-heading-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"ap11-body", defaultText:"A few more ways to see the rest of the roll — scan for the video, or tap for something extra.", className:"ap-body-center", style:{ top:290, left:200, width:600, zIndex: 10 } },

    { type:"qr-locked", key:"ap11-qr1", shape:"square", label:"paste video link", style:{ top:460, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ap11-qr1-label", defaultText:"scan to watch the video", className:"ap-caption-center", style:{ top:775, left:170, width:300, zIndex: 10 } },

    { type:"qr-locked", key:"ap11-qr2", shape:"square", label:"paste gallery link", style:{ top:460, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ap11-qr2-label", defaultText:"scan for the full gallery", className:"ap-caption-center", style:{ top:775, left:530, width:300, zIndex: 10 } },

    { type:"qr-locked", key:"ap11-nfc", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"ap11-nfc-label", defaultText:"tap to relive the moment", className:"ap-heading-small-center", style:{ top:1195, left:200, width:600, zIndex: 10 } },
    { type:"text", key:"ap11-nfc-note", defaultText:"hold your phone near this page to unlock a little more.", className:"ap-body-center", style:{ top:1250, left:150, width:700, zIndex: 10 } },
  ],
  // PAGE 12
  [
    { type:"slot", key:"ap12-photo", label:"closing full bleed photo", fullBleed: true, style:{ top:0, left:0, width:1000, height:1414, zIndex: 1 } },
    { type:"static", key:"ap12-scrim", className:"ap-bottom-scrim", style:{ top:1080, left:0, width:1000, height:253, zIndex: 2 }, content:"" },
    { type:"text", key:"ap12-title", defaultText:"Aperture", className:"ap-cover-title-center", style:{ top:1150, left:100, width:800, zIndex: 3 } },
    { type:"text", key:"ap12-closing", defaultText:"end of record", className:"ap-caption-light-center", style:{ top:1225, left:100, width:800, zIndex: 3 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"ap11-fall-bg", className:"ap-bg", style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 }, content:"" },
  { type:"text", key:"ap11-fall-heading", defaultText:"Contact Sheet.", className:"ap-heading-center", style:{ top:80, left:60, width:880, zIndex: 5, fontSize: 80, textAlign:"left" } },
  { type:"text", key:"ap11-fall-sub", defaultText:"UNSEEN FRAMES & B-SIDES", className:"ap-eyebrow-center", style:{ top:180, left:60, width:880, zIndex: 5, textAlign:"left" } },
  
  { type:"slot", key:"ap11-fall-1", label:"contact frame 1", style:{ top:260, left:60, width:420, height:480, zIndex: 2 } },
  { type:"slot", key:"ap11-fall-2", label:"contact frame 2", style:{ top:260, left:520, width:420, height:480, zIndex: 3 } },
  { type:"slot", key:"ap11-fall-3", label:"contact frame 3", style:{ top:780, left:60, width:420, height:480, zIndex: 4 } },
  { type:"slot", key:"ap11-fall-4", label:"contact frame 4", style:{ top:780, left:520, width:420, height:480, zIndex: 5 } },
];

function StaticBlock({ style, className, children }) {
  return <div className={className} style={{ ...style, position: "absolute" }}>{children}</div>;
}

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onTextChange, editable, selectedField, setSelectedField, onLinkClick, bgOpacityOverride } = ctx;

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
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#111", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 24, left: 24, padding: "8px 12px", background: "rgba(255,255,255,0.95)", border: "1px solid #ccc", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#111", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "#111", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Edit BG</span>
          </div>
        ) : null
      ];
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
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: el.imageOpacity || 1 }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div className="ap-slot-empty" style={{ background: "transparent", border: "1px dashed rgba(0,0,0,0.1)" }}>
                <span className="ap-slot-plus">+</span>
                <span className="ap-slot-label">{el.label}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="ap-mat">
            <div className="ap-frame">
              {photos[el.key] ? (
                <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div className="ap-slot-empty">
                  <span className="ap-slot-plus">+</span>
                  <span className="ap-slot-label">{el.label}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr-locked") {
    const raw = textValues[el.key] || "";
    const isCircle = el.shape === "circle";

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
        <div key={el.key}
          style={{ ...el.style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: connected ? "#111" : "rgba(0,0,0,0.02)", border: connected ? "2px solid #111" : "2px dashed #111", borderRadius: "50%", transition: "all 0.2s", zIndex: el.style.zIndex || 10 }}
          onClick={() => editable && onLinkClick && onLinkClick(el.key, el.label, raw, true)}>
          <div style={{ textAlign: "center", padding: "0 24px" }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: connected ? "#fff" : "#111", letterSpacing: "0.08em", marginBottom: 4 }}>))) NFC</div>
            {editable && isLinked && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
            {editable && isMediaPending && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#666", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
            {editable && isMediaReady && <div style={{ fontSize: 10, color: connected ? "rgba(255,255,255,0.7)" : "#111", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
            {editable && !connected && <div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
          </div>
        </div>
      );
    }

    const url = raw;
    return (
      <div key={el.key}
        style={{ ...el.style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: url ? "transparent" : "rgba(0,0,0,0.02)", border: url ? "none" : "2px dashed #ccc", borderRadius: 0, transition: "all 0.2s", zIndex: el.style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(el.key, el.label, url, false)}>
        {url ? (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, background: "#fff", borderRadius: 4, boxSizing: "border-box" }}>
            <ShapeQR url={url} color="#111111" size="100%" bgColor="#ffffff" />
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
             <div style={{ fontSize: 28, color: "#999", marginBottom: 8 }}>+</div>
             <div style={{ fontSize: 10, color: "#999", textTransform: "uppercase", letterSpacing: "0.06em" }}>Add {el.label}</div>
          </div>
        )}
      </div>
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

  if (el.type === "static") {
    return <StaticBlock key={el.key} style={el.style} className={el.className}>{el.content}</StaticBlock>;
  }

  return null;
}

function ApertureTemplate({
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
    <div style={{ width: 1000,  height: 1414, position: "relative", backgroundColor: "#faf8f6", overflow: "hidden" }}>
      {elementsToRender?.map(el => renderElement(el, ctx))}
    </div>
  );
}

ApertureTemplate.PAGE_COUNT = APERTURE_PAGE_COUNT;
ApertureTemplate.PAGES = PAGES;
ApertureTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
ApertureTemplate.PAPER = "#faf8f6";
export default ApertureTemplate;