import { useEffect, useRef, useState } from "react";
import { pickFile } from "../utils/pickFile";
import { uploadPhotoToStorage } from "./EditorComponents";
import { MoodPicker } from "./BriefFields";
import DesignMixer from "./DesignMixer";
import MakerExtras from "./MakerExtras";
import BookReveal from "./BookReveal";
import { analysePhoto, cropPhoto, markDuplicates, warmUpFaceFinder } from "../magazine/photoAnalysis";
import { buildMagazine, choosePhotos, collectSlots, cropFor, maxPhotos } from "../magazine/layout";
import { DESIGN_KEY, NFC_PAGE, getDesign } from "../magazine/design";
import { CloseButton } from "../design/SiteNav";
import { getIssue, setIssue } from "../design/issue";
import { occOf } from "../design/looks";
import { EMPTY_BRIEF, getOccasion } from "../magazine/brief";
import { mixLooks, pickLook, styleMagazine } from "../magazine/looks";
import { canMix, getMixTemplate, makeMix, MAX_LIKES, mixDefaults, mixOverrides, resolveTemplate } from "../magazine/mix";
import { hasBadLink, isScanOn, readScan, scanDesign, scanFields, scanValues, scanWords } from "../magazine/scan";
import { decorColors } from "../magazine/decor";
import { loadSetups, useTemplateSetups } from "../hooks/useTemplateSetups";
import { writeWords } from "../magazine/words";
import { getFriendPhoto } from "../firebase/friends";
import "./MagazineMaker.css";

const MAX_BATCH = 150;
const SHUFFLE = 0.45;
const ISSUES = { blurry: "Blurry", duplicate: "Double", dark: "Too dark", small: "Too small" };
const GENERATED_STYLES = ["fontFamily", "color", "fontSize", "textAlign", "fontStyle"];

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const sameFile = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

async function downloadPhoto(draftId, { friendId, name }) {
  const { photo } = await getFriendPhoto({ draftId, id: friendId });
  return new File([Uint8Array.from(atob(photo), (c) => c.charCodeAt(0))], name, { type: "image/jpeg" });
}

// A page at full size, scaled to whatever width its box has.
function ScaledPage({ stageWidth, stageHeight, className = "", children, ...rest }) {
  const box = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(() => setWidth(box.current?.clientWidth || 0));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className={`mm-page ${className}`} ref={box} {...rest} style={{ aspectRatio: `${stageWidth} / ${stageHeight}`, ...rest.style }}>
      {width > 0 && (
        <div className="mm-page-inner mc-sheetpage" style={{ width: stageWidth, height: stageHeight, transform: `scale(${width / stageWidth})` }}>
          {children}
        </div>
      )}
    </div>
  );
}

const NO_LOOK = { colors: {}, styles: {} };

