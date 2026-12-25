// EditorComponents.jsx
import { useState } from "react";
import { Rnd } from "react-rnd";
import { storage, auth } from "../firebase/config"; // ⚠️ adjust this path to match your project structure
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { QRCodeSVG } from "qrcode.react";

// ── DRAGGABLE ELEMENT (react-rnd) ─────────────────────────────────
// NOTE: this is only for the ADMIN template-overlay editor, where an
// admin drags QR/photo/text overlay elements into position once. Those
// positions are then saved and rendered as fixed, locked elements for
// customers (see DraggableElements.jsx) — customers themselves never
// get drag access. Do not wire this into the customer-facing editor.
export function DraggableElement({ children, id, initialPos, onUpdate, selected, onSelect }) {
  return (
    <Rnd
      default={{
        x: initialPos.x || 0,
        y: initialPos.y || 0,
        width: initialPos.width || 200,
        height: initialPos.height || 200,
      }}
      bounds="parent"
      onDragStart={() => onSelect(id)}
      onDragStop={(e, d) => onUpdate(id, { x: d.x, y: d.y })}
      onResizeStop={(e, direction, ref, delta, position) => {
        onUpdate(id, { width: ref.style.width, height: ref.style.height, ...position });
      }}
      style={{
        border: selected ? "2px solid #c9a96e" : "1px dashed #d6cfc7",
        borderRadius: 3,
        overflow: "visible",
      }}
      onClick={() => onSelect(id)}
    >
      {children}
    </Rnd>
  );
}

// ── FONT & SIZE OPTIONS ──────────────────────────────────────────
export const FONTS = [
  { label: "Playfair", value: "'Playfair Display', serif" },
  { label: "DM Sans", value: "'DM Sans', sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Mono", value: "'Courier New', monospace" },
];
export const SIZES = ["10", "11", "12", "13", "14", "16", "18", "20", "24", "28", "32", "36"];

// ── QR VISUAL ──────────────────────────────────────────────────
export function QRVisual({ url, size = 120 }) {
  if (!url) {
    return (
      <div
        style={{
          width: size,
          height: size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f2ede7",
          borderRadius: 2,
        }}
      >
        <span style={{ fontSize: 11, color: "#8a8178", textAlign: "center", padding: 8 }}>
          Paste a URL to generate QR
        </span>
      </div>
    );
  }
  return <QRCodeSVG value={url} size={size} bgColor="#ffffff" fgColor="#1a1714" level="M" includeMargin={false} />;
}

// ── FORMATTING TOOLBAR (styling only — never repositions anything) ──
function FormattingToolbar({ style: styleProp, onStyleChange }) {
  if (!styleProp) return null;
  return (
    <div className="fmt-toolbar">
      <select
        className="fmt-select"
        value={styleProp.fontFamily || FONTS[1].value}
        onChange={(e) => onStyleChange({ fontFamily: e.target.value })}
        title="Font"
      >
        {FONTS.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>

      <div className="fmt-divider" />

      <select
        className="fmt-select"
        value={styleProp.fontSize || "13"}
        onChange={(e) => onStyleChange({ fontSize: e.target.value })}
        title="Size"
        style={{ width: 44 }}
      >
        {SIZES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <div className="fmt-divider" />

      <button
        className={`fmt-btn ${styleProp.fontWeight === "700" ? "active" : ""}`}
        onMouseDown={(e) => {
          e.preventDefault();
          onStyleChange({ fontWeight: styleProp.fontWeight === "700" ? "400" : "700" });
        }}
        title="Bold"
      >
        <strong>B</strong>
      </button>

      <button
        className={`fmt-btn ${styleProp.fontStyle === "italic" ? "active" : ""}`}
        onMouseDown={(e) => {
          e.preventDefault();
          onStyleChange({ fontStyle: styleProp.fontStyle === "italic" ? "normal" : "italic" });
        }}
        title="Italic"
      >
        <em>I</em>
      </button>

      <div className="fmt-divider" />

      {["left", "center", "right"].map((align) => (
        <button
          key={align}
          className={`fmt-btn ${styleProp.textAlign === align ? "active" : ""}`}
          onMouseDown={(e) => {
            e.preventDefault();
            onStyleChange({ textAlign: align });
          }}
          title={`Align ${align}`}
        >
          {align === "left" ? "⬛▬▬" : align === "center" ? "▬⬛▬" : "▬▬⬛"}
        </button>
      ))}

      <div className="fmt-divider" />

      <div className="fmt-color-swatch" style={{ background: styleProp.color || "#1a1714" }} title="Text color">
        <input type="color" value={styleProp.color || "#1a1714"} onInput={(e) => onStyleChange({ color: e.target.value })} />
      </div>
    </div>
  );
}

// ── STYLED TEXT INPUT (old-contract fields) ───────────────────────
export function StyledInput({ fieldKey, value, onChange, placeholder, className, extraStyle, textStyles, onStyleChange }) {
  const [focused, setFocused] = useState(false);
  const ts = textStyles?.[fieldKey] || {};

  return (
    <div style={{ position: "relative" }}>
      {focused && <FormattingToolbar style={ts} onStyleChange={(patch) => onStyleChange(fieldKey, patch)} />}
      <input
        className={className}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          ...extraStyle,
          fontFamily: ts.fontFamily,
          fontSize: ts.fontSize ? `${ts.fontSize}px` : undefined,
          fontWeight: ts.fontWeight,
          fontStyle: ts.fontStyle,
          textAlign: ts.textAlign,
          color: ts.color,
        }}
      />
    </div>
  );
}

