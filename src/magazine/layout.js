import { applyDesign, EMPTY_DESIGN, NFC_PAGE, PAGE_WIDTH, PAGE_HEIGHT } from "./design";

// ── Page layout and photo placement ─────────────────────────────────
const GUTTER = 14;
const MIN_FRAME = 230;
const KEEPS_SHAPE = /circle|oval|round|arch|polaroid|diamond|heart|tape/i;
const PAGE_AREA = PAGE_WIDTH * PAGE_HEIGHT;

const area = (b) => b.width * b.height;
const boxOf = (el) => ({ left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height });
const overlap = (a, b) =>
  Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));
const union = (a, b) => {
  const left = Math.min(a.left, b.left), top = Math.min(a.top, b.top);
  return { left, top, width: Math.max(a.left + a.width, b.left + b.width) - left, height: Math.max(a.top + a.height, b.top + b.height) - top };
};
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function getPages(Template, nfc) {
  const pages = Template.PAGES || [];
  return pages.map((els, i) => (i === NFC_PAGE && !nfc ? Template.NFC_OFF_PAGE || els : els));
}

// Parts of a frame that sit under text, panels or other frames, as fractions of
// the frame. Faces are kept out of these.
function coveredParts(elements, slot, at, box) {
  const z = slot.style.zIndex || 1;
  return elements.map((el, i) => {
    if (el === slot || el.type === "slot-locked" || typeof el.style?.left !== "number") return null;
    const elZ = el.style.zIndex ?? (el.type === "text" ? 15 : el.type === "static" ? 0 : 1);
    if (elZ < z || (elZ === z && i < at)) return null;
    const b = { ...boxOf(el), height: typeof el.style.height === "number" ? el.style.height : 90 };
    const shared = overlap(b, box);
    if (shared < 200 || shared > area(box) * 0.8) return null;
    return { left: (b.left - box.left) / box.width, top: (b.top - box.top) / box.height, width: b.width / box.width, height: b.height / box.height };
  }).filter(Boolean);
}

// Every photo frame in the magazine, front cover first.
export function collectSlots(Template, nfc, design, overrides = {}) {
  const pages = getPages(Template, nfc);
  const slots = [];
  pages.forEach((els, page) => {
    const placed = applyDesign(els, page, design);
    placed.forEach((el, at) => {
      if (el.type !== "slot") return;
      const box = boxOf(el);
      slots.push({ key: el.key, page, ...box, round: /circle/i.test(el.shapeClass || ""), hidden: coveredParts(placed, el, at, box) });
    });
    Object.entries(overrides).forEach(([key, el]) => {
      if (el.type === "slot" && el.page === page) {
        slots.push({ key, page, left: el.x, top: el.y, width: el.width, height: el.height, round: el.shape === "circle", overlay: true });
      }
    });
  });
  const covers = slots.filter((s) => s.page === 0);
  const main = covers.sort((a, b) => area(b) - area(a))[0];
  return slots.map((s) => ({ ...s, cover: s === main, weight: s === main ? 1.4 : Math.sqrt(area(s) / PAGE_AREA) }));
}

// ── Adapting pages to the photos ──
const isAdaptable = (page, pageCount) => page > 0 && page < pageCount - 1 && page !== NFC_PAGE;

function canMirror(els, page, overrides) {
  if (Object.values(overrides).some((o) => o.page === page)) return false;
  if (!els.every((el) => typeof el.style?.left === "number" && typeof el.style?.width === "number")) return false;
  // Columns of text side by side would land on top of each other.
  const texts = els.filter((el) => el.type === "text").map((el) => el.style);
  return !texts.some((a) => texts.some((b) => Math.abs(a.top - b.top) < 40 && a.left + a.width <= b.left + 20));
}

// Text whose box reaches partly over a photo only looks right because its words
// stop short of it. Mirrored, the words would start on the photo.
const textStaysClear = (pg) => pg.texts.every((t) => pg.slots.every((s) => {
  if (s.hidden || !overlap(t, s)) return true;
  return s.left <= t.left && s.left + s.width >= t.left + t.width;
}));

