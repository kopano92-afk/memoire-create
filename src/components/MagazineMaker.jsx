import { useEffect, useRef, useState } from "react";
import { pickFile } from "../utils/pickFile";
import { uploadPhotoToStorage } from "./EditorComponents";
import { NameField, MoodPicker } from "./BriefFields";
import DesignMixer from "./DesignMixer";
import MakerExtras from "./MakerExtras";
import BookReveal from "./BookReveal";
import { analysePhoto, cropPhoto, markDuplicates, warmUpFaceFinder } from "../magazine/photoAnalysis";
import { buildMagazine, choosePhotos, collectSlots, cropFor, maxPhotos } from "../magazine/layout";
import { DESIGN_KEY, getDesign } from "../magazine/design";
import { EMPTY_BRIEF, getOccasion } from "../magazine/brief";
import { mixLooks, pickLook, styleMagazine } from "../magazine/looks";
import { canMix, getMixTemplate, makeMix, MAX_LIKES, mixDefaults, mixOverrides, resolveTemplate } from "../magazine/mix";
import { hasBadLink, isScanOn, readScan, scanDesign, scanFields, scanValues, scanWords } from "../magazine/scan";
import { loadSetups, useTemplateSetups } from "../hooks/useTemplateSetups";
import { writeWords } from "../magazine/words";
import "./MagazineMaker.css";

const MAX_BATCH = 150;
const SHUFFLE = 0.45;
const ISSUES = { blurry: "Blurry", duplicate: "Double", dark: "Too dark", small: "Too small" };
const GENERATED_STYLES = ["fontFamily", "color", "fontSize", "textAlign", "fontStyle"];

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const sameFile = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

async function downloadPhoto({ url, name }) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Download failed");
  const blob = await res.blob();
  return new File([blob], name, { type: blob.type });
}

