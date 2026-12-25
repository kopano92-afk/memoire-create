import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { Image, LayoutGrid, Palette, RefreshCw, Shapes, Trash2, BookImage } from "lucide-react";
import { db } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import PhotoDrop from "../../components/PhotoDrop";
import { fetchPresets, forgetPreset } from "../../data/presets";
import { TEMPLATES } from "../../data/templates";
import { coverOf } from "../../design/covers";
import { LOOKS } from "../../design/looks";
import MagPage, { loadDefaults } from "../../design/MagPage";
import { CloseButton, Dialog } from "../../design/SiteNav";
import { MOODS } from "../../magazine/brief";
import { analysePhoto, cropPhoto, markDuplicates, warmUpFaceFinder } from "../../magazine/photoAnalysis";
import { CHANGES, DECOR, drawDesign, newRecipe, recipeOf, withDecor } from "../../magazine/studio";
import { fewAtATime, uploadPicture } from "../../utils/uploadPicture";
import "./designs-admin.css";

const BATCH = 6;
const PREVIEW = "studio"; // MagPage only needs something that is not a template number
const plain = (value) => JSON.parse(JSON.stringify(value)); // the database refuses undefined

// Sample photos for an occasion: every one the designs for it came with.
async function samplesFor(category) {
  const photosIn = async (list) => {
    const all = await Promise.all(list.map((t) => loadDefaults(t.id)));
    return [...new Set(all.flatMap((d) => Object.values(d.photos || {})).filter((u) => typeof u === "string" && u))];
  };
  const own = await photosIn(TEMPLATES.filter((t) => t.category === category));
  return { few: own.length < 8, pool: own.length >= 8 ? own : [...own, ...(await photosIn(TEMPLATES.filter((t) => t.id === 28)))] };
}

function Fan({ preset, name }) {
  return (
    <span className="ad-fan">
      {[7, 3, 0].map((page) => <MagPage key={page} templateId={PREVIEW} page={page} data={preset} label={page ? undefined : `Cover of ${name}`} />)}
    </span>
  );
}

function Editor({ item, busy, onChange, onRedraw, onSave, onClose }) {
  const { recipe, preset } = item;
  const tools = [["colours", Palette, "New colours"], ["cover", BookImage, "New cover"], ["pages", RefreshCw, "New pages"], ["layout", LayoutGrid, "New layout"], ["photos", Image, "Other photos"]];
  const rename = (patch) => onChange((r) => ({ ...r, ...patch, named: true }), true);
  return (
    <Dialog onClose={onClose} aria-labelledby="ad-name" className="ad-dialog">
      <div className="ad-edit">
        <header><h2 className="mc-h" id="ad-name">{recipe.name}</h2><CloseButton onClick={onClose} /></header>
        <div className={`ad-pages ${busy ? "busy" : ""}`} tabIndex={0} aria-label="Pages in this design">
          {Array.from({ length: 12 }, (_, i) => <MagPage key={i} templateId={PREVIEW} page={i} data={preset} label={i ? `Page ${i + 1}` : "Cover"} />)}
        </div>
        <div className="ad-tools" role="group" aria-label="Change this design">
          {tools.map(([id, Icon, label]) => <button key={id} type="button" className="mc-btn line small" disabled={!!busy} onClick={() => onChange(CHANGES[id])}><Icon size={17} aria-hidden="true" />{label}</button>)}
        </div>
        <div>
          <span className="mc-label" id="ad-decor"><Shapes size={17} aria-hidden="true" /> Decoration</span>
          <div className="mc-chips" role="group" aria-labelledby="ad-decor">
            <button type="button" className="mc-chip" aria-pressed={!recipe.decor} disabled={!!busy} onClick={() => onChange((r) => withDecor(r, null))}>None</button>
            {DECOR.map((d) => <button key={d.id} type="button" className="mc-chip" aria-pressed={recipe.decor?.kind === d.id} disabled={!!busy} onClick={() => onChange((r) => withDecor(r, d.id))}>{d.label}</button>)}
          </div>
        </div>
        <div className="ad-words">
          <label className="mc-field"><span className="mc-label">Name of the design</span>
            <input className="mc-input" value={recipe.name} maxLength={28} onChange={(e) => rename({ name: e.target.value })} onBlur={onRedraw} /></label>
          <label className="mc-field"><span className="mc-label">One line about it</span>
            <input className="mc-input" value={recipe.desc} maxLength={120} onChange={(e) => rename({ desc: e.target.value })} /></label>
        </div>
        <footer>
          {item.problem && <p role="alert" className="mc-bad">{item.problem}</p>}
          <button type="button" className="mc-btn" disabled={!!busy || !recipe.name.trim()} onClick={() => onSave(true)}>{busy || (item.live ? "Save the changes" : "Put it on the website")}</button>
          {!item.live && <button type="button" className="mc-btn line" disabled={!!busy || !recipe.name.trim()} onClick={() => onSave(false)}>{item.id ? "Save, keep it hidden" : "Save for later"}</button>}
        </footer>
      </div>
    </Dialog>
  );
}

