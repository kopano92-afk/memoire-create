import { PAGE_WIDTH, PAGE_HEIGHT, NFC_PAGE } from "./design";

// ── Colours and fonts ───────────────────────────────────────────────
// A look recolours a template's page backgrounds and accent text. Each new
// colour keeps the brightness of the one it replaces, so text stays as readable
// as the original design.
const SERIF = "'Playfair Display', serif";
const LIGHT_SERIF = "'Cormorant Garamond', serif";
const SANS = "'DM Sans', sans-serif";
const WIDE = "'Montserrat', sans-serif";
const BOOK = "Georgia, serif";

const LOOKS = {
  soft: [
    { paper: [8, 60], accent: [350, 38], fonts: [LIGHT_SERIF, SANS] },
    { paper: [36, 45], accent: [345, 40], fonts: [SERIF, SANS] },
    { paper: [28, 60], accent: [14, 45], fonts: [LIGHT_SERIF, BOOK] },
    { paper: [265, 35], accent: [270, 30], fonts: [SERIF, LIGHT_SERIF] },
  ],
  bold: [
    { paper: [32, 90], accent: [12, 85], fonts: [WIDE, SANS] },
    { paper: [48, 90], accent: [225, 70], fonts: [WIDE, SANS] },
    { paper: [200, 55], accent: [200, 75], fonts: [WIDE, WIDE] },
    { paper: [165, 55], accent: [275, 60], fonts: [SERIF, WIDE] },
  ],
  classic: [
    { paper: [40, 40], accent: [36, 45], fonts: [SERIF, SANS] },
    { paper: [215, 25], accent: [215, 45], fonts: [LIGHT_SERIF, WIDE] },
    { paper: [35, 20], accent: [350, 50], fonts: [SERIF, BOOK] },
  ],
  natural: [
    { paper: [75, 28], accent: [85, 28], fonts: [LIGHT_SERIF, SANS] },
    { paper: [30, 45], accent: [18, 50], fonts: [BOOK, SANS] },
    { paper: [165, 20], accent: [170, 30], fonts: [SERIF, SANS] },
  ],
  dramatic: [
    { paper: [265, 22], accent: [40, 50], fonts: [LIGHT_SERIF, WIDE] },
    { paper: [220, 30], accent: [205, 45], fonts: [SERIF, SANS] },
    { paper: [350, 28], accent: [350, 55], fonts: [LIGHT_SERIF, SANS] },
  ],
};

export function pickLook(mood, previous, own = null) {
  const all = own || LOOKS[mood] || LOOKS.classic;
  const list = all.length > 1 ? all.filter((l) => l !== previous) : all;
  return list[Math.floor(Math.random() * list.length)];
}