// The magazine as it stands while the questions are answered: their words, their
// photos and the chosen mood, on the page that the current answer lands on.
function useBriefPreview({ on, Template, mix, category, nfc, overrides, brief, question, current, photos, defaultPhotos, textValues, defaultTextValues, textStyles }) {
  const [mood, setMood] = useState(NO_LOOK);
  const [own, setOwn] = useState([]);

  useEffect(() => {
    if (!on) return;
    let live = true;
    const timer = setTimeout(async () => {
      const next = await styleMagazine({ Template, look: current.presetId ? current.look : pickLook(brief.mood), layout: current, textValues, words: {}, lockedText: new Set() }).catch(() => NO_LOOK);
      if (live) setMood(next);
    }, 60);
    return () => { live = false; clearTimeout(timer); };
  }, [on, brief.mood, Template]);

  useEffect(() => {
    if (!on) return;
    let live = true;
    const urls = [];
    Promise.all(getIssue().shots.map((c) => new Promise((done) => c.toBlob((b) => {
      const url = b && URL.createObjectURL(b);
      if (url) urls.push(url);
      done(url);
    }, "image/jpeg", 0.8)))).then((list) => live && setOwn(list.filter(Boolean)));
    return () => { live = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [on]);

  const wordsFor = (b) => writeWords(Template, category, b);
  const words = wordsFor(brief);
  const untouched = (k) => textValues[k] === undefined || textValues[k] === defaultTextValues[k] || textValues[k] === current.words?.[k];
  const mine = Object.fromEntries(Object.entries(words).filter(([k]) => untouched(k)));

  const pages = Template.PAGES || [];
  const pageOf = (test) => pages.findIndex((els, i) => i !== NFC_PAGE && els.some((el) => test(el.key)));
  let focus = 0;
  if (question.id === "mood") focus = pageOf((k) => mood.colors[k]);
  else if (question.id !== "names" && question.id !== "likes") {
    const before = wordsFor(question.id === "place" ? { ...brief, place: "", date: "" } : { ...brief, answers: { ...brief.answers, [question.id]: "" } });
    focus = pageOf((k) => mine[k] !== undefined && mine[k] !== before[k]);
  }
  if (focus < 0) focus = 0;

  const view = { photos: { ...photos }, textValues: { ...textValues, ...mine }, textStyles: { ...textStyles } };
  // Designs without sample photos borrow a few from the occasion.
  const occ = occOf(category);
  const samples = [`/site/issues/${occ}/bg.webp`, ...(occ === "wedding" ? [0, 1, 2, 3].map((n) => `/site/friends/${n}.webp`) : occ === "birthday" ? [4, 7, 1, 9, 5].map((n) => `/site/sort/${String(n).padStart(2, "0")}.webp`) : [])];
  const fill = own.length ? own : samples;
  collectSlots(Template, nfc, current, overrides)
    .filter((s) => !photos[s.key] || (own.length && photos[s.key] === defaultPhotos[s.key]))
    .sort((a, b) => !!b.cover - !!a.cover)
    .forEach((s, i) => { view.photos[s.key] = fill[i % fill.length]; });
  Object.entries(mood.styles).forEach(([k, st]) => { view.textStyles[k] = { ...view.textStyles[k], ...st }; });
  view.textStyles[DESIGN_KEY] = { ...current, mix, colors: mood.colors };
  const last = pages.length - 1;
  return { view, fan: [focus, focus + 1, focus + 2].map((i) => (i > last ? i - last : i)) };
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
  const [revealed, setRevealed] = useState(false);
  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [failed, setFailed] = useState([]);

  const questions = [
    { id: "names", title: "Who is it for?" },
    // A studio design comes with its own colours.
    ...(current.presetId ? [] : [{ id: "mood", title: "What should it feel like?" }]),
    { id: "place", title: "When and where was it?" },
    ...occasion.ask.map((q) => ({ ...q, title: q.label })),
    { id: "message", title: "One thing you want to say to them" },
    // Designs already picked on the designs page are not asked for again.
    ...(canMix(Number(templateId)) && !current.presetId && !(initialBrief?.likes?.length > 1) ? [{ id: "likes", title: "Like more than one design?" }] : []),
  ];
  // Answers given on the designs page are not asked for again.
  const [at, setAt] = useState(initialBrief?.names ? (initialBrief.mood && !current.presetId ? 2 : 1) : 0);
  const question = questions[Math.min(at, questions.length - 1)];

  const libraryRef = useRef([]);
  const previewUrls = useRef([]);
  const bodyRef = useRef(null);
  const looksRef = useRef({ likes: "", looks: null });

  useEffect(() => () => {
    libraryRef.current.forEach((p) => URL.revokeObjectURL(p.thumb));
    previewUrls.current.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  useEffect(() => { bodyRef.current?.scrollTo(0, 0); }, [step, at]);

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
  const { view: briefView, fan } = useBriefPreview({
    on: open && step === "brief", Template, mix, category, nfc, overrides, brief, question, current,
    photos, defaultPhotos, textValues, defaultTextValues, textStyles,
  });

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
    if (current.presetId && !previous) return current.look;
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
        const file = files[i] instanceof File ? files[i] : await downloadPhoto(draftId, files[i]);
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
    addBatch(friendsLeft.map((f) => ({ friendId: f.id, name: `a photo from ${f.name}` })));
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
        // What makes a studio design its own goes along through every shuffle.
        ...(current.presetId && {
          presetId: current.presetId, name: current.name, category: current.category, look: look || current.look,
          ...(current.decor && { decor: { ...current.decor, colors: decorColors(look || current.look) } }),
        }),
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
      setRound((n) => n + 1);
      // The first result opens as a real magazine; after that they shuffle.
      if (!revealed) { setRevealed(true); setShowBook(true); }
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
  const originalLook = () => compose({ ...draft, look: current.presetId ? current.look : null });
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

  const answered = question.id === "names" ? brief.names : question.id === "mood" ? brief.mood : question.id === "place" ? brief.place || brief.date : brief.answers[question.id];
  const leaveQuestions = () => {
    warmUpFaceFinder();
    if (brief.names) setIssue({ name: brief.names });
    setStep("extras");
  };
  const startPhotos = () => {
    setStep("photos");
    // Photos they already added on the homepage or the designs page.
    const waiting = getIssue().files.filter((f) => !libraryRef.current.some((p) => sameFile(p.file, f)));
    if (waiting.length && !libraryRef.current.length) addBatch(waiting);
  };
  const next = (e) => {
    e?.preventDefault();
    if (at < questions.length - 1) setAt(at + 1); else leaveQuestions();
  };
  const back = () => {
    if (step === "preview") setStep("photos");
    else if (step === "photos") setStep("extras");
    else if (step === "extras") setStep("brief");
    else setAt(at - 1);
  };

  if (showBook && draft) {
    return (
      <BookReveal
        title={brief.names || templateName} pageCount={pageCount} stageWidth={stageWidth} stageHeight={stageHeight}
        renderPage={previewPage} onClose={() => setShowBook(false)} closeLabel="Shuffle it"
        primaryLabel="Use this magazine" onPrimary={() => { setShowBook(false); applyMagazine(); }}
      />
    );
  }

  const stages = ["brief", "extras", "photos", "preview"];
  const stageAt = stages.indexOf(step);

  return (
    <div className="mc mm-root" role="dialog" aria-modal="true" aria-label="Design it for me">
      <div className="mm-top">
        <ol className="mm-stages" aria-label="Steps">
          {["Questions", "Tag and codes", "Photos", "Your magazine"].map((label, i) => (
            <li key={label} aria-current={i === stageAt || (step === "placing" && i === 3) ? "step" : undefined}>
              <span>{label}</span>
              <i><b style={{ transform: `scaleX(${step === "placing" || i < stageAt ? 1 : i > stageAt ? 0 : i === 0 ? (at + 1) / questions.length : 1})` }} /></i>
            </li>
          ))}
        </ol>
        {step !== "placing" && <CloseButton onClick={onClose} />}
      </div>

      <div className="mm-body" ref={bodyRef}>
        {step === "brief" && (
          <div className="mm-ask">
            <div className="mm-fan" aria-hidden="true">
              {fan.map((page, i) => (
                <ScaledPage key={`${i}-${page}`} className={`mm-leaf l${i}`} stageWidth={stageWidth} stageHeight={stageHeight}>
                  {renderPage(page, briefView)}
                </ScaledPage>
              ))}
            </div>
            <form className="mm-question" key={question.id} onSubmit={next} id="mm-form">
              <h2 className="mc-h" id="mm-q">{question.title}</h2>
              {question.id === "names" && (
                <input className="mm-bigname" aria-labelledby="mm-q" value={brief.names} maxLength={40} placeholder="Thabo & Lerato" autoComplete="off"
                  onChange={(e) => setBrief((b) => ({ ...b, names: e.target.value }))} />
              )}
              {question.id === "mood" && <MoodPicker value={brief.mood} onChange={(mood) => setBrief((b) => ({ ...b, mood }))} />}
              {question.id === "place" && (
                <div className="mm-two">
                  <label className="mm-field">
                    <span className="mm-label">Month</span>
                    <input className="mm-input" type="month" value={brief.date} placeholder="2026-12" onChange={(e) => setBrief((b) => ({ ...b, date: e.target.value }))} />
                  </label>
                  <label className="mm-field">
                    <span className="mm-label">Place</span>
                    <input className="mm-input" value={brief.place} maxLength={40} placeholder="Cape Town" onChange={(e) => setBrief((b) => ({ ...b, place: e.target.value }))} />
                  </label>
                </div>
              )}
              {question.id === "likes" && <DesignMixer baseId={Number(templateId)} category={category} value={likes} onChange={chooseLikes} />}
              {!["names", "mood", "place", "likes"].includes(question.id) && (
                <>
                  {question.chips && (
                    <div className="mm-chips">
                      {question.chips.map((c) => (
                        <button type="button" key={c} className={`mm-chip ${brief.answers[question.id] === c ? "on" : ""}`} aria-pressed={brief.answers[question.id] === c}
                          onClick={() => setAnswer(question.id, brief.answers[question.id] === c ? "" : c)}>{c}</button>
                      ))}
                    </div>
                  )}
                  <input id={`mm-${question.id}`} aria-labelledby="mm-q" className={question.number ? "mm-bigname" : "mm-input"} value={brief.answers[question.id] || ""} maxLength={question.number ? 3 : 140}
                    inputMode={question.number ? "numeric" : undefined} placeholder={question.placeholder || (question.number ? "21" : question.chips ? "Or write your own" : "")} autoComplete="off"
                    onChange={(e) => setAnswer(question.id, question.number ? e.target.value.replace(/\D/g, "") : e.target.value)} />
                </>
              )}
            </form>
          </div>
        )}

        {step === "extras" && (
          <div className="mm-narrow"><MakerExtras value={scan} onChange={setScan} draftId={draftId} onBusy={setUploading} /></div>
        )}

        {step === "photos" && (
          <div className="mm-wide">
            {library.length === 0 && !progress ? (
              <div className="mm-empty">
                <button type="button" className="mm-drop" onClick={addPhotos} aria-label="Choose photos">
                  <i /><i /><i /><span>+</span>
                </button>
                <h2 className="mc-h">Now the <em>photos</em></h2>
                <p className="mm-lead">
                  There is room for {plural(roomFor, "photo")}. Add more than that, blurry ones and all. We will find the best.
                </p>
                <div className="mm-chips">
                  <button type="button" className="mm-primary" onClick={addPhotos}>Choose photos</button>
                  {friendsLeft.length > 0 && <button type="button" className="mm-secondary" onClick={addFriendPhotos}>Add {plural(friendsLeft.length, "photo")} from friends</button>}
                </div>
                <p className="mm-note">They are sorted on this device. Only the ones you use are uploaded.</p>
              </div>
            ) : (
              <>
                <div className="mm-photos-head">
                  <div>
                    <h2 className="mc-h" aria-live="polite">{progress ? `Sorting ${progress.done} of ${progress.total}` : `${plural(usable.length, "photo")} ready`}</h2>
                    <p className="mm-lead">
                      {progress ? "Looking for faces, doubles and blur." : "Tap photos to choose them yourself, starting with the cover. Or let us pick."}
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
                    const place = picked.indexOf(p.id);
                    return (
                      <button type="button" key={p.id} className={`mm-photo ${place >= 0 ? "on" : ""}`} aria-pressed={place >= 0} disabled={!!progress || (place < 0 && picked.length >= pickLimit)} onClick={() => togglePick(p.id)}>
                        <img src={p.thumb} alt={p.name} loading="lazy" decoding="async" />
                        {place >= 0 && <span className="mm-order">{place === 0 && !coverIsKept ? "Cover" : place + 1}</span>}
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
            <h2 className="mc-h">{mix ? <>A design of your <em>own</em></> : <>Shuffle until you <em>love</em> it</>}</h2>
            <p className="mm-lead">
              {mix && `Made from the ${likes.length} designs you liked. Shuffle until you love it. `}You can still change every photo and word afterwards.
              {draft.empty > 0 && ` ${plural(draft.empty, "spot")} still ${draft.empty === 1 ? "needs" : "need"} a photo.`}
            </p>
            <div className="mm-shuffles" role="group" aria-label="Shuffle">
              <button type="button" className="mm-secondary strong" disabled={busy} onClick={surprise}>Surprise me</button>
              <button type="button" className="mm-secondary" disabled={busy} onClick={shufflePhotos}>Photos</button>
              <button type="button" className="mm-secondary" disabled={busy} onClick={shuffleLayout}>Layout</button>
              {mix && <button type="button" className="mm-secondary" disabled={busy} onClick={shufflePages}>Mix of designs</button>}
              <button type="button" className="mm-secondary" disabled={busy} onClick={shuffleLook}>Colours & fonts</button>
              <button type="button" className="mm-secondary" disabled={busy || coverIsKept || library.length < 2} onClick={changeCover}>Cover</button>
              {draft.look && draft.look !== current.look && <button type="button" className="mm-link" disabled={busy} onClick={originalLook}>{mix && !current.presetId ? "Use each design's own colours" : "Use the design's own colours"}</button>}
            </div>
            <div className={`mm-pages ${busy ? "mm-busy" : ""}`}>
              {Array.from({ length: pageCount }).map((_, i) => (
                <ScaledPage key={`${round}-${i}`} style={{ animationDelay: `${i * 35}ms` }} stageWidth={stageWidth} stageHeight={stageHeight}>{previewPage(i)}</ScaledPage>
              ))}
            </div>
          </div>
        )}

        {step === "placing" && draft && (
          <div className="mm-empty">
            <div className="mm-print" style={{ "--done": draft.placements.length ? placed / draft.placements.length : 1 }}>
              <ScaledPage stageWidth={stageWidth} stageHeight={stageHeight}>{previewPage(0)}</ScaledPage>
              <ScaledPage className="mm-ink" stageWidth={stageWidth} stageHeight={stageHeight}>{previewPage(0)}</ScaledPage>
            </div>
            {failed.length === 0 ? (
              <>
                <h2 className="mc-h">Putting in the full-size photos</h2>
                <p className="mm-lead" aria-live="polite">{placed} of {draft.placements.length} in. Please keep this page open.</p>
              </>
            ) : (
              <>
                <h2 className="mc-h">{plural(failed.length, "photo")} did not upload</h2>
                <p className="mm-lead">Check your connection and try again. The rest are already in your magazine.</p>
                <button type="button" className="mm-primary" onClick={() => upload(failed)}>Try again</button>
                <button type="button" className="mm-link" onClick={() => { setStep("photos"); onClose(); }}>Continue without them</button>
              </>
            )}
          </div>
        )}
        {notice && <p className="mm-warn" role="alert">{notice}</p>}
      </div>

      {step !== "placing" && (
        <div className="mm-foot">
          {(step !== "brief" || at > 0) && <button type="button" className="mm-link" disabled={uploading} onClick={back}>Back</button>}
          {step === "brief" && (
            <>
              {at < questions.length - 1 && at > 0 && <button type="button" className="mm-link" onClick={leaveQuestions}>Skip the rest</button>}
              <button type="submit" form="mm-form" className="mm-primary">{question.id === "likes" ? (mix ? `Mix these ${likes.length}` : "Keep my design") : answered ? "Next" : "Skip this one"}</button>
            </>
          )}
          {step === "extras" && <button type="button" className="mm-primary" disabled={uploading || scan.on === null || hasBadLink(scan)} onClick={startPhotos}>Add photos</button>}
          {step === "photos" && (picked.length > 0 ? (
            <button type="button" className="mm-primary" disabled={busy || !!progress} onClick={useMine}>
              {busy ? "Designing…" : `Use my ${plural(picked.length, "photo")}`}
            </button>
          ) : (
            <button type="button" className="mm-primary" disabled={busy || !!progress || usable.length === 0 || roomFor === 0} onClick={randomise}>
              {busy ? "Designing…" : "Design it for me"}
            </button>
          ))}
          {step === "preview" && (
            <>
              <button type="button" className="mm-secondary" disabled={busy} onClick={() => setShowBook(true)}>In 3D</button>
              <button type="button" className="mm-primary" disabled={busy} onClick={applyMagazine}>Use this magazine</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
