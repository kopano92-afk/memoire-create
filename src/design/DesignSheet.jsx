import { MAX_LIKES, toggleLike } from "./MixTray";
import { useState } from "react";
import { applyDiscountToPrice } from "../data/pricing";
import { getUnavailableReason, isPageAvailable } from "../data/availability";
import { BLURBS } from "./looks";
import { coverOf } from "./covers";
import { addShots, useIssue } from "./issue";
import { pickFile } from "../utils/pickFile";
import MagPage from "./MagPage";
import useFilled from "./useFilled";
import { CloseButton, Dialog } from "./SiteNav";

export function priceFor(template, pages, { pageOptions, discounts }) {
  if (template?.basePrice) return applyDiscountToPrice(template.basePrice, pages, discounts);
  const option = pageOptions.find((p) => p.pages === pages);
  return option ? { price: option.price, originalPrice: option.originalPrice } : { price: 259, originalPrice: null };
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
    <Dialog onClose={onClose} aria-labelledby="ds-name">
      <div className="ds">
        <div className="ds-top">
          <h2 className="mc-h" id="ds-name">{template.name}</h2>
          <CloseButton onClick={onClose} />
        </div>
        <div className="ds-pages" tabIndex={0} aria-label="Pages in this design">
          {filled
            ? Array.from({ length: filled.count }, (_, i) => (
              <MagPage key={i} templateId={template.id} page={i} data={filled.data} poster={i === 0 && !template.baseId ? coverOf(template) : undefined} label={i ? `Page ${i + 1}` : "Cover"} />
            ))
            : <MagPage templateId={template.id} poster={template.baseId ? undefined : coverOf(template)} label="Cover" />}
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
          {!template.baseId && <button type="button" className="mc-link" disabled={!open.length || (issue.likes.length >= MAX_LIKES && !liked)} onClick={() => { if (!liked) toggleLike(template.id, issue.likes); onClose(); }}>{liked ? "Keep looking for more to mix" : "I like it, mix it with another"}</button>}
        </div>
      </div>
    </Dialog>
  );
}
