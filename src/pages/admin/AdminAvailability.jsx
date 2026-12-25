import { useEffect, useMemo, useState } from "react";
import { collection, doc, getDocs, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { Search } from "lucide-react";
import AdminHead from "../../components/AdminHead";
import AdminNavBar from "../../components/AdminNavBar";
import { fetchAllTemplates } from "../../data/templates";
import { DEFAULT_PAGE_OPTIONS } from "../../data/pricing";
import { coverOf } from "../../design/covers";
import { db } from "../../firebase/config";
import "./availability.css";

const REASONS = ["Coming soon", "Out of paper", "Temporarily out of stock", "Printer problem", "High demand, back soon", "Discontinued"];
const SIZES = DEFAULT_PAGE_OPTIONS.map((p) => p.pages);
const ON = { available: true, reason: "" };

const load = () => Promise.all([fetchAllTemplates(), getDocs(collection(db, "template_availability"))]);

// One size of one design: a switch, and the reason people see while it is off.
function Size({ name, pages, entry, busy, onChange }) {
  const on = entry.available !== false;
  const [own, setOwn] = useState(null); // words being typed
  const reason = entry.reason || "Coming soon";
  const sendOwn = () => { if (own?.trim()) onChange({ available: false, reason: own.trim() }); setOwn(null); };
  return (
    <div className="av-size">
      <label><input type="checkbox" role="switch" checked={on} disabled={busy} aria-label={`${name}, ${pages} pages`} onChange={(e) => onChange(e.target.checked ? ON : { available: false, reason })} /><span>{pages} pages</span></label>
      {!on && (own === null ? (
        <select className="mc-input" aria-label="Why? Customers see this" disabled={busy} value={reason} onChange={(e) => (e.target.value === "own" ? setOwn("") : onChange({ available: false, reason: e.target.value }))}>
          {!REASONS.includes(reason) && <option>{reason}</option>}
          {REASONS.map((r) => <option key={r}>{r}</option>)}
          <option value="own">My own words…</option>
        </select>
      ) : <input className="mc-input" autoFocus aria-label="Your own reason" placeholder="Type it, then press Enter" maxLength={80} value={own} onChange={(e) => setOwn(e.target.value)} onBlur={sendOwn} onKeyDown={(e) => { if (e.key === "Enter") sendOwn(); if (e.key === "Escape") setOwn(null); }} />)}
    </div>
  );
}

export default function AdminAvailability() {
  const [templates, setTemplates] = useState(null);
  const [stock, setStock] = useState({}); // { [design id]: { "12": { available, reason } } }
  const [busy, setBusy] = useState(null); // a design's id, or "all"
  const [note, setNote] = useState(null);
  const [search, setSearch] = useState("");
  const [only, setOnly] = useState("all");
  const [reason, setReason] = useState(REASONS[0]);

  useEffect(() => {
    let on = true;
    load().then(([list, snap]) => {
      if (!on) return;
      setTemplates(list.filter((t) => !t.baseId)); // studio designs follow the design their cover comes from
      setStock(Object.fromEntries(snap.docs.map((d) => [d.id, d.data().pageCounts || {}])));
    }).catch((err) => {
      console.error("Failed to load what is on or off:", err);
      if (on) setNote({ bad: true, text: "This did not load, so nothing can be changed. Check your internet and refresh the page." });
    });
    return () => { on = false; };
  }, []);

  const entryOf = (id, pages) => stock[id]?.[String(pages)] || ON;
  const save = async (key, done, changes) => {
    setBusy(key);
    setNote(null);
    try {
      const rows = changes.map(([id, sizes]) => [id, { ...stock[id], ...sizes }]);
      const data = (pageCounts) => ({ pageCounts, updatedAt: serverTimestamp() });
      if (rows.length === 1) await setDoc(doc(db, "template_availability", rows[0][0]), data(rows[0][1]), { merge: true });
      else {
        const batch = writeBatch(db);
        rows.forEach(([id, sizes]) => batch.set(doc(db, "template_availability", id), data(sizes), { merge: true }));
        await batch.commit();
      }
      setStock((s) => ({ ...s, ...Object.fromEntries(rows) }));
      setNote({ text: done });
    } catch (err) {
      console.error("Failed to save what is on or off:", err);
      setNote({ bad: true, text: "That was not saved. Check your internet and try again." });
    } finally {
      setBusy(null);
    }
  };
  const setAll = (pages, on) => {
    if (!window.confirm(on ? `Let customers order ${pages} pages in every design?` : `Stop orders for ${pages} pages in every design? Customers see: ${reason}.`)) return;
    save("all", `${pages} pages is ${on ? "on" : "off"} for every design.`, templates.map((t) => [String(t.id), { [pages]: on ? ON : { available: false, reason } }]));
  };

  const words = search.trim().toLowerCase();
  const shown = useMemo(() => (templates || []).filter((t) => {
    const off = SIZES.some((p) => stock[t.id]?.[String(p)]?.available === false);
    return (only === "all" || (only === "off") === off) && (!words || `${t.name} ${t.category}`.toLowerCase().includes(words));
  }), [templates, stock, only, words]);

  return (
    <div className="mc">
      <AdminNavBar />
      <main className="av">
        <AdminHead title="On" gold="or off" help="Switch off a size and customers can’t order it. They see the reason you pick. Every change is saved by itself." />
        {templates && (
          <section className="av-all" aria-labelledby="av-all">
            <h2 className="mc-h mc-h3" id="av-all">Every design at once</h2>
            <label className="mc-field"><span className="mc-label">Reason, when you switch off</span><select className="mc-input" value={reason} onChange={(e) => setReason(e.target.value)}>{REASONS.map((r) => <option key={r}>{r}</option>)}</select></label>
            {SIZES.map((p) => {
              const on = templates.filter((t) => entryOf(t.id, p).available !== false).length;
              return (
                <div key={p}>
                  <p><b>{p} pages</b> on for {on} of {templates.length}</p>
                  <button type="button" className="mc-btn small" disabled={!!busy || on === templates.length} onClick={() => setAll(p, true)}>All on</button>
                  <button type="button" className="mc-btn line small" disabled={!!busy || on === 0} onClick={() => setAll(p, false)}>All off</button>
                </div>
              );
            })}
          </section>
        )}
        <div className="av-find">
          <label className="an-search"><Search size={18} aria-hidden="true" /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find a design" aria-label="Find a design" /></label>
          <div className="mc-chips">{[["all", "All"], ["on", "All sizes on"], ["off", "Something is off"]].map(([key, label]) => <button key={key} type="button" className="mc-chip" aria-pressed={only === key} onClick={() => setOnly(key)}>{label}</button>)}</div>
        </div>
        <p className={`av-note ${note?.bad ? "mc-bad" : ""}`} role={note?.bad ? "alert" : "status"}>{note?.text || (!templates ? "Opening your designs…" : "")}</p>
        <ul className="av-list">
          {shown.map((t) => (
            <li key={t.id}>
              <img src={coverOf(t)} alt="" loading="lazy" />
              <div><b>{t.name}</b><small>{t.category}</small></div>
              {SIZES.map((p) => <Size key={p} name={t.name} pages={p} entry={entryOf(t.id, p)} busy={!!busy} onChange={(entry) => save(t.id, `Saved: ${t.name}, ${p} pages is ${entry.available ? "on" : `off (${entry.reason})`}.`, [[String(t.id), { [p]: entry }]])} />)}
            </li>
          ))}
        </ul>
        {templates && !shown.length && <p>No design fits. Clear the search or choose “All”.</p>}
      </main>
    </div>
  );
}
