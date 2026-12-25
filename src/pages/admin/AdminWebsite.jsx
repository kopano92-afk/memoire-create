import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, Eye, EyeOff, HelpCircle, Megaphone, Plus, Search, Star, Trash2, Video, X, LayoutList } from "lucide-react";
import AdminNavBar from "../../components/AdminNavBar";
import PhotoDrop from "../../components/PhotoDrop";
import { DEFAULT_FAQS, isTop } from "../../data/faqs";
import { loadSite, saveSite, SiteDraft, wordsOf } from "../../data/site";
import { EVERYWHERE, LABELS, PAGES, WORDS } from "../../data/siteWords";
import { pickFile } from "../../utils/pickFile";
import { MAX_VIDEO_MB, uploadVideo, VIDEO_TYPES } from "../../utils/uploadVideo";
import LandingPage from "../LandingPage";
import TemplateSelection from "../TemplateSelection";
import PrintedGallery from "../PrintedGallery";
import Faq from "../Faq";
import "./website.css";

const VIEWS = { home: LandingPage, designs: TemplateSelection, gallery: PrintedGallery, faq: Faq };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const canBeGold = (key) => /title|dp\.choose$|faqpage\.more/.test(key);
// What sits outside this page but belongs to a section.
const MORE = {
  tap: ["/admin/homepage", "Choose the magazine that plays"], designs: ["/admin/designs", "Make new designs"],
  pricing: ["/admin/pricing", "Change the prices"], reviews: ["/admin/reviews", "Choose the reviews"], gallery: ["/admin/gallery", "Add gallery photos"],
};

// Changes that are not saved yet stay here while you visit another admin page.
let kept = {};

const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
// Brings something in the page into the part the panel does not cover.
function show(el) {
  if (!el) return;
  const free = window.innerWidth < 900 ? window.innerHeight * 0.4 : window.innerHeight - 70;
  const box = el.getBoundingClientRect();
  window.scrollTo({ top: Math.max(0, window.scrollY + box.top - Math.max(70, (free - box.height) / 2)), behavior: smooth() });
}

function WordPanel({ k, site, setWord }) {
  const area = useRef(null);
  const text = wordsOf(site, k);
  const gold = () => {
    const { selectionStart: a, selectionEnd: b } = area.current;
    const plain = text.replace(/\*/g, "");
    // Nothing marked: the last word, the way our own headings do it.
    const [from, to] = a === b ? [plain.lastIndexOf(" ", plain.length - 2) + 1, plain.length] : [text.slice(0, a).replace(/\*/g, "").length, text.slice(0, b).replace(/\*/g, "").length];
    setWord(k, `${plain.slice(0, from)}*${plain.slice(from, to).trim()}*${plain.slice(to)}`);
  };
  return (
    <>
      <textarea ref={area} key={k} className="mc-input" rows={text.length > 70 ? 6 : 3} value={text} aria-label={LABELS[k]} autoFocus={window.innerWidth >= 900} onChange={(e) => setWord(k, e.target.value)} />
      <div className="se-row">
        {canBeGold(k) && <button type="button" className="mc-chip" onMouseDown={(e) => e.preventDefault()} onClick={gold}>Make it gold</button>}
        {text !== WORDS[k] && <button type="button" className="mc-link" onClick={() => setWord(k, WORDS[k])}>Use the original words</button>}
      </div>
      {canBeGold(k) && <p className="mc-small">Mark a word and press “Make it gold”. It gets *stars* around it here, and gold letters on the website.</p>}
      {/\{\w+\}/.test(WORDS[k]) && <p className="mc-small">Leave {WORDS[k].match(/\{\w+\}/)[0]} as it is. The website puts the right number there.</p>}
    </>
  );
}

