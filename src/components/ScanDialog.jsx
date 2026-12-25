import { useState } from "react";
import { Dialog } from "../design/SiteNav";
import { hasBadLink } from "../magazine/scan";
import MakerExtras from "./MakerExtras";

// The same scan and tap choices, opened from the editor.
export default function ScanDialog({ initial, draftId, onSave, onClose }) {
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog className="ed-dialog mx-dialog" aria-label="Tag and QR codes" onCancel={(e) => busy && e.preventDefault()} onClose={() => !busy && onClose()}>
      <div>
        <MakerExtras value={value} onChange={setValue} draftId={draftId} onBusy={setBusy} />
        <div className="mc-chips">
          <button type="button" className="mc-btn" disabled={busy || value.on === null || hasBadLink(value)} onClick={() => onSave(value)}>Save</button>
          <button type="button" className="mc-btn line" disabled={busy} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Dialog>
  );
}
