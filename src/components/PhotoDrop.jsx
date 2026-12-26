import { useEffect, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { pickFile } from "../utils/pickFile";
import { fewAtATime, picturesIn, uploadPicture } from "../utils/uploadPicture";
import "./photodrop.css";

// One place to add pictures anywhere in the admin site: tap to choose, drag
// them in, or paste. Give `onFiles` to handle the files yourself, or `folder`
// and `onUploaded(url, file)` to have them put online one by one.
export default function PhotoDrop({ folder, max, multiple = false, onFiles, onUploaded, title, hint, busy, className = "" }) {
  const [over, setOver] = useState(false);
  const [count, setCount] = useState(null); // { done, of }
  const [problems, setProblems] = useState([]);

  const take = async (list) => {
    if (count || busy) return;
    const files = picturesIn(list).slice(0, multiple ? 200 : 1);
    if (!files.length) {
      if (list?.length) setProblems(["That is not a picture. Use JPG, PNG or a photo from your phone."]);
      return;
    }
    setProblems([]);
    if (onFiles) return onFiles(files);
    setCount({ done: 0, of: files.length });
    const failed = [];
    await fewAtATime(files, async (file) => {
      try {
        await onUploaded(await uploadPicture(file, { folder, max }), file);
      } catch (err) {
        failed.push(err.message);
      }
      setCount((c) => ({ ...c, done: c.done + 1 }));
    });
    setCount(null);
    setProblems(failed);
  };

  const box = useRef(null);
  const latest = useRef(take);
  useEffect(() => { latest.current = take; });
  useEffect(() => {
    // A page can have more than one of these: only one takes the picture.
    const onPaste = (e) => {
      const dialog = document.querySelector("dialog[open]");
      if (e.defaultPrevented || !e.clipboardData?.files.length || (dialog && !dialog.contains(box.current)) || box.current.checkVisibility?.({ contentVisibilityAuto: true }) === false) return;
      e.preventDefault();
      latest.current(e.clipboardData.files);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, []);

  const working = count || busy;
  return (
    <div className={`pd ${className}`} ref={box}>
      <button type="button" className={`pd-box ${over ? "over" : ""}`} disabled={!!working}
        onClick={() => pickFile({ multiple, onFiles: take })}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}>
        <ImagePlus size={26} strokeWidth={1.4} aria-hidden="true" />
        <b aria-live="polite">{count ? `Uploading ${Math.min(count.done + 1, count.of)} of ${count.of}` : busy || title || (multiple ? "Add photos" : "Add a photo")}</b>
        <small>{hint || (multiple ? "Tap to choose as many as you like, or drag them here" : "Tap to choose, or drag it here")}</small>
        {count && <i style={{ width: `${(count.done / count.of) * 100}%` }} />}
      </button>
      {problems.length > 0 && <ul role="alert" className="mc-bad">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
    </div>
  );
}
