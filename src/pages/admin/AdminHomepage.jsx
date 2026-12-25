import { useEffect, useMemo, useState } from "react";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { auth, storage } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import { loadTapChoice, saveTapChoice, tapDesign } from "../../data/homepage";
import { fetchAllTemplates } from "../../data/templates";
import { coverOf } from "../../design/covers";
import TapDesk from "../../design/TapDesk";
import { pickFile } from "../../utils/pickFile";
import "./homepage.css";

const MAX_MB = 50; // every visitor downloads it, so keep it small
const TYPES = ["video/mp4", "video/webm", "video/quicktime"];

// Resolves when this browser can show the video, so a broken file never goes live.
const canPlay = (file) => new Promise((yes) => {
  const el = document.createElement("video");
  const url = URL.createObjectURL(file);
  const done = (ok) => { clearTimeout(timer); URL.revokeObjectURL(url); yes(ok); };
  const timer = setTimeout(() => done(false), 15000);
  el.muted = true;
  el.onloadeddata = () => done(el.videoWidth > 0);
  el.onerror = () => done(false);
  el.preload = "auto";
  el.src = url;
});

async function uploadVideo(file, onProgress) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Please sign in again, then upload the video.");
  if (!TYPES.includes(file.type)) throw new Error("Please use an MP4, MOV or WEBM video.");
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`That video is ${Math.ceil(file.size / 1024 / 1024)} MB. The most this section can take is ${MAX_MB} MB, so it opens fast on phones.`);
  if (!(await canPlay(file))) throw new Error("That video won't play in a web browser. Export it as MP4 (H.264) and try again.");
  // The same folder as the videos behind the chips: anyone may watch, only you may change it.
  const task = uploadBytesResumable(ref(storage, `nfc-uploads/${uid}/homepage-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`), file);
  try {
    await new Promise((yes, no) => { task.on("state_changed", (s) => onProgress(Math.round((s.bytesTransferred / s.totalBytes) * 100)), no, yes); });
    return await getDownloadURL(task.snapshot.ref);
  } catch (err) {
    console.error("Homepage video upload failed:", err);
    throw new Error("The upload didn't finish. Please try again.", { cause: err });
  }
}

export default function AdminHomepage() {
  const [templates, setTemplates] = useState([]);
  const [saved, setSaved] = useState(undefined); // undefined while loading
  const [tap, setTap] = useState(null);
  const [category, setCategory] = useState("All");
  const [progress, setProgress] = useState(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState(null); // { text, bad }

  useEffect(() => {
    let on = true;
    // Designs from the template builder have no sample pages to play.
    fetchAllTemplates().then((t) => on && setTemplates(t.filter((d) => typeof d.id === "number")));
    loadTapChoice().then((t) => { if (on) { setSaved(t); setTap(t); } }).catch((err) => {
      console.error("Failed to load the homepage choice:", err);
      if (on) setNote({ bad: true, text: "Could not load what is on the homepage now. Refresh the page before you change anything." });
    });
    return () => { on = false; };
  }, []);

  const categories = useMemo(() => ["All", ...new Set(templates.map((t) => t.category))], [templates]);
  const list = category === "All" ? templates : templates.filter((t) => t.category === category);
  const choice = useMemo(() => tapDesign(tap, templates), [tap, templates]);
  const changed = saved !== undefined && JSON.stringify(tap) !== JSON.stringify(saved);
  const needsVideo = tap?.plays === "video" && !tap.videoUrl;

  const change = (next) => { setNote(null); setTap(next); };
  const pick = (id) => change({ plays: "pages", videoUrl: "", videoName: "", ...tap, templateId: id });
  const upload = () => pickFile({
    accept: TYPES.join(),
    onFiles: async ([file]) => {
      if (!file) return;
      setNote(null);
      setProgress(0);
      try {
        const videoUrl = await uploadVideo(file, setProgress);
        setTap((t) => t && { ...t, plays: "video", videoUrl, videoName: file.name });
      } catch (err) {
        setNote({ bad: true, text: err.message });
      } finally {
        setProgress(null);
      }
    },
  });
  const save = async () => {
    setSaving(true);
    try {
      await saveTapChoice(tap);
      setSaved(tap);
      setNote({ text: "Saved. It's on the homepage now." });
    } catch (err) {
      console.error("Failed to save the homepage choice:", err);
      setNote({ bad: true, text: err.code === "permission-denied" ? "The database did not allow this change. Your account needs the owner or templates role." : "Could not save. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mc">
      <AdminNavBar />
      <main className="ah">
        <header className="ah-top">
          <div>
            <h1 className="mc-h mc-h3">Homepage: tap to unlock</h1>
            <p className="mc-small">Pick the magazine that shows in this section. When the phone taps it, that magazine starts playing by itself.</p>
          </div>
          <div className="ah-save">
            {note && <span role={note.bad ? "alert" : "status"} className={note.bad ? "mc-bad" : "mc-small"}>{note.text}</span>}
            <button type="button" className="mc-btn small" disabled={!changed || saving || needsVideo || progress !== null} onClick={save}>{saving ? "Saving…" : "Save to homepage"}</button>
          </div>
        </header>

        <section className="ah-preview" aria-label="Preview">
          <p className="mc-label">Preview{changed ? ", not saved yet" : ""}</p>
          {choice
            ? <TapDesk key={`${choice.template.id}-${choice.video || ""}`} choice={choice} />
            : <p className="ah-none">No magazine picked. The homepage shows the visitor’s own cover and the sample wedding film.</p>}
          {choice && <p className="mc-small">Showing {choice.template.name}. Click the phone to stop it, and again to replay the tap.</p>}
        </section>

        <div className="ah-pick">
          <fieldset disabled={!tap}>
            <legend className="mc-label">What plays on the phone?</legend>
            <label className="mc-opt">
              <input type="radio" name="ah-plays" checked={!!tap && tap.plays !== "video"} onChange={() => change({ ...tap, plays: "pages" })} />
              <span><b>The magazine’s pages</b><small>They turn by themselves, like a film</small></span>
            </label>
            <label className="mc-opt">
              <input type="radio" name="ah-plays" checked={tap?.plays === "video"} onChange={() => change({ ...tap, plays: "video" })} />
              <span><b>My own video</b><small>{tap?.videoName || `MP4, MOV or WEBM, up to ${MAX_MB} MB. It plays without sound`}</small></span>
            </label>
            {tap?.plays === "video" && (
              <button type="button" className="mc-btn line small" disabled={progress !== null} onClick={upload}>
                {progress !== null ? `Uploading ${progress}%` : tap.videoUrl ? "Change the video" : "Upload a video"}
              </button>
            )}
            {!tap && <p className="mc-small">Pick a magazine first.</p>}
          </fieldset>

          <div>
            <div className="ah-row">
              <p className="mc-label">Which magazine?</p>
              {tap && <button type="button" className="mc-link" onClick={() => change(null)}>Use no magazine</button>}
            </div>
            <div className="mc-chips" role="group" aria-label="Show designs for">
              {categories.map((c) => <button key={c} type="button" className="mc-chip" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}
            </div>
            <div className="ah-grid">
              {list.map((t) => (
                <button key={t.id} type="button" aria-pressed={t.id === tap?.templateId} disabled={saved === undefined} onClick={() => pick(t.id)}>
                  <span className="mc-mag flat"><img src={coverOf(t)} alt="" loading="lazy" decoding="async" /></span>
                  <b>{t.name}</b>
                  {t.id === saved?.templateId && <small>On the homepage</small>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
