import { createElement } from "react";
import { getTemplateComponent, TEMPLATE_COMPONENTS } from "../templates";
import { NFC_PAGE } from "./design";

// ── A new design made from the ones a customer likes ────────────────
// Every template has the same twelve pages, so a mix takes each page from one of
// the liked templates and dresses them all in one set of colours and fonts taken
// from those same templates. It is saved in the magazine's design as
// { likes: [templateId], pages: [templateId for each page] }.
export const MAX_LIKES = 4;
const PAGES = 12;
// Facing pages belong together. The two covers come from the same template.
const SPREADS = [[0, 11], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10]];

export const canMix = (id) => !!TEMPLATE_COMPONENTS[id]?.PAGES;

const shuffled = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);

// `locked` is { [page]: templateId } for pages the customer already worked on.
export function makeMix(likes, { locked = {}, previous = null } = {}) {
  const deal = () => {
    const pages = Array(PAGES);
    const owners = SPREADS.map((spread) => spread.map((p) => locked[p]).find((id) => likes.includes(id)));
    const count = Object.fromEntries(likes.map((id) => [id, owners.filter((o) => o === id).length]));
    // The first design they chose gives the first version its cover.
    if (!previous && owners[0] === undefined) { owners[0] = likes[0]; count[likes[0]] += 1; }
    shuffled(SPREADS.map((_, i) => i)).forEach((i) => {
      if (owners[i] !== undefined) return;
      owners[i] = shuffled(likes).sort((a, b) => count[a] - count[b])[0];
      count[owners[i]] += 1;
    });
    SPREADS.forEach((spread, i) => spread.forEach((p) => { pages[p] = locked[p] ?? owners[i]; }));
    return { likes, pages };
  };
  let mix = deal();
  for (let i = 0; previous && i < 8 && mix.pages.join() === previous.pages.join(); i++) mix = deal();
  return mix;
}

const built = new Map();

// One template component that behaves like any other, page by page.
export function getMixTemplate(mix) {
  const id = mix.pages.join("-");
  if (!built.has(id)) {
    const sources = mix.pages.map((t) => getTemplateComponent(Number(t)));
    const MixTemplate = (props) => createElement(sources[props.initialPage || 0] || sources[0], props);
    MixTemplate.PAGE_COUNT = PAGES;
    MixTemplate.PAGES = sources.map((T, page) => T.PAGES[page]);
    MixTemplate.NFC_OFF_PAGE = sources[NFC_PAGE].NFC_OFF_PAGE;
    MixTemplate.PAPERS = sources.map((T) => T.PAPER);
    built.set(id, MixTemplate);
  }
  return built.get(id);
}

export function resolveTemplate(templateId, design) {
  if (design?.mix) return getMixTemplate(design.mix);
  const id = typeof templateId === "string" && templateId !== "" && !Number.isNaN(Number(templateId)) ? Number(templateId) : templateId;
  return getTemplateComponent(id);
}

export const mixName = (mix, templates) =>
  mix.likes.map((id) => templates.find((t) => t.id === id)?.name).filter(Boolean).join(" × ");

// ── What the shop owner set up for each template ──
// `setups` is { [templateId]: { elements, photos, textValues, textStyles } }.
export function mixOverrides(mix, own, setups) {
  if (!mix) return own;
  const out = {};
  mix.likes.forEach((id) => Object.entries(setups[id]?.elements || {}).forEach(([key, el]) => {
    if (mix.pages[el.page] === id) out[key] = el;
  }));
  return out;
}

export function mixDefaults(mix, own, setups) {
  if (!mix) return own;
  const out = { photos: {}, textValues: {}, textStyles: {} };
  const Template = getMixTemplate(mix);
  const extra = mixOverrides(mix, {}, setups);
  const take = (id, key) => ["photos", "textValues", "textStyles"].forEach((part) => {
    const value = setups[id]?.[part]?.[key];
    if (value !== undefined) out[part][key] = value;
  });
  Template.PAGES.forEach((els, page) => els.forEach((el) => take(mix.pages[page], el.key)));
  (Template.NFC_OFF_PAGE || []).forEach((el) => take(mix.pages[NFC_PAGE], el.key));
  Object.entries(extra).forEach(([key, el]) => take(mix.pages[el.page], key));
  return out;
}
