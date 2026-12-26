import { createContext, useContext, useMemo } from "react";
import { decorElement } from "./decor";

// ── Magazine design ─────────────────────────────────────────────────
// A customer's version of a template: which photo frames were merged or split,
// which pages were mirrored, and which background colours changed. Templates
// keep their own PAGES untouched and pass each page through this file.
//
// The design is stored inside textStyles under DESIGN_KEY on purpose. The
// draft -> order copy in functions/index.js already carries textStyles, so the
// print view and digital copy always get the design with no backend change.
export const DESIGN_KEY = "_design";
export const PAGE_WIDTH = 1000;
export const PAGE_HEIGHT = 1414;
export const NFC_PAGE = 10;
const LAST_PAGE = 11;

export const EMPTY_DESIGN = { boxes: {}, splits: {}, flips: {}, colors: {} };

export function getDesign(textStyles) {
  return { ...EMPTY_DESIGN, ...(textStyles?.[DESIGN_KEY] || {}) };
}

export function applyDesign(elements, page, design) {
  if (!elements || !design) return elements;
  const { boxes = {}, splits = {}, flips = {}, colors = {} } = design;
  const out = [];

  const paper = colors[`page-${page}`];
  if (paper) {
    out.push({
      type: "static", key: `design-paper-${page}`, content: "",
      style: { top: 0, left: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT, zIndex: 0, background: paper },
    });
  }

  for (const el of elements) {
    if (el.type === "slot" && boxes[el.key]?.hidden) continue;
    let next = el;
    if (el.type === "slot" && boxes[el.key]) next = { ...next, style: { ...next.style, ...boxes[el.key] } };
    if (el.type === "static" && colors[el.key]) next = { ...next, style: { ...next.style, background: colors[el.key] } };
    out.push(next);
    if (el.type === "slot" && splits[el.key]) {
      const { key, ...box } = splits[el.key];
      out.push({ ...next, key, style: { ...next.style, ...box } });
    }
  }

  const decor = design.decor && decorElement(page, LAST_PAGE, design.decor);
  if (decor) {
    // Behind everything but the paper, or over the photo on the covers.
    const paperAt = out.findLastIndex((el) => el.type === "static" && el.style?.width >= PAGE_WIDTH && el.style?.height >= PAGE_HEIGHT * 0.9 && !(el.style.zIndex > 1));
    out.splice(decor.over ? out.length : paperAt + 1, 0, decor.el);
  }

  if (page === NFC_PAGE && design.scan) return arrangeScanPage(out, design.scan);
  return flips[page] ? mirrorPage(out) : out;
}

// Leaves out the tag or codes a customer does not want and moves the rest into
// the space, so the page still looks finished.
const scanPart = (el) => {
  if (!/^(qr|nfc|text)/.test(el.type)) return null;
  return /nfc/i.test(el.key) ? "tag" : /qr-?1/i.test(el.key) ? "qr1" : /qr-?2/i.test(el.key) ? "qr2" : null;
};

// `skip` lists codes that have no link, which the printed page leaves out.
function arrangeScanPage(elements, { tag, codes, skip = [] }) {
  const find = (part) => elements.find((el) => el.type !== "text" && scanPart(el) === part)?.style;
  const code = find("qr1"), circle = find("tag");
  if (!code || !circle) return elements;
  const wanted = { tag, qr1: codes > 0 && !skip.includes("qr1"), qr2: codes > 1 && !skip.includes("qr2") };
  const shown = ["qr1", "qr2"].filter((part) => wanted[part]);
  const gap = circle.top - code.top;
  const only = shown.length === 1 && find(shown[0]);
  const across = only ? Math.round(PAGE_WIDTH / 2 - only.left - only.width / 2) : 0;
  return elements.filter((el) => wanted[scanPart(el)] !== false).map((el) => {
    const part = scanPart(el);
    if (!part) return el;
    const down = part === "tag" ? (shown.length ? 0 : -Math.round(gap * 0.7)) : tag ? 0 : Math.round(gap * 0.4);
    const right = part === "tag" ? 0 : across;
    return down || right ? { ...el, style: { ...el.style, top: el.style.top + down, left: el.style.left + right } } : el;
  });
}

// Mirrors a page left to right. Text keeps its place inside the panel it sits
// on, and text sharing a left edge still lines up afterwards.
function mirrorPage(elements) {
  const flip = (s) => PAGE_WIDTH - s.left - s.width;
  const panels = elements.filter((el) => el.type === "static" && el.style.height > 40 && el.style.width < PAGE_WIDTH * 0.95);
  const panelFor = (s) => panels
    .filter(({ style: p }) => s.left >= p.left && s.left < p.left + p.width && s.top >= p.top - 30 && s.top < p.top + p.height)
    .sort((a, b) => a.style.width * a.style.height - b.style.width * b.style.height)[0]?.style;
  const loose = elements.filter((el) => el.type === "text" && !panelFor(el.style));
  return elements.map((el) => {
    let left = flip(el.style);
    if (el.type === "text") {
      const panel = panelFor(el.style);
      if (panel) left = flip(panel) + el.style.left - panel.left;
      else {
        const widest = Math.max(...loose.filter((t) => t.style.left === el.style.left).map((t) => t.style.width));
        left = PAGE_WIDTH - el.style.left - widest;
      }
    }
    return { ...el, style: { ...el.style, left } };
  });
}

const DesignContext = createContext(null);
export const MagazineDesignProvider = DesignContext.Provider;

// Called by every template on the page it is about to render.
export function useMagazineDesign(elements, page) {
  const design = useContext(DesignContext);
  return useMemo(() => applyDesign(elements, page, design), [elements, page, design]);
}
