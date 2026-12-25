// The frame around the page editor: top bar, tools, page strip, photo tray and dialogs.
import { memo, useDeferredValue, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Images, MoreHorizontal, Shuffle, Sparkles, Users, X } from "lucide-react";
import { CloseButton, Dialog } from "../design/SiteNav";
import { pickFile } from "../utils/pickFile";
import "./editor.css";

const SAVED = { idle: "Saved", saving: "Saving…", saved: "Saved", error: "Not saved. Check your connection." };

export function EditorBar({ name, status, canPreview, onPreview, onOrder, ordering }) {
  return (
    <header className="ed-bar">
      <Link className="mc-round" to="/templates" aria-label="Back to designs"><ArrowLeft size={22} strokeWidth={1.75} /></Link>
      <div className="ed-name">
        <b className="mc-h">{name}</b>
        <span className={status === "error" ? "mc-bad" : ""} role="status">{SAVED[status]}</span>
      </div>
      {canPreview && <button type="button" className="mc-btn line small ed-wide" onClick={onPreview}>Page through in 3D</button>}
      <button type="button" className="mc-btn small" disabled={!!ordering} onClick={onOrder}>{ordering || "Order it"}</button>
    </header>
  );
}

export function EditorTools({ onMaker, trayOpen, onTray, trayCount, onFriends, friendsNew, onPreview, onMore }) {
  const tools = [
    onMaker && ["Design it", Sparkles, onMaker],
    ["Photos", Images, onTray, trayCount, trayOpen],
    ["Together", Users, onFriends, friendsNew],
    ["In 3D", BookOpen, onPreview],
    ["More", MoreHorizontal, onMore],
  ].filter(Boolean);
  return (
    <nav className="ed-tools" aria-label="Tools">
      {tools.map(([label, Icon, run, count, pressed]) => (
        <button key={label} type="button" aria-pressed={pressed} onClick={run}>
          <Icon size={24} strokeWidth={1.75} />
          <span>{label}</span>
          {count > 0 && <i aria-label={`${count} waiting`}>{count}</i>}
        </button>
      ))}
    </nav>
  );
}

const Thumb = memo(function Thumb({ index, view, renderPage, width, height }) {
  return (
    <span className="ed-thumb" style={{ aspectRatio: `${width} / ${height}` }}>
      <span className="mc-sheetpage" style={{ width, height, transform: `scale(calc(var(--thumb) / ${width}))` }}>{renderPage(index, view)}</span>
    </span>
  );
}, (a, b) => a.view === b.view && a.index === b.index && a.width === b.width);