function mergeOptions(state) {
  const options = [];
  state.forEach((pg) => {
    const live = pg.slots.filter((s) => !s.hidden);
    if (live.length < 2) return;
    live.forEach((gone) => {
      if (gone.half) return;
      if (gone.rotation && live.length > 2) options.push({ pg, gone, cost: area(gone) });
      live.forEach((stays) => {
        if (stays === gone || stays.half || stays.rotation || gone.rotation) return;
        if (/circle|oval/i.test(stays.shapeClass + gone.shapeClass)) return;
        const joined = union(stays, gone);
        if (area(joined) > (area(stays) + area(gone)) * 1.3) return;
        const others = [...live.filter((s) => s !== gone && s !== stays), ...pg.obstacles];
        // Text already printed over both frames also crosses the gap between them.
        const collides = others.some((o) => {
          const before = overlap(stays, o) + overlap(gone, o);
          return overlap(joined, o) > before + (before > 0 ? before * 0.15 : 40);
        });
        if (!collides) options.push({ pg, gone, stays, joined, cost: area(gone) });
      });
    });
  });
  return options;
}

function splitOptions(state, meanAspect) {
  const options = [];
  state.forEach((pg) => pg.slots.forEach((s) => {
    if (s.hidden || s.changed || s.rotation || KEEPS_SHAPE.test(s.shapeClass)) return;
    const gutter = s.width >= PAGE_WIDTH ? 0 : GUTTER;
    const w = (s.width - gutter) / 2, h = (s.height - gutter) / 2;
    const fit = (aspect) => Math.abs(Math.log(aspect / meanAspect));
    if (w >= MIN_FRAME) options.push({ pg, slot: s, side: true, a: { left: s.left, top: s.top, width: w, height: s.height }, b: { left: s.left + w + gutter, top: s.top, width: w, height: s.height }, cost: fit(w / s.height) - area(s) / PAGE_AREA });
    if (h >= MIN_FRAME) options.push({ pg, slot: s, a: { left: s.left, top: s.top, width: s.width, height: h }, b: { left: s.left, top: s.top + h + gutter, width: s.width, height: h }, cost: fit(s.width / h) - area(s) / PAGE_AREA });
  }));
  return options;
}

const chooseCheap = (options) => {
  const sorted = [...options].sort((a, b) => a.cost - b.cost);
  return pick(sorted.slice(0, Math.max(1, Math.ceil(sorted.length / 3))));
};

// Merges or splits frames until the magazine has room for `target` photos.
// Pages where the customer placed a photo by hand (`fixed`) stay as they are in
// the `current` design.
export function adaptLayout({ Template, nfc, overrides = {}, target, fixed = new Set(), current = EMPTY_DESIGN, meanAspect = 1, remix = false }) {
  const pages = getPages(Template, nfc);
  const design = { boxes: {}, splits: {}, flips: {} };
  const frozen = new Set(collectSlots(Template, nfc, current, overrides).filter((s) => fixed.has(s.key)).map((s) => s.page));
  frozen.forEach((page) => {
    if (current.flips[page]) design.flips[page] = true;
    pages[page].forEach((el) => {
      if (current.boxes[el.key]) design.boxes[el.key] = current.boxes[el.key];
      if (current.splits[el.key]) design.splits[el.key] = current.splits[el.key];
    });
  });
  const state = pages.map((els, page) => ({ els, page }))
    .filter(({ page }) => isAdaptable(page, pages.length) && !frozen.has(page))
    .map(({ els, page }) => ({
      page,
      canMirror: canMirror(els, page, overrides),
      texts: els.filter((el) => el.type === "text").map((el) => ({ ...boxOf(el), height: 60 })),
      slots: els.filter((el) => el.type === "slot").map((el) => ({
        key: el.key, ...boxOf(el), rotation: el.rotation || 0, shapeClass: el.shapeClass || "",
      })),
      obstacles: [
        ...els.filter((el) => el.type !== "slot" && el.type !== "slot-locked" && typeof el.style?.left === "number")
          .map((el) => ({ ...boxOf(el), height: typeof el.style.height === "number" ? el.style.height : 60 }))
          .filter((b) => area(b) < PAGE_AREA * 0.9),
        ...Object.values(overrides).filter((o) => o.page === page).map((o) => ({ left: o.x, top: o.y, width: o.width, height: typeof o.height === "number" ? o.height : 60 })),
      ],
    }));

  let count = collectSlots(Template, nfc, design, overrides).length;
  const merge = () => {
    const op = chooseCheap(mergeOptions(state));
    if (!op) return false;
    op.gone.hidden = true;
    op.gone.changed = true;
    if (op.stays) Object.assign(op.stays, op.joined, { changed: true });
    count -= 1;
    return true;
  };
  const split = () => {
    const op = chooseCheap(splitOptions(state, meanAspect));
    if (!op) return false;
    Object.assign(op.slot, op.a, { changed: true, half: { key: `${op.slot.key}__b`, ...op.b } });
    count += 1;
    return true;
  };

  if (remix) {
    const extra = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < extra; i++) if (Math.random() < 0.5) merge(); else split();
  }
  while (count > target && merge());
  while (count < target && split());

  state.forEach((pg) => {
    if (remix && pg.canMirror && textStaysClear(pg) && Math.random() < 0.5) design.flips[pg.page] = true;
    pg.slots.forEach((s) => {
      if (s.hidden) design.boxes[s.key] = { hidden: true };
      else if (s.changed) design.boxes[s.key] = { left: s.left, top: s.top, width: s.width, height: s.height };
      if (s.half) design.splits[s.key] = s.half;
    });
  });
  return design;
}