function PicturePanel({ k, site, set }) {
  const own = site.pictures[k];
  const change = (url) => set("pictures", (was) => { const next = { ...was, [k]: url }; if (!url) delete next[k]; return next; });
  return (
    <>
      {own && <img className="se-pic" src={own} alt="" />}
      <PhotoDrop key={k} folder="website" max={1200} title={own ? "Change the picture" : "Put your own picture here"} onUploaded={change} />
      {own && <button type="button" className="mc-link" onClick={() => change(null)}>Use the original picture</button>}
    </>
  );
}

function FilmPanel({ site, set }) {
  const [progress, setProgress] = useState(null);
  const [problem, setProblem] = useState("");
  const upload = () => pickFile({
    accept: VIDEO_TYPES.join(),
    onFiles: async ([file]) => {
      if (!file) return;
      setProblem("");
      setProgress(0);
      try {
        const url = await uploadVideo(file, setProgress);
        set("film", () => ({ url, name: file.name }));
      } catch (err) {
        setProblem(err.message);
      } finally {
        setProgress(null);
      }
    },
  });
  return (
    <>
      <p>{site.film ? `Playing now: ${site.film.name}` : "Playing now: the film that came with the website."}</p>
      <button type="button" className="mc-btn small" disabled={progress !== null} onClick={upload}>{progress !== null ? `Uploading ${progress}%` : "Upload my own film"}</button>
      {problem && <p role="alert" className="mc-bad">{problem}</p>}
      <p className="mc-small">MP4 works best, up to {MAX_VIDEO_MB} MB. Under 10 MB opens fastest. It plays by itself, without sound, over and over.</p>
      {site.film && <button type="button" className="mc-link" onClick={() => set("film", () => null)}>Use the original film</button>}
    </>
  );
}