export function PageStrip({ page, total, onChange, view, renderPage, width, height }) {
  const later = useDeferredValue(view);
  const strip = useRef(null);
  useEffect(() => {
    const el = strip.current?.children[page];
    if (el) strip.current.scrollTo({ left: el.offsetLeft - strip.current.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [page]);
  return (
    <div className="ed-strip">
      <button type="button" className="mc-round" disabled={page <= 0} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={22} strokeWidth={1.75} /></button>
      <ol ref={strip}>
        {Array.from({ length: total }).map((_, i) => (
          <li key={i}>
            <button type="button" aria-label={i === 0 ? "Front cover" : i === total - 1 ? "Back cover" : `Page ${i + 1}`} aria-current={i === page ? "page" : undefined} onClick={() => onChange(i)}>
              <Thumb index={i} view={later} renderPage={renderPage} width={width} height={height} />
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="mc-round" disabled={page >= total - 1} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={22} strokeWidth={1.75} /></button>
    </div>
  );
}

// Turns the page in the direction the customer moved.
export function PageTurn({ page, children }) {
  const ref = useRef(null);
  const last = useRef(page);
  useEffect(() => {
    if (last.current === page) return;
    const dir = page > last.current ? 1 : -1;
    last.current = page;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current.animate(
      [{ transform: `perspective(1800px) translateX(${dir * 16}%) rotateY(${dir * 62}deg)`, opacity: 0.2 }, { transform: "perspective(1800px)", opacity: 1 }],
      { duration: 480, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  }, [page]);
  return <div ref={ref}>{children}</div>;
}

export function PhotoTray({ photos, adding, onAdd, onRemove, onClear, onShuffle, onClose }) {
  return (
    <section className="ed-tray" aria-label="Your photos">
      <div className="ed-trayhead">
        <b>{photos.length ? "Tap a photo space on the page to place one" : "Keep your photos here"}</b>
        <button type="button" className="mc-round" onClick={onClose} aria-label="Close photos"><X size={20} strokeWidth={1.75} /></button>
      </div>
      {!photos.length && !adding && <p>Add a few at once, then tap any space on the page to drop one in.</p>}
      <div className="ed-photos">
        {photos.map((p) => (
          <div key={p.id}>
            <img src={p.dataUrl} alt={p.name} />
            <button type="button" onClick={() => onRemove(p.id)} aria-label={`Remove ${p.name}`}><X size={14} strokeWidth={1.75} /></button>
          </div>
        ))}
        {Array.from({ length: adding }).map((_, i) => <div key={i} className="ed-wait" />)}
      </div>
      <div className="mc-chips">
        <button type="button" className="mc-btn small" disabled={adding > 0} onClick={onAdd}>{adding ? `Adding ${adding}…` : photos.length ? "Add more" : "Add photos"}</button>
        {photos.length > 0 && <button type="button" className="mc-btn line small" onClick={onShuffle}><Shuffle size={18} strokeWidth={1.75} />Fill the empty spaces</button>}
        {photos.length > 0 && <button type="button" className="mc-link" onClick={onClear}>Clear</button>}
      </div>
    </section>
  );
}

function Check({ checked, onChange, title, detail }) {
  return (
    <label className="mc-opt">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span><b>{title}</b>{detail && <small>{detail}</small>}</span>
    </label>
  );
}

export function EditorMore({ scanOn, onScan, barcodeFront, setBarcodeFront, barcodeBack, setBarcodeBack, barcodeColor, setBarcodeColor, onSaveDraft, onStartOver, onClose, children }) {
  return (
    <Dialog className="ed-dialog" onClose={onClose} aria-label="Magazine settings">
      <div>
        <div className="ed-dhead"><h2 className="mc-h mc-h3">Magazine settings</h2><CloseButton onClick={onClose} /></div>
        <div className="ed-set">
          <div className="ed-scan">
            <span><b>Tag and QR codes</b><small>{scanOn ? "One page opens a video, playlist or album on a phone. Free." : "Off. That page is for photos."}</small></span>
            <button type="button" className="mc-btn small" onClick={onScan}>{scanOn ? "Change" : "Add"}</button>
          </div>
          {children}
          <Check checked={barcodeFront} onChange={setBarcodeFront} title="Barcode on the front" />
          <Check checked={barcodeBack} onChange={setBarcodeBack} title="Barcode on the back" />
        </div>
        <div>
          <span className="mc-label">Barcode and web address colour</span>
          <div className="mc-chips">
            {["black", "white"].map((c) => <button key={c} type="button" className="mc-chip" aria-pressed={barcodeColor === c} onClick={() => setBarcodeColor(c)}>{c === "black" ? "Black" : "White"}</button>)}
          </div>
        </div>
        <div className="mc-chips">
          <button type="button" className="mc-btn" onClick={onSaveDraft}>Save and finish later</button>
          {onStartOver && <button type="button" className="mc-btn line" onClick={onStartOver}>Start over</button>}
        </div>
      </div>
    </Dialog>
  );
}

// A question with two answers, in place of the browser's own pop-up.
export function Ask({ title, text, yes, no = "Cancel", onYes, onClose }) {
  return (
    <Dialog className="ed-dialog" onClose={onClose} aria-label={title}>
      <div>
        <h2 className="mc-h mc-h3">{title}</h2>
        <p>{text}</p>
        <div className="mc-chips">
          <button type="button" className="mc-btn" onClick={() => { onClose(); onYes(); }}>{yes}</button>
          <button type="button" className="mc-btn line" onClick={onClose}>{no}</button>
        </div>
      </div>
    </Dialog>
  );
}

export function LinkDialog({ editor, setEditor, maxMb, onFile, onSave, onClose }) {
  const [tried, setTried] = useState(false);
  const { isNfc, mode, uploading, uploadProgress, existingMedia, error, url } = editor;
  const close = () => { if (!uploading) onClose(); };
  const save = (e) => {
    e.preventDefault();
    setTried(true);
    const link = url.trim();
    const full = !link || /^https?:\/\//i.test(link) ? link : `https://${link}`;
    if (full && !/^https?:\/\/[^\s.]+\.\S+$/i.test(full)) return setEditor((p) => ({ ...p, error: "That link does not look complete. Copy it again from your browser or app." }));
    onSave(full);
  };
  const setMode = (m) => setEditor((p) => ({ ...p, mode: m, error: "" }));
  return (
    <Dialog className="ed-dialog" onClose={close} onCancel={(e) => uploading && e.preventDefault()} aria-label="What should it open?">
      <form onSubmit={save}>
        <div className="ed-dhead"><h2 className="mc-h mc-h3">What should it open?</h2>{!uploading && <CloseButton onClick={close} />}</div>
        <p>{isNfc ? "People touch a phone to the page and this opens. Paste a link, or upload the video or photo and we connect it for you." : "People scan the QR code and this opens."}</p>
        {isNfc && (
          <div className="mc-chips" role="group" aria-label="Link or upload">
            <button type="button" className="mc-chip" disabled={uploading} aria-pressed={mode === "link"} onClick={() => setMode("link")}>Paste a link</button>
            <button type="button" className="mc-chip" disabled={uploading} aria-pressed={mode === "media"} onClick={() => setMode("media")}>Upload a video or photo</button>
          </div>
        )}
        {mode === "media" ? (
          <div className="ed-up">
            {uploading ? (
              <><b>Uploading, {uploadProgress}%</b><div className="mm-bar"><i style={{ width: `${uploadProgress}%` }} /></div></>
            ) : (
              <>
                {existingMedia && <b>Your {existingMedia.mediaType} is {existingMedia.status === "ready" ? "connected" : "uploaded. We connect it when we print"}.</b>}
                <button type="button" className="mc-btn" onClick={() => pickFile({ accept: "video/mp4,video/quicktime,video/webm,image/jpeg,image/png,image/gif,image/webp,image/heic,image/heif", onFiles: (list) => onFile(list[0]) })}>
                  {existingMedia ? "Swap it for another" : "Choose a video or photo"}
                </button>
                <small>Up to {maxMb} MB.</small>
              </>
            )}
          </div>
        ) : (
          <label>
            <span className="mc-label">Link</span>
            <input className="mc-input" autoFocus inputMode="url" autoComplete="off" placeholder="youtube.com/watch?v=…" value={url} aria-invalid={tried && !!error} onChange={(e) => setEditor((p) => ({ ...p, url: e.target.value, error: "" }))} />
          </label>
        )}
        {error && <p className="mc-bad" role="alert">{error}</p>}
        <div className="mc-chips">
          {mode === "media" ? <button type="button" className="mc-btn" disabled={uploading} onClick={close}>Done</button> : <button className="mc-btn">Save link</button>}
        </div>
      </form>
    </Dialog>
  );
}