// ── Cropping ──
const padFace = (f) => {
  const x = Math.max(0, f.x - f.w * 0.2), y = Math.max(0, f.y - f.h * 0.45);
  return { x, y, w: Math.min(1, f.x + f.w * 1.2) - x, h: Math.min(1, f.y + f.h * 1.2) - y };
};

// The part of the photo to show in a frame: as much as possible, with every face
// inside it and clear of anything printed over the frame (`hidden`).
export function findCrop(photo, aspect, hidden = []) {
  const fullW = Math.min(1, aspect / photo.aspect), fullH = Math.min(1, photo.aspect / aspect);
  const faces = photo.faces.map((f) => ({ ...padFace(f), size: Math.sqrt(f.w * f.h) }));
  const total = faces.reduce((sum, f) => sum + f.size, 0);
  const cx = total ? faces.reduce((s, f) => s + (f.x + f.w / 2) * f.size, 0) / total : 0.5;
  const cy = total ? faces.reduce((s, f) => s + (f.y + f.h / 2) * f.size, 0) / total : 0.47;
  let best = null;

  const consider = (x, y, w, h, zoom) => {
    let kept = 0;
    faces.forEach((f) => {
      const box = { left: f.x, top: f.y, width: f.w, height: f.h };
      const inside = overlap({ left: x, top: y, width: w, height: h }, box) / area(box);
      const under = hidden.reduce((sum, p) => sum + overlap({ left: x + p.left * w, top: y + p.top * h, width: p.width * w, height: p.height * h }, box), 0) / area(box);
      const seen = Math.max(0, inside - under);
      kept += (seen > 0.95 ? 1 : seen * 0.5) * f.size;
    });
    const facesKept = total ? kept / total : 1;
    const offCentre = Math.abs(x + w / 2 - cx) + Math.abs(y + h * 0.45 - cy);
    const score = facesKept - offCentre * 0.3 - (1 - zoom) * 0.5;
    if (!best || score > best.score) best = { score, x, y, w, h, facesKept };
  };

  for (let i = 0; i <= 20; i++) consider((1 - fullW) * (i / 20), (1 - fullH) * (i / 20), fullW, fullH, 1);
  // Zooming in a little gives room to move a face out from under a title.
  if (total && best.facesKept < 0.95 && photo.width * fullW > 900) {
    [0.85, 0.7].forEach((zoom) => {
      const w = fullW * zoom, h = fullH * zoom;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) consider((1 - w) * (i / 8), (1 - h) * (j / 8), w, h, zoom);
    });
  }
  return { x: best.x, y: best.y, w: best.w, h: best.h, facesKept: best.facesKept };
}

export const cropFor = (photo, slot) => findCrop(photo, slot.width / slot.height, slot.hidden);

function matchScore(photo, slot) {
  const crop = cropFor(photo, slot);
  const biggestFace = photo.faces.reduce((m, f) => Math.max(m, f.h / crop.h), 0);
  // Print sharpness: 1000 layout units are 210 mm of paper.
  const dpi = (photo.width * crop.w) / ((slot.width / PAGE_WIDTH) * 8.27);
  let score = photo.quality * slot.weight * 1.6;
  score -= 1.3 * (1 - crop.w * crop.h);
  score -= 2.5 * (1 - crop.facesKept);
  if (dpi < 130) score -= ((130 - dpi) / 130) * slot.weight;
  if (slot.cover && photo.faces.length) score += photo.faces.length <= 3 ? 1.2 : 0.5;
  if (slot.round || area(slot) < 90000) score += photo.faces.length === 1 ? 0.5 + Math.min(0.4, biggestFace) : -0.15 * photo.faces.length;
  return score;
}

