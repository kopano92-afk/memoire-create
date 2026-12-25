// Draws a magazine cover (and pages made from the visitor's photos) on a canvas.
import { COVERS, lookOf, occOf } from "./looks";

const FACE = '"Anybody Variable"';
const TEXT = '"Schibsted Grotesk Variable"';
const WIDTHS = ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded"];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const fontsReady = () => Promise.all([
  ...WIDTHS.map((w) => document.fonts.load(`${w} 900 80px ${FACE}`, "Aé")),
  document.fonts.load(`600 30px ${TEXT}`),
]).catch(() => {});

const images = new Map();
export function loadImage(src) {
  if (!images.has(src)) {
    images.set(src, new Promise((yes, no) => {
      const img = new Image();
      img.onload = () => yes(img);
      img.onerror = () => { images.delete(src); no(new Error(`Could not load ${src}`)); };
      img.src = src;
    }));
  }
  return images.get(src);
}

// The masthead picks the width of the typeface that fills the page, whatever the name.
export function masthead(c, text, x, y, w, height) {
  let best;
  let off = Infinity;
  for (const width of WIDTHS) {
    c.font = `${width} 900 ${height / 0.7}px ${FACE}`;
    const ratio = w / c.measureText(text).width;
    if (Math.abs(Math.log(ratio)) < off) { off = Math.abs(Math.log(ratio)); best = [width, ratio]; }
  }
  const shrink = Math.min(1, best[1] / 0.74);
  const stretch = clamp(best[1] / shrink, 0.74, 1.45);
  const size = height * shrink;
  c.save();
  c.font = `${best[0]} 900 ${size / 0.7}px ${FACE}`;
  c.translate(x + (w - c.measureText(text).width * stretch) / 2, y + size);
  c.scale(stretch, 1);
  c.textBaseline = "alphabetic";
  c.fillText(text, 0, 0);
  c.restore();
}

export function fit(c, img, x, y, w, h, fy = 0.35) {
  const r = Math.max(w / img.width, h / img.height);
  const sw = w / r;
  const sh = h / r;
  c.drawImage(img, (img.width - sw) / 2, (img.height - sh) * fy, sw, sh, x, y, w, h);
}

function shade(c, y0, y1, from, to, h = y1 - y0) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  c.fillStyle = g;
  c.fillRect(0, Math.min(y0, y1), 1000, Math.abs(h));
}

export function barWidths(seed = 7) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647);
  return () => [2 + (next() % 3) * 2, 2 + (s % 5)];
}

function barcode(c, x, y, w, h) {
  c.fillStyle = "#fff";
  c.fillRect(x - 12, y - 12, w + 24, h + 24);
  c.fillStyle = "#000";
  const next = barWidths();
  for (let p = 0; p < w;) {
    const [bar, gap] = next();
    c.fillRect(x + p, y, Math.min(bar, w - p), h);
    p += bar + gap;
  }
}

