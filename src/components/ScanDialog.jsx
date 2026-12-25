import { useEffect, useState } from "react";
import { hasBadLink } from "../magazine/scan";
import MakerExtras from "./MakerExtras";

// The same scan and tap choices, opened from the editor.
export default function ScanDialog({ initial, draftId, onSave, onClose }) {
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !busy) onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onClose]);
  return (
    <div className="mx-dialog mm-root" role="dialog" aria-modal="true" aria-label="NFC tag and QR codes">
      <div className="mx-dialog-box">
        <div className="mx-dialog-body"><MakerExtras value={value} onChange={setValue} draftId={draftId} onBusy={setBusy} /></div>
        <div className="mm-foot">
          <button type="button" className="mm-link" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="button" className="mm-primary" disabled={busy || value.on === null || hasBadLink(value)} onClick={() => onSave(value)}>Save</button>
        </div>
      </div>
    </div>
  );
}