// ── Colour maths ──
const rgbToHsl = (rgb) => {
  const [r, g, b] = rgb.map((c) => c / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  if (!d) return [0, 0, l * 100];
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round((h * 60 + 360) % 360), Math.round((d / (1 - Math.abs(2 * l - 1))) * 100), l * 100];
};
const luminance = ([r, g, b]) => {
  const f = (c) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const hslToRgb = (h, s, l) => {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
};
const saturation = ([r, g, b]) => { const max = Math.max(r, g, b), min = Math.min(r, g, b); return max ? (max - min) / max : 0; };
const parseColor = (css) => {
  const m = (css || "").match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b, a = 1] = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
  return a > 0.95 ? [r, g, b] : null;
};
const toHex = (rgb) => `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;

function tone([hue, sat], target) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (luminance(hslToRgb(hue, sat / 100, mid)) < target) lo = mid; else hi = mid;
  }
  return toHex(hslToRgb(hue, sat / 100, (lo + hi) / 2));
}

// ── Measuring the template ──
function withProbe(run) {
  const host = document.createElement("div");
  host.style.cssText = `position:absolute;left:-9999px;top:0;width:${PAGE_WIDTH}px;visibility:hidden;pointer-events:none;`;
  document.body.appendChild(host);
  const make = (className, style = {}, text) => {
    const node = document.createElement("div");
    node.className = className || "";
    Object.assign(node.style, style);
    if (text !== undefined) node.textContent = text;
    host.appendChild(node);
    return node;
  };
  try { return run(make); } finally { host.remove(); }
}

const paperOf = (Template, page) => Template.PAPERS?.[page] || Template.PAPER;

const isPageBackground = (el) =>
  el.type === "static" && el.style?.width >= PAGE_WIDTH && el.style?.height >= PAGE_HEIGHT * 0.9 && !(el.style.zIndex > 1);

function recolourPages(Template, look, make) {
  const colors = {};
  const repaint = (rgb, page) => {
    const lum = luminance(rgb);
    // Studio looks may ask for a stronger colour on every other light page.
    if (look.rich && lum > 0.7 && page % 2 && page !== NFC_PAGE) return tone(look.paper, look.rich);
    // White paper needs to give up a little brightness for a tint to show.
    return tone(look.paper, lum > 0.82 ? Math.min(lum, 0.86) : Math.max(lum, 0.006));
  };
  [...(Template.PAGES || []), Template.NFC_OFF_PAGE || []].forEach((els, page) => {
    const backgrounds = els.filter(isPageBackground);
    if (!backgrounds.length) {
      const paper = page < (Template.PAGES || []).length ? paperOf(Template, page) : null;
      if (paper) colors[`page-${page}`] = repaint(parseColor(getComputedStyle(make("", { background: paper })).backgroundColor), page);
      return;
    }
    backgrounds.forEach((el) => {
      const node = make(el.className, { background: el.style.background || "", backgroundColor: el.style.backgroundColor || "" });
      if (!el.style.background) node.style.removeProperty("background");
      const cs = getComputedStyle(node);
      const rgb = cs.backgroundImage === "none" ? parseColor(cs.backgroundColor) : null;
      if (rgb) colors[el.key] = repaint(rgb, page);
    });
  });
  // Stickers and panels in a bright colour of their own change along with a studio look.
  if (look.deep) (Template.PAGES || []).flat().filter((el) => el.type === "static" && !isPageBackground(el) && !el.style?.background?.includes?.("url(")).forEach((el) => {
    const cs = getComputedStyle(make(el.className, { background: el.style?.background || "", backgroundColor: el.style?.backgroundColor || "" }));
    const rgb = cs.backgroundImage === "none" ? parseColor(cs.backgroundColor) : null;
    if (rgb && saturation(rgb) > 0.35 && luminance(rgb) > 0.03) colors[el.key] = tone(look.accent, luminance(rgb));
  });
  return colors;
}

// The biggest words on a page, usually its title.
export function biggestText(Template, page) {
  return withProbe((make) => (Template.PAGES[page] || []).filter((el) => el.type === "text" && /[a-z]{3}/i.test(el.defaultText || ""))
    .map((el) => ({ el, size: parseFloat(getComputedStyle(make(el.className, designedStyle(el), "x")).fontSize) }))
    .sort((a, b) => b.size - a.size)[0]?.el);
}

// ── Looks for a mix ──
const mostUsed = (counts) => Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];

// What a template looks like: its paper colour, its accent colour and its fonts.
function readLook(Template, make) {
  const papers = {}, accents = {}, headings = {}, bodies = {};
  const count = (into, key, by = 1) => { into[key] = (into[key] || 0) + by; };
  (Template.PAGES || []).forEach((els, page) => {
    const nodes = els.filter(isPageBackground).map((el) => make(el.className, { background: el.style.background || "", backgroundColor: el.style.backgroundColor || "" }));
    if (!nodes.length && Template.PAPER) nodes.push(make("", { background: Template.PAPER }));
    nodes.forEach((node) => {
      const rgb = parseColor(getComputedStyle(node).backgroundColor);
      if (!rgb) return;
      const [h, s, l] = rgbToHsl(rgb);
      if (s > 8 && l > 4 && l < 98) count(papers, `${h},${Math.max(18, Math.min(75, s))}`);
    });
    if (page === NFC_PAGE) return;
    els.filter((el) => el.type === "text").forEach((el) => {
      const cs = getComputedStyle(make(el.className, designedStyle(el), "x"));
      const size = parseFloat(cs.fontSize);
      if (!/caveat|cursive/i.test(cs.fontFamily)) count(size >= 26 ? headings : bodies, cs.fontFamily, size >= 26 ? size : 1);
      const rgb = parseColor(cs.color);
      if (rgb && saturation(rgb) > 0.28 && luminance(rgb) > 0.03) { const [h, s] = rgbToHsl(rgb); count(accents, `${h},${Math.min(85, s)}`); }
    });
  });
  const colour = (key) => key?.split(",").map(Number);
  return { paper: colour(mostUsed(papers)), accent: colour(mostUsed(accents)), heading: mostUsed(headings), body: mostUsed(bodies) };
}

// Looks for a magazine made from several templates: the paper of one with the
// accent of another, in fonts they already use.
export async function mixLooks(Templates) {
  try { await document.fonts.ready; } catch { /* reading styles works without the fonts */ }
  const read = withProbe((make) => Templates.map((T) => readLook(T, make)));
  const looks = [];
  read.forEach((a, i) => read.forEach((b, j) => {
    if (i === j) return;
    const paper = a.paper || a.accent || b.paper || [40, 25];
    const accent = b.accent || a.accent || [paper[0], 35];
    [[a, b], [b, a]].forEach(([head, text]) => looks.push({
      paper, accent, fonts: [head.heading || text.heading || SERIF, text.body || head.body || SANS],
    }));
  }));
  const seen = new Set();
  return looks.filter((l) => { const id = JSON.stringify(l); return !seen.has(id) && seen.add(id); });
}

// Templates give some text its own size, colour or alignment next to its
// position, which the page itself does not apply. Honouring those here makes
// the finished magazine look the way it was designed.
function designedStyle({ style: s = {} }) {
  const own = {};
  // Poster-size words are meant to be half hidden behind a photo; leave those alone.
  if (s.fontSize && parseFloat(s.fontSize) <= 160) own.fontSize = `${parseFloat(s.fontSize)}px`;
  // See-through colours are decoration that only works in its original spot.
  if (s.color && !/rgba|transparent/.test(s.color)) own.color = s.color;
  if (s.textAlign) own.textAlign = s.textAlign;
  if (s.fontStyle) own.fontStyle = s.fontStyle;
  return own;
}

// The plain colour printed behind a text box, or null when it sits on a photo,
// a gradient or a see-through panel.
function backdropOf(make, els, el, page, colors, Template, layout) {
  const inClass = (e) => { const z = parseInt(getComputedStyle(make(e.className, { position: "absolute" })).zIndex, 10); return Number.isNaN(z) ? undefined : z; };
  const zOf = (e) => e.style.zIndex ?? (e.type === "static" ? inClass(e) : undefined) ?? (e.type === "text" ? 15 : e.type === "static" ? 0 : 1);
  const box = { left: el.style.left, top: el.style.top, right: el.style.left + (el.style.width || 0), bottom: el.style.top + 40 };
  const under = els
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => e !== el && e.style && ["static", "slot", "slot-locked"].includes(e.type) && !layout?.boxes[e.key]?.hidden && zOf(e) <= zOf(el))
    .map(({ e, i }) => ({ e, i, s: { ...e.style, ...(layout?.boxes[e.key] || {}) } }))
    .map(({ e, i, s }) => ({ e, i, s: { ...s, left: s.left ?? PAGE_WIDTH - s.right - s.width, top: s.top ?? PAGE_HEIGHT - s.bottom - s.height } }))
    .filter(({ s }) => s.left < box.right && s.left + s.width > box.left && s.top < box.bottom && s.top + s.height > box.top)
    .sort((a, b) => zOf(a.e) - zOf(b.e) || a.i - b.i);
  const top = under.at(-1);
  if (top && top.e.type !== "static") return null;
  if (top && !(top.s.left <= box.left && top.s.left + top.s.width >= box.right && top.s.height >= 40)) return null;
  const paper = colors[top ? top.e.key : `page-${page}`];
  if (paper) return parseColor(getComputedStyle(make("", { background: paper })).backgroundColor);
  if (!top) {
    const own = paperOf(Template, page);
    return own ? parseColor(getComputedStyle(make("", { background: own })).backgroundColor) : null;
  }
  const cs = getComputedStyle(make(top.e.className, { background: top.s.background || "", backgroundColor: top.s.backgroundColor || "" }));
  return cs.backgroundImage === "none" && Number(top.s.opacity ?? 1) > 0.9 ? parseColor(cs.backgroundColor) : null;
}

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Text must take no more room than the words the template was designed with,
// and must end before the bottom of the page.
// `room` is the widest a line may be, for covers with a decorated edge.
function fitFont(make, el, text, style, hasOwnText, room = Infinity) {
  const width = `${el.style.width}px`;
  const before = make(el.className, { width, ...designedStyle(el) }, el.defaultText || "");
  const node = make(el.className, { width, ...designedStyle(el), ...style }, text);
  const size = parseFloat(getComputedStyle(before).fontSize);
  const roomBelow = PAGE_HEIGHT - 20 - el.style.top;
  const allowed = Math.min(Math.max(before.scrollHeight * (hasOwnText ? 1.12 : 1.04), size * 1.2), Math.max(roomBelow, 20));
  const line = document.createRange();
  const tooWide = () => { line.selectNodeContents(node); return line.getBoundingClientRect().width > room; };
  let next = size;
  while ((node.scrollHeight > allowed || node.scrollWidth > node.clientWidth + 1 || (room < Infinity && tooWide())) && next > size * 0.55 && next > 9) {
    next -= Math.max(0.5, size * 0.03);
    node.style.fontSize = `${next}px`;
  }
  return next < size ? String(Math.round(next * 10) / 10) : null;
}

// Builds colours and text styles. `look` null keeps the template's own look and
// only repairs text that would not fit or could not be read.
export async function styleMagazine({ Template, look, layout, textValues, words, lockedText, coverRoom }) {
  try {
    if (look) await Promise.all(look.fonts.map((f) => document.fonts.load(`16px ${f}`)));
    await document.fonts.ready;
  } catch { /* measuring with fallback fonts is close enough */ }

  return withProbe((make) => {
    const styles = {};
    const colors = look ? recolourPages(Template, look, make) : {};
    const pages = [...(Template.PAGES || []), Template.NFC_OFF_PAGE || []];
    pages.forEach((els, page) => els.filter((el) => el.type === "text").forEach((el) => {
      if (lockedText.has(el.key)) return;
      const own = designedStyle(el);
      const cs = getComputedStyle(make(el.className, own, "x"));
      const style = { ...own };
      if (own.fontSize) style.fontSize = String(parseFloat(own.fontSize));
      if (look && page !== NFC_PAGE) {
        const isScript = /caveat|cursive/i.test(cs.fontFamily);
        if (!isScript) style.fontFamily = look.fonts[parseFloat(cs.fontSize) >= 26 ? 0 : 1];
      }
      const rgb = parseColor(cs.color);
      let shown = rgb;
      if (look && rgb && saturation(rgb) > 0.28 && luminance(rgb) > 0.03) {
        style.color = tone(look.accent, luminance(rgb));
        shown = parseColor(getComputedStyle(make("", { color: style.color })).color);
      }
      const text = words[el.key] ?? textValues[el.key] ?? el.defaultText ?? "";
      // Pale page numbers are decoration, so only words are repaired.
      const behind = shown && /[a-z]/i.test(text) ? backdropOf(make, els, el, page, colors, Template, layout) : null;
      if (behind && contrast(shown, behind) < 2) style.color = luminance(behind) > 0.2 ? "#17140f" : "#f6f2ea";

      const size = fitFont(make, el, text, { fontFamily: style.fontFamily || "" }, words[el.key] !== undefined, page === 0 || page === Template.PAGES.length - 1 ? coverRoom : undefined);
      if (size) style.fontSize = size;
      if (Object.keys(style).length) styles[el.key] = style;
    }));
    return { colors, styles };
  });
}
