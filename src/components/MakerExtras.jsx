import { useState } from "react";
import { pickFile } from "../utils/pickFile";
import { MAX_NFC_FILE_MB, NFC_ACCEPT, uploadNfcMedia } from "../magazine/nfcUpload";
import { cleanLink, parseNfcValue, SCAN_KINDS, stringifyNfcValue } from "../magazine/scan";
import "./MagazineMaker.css";
import "./MakerExtras.css";

function LinkField({ id, label, value, onChange }) {
  const bad = value.trim() !== "" && !cleanLink(value);
  return (
    <div className="mm-field">
      <label className="mm-label" htmlFor={id}>{label}</label>
      <input id={id} className="mm-input" type="url" inputMode="url" autoCapitalize="none" autoCorrect="off" value={value} placeholder="Paste a link"
        aria-invalid={bad} aria-describedby={bad ? `${id}-bad` : undefined} onChange={(e) => onChange(e.target.value)} />
      {bad && <p className="mx-bad" id={`${id}-bad`}>That does not look like a web link. Copy it from your browser or app and paste it here.</p>}
    </div>
  );
}

function KindPicker({ label, value, onChange }) {
  return (
    <div className="mm-field" role="group" aria-label={label}>
      <span className="mm-label">{label}</span>
      <div className="mm-chips">
        {SCAN_KINDS.map((k) => (
          <button key={k.id} type="button" className={`mm-chip ${value === k.id ? "on" : ""}`} aria-pressed={value === k.id} onClick={() => onChange(value === k.id ? "" : k.id)}>{k.label}</button>
        ))}
      </div>
    </div>
  );
}

// Asks whether the magazine should have an NFC tag, QR codes or only photos, and
// takes the links or the upload they open. `value` comes from readScan().
export default function MakerExtras({ value, onChange, draftId, onBusy }) {
  const saved = parseNfcValue(value.tagValue);
  const [tagMode, setTagMode] = useState(saved?.type === "media" ? "upload" : "link");
  const [upload, setUpload] = useState({ progress: null, error: "" });
  const set = (patch) => onChange((v) => ({ ...v, ...patch }));
  const setLink = (i, patch) => onChange((v) => ({ ...v, links: v.links.map((l, at) => (at === i ? { ...l, ...patch } : l)) }));

  const chooseFile = () => pickFile({
    accept: NFC_ACCEPT,
    onFiles: async ([file]) => {
      if (!file) return;
      setUpload({ progress: 0, error: "" });
      onBusy?.(true);
      try {
        set({ tagValue: await uploadNfcMedia({ file, draftId, key: "nfc", onProgress: (progress) => setUpload({ progress, error: "" }) }) });
        setUpload({ progress: null, error: "" });
      } catch (err) {
        setUpload({ progress: null, error: err.message });
      } finally {
        onBusy?.(false);
      }
    },
  });

  const uploading = upload.progress !== null;
  const media = saved?.type === "media" ? saved : null;

  return (
    <div className="mx">
      <h2 className="mc-h">Anything to scan or <em>tap?</em></h2>
      <p className="mm-lead">One page can open a video, a playlist or an album on a phone. Or keep that page for more photos.</p>

      <div className="mx-choices" role="radiogroup" aria-label="Scan and tap page">
        <button type="button" role="radio" aria-checked={value.on === false} disabled={uploading} className={`mx-choice ${value.on === false ? "on" : ""}`} onClick={() => set({ on: false })}>
          <b>Just photos</b><span>No tag and no codes, only your pictures.</span>
        </button>
        <button type="button" role="radio" aria-checked={value.on === true} className={`mx-choice ${value.on === true ? "on" : ""}`}
          onClick={() => set(value.tag || value.codes ? { on: true } : { on: true, tag: true })}>
          <b>Add an NFC tag or QR codes</b><span>They tap or scan the page and your link or video opens.</span>
        </button>
      </div>

      {value.on && (
        <>
          <section className="mx-part">
            <label className="mx-switch">
              <input type="checkbox" checked={value.tag} disabled={uploading} onChange={(e) => set({ tag: e.target.checked })} />
              <span><b>NFC tag</b>They hold a phone near the page and it opens.</span>
            </label>
            {value.tag && (
              <>
                <div className="mm-chips mx-modes" role="group" aria-label="What the tag opens">
                  <button type="button" className={`mm-chip ${tagMode === "link" ? "on" : ""}`} aria-pressed={tagMode === "link"} disabled={uploading} onClick={() => setTagMode("link")}>Paste a link</button>
                  <button type="button" className={`mm-chip ${tagMode === "upload" ? "on" : ""}`} aria-pressed={tagMode === "upload"} disabled={uploading} onClick={() => setTagMode("upload")}>Upload a video or photo</button>
                </div>
                {tagMode === "link" ? (
                  <LinkField id="mx-tag" label="Link for the NFC tag" value={saved?.type === "link" ? saved.url : ""}
                    onChange={(url) => set({ tagValue: url ? stringifyNfcValue({ type: "link", url }) : "" })} />
                ) : (
                  <div className="mx-upload">
                    {uploading ? (
                      <>
                        <p aria-live="polite">Uploading, {upload.progress}%. Please keep this page open.</p>
                        <div className="mm-bar"><i style={{ width: `${upload.progress}%` }} /></div>
                      </>
                    ) : (
                      <>
                        {media && (media.mediaType === "video"
                          ? <video className="mx-media" src={media.mediaUrl} controls playsInline preload="metadata" />
                          : <img className="mx-media" src={media.mediaUrl} alt="What the tag opens" />)}
                        <button type="button" className="mm-secondary" onClick={chooseFile}>{media ? "Choose a different one" : "Choose a video or photo"}</button>
                        <p className="mm-note">Up to {MAX_NFC_FILE_MB}MB.</p>
                      </>
                    )}
                    {upload.error && <p className="mx-bad" role="alert">{upload.error}</p>}
                  </div>
                )}
                <KindPicker label="What will they find?" value={value.tagKind} onChange={(tagKind) => set({ tagKind })} />
              </>
            )}
          </section>

          <section className="mx-part">
            <label className="mx-switch">
              <input type="checkbox" checked={value.codes > 0} onChange={(e) => set({ codes: e.target.checked ? 1 : 0 })} />
              <span><b>QR codes</b>They point a phone camera at the page and it opens.</span>
            </label>
            {value.links.slice(0, value.codes).map((link, i) => (
              <div key={i} className="mx-code">
                <LinkField id={`mx-code-${i}`} label={value.codes > 1 ? `Link for QR code ${i + 1}` : "Link for the QR code"} value={link.url} onChange={(url) => setLink(i, { url })} />
                <KindPicker label="What will they find?" value={link.kind} onChange={(kind) => setLink(i, { kind })} />
              </div>
            ))}
            {value.codes === 1 && <button type="button" className="mm-secondary" onClick={() => set({ codes: 2 })}>Add a second code</button>}
            {value.codes === 2 && <button type="button" className="mm-link" onClick={() => set({ codes: 1 })}>Remove the second code</button>}
          </section>
          <p className="mm-note">No link yet? Leave it empty and add it before you order.</p>
        </>
      )}
    </div>
  );
}
