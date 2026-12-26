// Draws a magazine cover (and pages made from the visitor's photos) on a canvas.
import { COVERS, lookOf, occOf } from "./looks";

const FACE = '"Playfair Display Variable"';
const TEXT = '"DM Sans Variable"';
const INK = "#1a1714";
const GOLD = "#c9a96e";
const PALE = "#e8d5b0";
const CREAM = "#faf8f5";

export const fontsReady = () => Promise.all([
  document.fonts.load(`600 80px ${FACE}`, "Aé"),
  document.fonts.load(`italic 500 80px ${FACE}`, "Aé"),
  document.fonts.load(`500 30px ${TEXT}`),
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

// The masthead fills the page from edge to edge, whatever the name.
export function masthead(c, text, x, y, w, height) {
  c.save();
  c.textBaseline = "alphabetic";
  c.font = `600 ${height / 0.708}px ${FACE}`;
  const ratio = w / c.measureText(text).width;
  const size = height * Math.min(1, ratio / 0.8);
  c.font = `600 ${size / 0.708}px ${FACE}`;
  const width = c.measureText(text).width;
  const squeeze = Math.min(1, w / width);
  c.translate(x + (w - width * squeeze) / 2, y + size);
  c.scale(squeeze, 1);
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
  c.fillStyle = INK;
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
  c.fillStyle = own ? "#fff" : o.m;
  masthead(c, (name.trim() || o.name).toLocaleUpperCase(), 42, 52, 916, own ? 170 : 226);
  if (front) fit(c, front, 0, 0, 1000, 1414);
  if (front && !light) shade(c, 940, 1414, "#0000", "#000a");
  if (light) {
    const g = c.createLinearGradient(0, 980, 0, 1414);
    g.addColorStop(0, `${CREAM}00`);
    g.addColorStop(0.5, `${CREAM}f0`);
    g.addColorStop(1, CREAM);
    c.fillStyle = g;
    c.fillRect(0, 980, 1000, 434);
  }
  c.fillStyle = light ? INK : "#fff";
  c.textBaseline = "alphabetic";
  c.font = `italic 500 76px ${FACE}`;
  const lines = own2 ? "Every page\nabout you" : o.lines[1];
  lines.split("\n").forEach((l, i) => c.fillText(l, 46, 1212 + i * 82));
  c.fillStyle = light ? "#8a6a2f" : PALE;
  c.font = `500 31px ${TEXT}`;
  c.fillText(own2 ? `The ${look.label.toLowerCase()} issue` : o.lines[0], 48, 1362);
  barcode(c, 790, 1270, 150, 84);
}

// Pages made from the visitor's own photos. Nothing leaves the device.
export function drawOwnPage(i, { shots }) {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 1131;
  const c = canvas.getContext("2d");
  const dark = INK;
  const pale = PALE;
  const shot = (k) => shots[k % shots.length];
  const words = (text, x, y, size, color) => {
    c.fillStyle = color;
    c.font = `italic 400 ${size}px ${FACE}`;
    text.split("\n").forEach((l, k) => c.fillText(l, x, y + k * size * 1.1));
  };
  const kind = i % 5;
  c.fillStyle = kind % 2 ? "#f2ede7" : CREAM;
  c.fillRect(0, 0, 800, 1131);
  if (i === 10) {
    c.fillStyle = dark;
    c.fillRect(0, 0, 800, 1131);
    words("Tap or scan", 60, 190, 110, pale);
    c.font = `500 32px ${TEXT}`;
    c.fillText("Your video plays here", 62, 300);
    c.lineWidth = 3;
    c.strokeStyle = GOLD;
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

// Browsers keep pictures for a year, so changed pages need a new ?v= number.
export async function pagesFor({ category, shots }) {
  if (shots.length) return Array.from({ length: 11 }, (_, k) => drawOwnPage(k + 1, { shots }));
  return Promise.all(Array.from({ length: 11 }, (_, k) => loadImage(`/site/issues/${occOf(category)}/${String(k + 1).padStart(2, "0")}.webp?v=2`)));
}