function Saved({ design, onOpen, onLive, onRemove }) {
  const [asking, setAsking] = useState(false);
  return (
    <li>
      <button type="button" className="ad-card" onClick={onOpen}><Fan preset={design} name={design.name} /><b>{design.name}</b><small>{LOOKS[design.category]?.label}. {design.live ? "On the website" : "Hidden"}</small></button>
      {asking
        ? <div className="ad-row"><span>Remove it for good?</span><button type="button" className="mc-link" onClick={onRemove}>Yes, remove</button><button type="button" className="mc-link" onClick={() => setAsking(false)}>Keep</button></div>
        : <div className="ad-row"><button type="button" className="mc-btn line small" onClick={onLive}>{design.live ? "Take it off" : "Put it on the website"}</button><button type="button" className="mc-round" aria-label={`Remove ${design.name}`} onClick={() => setAsking(true)}><Trash2 size={18} /></button></div>}
    </li>
  );
}

export default function AdminDesigns() {
  const [category, setCategory] = useState("Matric Dance");
  const [mood, setMood] = useState(null);
  const [likes, setLikes] = useState([]);
  const [own, setOwn] = useState([]);
  const [useAll, setUseAll] = useState(false);
  const [sorting, setSorting] = useState("");
  const [made, setMade] = useState([]);
  const [saved, setSaved] = useState(null);
  const [open, setOpen] = useState(null); // { recipe, preset, uploads, id, live, problem }
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState(null); // { text, bad, link }
  const results = useRef(null);
  const taken = useRef({ looks: new Set(), decor: new Set(), names: new Set(TEMPLATES.map((t) => t.name)) });

  useEffect(() => {
    let on = true;
    fetchPresets().then((list) => { if (on) { setSaved(list); list.forEach((d) => taken.current.names.add(d.name)); } }).catch((err) => {
      console.error("Failed to load the studio designs:", err);
      if (on) setNote({ bad: true, text: "Your saved designs did not load. Refresh the page to see them." });
    });
    return () => { on = false; };
  }, []);

  const usable = useMemo(() => own.filter((p) => useAll || !p.issue), [own, useAll]);
  const aside = own.filter((p) => p.issue).length;
  const context = async (cat) => ({ templates: TEMPLATES, own: usable, ...(await samplesFor(cat)) });

  const addPhotos = async (files) => {
    warmUpFaceFinder();
    const list = [...own];
    const failed = [];
    for (let i = 0; i < files.length; i++) {
      setSorting(`Looking at photo ${i + 1} of ${files.length}`);
      try { list.push(await analysePhoto(files[i])); } catch { failed.push(files[i].name); }
    }
    setOwn(markDuplicates(list));
    setSorting("");
    setNote(failed.length ? { bad: true, text: `${failed.length === 1 ? `${failed[0]} would` : `${failed.length} photos would`} not open here. Try JPG or PNG.` } : null);
  };

  const make = async () => {
    setNote(null);
    setMade([]);
    try {
      const ctx = await context(category);
      if (ctx.few && !usable.length) setNote({ text: `We have few sample photos for ${LOOKS[category].label.toLowerCase()}, so some of these borrow others. Add your own photos for a better result.` });
      const { looks, decor } = taken.current;
      looks.clear();
      decor.clear();
      setTimeout(() => results.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      for (let i = 0; i < BATCH; i++) {
        setBusy(`Making design ${i + 1} of ${BATCH}`);
        const drawnDesign = await drawDesign(newRecipe({ templates: TEMPLATES, category, mood, likes }, taken.current), ctx);
        setMade((list) => [...list, { key: crypto.randomUUID(), ...drawnDesign }]);
      }
    } catch (err) {
      console.error("Could not make the designs:", err);
      setNote({ bad: true, text: "Something went wrong while making the designs. Please try again." });
    } finally {
      setBusy("");
    }
  };

  // `quick` only changes the words above the pages; the pages follow when you leave the box.
  const change = async (fn, quick) => {
    const recipe = fn(open.recipe);
    if (quick) return setOpen({ ...open, recipe, stale: true });
    setBusy("Changing it");
    try {
      const next = { ...open, problem: "", stale: false, ...(await drawDesign(recipe, await context(recipe.category))) };
      setOpen(next);
      setMade((list) => list.map((m) => (m.key && m.key === next.key ? next : m)));
    } catch (err) {
      console.error("Could not change the design:", err);
      setOpen({ ...open, problem: "That change did not work. Please try another one." });
    } finally {
      setBusy("");
    }
  };

  // Puts a new name on the pages. It never locks the buttons: tapping Save right
  // after typing would otherwise do nothing.
  const redraw = async () => {
    if (!open.stale) return;
    const { recipe } = open;
    try {
      const next = await drawDesign(recipe, await context(recipe.category));
      setOpen((o) => (o?.recipe === recipe ? { ...o, ...next, stale: false } : o));
    } catch (err) {
      console.error("Could not put the name on the pages:", err); // saving tries again
    }
  };

  const save = async (live) => {
    setBusy("Saving");
    try {
      const { recipe, preset, uploads } = open.stale ? await drawDesign(open.recipe, await context(open.recipe.category)) : open;
      const photos = { ...preset.photos };
      let done = 0;
      const files = Object.entries(uploads);
      await fewAtATime(files, async ([key, { photo, crop }]) => {
        const blob = await cropPhoto(photo.file, crop, 1500, 2000, 0.9);
        photos[key] = await uploadPicture(new File([blob], photo.name, { type: "image/jpeg" }), { folder: "studio" });
        done += 1;
        setBusy(`Saving photo ${done} of ${files.length}`);
      });
      const id = open.id || crypto.randomUUID();
      const old = saved?.find((d) => d.id === id);
      const design = plain({ kind: "studio", live, name: recipe.name.trim(), desc: recipe.desc.trim(), category: recipe.category, mood: recipe.mood, baseId: recipe.mix.likes[0], photos, textValues: preset.textValues, textStyles: { ...preset.textStyles, _design: { ...preset.textStyles._design, name: recipe.name.trim() } } });
      await setDoc(doc(db, "templates", id), { ...design, createdAt: old?.createdAt || serverTimestamp(), updatedAt: serverTimestamp() });
      forgetPreset(id);
      const shown = { ...design, id, createdAt: old?.createdAt };
      setSaved((list) => (old ? list.map((d) => (d.id === id ? shown : d)) : [shown, ...(list || [])]));
      setMade((list) => list.filter((m) => m.key !== open.key || !open.key));
      setOpen(null);
      setNote({ text: live ? `${design.name} is on the website.` : `${design.name} is saved and hidden.`, link: live });
    } catch (err) {
      console.error("Could not save the design:", err);
      setOpen((o) => ({ ...o, problem: err.code === "permission-denied" ? "The database did not allow this. Your account needs the owner or templates role." : err.message?.includes("upload") ? err.message : "It did not save. Check your internet and try again." }));
    } finally {
      setBusy("");
    }
  };
  const reopen = async (design) => {
    setBusy("Opening");
    try {
      const recipe = recipeOf(design);
      setOpen({ id: design.id, live: design.live, ...(await drawDesign(recipe, await context(recipe.category))) });
    } finally {
      setBusy("");
    }
  };
  const setLive = async (design) => {
    try {
      await setDoc(doc(db, "templates", design.id), { live: !design.live }, { mergeFields: ["live"] });
      setSaved((list) => list.map((d) => (d.id === design.id ? { ...d, live: !d.live } : d)));
      setNote(null);
    } catch (err) {
      console.error("Could not change the design:", err);
      setNote({ bad: true, text: "That did not save. Please try again." });
    }
  };
  const remove = async (design) => {
    try {
      await deleteDoc(doc(db, "templates", design.id));
      setSaved((list) => list.filter((d) => d.id !== design.id));
    } catch (err) {
      console.error("Could not remove the design:", err);
      setNote({ bad: true, text: "It could not be removed. Please try again." });
    }
  };

  const toggle = (id) => setLikes((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-4)));
  const sorted = useMemo(() => [...TEMPLATES].sort((a, b) => Number(b.category === category) - Number(a.category === category)), [category]);

  return (
    <div className="mc">
      <AdminNavBar />
      <main className="ad">
        <header className="ad-head">
          <h1 className="mc-h mc-h2">Design <em>studio</em></h1>
          <p>Pick an occasion and a feeling, and get {BATCH} new magazine designs. Keep the ones you love. It is free, so make as many as you like.</p>
        </header>

        <section className="ad-form" aria-label="What to make">
          <div role="group" aria-labelledby="ad-occ">
            <span className="mc-label" id="ad-occ">What is it for?</span>
            <div className="mc-chips">{Object.entries(LOOKS).map(([key, l]) => <button key={key} type="button" className="mc-chip" aria-pressed={category === key} onClick={() => setCategory(key)}>{l.label}</button>)}</div>
          </div>
          <div role="group" aria-labelledby="ad-mood">
            <span className="mc-label" id="ad-mood">What should it feel like?</span>
            <div className="mc-chips">
              <button type="button" className="mc-chip" aria-pressed={!mood} onClick={() => setMood(null)}>Surprise me</button>
              {MOODS.map((m) => <button key={m.id} type="button" className="mc-chip" aria-pressed={mood === m.id} onClick={() => setMood(m.id)}>{m.label}</button>)}
            </div>
          </div>
          <details>
            <summary>Start from designs you like{likes.length ? `: ${likes.length} picked` : " (optional)"}</summary>
            <div className="ad-likes">
              {sorted.map((t) => <button key={t.id} type="button" aria-pressed={likes.includes(t.id)} onClick={() => toggle(t.id)}><img src={coverOf(t)} alt="" loading="lazy" /><span>{t.name}</span></button>)}
            </div>
          </details>
          <details>
            <summary>Use my own photos{own.length ? `: ${usable.length} ready` : " (optional)"}</summary>
            <PhotoDrop multiple onFiles={addPhotos} busy={sorting} title="Add your photos" hint="We pick the best ones, crop them and place them, like we do for customers" />
            {own.length > 0 && (
              <>
                <div className="ad-thumbs">{own.map((p) => <img key={p.id} src={p.thumb} alt="" className={p.issue && !useAll ? "aside" : ""} />)}</div>
                <div className="ad-row">
                  {aside > 0 && <label className="ad-check"><input type="checkbox" checked={useAll} onChange={(e) => setUseAll(e.target.checked)} /> Also use the {aside} blurry, dark or double {aside === 1 ? "one" : "ones"}</label>}
                  <button type="button" className="mc-link" onClick={() => setOwn([])}>Clear my photos</button>
                </div>
              </>
            )}
            <p className="mc-small">These show on the website as the sample photos. Only use photos you may show to everyone.</p>
          </details>
          <button type="button" className="mc-btn" disabled={!!busy || !!sorting} onClick={make}>{busy && !open ? busy : made.length ? `Make ${BATCH} more` : `Make ${BATCH} designs`}</button>
          {note && <p role={note.bad ? "alert" : "status"} className={note.bad ? "mc-bad" : ""}>{note.text} {note.link && <Link to="/templates">See it there</Link>}</p>}
        </section>

        {(made.length > 0 || (busy && !open)) && (
          <section ref={results} className="ad-made" aria-label="New designs">
            <h2 className="mc-h mc-h3">New designs</h2>
            <p className="mc-small">Tap one to see every page, change it, or put it on the website. The ones you don’t save go away.</p>
            <ul>
              {made.map((m) => <li key={m.key}><button type="button" className="ad-card" onClick={() => setOpen(m)}><Fan preset={m.preset} name={m.recipe.name} /><b>{m.recipe.name}</b><small>{m.recipe.desc}</small></button></li>)}
              {busy && !open && <li className="ad-wait" role="status">{busy}</li>}
            </ul>
          </section>
        )}

        {saved?.length > 0 && (
          <section className="ad-made" aria-label="Your designs">
            <h2 className="mc-h mc-h3">Your designs</h2>
            <ul>{saved.map((d) => <Saved key={d.id} design={d} onOpen={() => reopen(d)} onLive={() => setLive(d)} onRemove={() => remove(d)} />)}</ul>
          </section>
        )}
        <p className="mc-small">Looking for the {TEMPLATES.length} designs you already have? Change <Link to="/admin/defaults">their sample photos and words</Link>, or <Link to="/admin/availability">switch them on and off</Link>.</p>
      </main>
      {open && <Editor item={open} busy={busy} onChange={change} onRedraw={redraw} onSave={save} onClose={() => !busy && setOpen(null)} />}
    </div>
  );
}