// Puts each photo in the frame that suits it best. `chaos` adds the variety that
// makes every shuffle different. `coverId` pins one photo to the front cover.
export function placePhotos(photos, slots, { chaos = 0, coverId = null } = {}) {
  // With fewer photos than frames, give every page a photo before any page gets two.
  const rank = {};
  const ordered = [...slots].sort((a, b) => b.weight - a.weight).map((s) => {
    rank[s.page] = (rank[s.page] || 0) + 1;
    return { slot: s, rank: rank[s.page] };
  }).sort((a, b) => a.rank - b.rank || b.slot.weight - a.slot.weight).map((o) => o.slot);
  const used = ordered.slice(0, photos.length);
  const pool = photos.slice(0, used.length);
  if (!used.length) return { placements: [], score: 0 };

  const table = used.map((slot) => pool.map((p) =>
    slot.cover && coverId ? (p.id === coverId ? 1000 : -1000) : matchScore(p, slot) + Math.random() * chaos));

  const free = new Set(pool.map((_, i) => i));
  const chosen = used.map(() => -1);
  used.map((s, i) => i).sort((a, b) => used[b].weight - used[a].weight).forEach((s) => {
    let best = -1;
    free.forEach((p) => { if (best < 0 || table[s][p] > table[s][best]) best = p; });
    chosen[s] = best;
    free.delete(best);
  });
  for (let pass = 0, improved = true; improved && pass < 12; pass++) {
    improved = false;
    for (let a = 0; a < used.length; a++) {
      for (let b = a + 1; b < used.length; b++) {
        const now = table[a][chosen[a]] + table[b][chosen[b]];
        if (table[a][chosen[b]] + table[b][chosen[a]] > now + 1e-6) {
          [chosen[a], chosen[b]] = [chosen[b], chosen[a]];
          improved = true;
        }
      }
    }
  }
  const placements = used.map((slot, s) => ({ slot, photo: pool[chosen[s]], crop: cropFor(pool[chosen[s]], slot) }));
  const score = chosen.reduce((sum, p, s) => sum + (Math.abs(table[s][p]) === 1000 ? 0 : table[s][p]), 0) / used.length;
  return { placements, score };
}

// Tries several page layouts and keeps the one that suits these photos best.
export function buildMagazine({ Template, nfc, overrides, photos, keep = new Set(), current, coverId, remix = false, chaos = 0, layout = null }) {
  const meanAspect = Math.exp(photos.reduce((s, p) => s + Math.log(p.aspect), 0) / Math.max(1, photos.length));
  const attempts = layout ? 1 : 10;
  let best = null;
  for (let i = 0; i < attempts; i++) {
    const design = layout || adaptLayout({ Template, nfc, overrides, target: photos.length + keep.size, fixed: keep, current, meanAspect, remix });
    const slots = collectSlots(Template, nfc, design, overrides);
    const open = slots.filter((s) => !keep.has(s.key));
    const result = placePhotos(photos, open, { chaos, coverId });
    // Prefer layouts with a place for every photo and no empty frames.
    const score = result.score - Math.abs(open.length - photos.length) * 0.5;
    if (!best || score > best.score) best = { ...result, score, layout: design, open };
  }

  // Frames left over on a page that already has a photo are taken away, so the
  // magazine never prints an empty frame next to a full one.
  const usedKeys = new Set(best.placements.map((p) => p.slot.key));
  const usedPages = new Set(best.placements.map((p) => p.slot.page));
  const boxes = { ...best.layout.boxes };
  let empty = 0;
  best.open.filter((s) => !usedKeys.has(s.key)).forEach((s) => {
    if (usedPages.has(s.page) && !s.overlay && !s.key.endsWith("__b")) boxes[s.key] = { hidden: true };
    else empty += 1;
  });
  return { placements: best.placements, empty, layout: { ...best.layout, boxes } };
}

export function maxPhotos({ Template, nfc, overrides, keep = new Set(), current }) {
  const design = adaptLayout({ Template, nfc, overrides, target: Infinity, fixed: keep, current });
  return collectSlots(Template, nfc, design, overrides).filter((s) => !keep.has(s.key)).length;
}

// Best photos first, with some luck so each shuffle picks a different set.
export function choosePhotos(photos, count, chaos = 0) {
  return photos.map((p) => ({ p, s: p.quality + Math.random() * chaos })).sort((a, b) => b.s - a.s).slice(0, count).map((o) => o.p);
}