export async function drawCover(canvas, { category, name, shots = [] }) {
  const o = COVERS[occOf(category)];
  const look = lookOf(category);
  const own = shots.length > 0;
  const own2 = look.occ ? null : look; // occasions without a photographed cover borrow one
  const base = `/site/issues/${occOf(category)}`;
  const [back, front] = own ? [shots[0], null] : await Promise.all([loadImage(`${base}/bg.webp`), loadImage(`${base}/cut.webp`)]);
  const c = canvas.getContext("2d");
  const light = o.light && !own;
  c.clearRect(0, 0, 1000, 1414);
  fit(c, back, 0, 0, 1000, 1414, own ? 0.15 : 0.35);
  if (!light) shade(c, 880, 1414, "#0000", "#000b");
  if (own) shade(c, 0, 420, "#0007", "#0000");
  c.fillStyle = own2 ? (own ? "#fff" : own2.g) : own && o.light ? "#fff" : o.m;
  masthead(c, (name.trim() || o.name).toLocaleUpperCase(), 42, 52, 916, own ? 170 : 226);
  if (front) fit(c, front, 0, 0, 1000, 1414);
  if (front && !light) shade(c, 940, 1414, "#0000", "#000a");
  if (light) {
    const g = c.createLinearGradient(0, 980, 0, 1414);
    const blue = own2 ? look.fade || (look.i === "#ffffff" ? "#000000" : look.i) : look.g;
    g.addColorStop(0, `${blue}00`);
    g.addColorStop(0.55, `${blue}e8`);
    g.addColorStop(1, blue);
    c.fillStyle = g;
    c.fillRect(0, 980, 1000, 434);
  }
  c.fillStyle = "#fff";
  c.textBaseline = "alphabetic";
  c.font = `condensed 900 84px ${FACE}`;
  const lines = own2 ? "Every page\nabout you" : o.lines[1];
  lines.split("\n").forEach((l, i) => c.fillText(l, 46, 1216 + i * 78));
  c.font = `600 34px ${TEXT}`;
  c.fillText(own2 ? `The ${look.label.toLowerCase()} issue` : o.lines[0], 48, 1362);
  barcode(c, 790, 1270, 150, 84);
}

// Pages made from the visitor's own photos. Nothing leaves the device.
export function drawOwnPage(i, { category, shots }) {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 1131;
  const c = canvas.getContext("2d");
  const look = lookOf(category);
  const whiteInk = look.i === "#ffffff";
  const dark = look.fade || (whiteInk ? "#000000" : look.i);
  const pale = whiteInk ? "#ffffff" : category === "Matric Dance" ? look.i : look.g;
  const shot = (k) => shots[k % shots.length];
  const words = (text, x, y, size, color) => {
    c.fillStyle = color;
    c.font = `condensed 900 ${size}px ${FACE}`;
    text.split("\n").forEach((l, k) => c.fillText(l, x, y + k * size * 0.9));
  };
  const kind = i % 5;
  c.fillStyle = kind % 2 ? pale : "#fff";
  c.fillRect(0, 0, 800, 1131);
  if (i === 10) {
    c.fillStyle = dark;
    c.fillRect(0, 0, 800, 1131);
    words("Tap or scan", 60, 190, 110, pale);
    c.font = `500 32px ${TEXT}`;
    c.fillText("Your video plays here", 62, 300);
    c.lineWidth = 8;
    c.strokeStyle = pale;
    for (const r of [70, 120, 170]) { c.beginPath(); c.arc(400, 720, r, 0, 7); c.stroke(); }
    return canvas;
  }
  if (kind === 0 || i === 11) fit(c, shot(i), 0, 0, 800, 1131);
  else if (kind === 1) { fit(c, shot(i), 60, 60, 680, 760); words(["The day", "The people", "The best bit"][i % 3], 60, 960, 120, dark); }
  else if (kind === 2) [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b], k) => fit(c, shot(i + k), 50 + a * 360, 50 + b * 520, 340, 500));
  else if (kind === 3) {
    c.fillStyle = dark;
    c.fillRect(0, 0, 800, 1131);
    c.save();
    c.beginPath();
    c.arc(400, 470, 320, 0, 7);
    c.clip();
    fit(c, shot(i), 80, 150, 640, 640);
    c.restore();
    words("One for\nthe wall", 60, 930, 104, pale);
  } else { fit(c, shot(i), 0, 0, 800, 560); fit(c, shot(i + 1), 0, 571, 800, 560); }
  return canvas;
}

export async function pagesFor({ category, shots }) {
  if (shots.length) return Array.from({ length: 11 }, (_, k) => drawOwnPage(k + 1, { category, shots }));
  return Promise.all(Array.from({ length: 11 }, (_, k) => loadImage(`/site/issues/${occOf(category)}/${String(k + 1).padStart(2, "0")}.webp`)));
}
