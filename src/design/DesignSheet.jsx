import { MAX_LIKES, toggleLike } from "./MixTray";
import { useEffect, useMemo, useState } from "react";
import { applyDiscountToPrice } from "../data/pricing";
import { getUnavailableReason, isPageAvailable } from "../data/availability";
import { EMPTY_BRIEF } from "../magazine/brief";
import { writeWords } from "../magazine/words";
import { BLURBS, lookVars } from "./looks";
import { coverOf } from "./covers";
import { addShots, useIssue } from "./issue";
import { pickFile } from "../utils/pickFile";
import MagPage, { loadDefaults, useDefaults } from "./MagPage";
import { CloseButton, Dialog } from "./SiteNav";

// Designs without their own sample photos borrow some from the same occasion.
const SAMPLES = { "Birthdays": 60, "Matric Dance": 43, "Graduation": 46, "Wedding": 52, "Relationships & Friendships": 52, "Fashion & Travel": 32, "Minimalist": 28 };

export function priceFor(template, pages, { pageOptions, discounts }) {
  if (template?.basePrice) return applyDiscountToPrice(template.basePrice, pages, discounts);
  const option = pageOptions.find((p) => p.pages === pages);
  return option ? { price: option.price, originalPrice: option.originalPrice } : { price: 259, originalPrice: null };
}

// The design filled with the visitor's photos and name when they have added
// some, or with sample photos. Only on screen: nothing is uploaded.
function useFilled(template, issue) {
  const own = useDefaults(template.id);
  const [samples, setSamples] = useState([]);
  const [Template, setTemplate] = useState(null);

  useEffect(() => {
    let on = true;
    import("../templates").then((m) => on && setTemplate(() => m.getTemplateComponent(template.id)));
    const id = SAMPLES[template.category];
    if (id) loadDefaults(id).then((d) => on && setSamples(Object.values(d.photos || {}).filter((u) => typeof u === "string")));
    return () => { on = false; };
  }, [template]);

  const mine = useMemo(() => issue.files.slice(0, 24).map((f) => URL.createObjectURL(f)), [issue.files]);
  useEffect(() => () => mine.forEach((u) => URL.revokeObjectURL(u)), [mine]);

  return useMemo(() => {
    if (!own || !Template) return null;
    const pool = mine.length ? mine : samples;
    const photos = mine.length ? {} : { ...own.photos };
    let n = mine.length ? 0 : 1;
    (Template.PAGES || []).flat().forEach((el) => {
      if (el.type !== "slot" || photos[el.key] || !pool.length) return;
      photos[el.key] = pool[n % pool.length];
      n += 1;
    });
    const textValues = { ...own.textValues };
    if (issue.name.trim() && Template.PAGES) Object.assign(textValues, writeWords(Template, template.category, { ...EMPTY_BRIEF, names: issue.name }));
    return { data: { ...own, photos, textValues }, count: Template.PAGE_COUNT || Template.PAGES?.length || 1 };
  }, [own, Template, samples, mine, issue.name, template.category]);
}

export default function DesignSheet({ template, shop, onUse, onClose }) {
  const issue = useIssue();
  const filled = useFilled(template, issue);
  const open = shop.pageOptions.filter((p) => isPageAvailable(shop.availability, template.id, p.pages));
  const [pages, setPages] = useState(open[0]?.pages);
  const [adding, setAdding] = useState(false);
  const { price } = priceFor(template, pages, shop);
  const liked = issue.likes.includes(template.id);

  const add = () => pickFile({
    multiple: true,
    onFiles: async (list) => {
      setAdding(true);
      await addShots(Array.from(list).slice(0, 60));
      setAdding(false);
    },
  });
  const use = (guided) => onUse({ template, pages, price, guided });

  return (
    <Dialog onClose={onClose} style={lookVars(template.category)} aria-labelledby="ds-name">
      <div className="ds">
        <div className="ds-top">
          <h2 className="mc-h" id="ds-name">{template.name}</h2>
          <CloseButton onClick={onClose} />
        </div>
        <div className="ds-pages" tabIndex={0} aria-label="Pages in this design">
          {filled
            ? Array.from({ length: filled.count }, (_, i) => (
              <MagPage key={i} templateId={template.id} page={i} data={filled.data} poster={i === 0 ? coverOf(template) : undefined} label={i ? `Page ${i + 1}` : "Cover"} />
            ))
            : <MagPage templateId={template.id} poster={coverOf(template)} label="Cover" />}
        </div>
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <p>{BLURBS[template.id] || template.desc}</p>
          <div className="ds-own">
            <button type="button" className="mc-btn line small" onClick={add} disabled={adding}>
              {adding ? "Opening your photos…" : issue.files.length ? "Change my photos" : "See it with my photos"}
            </button>
            <span className="mc-small">{issue.files.length ? "Showing your photos. They stay on this device for now." : "Nothing is uploaded until you use them."}</span>
          </div>
        </div>
        <div className="ds-go">
          <fieldset className="ds-size">
            <legend className="mc-label">How many pages?</legend>
            {shop.pageOptions.map((p) => {
              const cost = priceFor(template, p.pages, shop);
              const no = !isPageAvailable(shop.availability, template.id, p.pages);
              return (
                <label className="mc-opt" key={p.pages}>
                  <input type="radio" name="ds-pages" disabled={no} checked={pages === p.pages} onChange={() => setPages(p.pages)} />
                  <span><b>{p.pages} pages</b>{no && <small>{getUnavailableReason(shop.availability, template.id, p.pages)}</small>}</span>
                  <b>{cost.originalPrice && <s>R{cost.originalPrice}</s>}R{cost.price}</b>
                </label>
              );
            })}
          </fieldset>
          <button type="button" className="mc-btn wide" disabled={!open.length} onClick={() => use(true)}>{open.length ? "Design it for me" : "Sold out for now"}</button>
          <button type="button" className="mc-btn line wide" disabled={!open.length} onClick={() => use(false)}>Fill it in myself</button>
          <button type="button" className="mc-link" disabled={!open.length || (issue.likes.length >= MAX_LIKES && !liked)} onClick={() => { if (!liked) toggleLike(template.id, issue.likes); onClose(); }}>{liked ? "Keep looking for more to mix" : "I like it, mix it with another"}</button>
        </div>
      </div>
    </Dialog>
  );
}
