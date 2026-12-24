import { createContext, useContext, useEffect, useState } from "react";
import BookLoader from "./BookLoader";

const SHAPE_RADIUS = { square: "0px", rounded: "20px", circle: "50%" };

export const PhotoSlotContext = createContext({
  photoTray: [],
  onPhotoFromTray: () => {},
  registerSlot: () => {},
  unregisterSlot: () => {},
  uploadingSlots: new Set(),
});

export function DraggablePhotoSlot({
  slotKey,
  box,
  editable,
  isSelected,
  onSelect,
  onRequestUpload,
  onClearPhoto,
  shape = "square",
  children,
  centerAction,
}) {
  const rotation = box.rotation || 0;
  const radius = SHAPE_RADIUS[shape] || "0px";
  const [hover, setHover] = useState(false);
  const [showTrayPicker, setShowTrayPicker] = useState(false);
  const { photoTray, onPhotoFromTray, registerSlot, unregisterSlot, uploadingSlots } = useContext(PhotoSlotContext);
  const isUploading = uploadingSlots?.has ? uploadingSlots.has(slotKey) : false;

  useEffect(() => {
    if (!editable || !slotKey) return;
    registerSlot(slotKey);
    return () => unregisterSlot(slotKey);
  }, [editable, slotKey, registerSlot, unregisterSlot]);

  const hasTray = photoTray && photoTray.length > 0;

  const handleUploadClick = (e) => {
    e.stopPropagation();
    if (hasTray) {
      setShowTrayPicker(true);
    } else {
      onRequestUpload && onRequestUpload();
    }
  };

  return (
    <div
      data-photo-slot={slotKey}
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.width,
        height: box.height,
        zIndex: box.zIndex || 1,
      }}
    >
      <div
        onClick={(e) => {
          if (!editable) return;
          e.stopPropagation();
          onSelect && onSelect();
          if (onRequestUpload && !isUploading && !showTrayPicker) {
            if (hasTray) {
              setShowTrayPicker(true);
            } else {
              onRequestUpload();
            }
          }
        }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          transform: `rotate(${rotation}deg)`,
          transformOrigin: "center center",
          borderRadius: radius,
          overflow: "hidden",
          outline: editable && isSelected ? "2px solid #1a1714" : "none",
          outlineOffset: -2,
          cursor: editable ? "pointer" : "default",
        }}
      >
        {children}

        {editable && (hover || isSelected) && onRequestUpload && !showTrayPicker && !isUploading && (
          <div
            onClick={handleUploadClick}
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(20,18,15,0.28)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "opacity 0.15s",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "rgba(20,18,15,0.85)",
                color: "white",
                fontSize: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title={hasTray ? "Choose from tray or upload" : "Add / change photo"}
            >
              ＋
            </div>
          </div>
        )}

        {isUploading && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(255,255,255,0.94)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 15,
            }}
          >
            <BookLoader text="Uploading" size={Math.max(40, Math.min(64, box.width * 0.35))} />
          </div>
        )}

        {showTrayPicker && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(255,255,255,0.97)",
              zIndex: 20,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: 10,
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: 10,
                color: "#1a1714",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                opacity: 0.6,
                textAlign: "center",
              }}
            >
              Choose a photo
            </span>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 5,
                justifyContent: "center",
                maxHeight: "50%",
                overflowY: "auto",
              }}
            >
              {photoTray.map((item) => (
                <img
                  key={item.id}
                  src={item.dataUrl}
                  alt={item.name}
                  onClick={() => {
                    onPhotoFromTray && onPhotoFromTray(slotKey, item);
                    setShowTrayPicker(false);
                  }}
                  style={{
                    width: 40,
                    height: 40,
                    objectFit: "cover",
                    cursor: "pointer",
                    borderRadius: 6,
                    border: "2px solid transparent",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#1a1714")}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = "transparent")}
                />
              ))}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => {
                  setShowTrayPicker(false);
                  onRequestUpload && onRequestUpload();
                }}
                style={{
                  padding: "5px 10px",
                  borderRadius: 20,
                  border: "1px solid #d6cfc7",
                  background: "white",
                  color: "#1a1714",
                  fontSize: 10,
                  cursor: "pointer",
                }}
              >
                Browse files
              </button>
              <button
                onClick={() => setShowTrayPicker(false)}
                style={{
                  padding: "5px 10px",
                  borderRadius: 20,
                  border: "none",
                  background: "#f2ede7",
                  color: "#1a1714",
                  fontSize: 10,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {centerAction}

        {editable && isSelected && onClearPhoto && !showTrayPicker && (
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onClearPhoto();
            }}
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: "rgba(20,18,15,0.85)",
              border: "none",
              color: "#f28b8b",
              fontSize: 12,
              cursor: "pointer",
              zIndex: 5,
            }}
            title="Remove photo"
          >
            🗑
          </button>
        )}
      </div>
    </div>
  );
}

export function DraggableText({
  fieldKey,
  textValues,
  onTextChange,
  editable,
  defaultText,
  className,
  textStyles,
  onFocusField,
  onSelect,
  isSelected,
  box,
}) {
  const value = textValues?.[fieldKey] ?? defaultText ?? "";
  const isEmpty = !value || String(value).trim() === "";
  
  const ts = textStyles?.[fieldKey] || {};
  const appliedStyle = {
    ...(ts.fontFamily ? { fontFamily: ts.fontFamily } : {}),
    ...(ts.fontWeight ? { fontWeight: ts.fontWeight } : {}),
    ...(ts.fontStyle ? { fontStyle: ts.fontStyle } : {}),
    ...(ts.fontSize ? { fontSize: `${ts.fontSize}px` } : {}),
    ...(ts.color ? { color: ts.color } : {}),
    ...(ts.textAlign ? { textAlign: ts.textAlign } : {}),
    margin: 0,
    minHeight: isEmpty && editable ? "1.2em" : undefined,
    minWidth: isEmpty && editable ? "50px" : undefined,
  };

  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.width || 300,
        height: box.height || "auto",
        zIndex: box.zIndex || 15,
      }}
    >
      <div
        onClick={(e) => {
          if (!editable) return;
          e.stopPropagation();
          onSelect && onSelect();
        }}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          outline: editable && isSelected ? "2px solid #1a1714" : "none",
          outlineOffset: 3,
        }}
      >
        {/* Placeholder if empty so users can find the invisible text box */}
        {editable && isEmpty && !isSelected && (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", border: "1px dashed rgba(150,150,150,0.5)", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1 }}>
             <span style={{ fontSize: 10, color: "rgba(150,150,150,0.8)", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.05em", background: "rgba(255,255,255,0.9)", padding: "4px 8px", borderRadius: 4 }}>Empty</span>
          </div>
        )}

        <div
          className={className || "dyn-body"}
          style={appliedStyle}
          contentEditable={editable}
          suppressContentEditableWarning
          onFocus={() => editable && onFocusField && onFocusField(fieldKey)}
          onBlur={(e) => onTextChange && onTextChange(fieldKey, e.currentTarget.innerText)}
        >
          {value}
        </div>

        {editable && isSelected && !isEmpty && (
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onTextChange && onTextChange(fieldKey, "");
            }}
            style={{
              position: "absolute",
              top: -12,
              right: -12,
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: "#14120f",
              color: "white",
              border: "none",
              fontSize: 11,
              cursor: "pointer",
              zIndex: 20
            }}
            title="Clear text"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}