// ── STYLED TEXTAREA (old-contract fields) ─────────────────────────
export function StyledTextarea({ fieldKey, value, onChange, placeholder, rows, extraStyle, textStyles, onStyleChange }) {
  const [focused, setFocused] = useState(false);
  const ts = textStyles?.[fieldKey] || {};

  return (
    <div style={{ position: "relative", flex: extraStyle?.flex }}>
      {focused && <FormattingToolbar style={ts} onStyleChange={(patch) => onStyleChange(fieldKey, patch)} />}
      <textarea
        className="spread-textarea"
        placeholder={placeholder}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          ...extraStyle,
          fontFamily: ts.fontFamily,
          fontSize: ts.fontSize ? `${ts.fontSize}px` : undefined,
          fontWeight: ts.fontWeight,
          fontStyle: ts.fontStyle,
          textAlign: ts.textAlign,
          color: ts.color,
        }}
      />
    </div>
  );
}

// ── AUTO-FIT IMAGE ──────────────────────────────────────────────────
// Rejects when the browser can't open the file, such as an iPhone HEIC in Chrome.
export function autoFitImage(file, maxW = 2400, maxH = 2400) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      const targetW = img.width * scale;
      const targetH = img.height * scale;

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, targetW, targetH);
      URL.revokeObjectURL(url);

      canvas.toBlob(
        (blob) => resolve({ dataUrl: canvas.toDataURL("image/jpeg", 0.92), blob }),
        "image/jpeg",
        0.92
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`${file.name || "That photo"} would not open`));
    };
    img.src = url;
  });
}

// ── UPLOAD / DELETE PHOTO IN STORAGE ─────────────────────────────────
export async function uploadPhotoToStorage(blob, draftId, slotKey) {
  const user = auth.currentUser;
  if (!user) throw new Error("uploadPhotoToStorage: no authenticated user — cannot upload.");
  if (!draftId) throw new Error("uploadPhotoToStorage: draftId is required.");
  if (!slotKey) throw new Error("uploadPhotoToStorage: slotKey is required.");

  const path = `users/${user.uid}/drafts/${draftId}/photos/${slotKey}.jpg`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
  return getDownloadURL(storageRef);
}

export async function deletePhotoFromStorage(draftId, slotKey) {
  const user = auth.currentUser;
  if (!user || !draftId || !slotKey) return;
  const path = `users/${user.uid}/drafts/${draftId}/photos/${slotKey}.jpg`;
  const storageRef = ref(storage, path);
  try {
    await deleteObject(storageRef);
  } catch (err) {
    if (err.code !== "storage/object-not-found") console.error("deletePhotoFromStorage failed:", err);
  }
}

// ── PHOTO ZONE — click-to-upload, auto-fit, real upload (old-contract) ──
export function PhotoZone({ photo, onUpload, onRemove, sizeClass, label, autoFitW = 800, autoFitH = 600, draftId, slotKey }) {
  const [fitting, setFitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fitted, setFitted] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleChange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setError("");

    if (!draftId || !slotKey) {
      console.error("PhotoZone: draftId and slotKey are required props for upload to work.");
      setError("Upload misconfigured");
      return;
    }

    setFitting(true);
    let dataUrl, blob;
    try {
      ({ dataUrl, blob } = await autoFitImage(f, autoFitW, autoFitH));
    } catch {
      setError("That photo would not open — try a JPG or PNG");
      return;
    } finally {
      setFitting(false);
    }
    setPreviewUrl(dataUrl);
    setFitted(true);
    setTimeout(() => setFitted(false), 700);

    setUploading(true);
    try {
      const downloadUrl = await uploadPhotoToStorage(blob, draftId, slotKey);
      onUpload(downloadUrl);
    } catch (err) {
      console.error("Photo upload failed:", err);
      setError("Upload failed — try again");
    } finally {
      setUploading(false);
      setPreviewUrl(null);
    }
  };

  const displayPhoto = previewUrl || photo;
  const statusText = fitting ? "Fitting…" : uploading ? "Uploading…" : photo ? "Change photo" : "Upload photo";

  return (
    <div className={`photo-zone ${sizeClass || ""} ${displayPhoto ? "has-img" : ""} ${fitted ? "auto-fitted" : ""}`} style={{ width: "100%", height: "100%" }}>
      {displayPhoto && <img src={displayPhoto} alt="" />}
      {displayPhoto && !uploading && (
        <button
          className="photo-zone-remove"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          ✕
        </button>
      )}
      <div className="photo-zone-overlay">
        <span className="photo-zone-overlay-text">{statusText}</span>
      </div>
      {!displayPhoto && !fitting && !uploading && (
        <>
          <span className="photo-zone-icon">📷</span>
          <span className="photo-zone-label">{label || "Add photo"}</span>
          <span className="photo-zone-sub">Auto-fits to frame</span>
        </>
      )}
      {(fitting || uploading) && <span style={{ fontSize: 11, color: "#8a8178" }}>{fitting ? "Fitting image…" : "Uploading…"}</span>}
      {error && (
        <span style={{ fontSize: 11, color: "#c0392b", position: "absolute", bottom: 6, left: 6, right: 6, textAlign: "center" }}>
          {error}
        </span>
      )}
      <input type="file" accept="image/*" onChange={handleChange} disabled={fitting || uploading} />
    </div>
  );
}