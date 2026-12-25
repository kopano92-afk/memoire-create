import { useState } from "react";
import "./StudioGridTemplate.css";
import ShapeQR from "../components/ShapeQR";
import { DraggablePhotoSlot, DraggableText } from "../components/DraggableElements";
import { useMagazineDesign } from "../magazine/design";

export const STUDIO_GRID_PAGE_COUNT = 12;

const PAGES = [
  // PAGE 1
  [
    { type:"static", key:"sg1-circle", className:"sg-circle-block", style:{ top:120, left:150, width:700, height:700 }, content:"" },
    { type:"slot", key:"sg1-hero", label:"cover photo", rounded:24, style:{ top:220, left:250, width:500, height:640 } },
    { type:"text", key:"sg1-title", defaultText:"STUDIO", className:"sg-cover-title", style:{ top:980, left:0, width:1000 } },
    { type:"text", key:"sg1-sub", defaultText:"a visual journal", className:"sg-cover-sub", style:{ top:1070, left:0, width:1000 } },
  ],
  // PAGE 2
  [
    { type:"static", key:"sg2-block", className:"sg-rect-block", style:{ top:60, left:0, width:340, height:1414 }, content:"" },
    { type:"slot", key:"sg2-photo", label:"photo", rounded:24, style:{ top:150, left:220, width:680, height:900 } },
    { type:"text", key:"sg2-caption", defaultText:"01 — the beginning", className:"sg-caption", style:{ top:1080, left:220, width:400 } },
  ],
  // PAGE 3
  [
    { type:"slot", key:"sg3-left", label:"photo one", rounded:24, style:{ top:150, left:60, width:400, height:560 } },
    { type:"static", key:"sg3-block", className:"sg-circle-block-sm", style:{ top:350, left:460, width:120, height:120 }, content:"" },
    { type:"slot", key:"sg3-right", label:"photo two", rounded:24, style:{ top:620, left:540, width:400, height:560 } },
    { type:"text", key:"sg3-caption", defaultText:"02 / 03", className:"sg-caption-center", style:{ top:1210, left:0, width:1000 } },
  ],
  // PAGE 4
  [
    { type:"text", key:"sg4-numeral", defaultText:"04", className:"sg-numeral", style:{ top:40, left:60, width:400 } },
    { type:"text", key:"sg4-heading", defaultText:"Close Up", className:"sg-heading", style:{ top:220, left:60, width:600 } },
    { type:"slot", key:"sg4-photo", label:"photo", rounded:24, style:{ top:320, left:60, width:880, height:760 } },
  ],
  // PAGE 5
  [
    { type:"static", key:"sg5-block", className:"sg-rect-block", style:{ top:0, left:660, width:340, height:700 }, content:"" },
    { type:"slot", key:"sg5-p1", label:"photo one", rounded:24, style:{ top:80, left:60, width:380, height:420 } },
    { type:"slot", key:"sg5-p2", label:"photo two", rounded:24, style:{ top:540, left:60, width:380, height:420 } },
    { type:"slot", key:"sg5-p3", label:"photo three", rounded:24, style:{ top:760, left:480, width:460, height:500 } },
    { type:"text", key:"sg5-caption", defaultText:"05 — 07", className:"sg-caption-center", style:{ top:1290, left:0, width:1000 } },
  ],
  // PAGE 6
  [
    { type:"static", key:"sg6-circle", className:"sg-circle-block", style:{ top:-80, left:-80, width:400, height:400 }, content:"" },
    { type:"slot", key:"sg6-photo", label:"photo", rounded:24, style:{ top:180, left:230, width:540, height:700 } },
    { type:"text", key:"sg6-quote", defaultText:"make it look effortless", className:"sg-quote", style:{ top:940, left:100, width:800 } },
  ],
  // PAGE 7
  [
    { type:"slot", key:"sg7-p1", label:"photo one", rounded:20, style:{ top:70, left:70, width:400, height:520 } },
    { type:"slot", key:"sg7-p2", label:"photo two", rounded:20, style:{ top:70, left:530, width:400, height:520 } },
    { type:"static", key:"sg7-sq1", className:"sg-square-block", style:{ top:610, left:70, width:40, height:40 }, content:"" },
    { type:"slot", key:"sg7-p3", label:"photo three", rounded:20, style:{ top:670, left:70, width:400, height:480 } },
    { type:"slot", key:"sg7-p4", label:"photo four", rounded:20, style:{ top:670, left:530, width:400, height:480 } },
  ],
  // PAGE 8
  [
    { type:"text", key:"sg8-heading", defaultText:"Behind The Scenes", className:"sg-heading-center", style:{ top:70, left:0, width:1000 } },
    { type:"slot", key:"sg8-photo", label:"photo", rounded:24, style:{ top:200, left:130, width:740, height:900 } },
    { type:"text", key:"sg8-caption", defaultText:"the moments in between", className:"sg-caption-center", style:{ top:1130, left:0, width:1000 } },
  ],
  // PAGE 9
  [
    { type:"static", key:"sg9-circle1", className:"sg-circle-block-sm", style:{ top:80, left:700, width:180, height:180 }, content:"" },
    { type:"slot", key:"sg9-p1", label:"photo one", rounded:24, style:{ top:60, left:80, width:420, height:520 } },
    { type:"slot", key:"sg9-p2", label:"photo two", rounded:24, style:{ top:460, left:400, width:420, height:520 } },
    { type:"slot", key:"sg9-p3", label:"photo three", rounded:24, style:{ top:900, left:80, width:420, height:380 } },
  ],
  // PAGE 10
  [
    { type:"static", key:"sg10-block", className:"sg-rect-block", style:{ top:0, left:0, width:1000, height:340 }, content:"" },
    { type:"text", key:"sg10-heading", defaultText:"That's a Wrap", className:"sg-heading-light-center", style:{ top:110, left:0, width:1000 } },
    { type:"slot", key:"sg10-photo", label:"photo", rounded:24, style:{ top:400, left:150, width:700, height:800 } },
  ],
  // PAGE 11 — Scan & Tap
  [
    { type:"slot-locked", key:"sg11-bg", label:"background photo (optional)", isBackground: true, imageOpacity:0.15, style:{ top:0, left:0, width:1000, height:1414, zIndex: 0 } },

    { type:"text", key:"sg11-eyebrow", defaultText:"CONNECT WITH US", className:"sg-eyebrow-center", style:{ top:110, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"sg11-heading", defaultText:"SCAN & TAP", className:"sg-heading-xl-center", style:{ top:160, left:0, width:1000, zIndex: 10 } },
    { type:"text", key:"sg11-body", defaultText:"A few more ways to see it all — scan for the video, or tap for something extra.", className:"sg-body-center", style:{ top:290, left:200, width:600, zIndex: 10 } },

    { type:"qr", key:"sg11-qr-1", shape:"square", label:"paste video link", style:{ top:440, left:170, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sg11-qr1-caption", defaultText:"SCAN TO WATCH", className:"sg-caption-center", style:{ top:755, left:170, width:300, zIndex: 10 } },

    { type:"qr", key:"sg11-qr-2", shape:"square", label:"paste gallery link", style:{ top:440, left:530, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sg11-qr2-caption", defaultText:"SCAN TO VIEW", className:"sg-caption-center", style:{ top:755, left:530, width:300, zIndex: 10 } },

    { type:"qr", key:"sg11-nfc-circle", shape:"circle", label:"paste NFC link", style:{ top:860, left:350, width:300, height:300, zIndex: 10 } },
    { type:"text", key:"sg11-nfc-heading", defaultText:"Tap to Relive the Moment", className:"sg-heading-small-center", style:{ top:1185, left:0, width:1000, textAlign:"center", zIndex: 10 } },
    { type:"text", key:"sg11-nfc-note", defaultText:"This magazine includes an embedded NFC tag — hold your phone near this page to instantly play our video.", className:"sg-body-center", style:{ top:1240, left:150, width:700, fontSize: 14, zIndex: 10 } },
  ],
  // PAGE 12
  [
    { type:"static", key:"sg12-circle", className:"sg-circle-block", style:{ top:120, left:150, width:700, height:700 }, content:"" },
    { type:"slot", key:"sg12-photo", label:"closing photo", rounded:24, style:{ top:220, left:250, width:500, height:640 } },
    { type:"text", key:"sg12-title", defaultText:"STUDIO", className:"sg-cover-title", style:{ top:980, left:0, width:1000 } },
    { type:"text", key:"sg12-closing", defaultText:"until the next shoot", className:"sg-caption-center", style:{ top:1070, left:0, width:1000 } },
  ],
];

// ── Super Creative Fallback Page (NO background picture upload here) ──
const GALLERY_FALLBACK_PAGE = [
  { type:"static", key:"sg11-fall-bg", style:{ top:0, left:0, width:1000, height:1414, background: "#ffffff", zIndex: 0 }, content:"" },
  { type:"text", key:"sg11-fall-title", defaultText:"The Contact Sheet.", className:"sg-heading", style:{ top:120, left:80, width:840, zIndex: 5, fontSize: 80 } },
  { type:"text", key:"sg11-fall-sub", defaultText:"RAW CAPTURES & OUTTAKES", className:"sg-caption", style:{ top:220, left:80, width:840, zIndex: 5, textAlign: "left" } },
  
  { type:"slot", key:"sg11-fall-1", label:"studio wide", rounded:24, style:{ top:340, left:80, width:840, height:460, zIndex: 1 } },
  { type:"slot", key:"sg11-fall-2", label:"portrait close", rounded:24, style:{ top:840, left:80, width:400, height:400, zIndex: 2 } },
  { type:"static", key:"sg11-fall-circle", className:"sg-circle-block-sm", style:{ top:880, left:540, width:120, height:120, zIndex: 0 }, content:"" },
  { type:"slot", key:"sg11-fall-3", label:"portrait tight", rounded:24, style:{ top:840, left:600, width:320, height:400, zIndex: 3 } },
];

function StaticBlock({ style, className, children }) {
  return <div className={className} style={{ ...style, position: "absolute" }}>{children}</div>;
}

function renderElement(el, ctx) {
  const { photos, textValues, textStyles, onPhotoSlotClick, onTextChange, editable, selectedField, setSelectedField, onLinkClick, bgOpacityOverride } = ctx;

  if (el.type === "slot-locked") {
    if (el.isBackground) {
      return [
        <div key={`${el.key}-img`} style={{ ...el.style, position: "absolute", zIndex: el.style.zIndex || 0, pointerEvents: "none" }}>
          <div style={{ width: "100%", height: "100%", position: "relative", opacity: bgOpacityOverride ?? (el.imageOpacity || 0.15), pointerEvents: "none" }}>
            {photos[el.key] ? (
              <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
          </div>
        </div>,
        editable && !photos[el.key] ? (
          <div key={`${el.key}-btn-add`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 40, left: 40, padding: "10px 18px", background: "white", border: "1px solid #ddd4c6", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 8px 24px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 16, color: "#2f5eff", lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "#2f5eff", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Background</span>
          </div>
        ) : null,
        editable && photos[el.key] ? (
          <div key={`${el.key}-btn-edit`} onClick={(e) => { e.stopPropagation(); onPhotoSlotClick && onPhotoSlotClick(el.key); }} style={{ position: "absolute", bottom: 40, left: 40, padding: "10px 18px", background: "white", border: "1px solid #ddd4c6", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, zIndex: 9999, boxShadow: "0 8px 24px rgba(0,0,0,0.08)", pointerEvents: "auto" }}>
            <span style={{ fontSize: 12, color: "#2f5eff", lineHeight: 1 }}>✎</span>
            <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "#2f5eff", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>Edit BG</span>
          </div>
        ) : null
      ];
    }
  }

  if (el.type === "slot") {
    const box = { x: el.style.left, y: el.style.top, width: el.style.width, height: el.style.height, rotation: el.rotate || 0, zIndex: el.style.zIndex || 1 };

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
        <div style={{ width: "100%", height: "100%", position: "relative", borderRadius: el.rounded || 0, overflow: "hidden" }}>
          {photos[el.key] ? (
            <img src={photos[el.key]} alt={el.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div className="sg-slot-empty">
              <span className="sg-slot-plus">+</span>
              <span className="sg-slot-label">{el.label}</span>
            </div>
          )}
        </div>
      </DraggablePhotoSlot>
    );
  }

  if (el.type === "qr") {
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
          style={{ ...el.style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: connected ? "#eef2ff" : "#f0f2fa", border: connected ? "2px solid #2f5eff" : "2px dashed #2f5eff", borderRadius: "50%", transition: "all 0.2s", zIndex: el.style.zIndex || 10 }}
          onClick={() => editable && onLinkClick && onLinkClick(el.key, el.label, raw, true)}>
          <div style={{ textAlign: "center", padding: "0 24px" }}>
            <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 800, fontSize: 18, color: "#2f5eff", letterSpacing: "0.04em", marginBottom: 6 }}>))) NFC</div>
            {editable && isLinked && <div style={{ fontSize: 10, color: "#2f5eff", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Link connected</div>}
            {editable && isMediaPending && <div style={{ fontSize: 10, color: "#2f5eff", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{nfcValue.mediaType} uploaded</div>}
            {editable && isMediaReady && <div style={{ fontSize: 10, color: "#2f5eff", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ NFC ready</div>}
            {editable && !connected && <div style={{ fontSize: 10, color: "#2f5eff", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Tap to add media</div>}
          </div>
        </div>
      );
    }

    const url = raw;
    return (
      <div key={el.key}
        style={{ ...el.style, position: "absolute", cursor: editable ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", background: url ? "transparent" : "rgba(47,94,255,0.05)", border: url ? "none" : "2px dashed #2f5eff", borderRadius: 4, transition: "all 0.2s", zIndex: el.style.zIndex || 10 }}
        onClick={() => editable && onLinkClick && onLinkClick(el.key, el.label, url, false)}>
        {url ? (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 6, background: "#fff", borderRadius: 4, boxSizing: "border-box" }}>
            <ShapeQR url={url} color="#2f5eff" size="100%" bgColor="#ffffff" />
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
             <div style={{ fontSize: 28, color: "#a8b4f0", marginBottom: 8 }}>+</div>
             <div style={{ fontSize: 10, color: "#2f5eff", textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>Add {el.label}</div>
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

function StudioGridTemplate({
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

StudioGridTemplate.PAGE_COUNT = STUDIO_GRID_PAGE_COUNT;
StudioGridTemplate.PAGES = PAGES;
StudioGridTemplate.NFC_OFF_PAGE = GALLERY_FALLBACK_PAGE;
StudioGridTemplate.PAPER = "#ffffff";
export default StudioGridTemplate;