function PageGrid({ count, stageWidth, stageHeight, renderPage }) {
  const gridRef = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const cell = gridRef.current?.firstElementChild;
    if (!cell) return;
    const observer = new ResizeObserver(() => setWidth(cell.clientWidth));
    observer.observe(cell);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="mm-pages" ref={gridRef}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="mm-page" style={{ height: (width * stageHeight) / stageWidth }}>
          {width > 0 && (
            <div className="mm-page-inner" style={{ width: stageWidth, height: stageHeight, transform: `scale(${width / stageWidth})` }}>
              {renderPage(i)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Guides a customer from a few quick questions to a finished magazine.
// Everything up to "Use this magazine" stays on their device.
// `Template`, `nfc`, `overrides` and the default values describe the magazine as it
// is now; the maker works out its own when the customer mixes designs or changes
// the scan and tap page.
export default function MagazineMaker({
  open, onClose, templateId, Template: CurrentTemplate, category, templateName, nfc: currentNfc, overrides: currentOverrides, ownOverrides, draftId,
  photos, defaultPhotos, textValues, defaultTextValues, textStyles,
  initialBrief, stageWidth, stageHeight, renderPage, onApply, onPhotoPlaced, onFinished,
  friendPhotos = [],
}) {
  const current = getDesign(textStyles);
  const occasion = getOccasion(category);
  const [step, setStep] = useState("brief");
  const [brief, setBrief] = useState(() => ({ ...EMPTY_BRIEF, ...current.brief, ...initialBrief }));
  const [likes, setLikes] = useState(() => {
    const wanted = initialBrief?.likes || current.mix?.likes || [];
    return [...new Set([Number(templateId), ...wanted.map(Number)])].filter((id) => id === Number(templateId) || canMix(id)).slice(0, MAX_LIKES);
  });
  const [mix, setMix] = useState(() => (likes.length < 2 ? null : current.mix?.likes.join() === likes.join() ? current.mix : makeMix(likes)));
  const [scan, setScan] = useState(() => readScan(CurrentTemplate, current, currentNfc, textValues));
  const [uploading, setUploading] = useState(false);
  // Links and designs changed in the editor since the maker was last open.
  const inEditor = JSON.stringify([readScan(CurrentTemplate, current, currentNfc, textValues), current.mix?.pages]);
  const [synced, setSynced] = useState(inEditor);
  if (open && synced !== inEditor && step !== "placing") {
    setSynced(inEditor);
    setScan(readScan(CurrentTemplate, current, currentNfc, textValues));
    if (JSON.parse(synced)[1]?.join() !== current.mix?.pages.join()) {
      setMix(current.mix || null);
      setLikes(current.mix?.likes || [Number(templateId)]);
    }
  }
  const [library, setLibrary] = useState([]);
  const [progress, setProgress] = useState(null);
  const [unreadable, setUnreadable] = useState([]);
  const [picked, setPicked] = useState([]);
  const [allowed, setAllowed] = useState([]);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [showBook, setShowBook] = useState(false);
  const [placed, setPlaced] = useState(0);
  const [failed, setFailed] = useState([]);

  const libraryRef = useRef([]);
  const previewUrls = useRef([]);
  const bodyRef = useRef(null);
  const looksRef = useRef({ likes: "", looks: null });

  useEffect(() => () => {
    libraryRef.current.forEach((p) => URL.revokeObjectURL(p.thumb));
    previewUrls.current.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  useEffect(() => { bodyRef.current?.scrollTo(0, 0); }, [step]);

  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = before; };
  }, [open]);

  // Photos the customer put in by hand are never moved or replaced, and pages they
  // worked on stay as they are when designs are mixed.
  const nfc = isScanOn(scan);
  const setups = useTemplateSetups(mix ? likes : null);
  const Template = mix ? getMixTemplate(mix) : resolveTemplate(templateId);
  const overrides = mixOverrides(mix, ownOverrides, setups);
  const slotsNow = collectSlots(CurrentTemplate, currentNfc, current, currentOverrides);
  const byHand = slotsNow.filter((s) => photos[s.key] && photos[s.key] !== defaultPhotos[s.key] && !current.filled?.[s.key]);
  const slotsNext = collectSlots(Template, nfc, current, overrides);
  const nextKeys = new Set(slotsNext.map((s) => s.key));
  const keep = new Set(byHand.map((s) => s.key).filter((k) => nextKeys.has(k)));
  const roomFor = slotsNext.length - keep.size;
  const coverIsKept = slotsNext.some((s) => s.cover && keep.has(s.key));

  const ownerOf = (page) => current.mix?.pages[page] ?? Number(templateId);
  const lockedPages = () => {
    const pages = new Set(byHand.map((s) => s.page));
    const links = Object.values(scanFields(CurrentTemplate));
    [...(CurrentTemplate.PAGES || [])].forEach((els, page) => els.forEach((el) => {
      const value = textValues[el.key];
      if (el.type === "text" && value !== undefined && value !== el.defaultText && value !== defaultTextValues[el.key]
        && value !== current.words?.[el.key] && !links.includes(el.key)) pages.add(page);
    }));
    return Object.fromEntries([...pages].map((page) => [page, ownerOf(page)]));
  };
  const chooseLikes = (ids) => {
    setLikes(ids);
    setMix(ids.length > 1 ? makeMix(ids, { locked: lockedPages() }) : null);
  };
  const newLook = async (previous) => {
    if (!mix) return pickLook(brief.mood, previous);
    if (looksRef.current.likes !== likes.join()) looksRef.current = { likes: likes.join(), looks: await mixLooks(likes.map((id) => resolveTemplate(id))) };
    return pickLook(brief.mood, previous, looksRef.current.looks);
  };

  const usable = library.filter((p) => !p.issue || allowed.includes(p.id));
  const setAside = library.filter((p) => p.issue && !allowed.includes(p.id));
  const setAnswer = (id, value) => setBrief((b) => ({ ...b, answers: { ...b.answers, [id]: value } }));

  const sortPhotos = async (files, problems = []) => {
    setProgress({ done: 0, total: files.length });
    // One at a time keeps memory low on older phones.
    for (let i = 0; i < files.length; i++) {
      try {
        const file = files[i] instanceof File ? files[i] : await downloadPhoto(files[i]);
        libraryRef.current = [...libraryRef.current, { ...(await analysePhoto(file)), friendId: files[i].friendId }];
      } catch {
        problems.push(files[i].name);
      }
      setProgress({ done: i + 1, total: files.length });
      setLibrary(libraryRef.current);
    }
    libraryRef.current = markDuplicates(libraryRef.current);
    setLibrary(libraryRef.current);
    setUnreadable(problems);
    setProgress(null);
  };

  const addBatch = (fresh) => {
    if (!fresh.length) return;
    const files = fresh.slice(0, MAX_BATCH - libraryRef.current.length);
    setNotice(fresh.length > files.length ? `We can sort up to ${MAX_BATCH} photos at a time, so we used the first ones.` : "");
    sortPhotos(files);
  };

  const addPhotos = () => {
    warmUpFaceFinder();
    pickFile({
      multiple: true,
      onFiles: (list) => addBatch(Array.from(list).filter((f) => !libraryRef.current.some((p) => sameFile(p.file, f)))),
    });
  };

  // Photos that friends sent through "Make it together".
  const friendsLeft = friendPhotos.filter((f) => !library.some((p) => p.friendId === f.id));
  const addFriendPhotos = () => {
    warmUpFaceFinder();
    addBatch(friendsLeft.map((f) => ({ friendId: f.id, url: f.url, name: `a photo from ${f.name}` })));
  };

  // Turns choices into a full preview: placements, words, colours and fonts.
  const compose = async ({ mix: usedMix, chosen, placements, layout, look: wantedLook, coverId, handPicked, empty }) => {
    setBusy(true);
    try {
      const Template = usedMix ? getMixTemplate(usedMix) : resolveTemplate(templateId);
      const look = typeof wantedLook === "function" ? await wantedLook() : wantedLook;
      const owner = await loadSetups(usedMix ? usedMix.likes : [Number(templateId)]);
      const overrides = mixOverrides(usedMix, ownOverrides, owner);
      const defaults = mixDefaults(usedMix, owner[Number(templateId)], owner);
      const newSlots = collectSlots(Template, nfc, layout, overrides);
      const shownBefore = new Set([...(CurrentTemplate.PAGES || []), CurrentTemplate.NFC_OFF_PAGE || []].flat().map((el) => el.key).concat(Object.keys(currentOverrides)));

      const baseValues = { ...textValues };
      Object.entries(current.words || {}).forEach(([k, v]) => {
        if (baseValues[k] !== v) return;
        if (defaultTextValues[k] !== undefined) baseValues[k] = defaultTextValues[k]; else delete baseValues[k];
      });
      Object.values(scanFields(CurrentTemplate)).forEach((k) => delete baseValues[k]);
      // Pages that were not in the magazine before start with the owner's words.
      Object.entries(defaults.textValues || {}).forEach(([k, v]) => { if (!shownBefore.has(k)) baseValues[k] = v; });
      Object.assign(baseValues, scanValues(Template, scan));
      const baseStyles = {};
      Object.entries(textStyles).forEach(([k, v]) => {
        if (k === DESIGN_KEY) return;
        const style = { ...v };
        if (current.styled?.[k]) GENERATED_STYLES.forEach((s) => delete style[s]);
        baseStyles[k] = style;
      });
      Object.entries(defaults.textStyles || {}).forEach(([k, v]) => { if (k !== DESIGN_KEY && !shownBefore.has(k)) baseStyles[k] = v; });

      const templateText = {};
      [...(Template.PAGES || []), Template.NFC_OFF_PAGE || []].flat().forEach((el) => {
        if (el.type === "text") templateText[el.key] = el.defaultText;
      });
      const isUntouched = (k) => baseValues[k] === undefined || baseValues[k] === defaultTextValues[k] || baseValues[k] === defaults.textValues?.[k] || baseValues[k] === templateText[k];
      const words = Object.fromEntries(Object.entries({ ...writeWords(Template, category, brief), ...scanWords(Template, scan) }).filter(([k]) => isUntouched(k)));
      const lockedText = new Set(Object.keys(baseStyles).filter((k) => GENERATED_STYLES.some((s) => baseStyles[k][s])));
      const { colors, styles } = await styleMagazine({ Template, look, layout, textValues: baseValues, words, lockedText });

      const files = await Promise.all(placements.map(async ({ slot, photo, crop }) =>
        [slot.key, URL.createObjectURL(await cropPhoto(photo.thumb, crop, 700, 900, 0.85))]));
      const old = previewUrls.current;
      previewUrls.current = files.map(([, url]) => url);

      const newKeys = new Set(newSlots.map((s) => s.key));
      const filledKeys = new Set(placements.map((p) => p.slot.key));
      const everySlot = [...slotsNow, ...collectSlots(Template, nfc, null, overrides)];
      const clearKeys = [...new Set(everySlot.map((s) => s.key))]
        .filter((k) => !byHand.some((s) => s.key === k) && (!newKeys.has(k) || (current.filled?.[k] && !filledKeys.has(k))));

      const previewPhotos = { ...photos };
      clearKeys.forEach((k) => delete previewPhotos[k]);
      const samples = Object.fromEntries(Object.entries(defaults.photos || {}).filter(([k]) => newKeys.has(k) && !shownBefore.has(k) && !filledKeys.has(k)));
      Object.assign(previewPhotos, samples);
      Object.assign(previewPhotos, Object.fromEntries(files));

      const design = {
        boxes: layout.boxes, splits: layout.splits, flips: layout.flips, colors, words, brief, scan: scanDesign(scan), ...(usedMix ? { mix: usedMix } : {}),
        styled: Object.fromEntries(Object.keys(styles).map((k) => [k, true])),
        filled: Object.fromEntries([...filledKeys].map((k) => [k, true])),
      };
      const nextStyles = { ...baseStyles, [DESIGN_KEY]: design };
      Object.entries(styles).forEach(([k, s]) => { nextStyles[k] = { ...nextStyles[k], ...s }; });

      setDraft({
        mix: usedMix, chosen, placements, layout, look, coverId, handPicked, empty, clearKeys, samples,
        photos: previewPhotos, textValues: { ...baseValues, ...words }, textStyles: nextStyles,
      });
      setStep("preview");
      setTimeout(() => old.forEach((u) => URL.revokeObjectURL(u)), 1000);
    } catch (err) {
      console.error("Could not build the preview:", err);
      setNotice("Something went wrong while building your pages. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const arrange = (options) => {
    const { mix: usedMix = mix, chosen, look, coverId = null, handPicked = false, layout = null, remix = false, chaos = 0 } = options;
    const built = buildMagazine({ Template: usedMix ? getMixTemplate(usedMix) : Template, nfc, overrides: usedMix === mix ? overrides : mixOverrides(usedMix, ownOverrides, setups), photos: chosen, keep, current, coverId, layout, remix, chaos });
    return compose({ mix: usedMix, chosen, look, coverId, handPicked, layout: built.layout, placements: built.placements, empty: built.empty });
  };

  const freshSet = (chaos) => {
    const ceiling = maxPhotos({ Template, nfc, overrides, keep, current });
    const want = Math.min(ceiling, Math.max(roomFor, Math.min(24, Math.round(roomFor * 1.5))));
    return choosePhotos(usable, want, chaos);
  };

  const randomise = () => arrange({ chosen: freshSet(SHUFFLE), look: () => newLook(), chaos: 0.2 });
  const useMine = () => {
    const chosen = picked.map((id) => library.find((p) => p.id === id)).filter(Boolean);
    return arrange({ chosen, look: () => newLook(), coverId: coverIsKept ? null : picked[0], handPicked: true });
  };

  const shufflePhotos = () => arrange({ ...draft, chosen: draft.handPicked ? draft.chosen : freshSet(SHUFFLE), chaos: SHUFFLE });
  const shuffleLayout = () => arrange({ ...draft, layout: null, remix: true, chaos: 0.1 });
  const shuffleLook = () => compose({ ...draft, look: () => newLook(draft.look) });
  const originalLook = () => compose({ ...draft, look: null });
  const redeal = () => {
    if (!mix) return null;
    const next = makeMix(likes, { locked: lockedPages(), previous: mix });
    setMix(next);
    return next;
  };
  const shufflePages = () => arrange({ ...draft, mix: redeal(), layout: null, chaos: 0.1 });
  const surprise = () => arrange({
    mix: redeal(),
    chosen: draft.handPicked ? draft.chosen : freshSet(SHUFFLE), coverId: draft.coverId, handPicked: draft.handPicked,
    look: () => newLook(draft.look), remix: true, chaos: SHUFFLE,
  });
  const changeCover = () => {
    const cover = draft.placements.find((p) => p.slot.cover);
    const pool = (draft.handPicked ? draft.chosen : usable).filter((p) => p.id !== cover.photo.id);
    const next = choosePhotos(pool.map((p) => ({ ...p, quality: p.quality + (p.faces.length ? 0.3 : 0) + (p.aspect < 1 ? 0.2 : 0) })), 1, SHUFFLE)[0];
    const photo = library.find((p) => p.id === next.id);
    const fit = (slot, ph) => ({ slot, photo: ph, crop: cropFor(ph, slot) });
    const placements = draft.placements.map((p) => {
      if (p === cover) return fit(p.slot, photo);
      return p.photo.id === photo.id ? fit(p.slot, cover.photo) : p;
    });
    const chosen = draft.chosen.some((p) => p.id === photo.id) ? draft.chosen : [...draft.chosen.filter((p) => p.id !== cover.photo.id), photo];
    return compose({ ...draft, placements, chosen, coverId: photo.id });
  };

  const upload = async (placements) => {
    setStep("placing");
    setPlaced(0);
    setFailed([]);
    const queue = [...placements];
    const problems = [];
    const work = async () => {
      while (queue.length) {
        const item = queue.shift();
        try {
          const blob = await cropPhoto(item.photo.file, item.crop, 2400, 3200, 0.92);
          onPhotoPlaced(item.slot.key, await uploadPhotoToStorage(blob, draftId, item.slot.key));
          setPlaced((n) => n + 1);
        } catch (err) {
          console.error("Photo upload failed:", err);
          problems.push(item);
        }
      }
    };
    await Promise.all([work(), work()]);
    if (problems.length) return setFailed(problems);
    setStep("photos");
    setDraft(null);
    onFinished();
  };

  const applyMagazine = () => {
    onApply({ textValues: draft.textValues, textStyles: draft.textStyles, clearKeys: draft.clearKeys, samples: draft.samples, nfc });
    return upload(draft.placements);
  };

  const togglePick = (id) => setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const tryUse = (id) => setAllowed((list) => [...list, id]);

  if (!open) return null;

  const pageCount = Template.PAGE_COUNT || Template.PAGES?.length || 12;
  const previewPage = (i) => renderPage(i, draft);
  const pickLimit = library.length ? maxPhotos({ Template, nfc, overrides, keep, current }) : 0;

  if (showBook && draft) {
    return (
      <BookReveal
        title={templateName} pageCount={pageCount} stageWidth={stageWidth} stageHeight={stageHeight}
        renderPage={previewPage} onClose={() => setShowBook(false)}
        primaryLabel="Use this magazine" onPrimary={() => { setShowBook(false); applyMagazine(); }}
      />
    );
  }

  return (
    <div className="mm-root" role="dialog" aria-modal="true" aria-label="Make my magazine">
      <div className="mm-top">
        <span className="mm-brand">Make my magazine</span>
        {step !== "placing" && <button type="button" className="mm-close" onClick={onClose} aria-label="Close">✕</button>}
      </div>

      <div className="mm-body" ref={bodyRef}>
        {step === "brief" && (
          <div className="mm-narrow">
            <h2>Tell us a little about it</h2>
            <p className="mm-lead">Your answers become the headlines and captions. Skip anything you like.</p>
            <NameField value={brief.names} onChange={(names) => setBrief((b) => ({ ...b, names }))} />
            <MoodPicker value={brief.mood} onChange={(mood) => setBrief((b) => ({ ...b, mood }))} />
            <div className="mm-two">
              <label className="mm-field">
                <span className="mm-label">When was it?</span>
                <input className="mm-input" type="month" value={brief.date} placeholder="2026-12" onChange={(e) => setBrief((b) => ({ ...b, date: e.target.value }))} />
              </label>
              <label className="mm-field">
                <span className="mm-label">Where?</span>
                <input className="mm-input" value={brief.place} maxLength={40} placeholder="Cape Town" onChange={(e) => setBrief((b) => ({ ...b, place: e.target.value }))} />
              </label>
            </div>
            {[...occasion.ask, { id: "message", label: "One thing you want to say to them" }].map((q) => (
              <div className="mm-field" key={q.id}>
                <label className="mm-label" htmlFor={`mm-${q.id}`}>{q.label}</label>
                {q.chips && (
                  <div className="mm-chips">
                    {q.chips.map((c) => (
                      <button type="button" key={c} className={`mm-chip ${brief.answers[q.id] === c ? "on" : ""}`} aria-pressed={brief.answers[q.id] === c}
                        onClick={() => setAnswer(q.id, brief.answers[q.id] === c ? "" : c)}>{c}</button>
                    ))}
                  </div>
                )}
                <input id={`mm-${q.id}`} className="mm-input" value={brief.answers[q.id] || ""} maxLength={q.number ? 3 : 140}
                  inputMode={q.number ? "numeric" : undefined} placeholder={q.placeholder || (q.chips ? "Or write your own" : "")}
                  onChange={(e) => setAnswer(q.id, q.number ? e.target.value.replace(/\D/g, "") : e.target.value)} />
              </div>
            ))}
            {canMix(Number(templateId)) && <DesignMixer baseId={Number(templateId)} category={category} value={likes} onChange={chooseLikes} />}
          </div>
        )}

        {step === "extras" && (
          <div className="mm-narrow"><MakerExtras value={scan} onChange={setScan} draftId={draftId} onBusy={setUploading} /></div>
        )}

        {step === "photos" && (
          <div className="mm-wide">
            {library.length === 0 && !progress ? (
              <div className="mm-empty">
                <h2>Add your photos</h2>
                <p className="mm-lead">
                  This template has room for {plural(roomFor, "photo")}, and the pages adjust if you have more or fewer.
                  Add extra if you can, and we will find the best ones.
                </p>
                <button type="button" className="mm-primary" onClick={addPhotos}>Choose photos</button>
                {friendsLeft.length > 0 && <button type="button" className="mm-secondary" onClick={addFriendPhotos}>Add {plural(friendsLeft.length, "photo")} from friends</button>}
                <p className="mm-note">Your photos are sorted on this device. Only the ones you use are uploaded.</p>
              </div>
            ) : (
              <>
                <div className="mm-photos-head">
                  <div>
                    <h2>{progress ? "Sorting your photos" : `${plural(usable.length, "photo")} ready`}</h2>
                    <p className="mm-lead">
                      {progress ? `${progress.done} of ${progress.total} checked` : "Tap photos to choose them yourself, starting with the cover. Or let us pick."}
                    </p>
                  </div>
                  {!progress && (
                    <div className="mm-chips">
                      <button type="button" className="mm-secondary" onClick={addPhotos}>Add more</button>
                      {friendsLeft.length > 0 && <button type="button" className="mm-secondary" onClick={addFriendPhotos}>Add {plural(friendsLeft.length, "photo")} from friends</button>}
                    </div>
                  )}
                </div>
                {progress && <div className="mm-bar"><i style={{ width: `${(progress.done / progress.total) * 100}%` }} /></div>}
                {unreadable.length > 0 && (
                  <p className="mm-warn">
                    We could not open {plural(unreadable.length, "photo")}: {unreadable.slice(0, 3).join(", ")}{unreadable.length > 3 ? "…" : ""}. {unreadable.some((n) => n.startsWith("a photo from")) ? "Photos from friends can also be added from your tray." : "Save as JPG or PNG and add again."}
                  </p>
                )}
                <div className="mm-grid">
                  {usable.map((p) => {
                    const at = picked.indexOf(p.id);
                    return (
                      <button type="button" key={p.id} className={`mm-photo ${at >= 0 ? "on" : ""}`} aria-pressed={at >= 0} disabled={!!progress || (at < 0 && picked.length >= pickLimit)} onClick={() => togglePick(p.id)}>
                        <img src={p.thumb} alt={p.name} loading="lazy" decoding="async" />
                        {at >= 0 && <span className="mm-order">{at === 0 && !coverIsKept ? "Cover" : at + 1}</span>}
                      </button>
                    );
                  })}
                </div>
                {!progress && setAside.length > 0 && (
                  <>
                    <h3>Set aside</h3>
                    <p className="mm-lead">Doubles and photos that may not print well. Tap one to use it anyway.</p>
                    <div className="mm-grid">
                      {setAside.map((p) => (
                        <button type="button" key={p.id} className="mm-photo aside" onClick={() => tryUse(p.id)}>
                          <img src={p.thumb} alt={p.name} loading="lazy" decoding="async" />
                          <span className="mm-issue">{ISSUES[p.issue]}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {step === "preview" && draft && (
          <div className="mm-wide">
            <h2>{mix ? "Your own design" : "Here is your magazine"}</h2>
            <p className="mm-lead">
              {mix && `Made from the ${likes.length} designs you liked. `}Shuffle anything until you love it. You can still edit every photo and word afterwards.
              {draft.empty > 0 && ` ${plural(draft.empty, "spot")} still ${draft.empty === 1 ? "needs" : "need"} a photo.`}
            </p>
            <div className="mm-shuffles" role="group" aria-label="Shuffle">
              <button type="button" className="mm-secondary strong" disabled={busy} onClick={surprise}>Surprise me</button>
              <button type="button" className="mm-secondary" disabled={busy} onClick={shufflePhotos}>Photos</button>
              <button type="button" className="mm-secondary" disabled={busy} onClick={shuffleLayout}>Layout</button>
              {mix && <button type="button" className="mm-secondary" disabled={busy} onClick={shufflePages}>Mix of designs</button>}
              <button type="button" className="mm-secondary" disabled={busy} onClick={shuffleLook}>Colours & fonts</button>
              <button type="button" className="mm-secondary" disabled={busy || coverIsKept || library.length < 2} onClick={changeCover}>Cover</button>
              {draft.look && <button type="button" className="mm-link" disabled={busy} onClick={originalLook}>{mix ? "Use each design's own colours" : "Use the template's own colours"}</button>}
            </div>
            <div className={busy ? "mm-busy" : ""}>
              <PageGrid count={pageCount} stageWidth={stageWidth} stageHeight={stageHeight} renderPage={previewPage} />
            </div>
          </div>
        )}

        {step === "placing" && draft && (
          <div className="mm-empty">
            {failed.length === 0 ? (
              <>
                <h2>Printing-size photos going in</h2>
                <p className="mm-lead" aria-live="polite">{placed} of {draft.placements.length} placed. Please keep this page open.</p>
                <div className="mm-bar"><i style={{ width: `${(placed / draft.placements.length) * 100}%` }} /></div>
              </>
            ) : (
              <>
                <h2>{plural(failed.length, "photo")} did not upload</h2>
                <p className="mm-lead">Check your connection and try again. The rest are already in your magazine.</p>
                <button type="button" className="mm-primary" onClick={() => upload(failed)}>Try again</button>
                <button type="button" className="mm-link" onClick={() => { setStep("photos"); onClose(); }}>Continue without them</button>
              </>
            )}
          </div>
        )}
        {notice && <p className="mm-warn" role="alert">{notice}</p>}
      </div>

      {step === "brief" && (
        <div className="mm-foot">
          <button type="button" className="mm-primary" onClick={() => { warmUpFaceFinder(); setStep("extras"); }}>Next</button>
        </div>
      )}
      {step === "extras" && (
        <div className="mm-foot">
          <button type="button" className="mm-link" disabled={uploading} onClick={() => setStep("brief")}>Back</button>
          <button type="button" className="mm-primary" disabled={uploading || scan.on === null || hasBadLink(scan)} onClick={() => setStep("photos")}>Next: photos</button>
        </div>
      )}
      {step === "photos" && (
        <div className="mm-foot">
          <button type="button" className="mm-link" onClick={() => setStep("extras")}>Back</button>
          {picked.length > 0 ? (
            <button type="button" className="mm-primary" disabled={busy || !!progress} onClick={useMine}>
              {busy ? "Designing…" : `Use my ${plural(picked.length, "photo")}`}
            </button>
          ) : (
            <button type="button" className="mm-primary" disabled={busy || !!progress || usable.length === 0 || roomFor === 0} onClick={randomise}>
              {busy ? "Designing…" : "Randomise for me"}
            </button>
          )}
        </div>
      )}
      {step === "preview" && (
        <div className="mm-foot">
          <button type="button" className="mm-link" onClick={() => setStep("photos")}>Back</button>
          <button type="button" className="mm-secondary" disabled={busy} onClick={() => setShowBook(true)}>Open in 3D</button>
          <button type="button" className="mm-primary" disabled={busy} onClick={applyMagazine}>Use this magazine</button>
        </div>
      )}
    </div>
  );
}