function NoticePanel({ site, set }) {
  const notice = site.notice || { on: false, text: "", link: "" };
  const change = (patch) => set("notice", () => ({ ...notice, ...patch }));
  const badLink = notice.link && !/^(https?:\/\/|\/(?!\/))/.test(notice.link);
  return (
    <>
      <p>A line at the very top of the website, for a special, a holiday or a printing delay.</p>
      <label className="mc-opt"><input type="checkbox" checked={notice.on} onChange={(e) => change({ on: e.target.checked })} /><b>Show it on the website</b></label>
      <label className="mc-field"><span className="mc-label">What should it say?</span>
        <input className="mc-input" value={notice.text} maxLength={140} placeholder="Order by 10 December to have it for Christmas" onChange={(e) => change({ text: e.target.value, on: notice.on || !!e.target.value })} /></label>
      <label className="mc-field"><span className="mc-label">Open a page when tapped (optional)</span>
        <input className="mc-input" value={notice.link} placeholder="/templates" aria-invalid={!!badLink} onChange={(e) => change({ link: e.target.value.trim() })} /></label>
      {badLink && <p role="alert" className="mc-bad">Start the link with / for your own website, or with https:// for another one.</p>}
    </>
  );
}

function QuestionsPanel({ site, set }) {
  const groups = useMemo(() => site.faqs || DEFAULT_FAQS.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, top: isTop(i.q) })) })), [site.faqs]);
  const [open, setOpen] = useState(null);
  const put = (next) => set("faqs", () => next);
  const group = (g, patch) => put(groups.map((x, i) => (i === g ? { ...x, ...patch } : x)));
  const item = (g, n, patch) => group(g, { items: groups[g].items.map((x, i) => (i === n ? { ...x, ...patch } : x)) });
  const move = (list, i, by) => { const next = [...list]; [next[i], next[i + by]] = [next[i + by], next[i]]; return next; };
  const stars = groups.flatMap((g) => g.items).filter((i) => i.top).length;
  return (
    <>
      <p>The star puts a question on the homepage too. {stars > 7 ? `Only the first 7 of your ${stars} stars fit there.` : `${stars} of 7 picked.`}</p>
      <p className="mc-small">{"Write {pages} or {prices} in an answer and the website fills in your current ones."} The AI helper in the chat has its own answers, so it won’t learn from changes here.</p>
      {groups.map((g, gi) => (
        <section key={gi} className="se-group">
          <input className="mc-input" aria-label="Name of this group" value={g.category} onChange={(e) => group(gi, { category: e.target.value })} />
          <ul>
            {g.items.map((i, n) => {
              const id = `${gi}.${n}`;
              return (
                <li key={n}>
                  <div className="se-q">
                    <button type="button" aria-pressed={!!i.top} aria-label={i.top ? "Take off the homepage" : "Show on the homepage"} onClick={() => item(gi, n, { top: !i.top })}><Star size={18} fill={i.top ? "currentColor" : "none"} /></button>
                    <button type="button" className="se-open" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}>{i.q || "New question"}</button>
                  </div>
                  {open === id && (
                    <div className="se-edit">
                      <input className="mc-input" aria-label="Question" placeholder="Question" value={i.q} onChange={(e) => item(gi, n, { q: e.target.value })} />
                      <textarea className="mc-input" aria-label="Answer" placeholder="Answer" rows={5} value={i.a} onChange={(e) => item(gi, n, { a: e.target.value })} />
                      <div className="se-row">
                        <button type="button" className="mc-round" aria-label="Move up" disabled={n === 0} onClick={() => { group(gi, { items: move(g.items, n, -1) }); setOpen(`${gi}.${n - 1}`); }}><ArrowUp size={18} /></button>
                        <button type="button" className="mc-round" aria-label="Move down" disabled={n === g.items.length - 1} onClick={() => { group(gi, { items: move(g.items, n, 1) }); setOpen(`${gi}.${n + 1}`); }}><ArrowDown size={18} /></button>
                        <button type="button" className="mc-round" aria-label="Remove this question" onClick={() => { group(gi, { items: g.items.filter((_, x) => x !== n) }); setOpen(null); }}><Trash2 size={18} /></button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="se-row">
            <button type="button" className="mc-chip" onClick={() => { group(gi, { items: [...g.items, { q: "", a: "", top: false }] }); setOpen(`${gi}.${g.items.length}`); }}><Plus size={15} /> Add a question</button>
            {!g.items.length && <button type="button" className="mc-link" onClick={() => put(groups.filter((_, x) => x !== gi))}>Remove this group</button>}
          </div>
        </section>
      ))}
      <div className="se-row">
        <button type="button" className="mc-btn line small" onClick={() => put([...groups, { category: "New group", items: [] }])}>Add a group</button>
        {site.faqs && <button type="button" className="mc-link" onClick={() => put(null)}>Use the original questions</button>}
      </div>
    </>
  );
}

function SectionsPanel({ page, site, set, go }) {
  return (
    <ul className="se-sections">
      {page.sections.map((s) => {
        const off = !!site.hidden[s.id];
        return (
          <li key={s.id} className={off ? "off" : ""}>
            <button type="button" className="se-open" disabled={off} onClick={() => go(s.words[0][0])}>{s.label}</button>
            {!s.fixed && (
              <button type="button" className="mc-round" aria-label={`${off ? "Show" : "Hide"} ${s.label}`} aria-pressed={!off}
                onClick={() => set("hidden", (was) => { const next = { ...was, [s.id]: true }; if (off) delete next[s.id]; return next; })}>
                {off ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            )}
            {MORE[s.id] && <Link className="mc-link" to={MORE[s.id][0]}>{MORE[s.id][1]}</Link>}
          </li>
        );
      })}
    </ul>
  );
}

function FindPanel({ site, open }) {
  const [text, setText] = useState("");
  const find = text.trim().toLowerCase();
  const all = [...PAGES.flatMap((p) => p.sections.flatMap((s) => s.words.map(([k, label]) => ({ k, label, where: `${p.label}, ${s.label}`, page: p.id })))), ...EVERYWHERE.map(([k, label]) => ({ k, label, where: "Every page", page: null }))];
  const hits = all.filter((w) => !find || `${w.label} ${w.where} ${wordsOf(site, w.k)}`.replace(/\*/g, "").toLowerCase().includes(find));
  return (
    <>
      <input className="mc-input" type="search" value={text} placeholder="Type any words from the website" aria-label="Find words" onChange={(e) => setText(e.target.value)} />
      <ul className="se-found">
        {hits.map((w) => <li key={w.k}><button type="button" onClick={() => open(w)}><b>{wordsOf(site, w.k).replace(/\*/g, "") || "(empty)"}</b><small>{w.where}: {w.label}</small></button></li>)}
        {!hits.length && <li>Nothing found. Prices, terms and design names have their own pages in the menu.</li>}
      </ul>
    </>
  );
}

const TITLES = { sections: "Parts of this page", find: "Find words", film: "Opening film", notice: "Announcement", faqs: "Questions and answers", pic: "Picture" };

export default function AdminWebsite() {
  const [saved, setSaved] = useState(null);
  const [changes, setChanges] = useState(kept);
  const [pageId, setPageId] = useState("home");
  const [panel, setPanel] = useState(() => (new URLSearchParams(window.location.search).get("open") === "notice" ? { type: "notice" } : null)); // { type, k }
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState(null); // { text, bad }
  const frame = useRef(null);
  const page = PAGES.find((p) => p.id === pageId);
  const View = VIEWS[pageId];

  useEffect(() => {
    let on = true;
    loadSite().then((site) => on && setSaved(site)).catch((err) => {
      console.error("Failed to load the website:", err);
      if (on) setNote({ bad: true, text: "Could not load the website. Refresh this page before you change anything." });
    });
    return () => { on = false; };
  }, []);

  const site = useMemo(() => saved && { ...saved, ...changes }, [saved, changes]);
  const dirty = Object.keys(changes).length > 0;
  useEffect(() => { kept = changes; }, [changes]);
  useEffect(() => {
    if (!dirty) return;
    const ask = (e) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [dirty]);

  const set = useCallback((part, change) => {
    setNote(null);
    setChanges((was) => {
      const next = { ...was, [part]: change(was[part] !== undefined ? was[part] : saved[part]) };
      if (same(next[part], saved[part])) delete next[part];
      return next;
    });
  }, [saved]);
  const setWord = (k, text) => set("words", (was) => { const next = { ...was, [k]: text }; if (text === WORDS[k]) delete next[k]; return next; });

  // Shows which words or picture the panel is changing.
  const key = panel?.k;
  useEffect(() => {
    if (!key) return;
    const mark = frame.current?.querySelector(`[data-edit="${key}"], [data-pic="${key}"]`);
    mark?.setAttribute("data-on", "");
    return () => mark?.removeAttribute("data-on");
  }, [key, pageId, site]);
  const at = (k) => frame.current?.querySelector(`[data-edit="${k}"], [data-pic="${k}"]`);
  const choose = (next) => { setPanel(next); if (next.k) setTimeout(() => show(at(next.k)), 60); };

  // The page underneath is the real one, so its own buttons and links are held back.
  const onClick = (e) => {
    const t = e.target;
    const button = t.closest("a, button");
    const spot = t.closest("[data-edit], [data-pic]") || button?.querySelector("[data-edit]");
    const free = !spot && t.closest(".lf-bar, .lp-occ, .dp-tabs, .mc-menu, dialog") && !t.closest("a, dialog .mc-btn");
    if (free) return;
    if (spot || button || t.closest("video, summary, .mc-notice")) { e.preventDefault(); e.stopPropagation(); }
    if (spot) choose({ type: spot.dataset.edit ? "word" : "pic", k: spot.dataset.edit || spot.dataset.pic });
    else if (t.closest(".mc-qa")) setPanel({ type: "faqs" });
    else if (t.closest(".mc-notice")) setPanel({ type: "notice" });
    else if (t.matches("video[data-film]") || t.closest(".lf-in")) setPanel({ type: "film" });
  };

  const save = async () => {
    setSaving(true);
    try {
      await saveSite(changes);
      setSaved(site);
      setChanges({});
      setNote({ text: "Saved. It is on the website now." });
    } catch (err) {
      console.error("Failed to save the website:", err);
      setNote({ bad: true, text: err.code === "permission-denied" ? "The database did not allow this change. Your account needs the owner or templates role." : "Could not save. Check your internet and try again." });
    } finally {
      setSaving(false);
    }
  };

  const tools = [["sections", LayoutList, "Parts"], ["film", Video, "Film"], ["notice", Megaphone, "Announcement"], ["faqs", HelpCircle, "Questions"], ["find", Search, "Find words"]];

  return (
    <div className="se mc">
      <div className="se-top">
        <AdminNavBar wide />
        <div className="se-intro">
          <h1 className="mc-h mc-h3">Edit the <em>website</em></h1>
          <p>Tap any words or picture below to change them. Nothing goes live until you press Save.</p>
        </div>
      </div>

      {site ? (
        <SiteDraft.Provider value={site}>
          <div ref={frame} className={`se-page ${panel ? "with" : ""}`} onClickCapture={onClick}><View key={pageId} /></div>
        </SiteDraft.Provider>
      ) : <p className="se-wait" role={note ? "alert" : "status"}>{note?.text || "Opening your website…"}</p>}

      {site && panel && (
        <aside className="se-panel" aria-label="Change this">
          <header>
            <h2 className="mc-h mc-h3">{panel.type === "word" ? LABELS[panel.k] : TITLES[panel.type]}</h2>
            <button type="button" className="mc-round" aria-label="Close" onClick={() => setPanel(null)}><X size={20} /></button>
          </header>
          <div className="se-body">
            {panel.type === "word" && <WordPanel k={panel.k} site={site} setWord={setWord} />}
            {panel.type === "pic" && <PicturePanel k={panel.k} site={site} set={set} />}
            {panel.type === "film" && <FilmPanel site={site} set={set} />}
            {panel.type === "notice" && <NoticePanel site={site} set={set} />}
            {panel.type === "faqs" && <QuestionsPanel site={site} set={set} />}
            {panel.type === "sections" && <SectionsPanel page={page} site={site} set={set} go={(k) => show(at(k))} />}
            {panel.type === "find" && <FindPanel site={site} open={(w) => { const wait = w.page && w.page !== pageId ? 500 : 0; if (wait) setPageId(w.page); setPanel({ type: "word", k: w.k }); setTimeout(() => show(at(w.k)), wait + 60); }} />}
          </div>
        </aside>
      )}

      <div className="se-bar">
        <div className="se-pages" role="group" aria-label="Which page?">
          {PAGES.map((p) => <button key={p.id} type="button" aria-pressed={p.id === pageId} onClick={() => { setPageId(p.id); setPanel(null); window.scrollTo(0, 0); }}>{p.label}</button>)}
        </div>
        <div className="se-tools" role="group" aria-label="Tools">
          {tools.map(([type, Icon, label]) => (
            <button key={type} type="button" aria-pressed={panel?.type === type} disabled={!site}
              onClick={() => { if (type === "film" && pageId !== "home") setPageId("home"); if (type === "film") window.scrollTo(0, 0); setPanel(panel?.type === type ? null : { type }); }}>
              <Icon size={18} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
        <div className="se-save">
          <span role={note?.bad ? "alert" : "status"} className={note?.bad ? "mc-bad" : "mc-small"}>{note?.text || (dirty ? "Not saved yet" : "")}</span>
          {dirty && <button type="button" className="mc-link" disabled={saving} onClick={() => { setChanges({}); setNote(null); }}>Undo all</button>}
          <button type="button" className="mc-btn small" disabled={!dirty || saving} onClick={save}>{saving ? "Saving…" : "Save"}</button>
        </div>
      </div>
    </div>
  );
}
