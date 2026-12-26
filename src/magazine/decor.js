// ── Drawn decoration ────────────────────────────────────────────────
// Shapes printed on the paper of a studio design, behind its photos and words,
// plus a small touch over the front and back cover. A design only stores
// { kind, seed, colors }: the drawing is made from those, so it is the same on
// screen, in the order and in print.
const W = 1000, H = 1414;

const random = (seed) => {
  let s = (seed * 2654435761) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
const n = (v) => Math.round(v * 10) / 10;
const path = (d, attrs) => `<path d="${d}" ${attrs}/>`;
const star = (x, y, r, fill, o = 1) => path(`M${n(x)} ${n(y - r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}Z`, `fill="${fill}" opacity="${o}"`);
const rect = (x, y, w, h, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/>`;
const ring = (x, y, r, stroke, w) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"/>`;

// A spot near the edge of the page, where there are few words.
const edgeSpot = (r) => {
  const along = r(), deep = r() ** 1.6;
  const side = Math.floor(r() * 4);
  if (side === 0) return [deep * 150, along * H];
  if (side === 1) return [W - deep * 150, along * H];
  if (side === 2) return [along * W, deep * 130];
  return [along * W, H - deep * 130];
};
// The corner a page's big shape grows from. It moves from page to page.
const cornerOf = (page) => [[W, 0], [0, H], [0, 0], [W, H]][page % 4];

const KINDS = {
  confetti: {
    label: "Confetti",
    page: (r, [a, b, c]) => Array.from({ length: 58 }, () => {
      const [x, y] = edgeSpot(r), s = 8 + r() * 17, col = [a, b, c][Math.floor(r() * 3)], turn = `transform="rotate(${Math.round(r() * 360)} ${n(x)} ${n(y)})"`;
      return [
        () => dot(x, y, s * 0.55, col),
        () => ring(x, y, s * 0.7, col, 4),
        () => `<rect x="${n(x - s)}" y="${n(y - s / 3)}" width="${n(s * 2)}" height="${n(s * 0.62)}" fill="${col}" ${turn}/>`,
        () => path(`M${n(x)} ${n(y - s)}l${n(s)} ${n(s * 1.8)}h${n(-s * 2)}Z`, `fill="${col}" ${turn}`),
        () => path(`M${n(x - s * 2)} ${n(y)}q${n(s / 2)} ${n(-s * 1.4)} ${n(s)} 0t${n(s)} 0 ${n(s)} 0`, `fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" ${turn}`),
      ][Math.floor(r() * 5)]();
    }).join(""),
  },
  burst: {
    label: "Sunburst",
    page: (r, [a], page) => {
      const [cx, cy] = cornerOf(page), rays = 26, turn = r() * 0.2;
      return `<g opacity=".3">${Array.from({ length: rays }, (_, i) => {
        const t0 = turn + (i / rays) * Math.PI * 2, t1 = t0 + Math.PI / rays, far = 1050;
        return path(`M${cx} ${cy}L${n(cx + Math.cos(t0) * far)} ${n(cy + Math.sin(t0) * far)}L${n(cx + Math.cos(t1) * far)} ${n(cy + Math.sin(t1) * far)}Z`, `fill="${a}"`);
      }).join("")}</g>`;
    },
  },
  arcs: {
    label: "Rainbow arcs",
    page: (r, [a, b, c], page) => {
      const [cx, cy] = cornerOf(page);
      return Array.from({ length: 6 }, (_, i) => ring(cx, cy, 90 + i * 58, [a, b, c][i % 3], 34)).join("");
    },
    cover: (r, [a, b, c]) => Array.from({ length: 3 }, (_, i) => ring(W, 0, 60 + i * 44, [a, b, c][i], 26)).join(""),
  },
  checker: {
    label: "Checkerboard",
    page: (r, [a], page) => { const s = 50, top = page % 2 ? 0 : H - s * 2; return Array.from({ length: 40 }, (_, i) => ((i + Math.floor(i / 20)) % 2 ? "" : rect((i % 20) * s, top + Math.floor(i / 20) * s, s, s, a))).join(""); },
    cover: (r, [a, , c]) => { const s = 40; return rect(0, 0, W, s * 2, c) + Array.from({ length: 50 }, (_, i) => ((i + Math.floor(i / 25)) % 2 ? "" : rect((i % 25) * s, Math.floor(i / 25) * s, s, s, a))).join(""); },
  },
  blobs: {
    label: "Soft shapes",
    page: (r, [a, b, c], page) => {
      const blob = (x, y, size, fill, o) => {
        const pts = Array.from({ length: 7 }, (_, i) => { const t = (i / 7) * Math.PI * 2, d = size * (0.72 + r() * 0.5); return [x + Math.cos(t) * d, y + Math.sin(t) * d]; });
        const mid = (i) => { const p = pts[i % 7], q = pts[(i + 1) % 7]; return `${n((p[0] + q[0]) / 2)} ${n((p[1] + q[1]) / 2)}`; };
        return path(`M${mid(6)}${pts.map((p, i) => `Q${n(p[0])} ${n(p[1])} ${mid(i)}`).join("")}Z`, `fill="${fill}" opacity="${o}"`);
      };
      const [x, y] = cornerOf(page);
      return blob(x, y, 420, a, 0.42) + blob(W - x, H - y, 330, b, 0.42) + blob(x ? 860 : 140, y ? 980 : 430, 120, c, 0.4);
    },
  },
  lines: {
    label: "Fine lines",
    page: (r, [a, b], page) => {
      const x = page % 2 ? 44 : W - 44, cross = (cx, cy) => path(`M${cx - 14} ${cy}h28M${cx} ${cy - 14}v28`, `stroke="${b}" stroke-width="3"`);
      return path(`M${x} 0V${H}M${x + 9} 0V${H}`, `stroke="${a}" stroke-width="2"`) + path(`M0 44H${W}`, `stroke="${a}" stroke-width="2"`)
        + cross(W - x, 90) + cross(W - x, H - 60) + ring(x + 4.5, 44, 17, a, 3) + ring(W / 2, H - 40, 9, b, 3);
    },
    cover: (r, [, , c]) => `<rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="${c}" stroke-width="3"/>`,
  },
  halftone: {
    label: "Print dots",
    page: (r, [a], page) => {
      const [cx, cy] = cornerOf(page);
      let out = "";
      for (let i = 0; i < 19; i++) for (let j = 0; j < 19; j++) {
        const x = i * 30 + (j % 2 ? 15 : 0), y = j * 26, size = 13 * (1 - Math.hypot(x, y) / 560);
        if (size > 1.4) out += dot(cx ? W - x : x, cy ? H - y : y, size, a);
      }
      return `<g opacity=".75">${out}</g>`;
    },
  },
  waves: {
    label: "Waves",
    page: (r, [a, b, c], page) => {
      const top = page % 2;
      return Array.from({ length: 6 }, (_, i) => {
        const y = top ? 22 + i * 27 : H - 22 - i * 27, h = 34 - i * 2;
        return path(`M-60 ${y}${"q62 -" + h + " 125 0t125 0 ".repeat(5)}`, `fill="none" stroke="${[a, b, c][i % 3]}" stroke-width="10" stroke-linecap="round"`);
      }).join("");
    },
    cover: (r, [a, , c]) => path(`M0 ${H - 60}${"q62 -40 125 0t125 0".repeat(4)}V${H}H0Z`, `fill="${c}"`) + path(`M0 ${H - 26}${"q62 -40 125 0t125 0".repeat(4)}V${H}H0Z`, `fill="${a}"`),
  },
  sparkle: {
    label: "Sparkles",
    page: (r, [a, b, c], page) => {
      const [x, y] = cornerOf(page);
      return Array.from({ length: 26 }, () => { const [sx, sy] = edgeSpot(r); return star(sx, sy, 9 + r() * 24, [a, b, c][Math.floor(r() * 3)]); }).join("")
        + star(x ? W - 90 : 90, y ? H - 110 : 110, 84, a) + star(x ? 70 : W - 70, y ? 90 : H - 90, 48, b);
    },
    cover: (r, [a, , c]) => star(880, 110, 82, c) + star(800, 196, 34, a) + star(948, 214, 26, c) + star(92, H - 210, 44, c),
  },
  deco: {
    label: "Art deco frame",
    page: (r, [a, b]) => {
      const fan = (x, y, sx, sy) => Array.from({ length: 5 }, (_, i) => { const t = ((i + 0.5) / 5) * (Math.PI / 2); return path(`M${x} ${y}L${n(x + sx * Math.cos(t) * 118)} ${n(y + sy * Math.sin(t) * 118)}`, `stroke="${b}" stroke-width="3"`); }).join("")
        + [44, 82, 120].map((d) => path(`M${x + sx * d} ${y}A${d} ${d} 0 0 ${sx * sy > 0 ? 1 : 0} ${x} ${y + sy * d}`, `fill="none" stroke="${b}" stroke-width="3"`)).join("");
      return `<rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="none" stroke="${a}" stroke-width="5"/><rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="${a}" stroke-width="2"/>${fan(34, 34, 1, 1)}${fan(W - 34, 34, -1, 1)}${fan(34, H - 34, 1, -1)}${fan(W - 34, H - 34, -1, -1)}`;
    },
    cover: (r, c) => KINDS.deco.page(r, [c[2], c[2]]),
  },
  shweshwe: {
    label: "Shweshwe print",
    page: (r, colors, page) => band(page % 2 ? 0 : W - 84, colors),
    cover: (r, colors) => band(0, colors),
  },
  steps: {
    label: "Painted steps",
    page: (r, [a, b, c], page) => {
      const top = page % 2, y = (row) => (top ? row * 24 : H - 24 - row * 24);
      return Array.from({ length: 5 }, (_, k) => Array.from({ length: 4 }, (_, row) => rect(k * 200 + row * 25, y(row), 200 - row * 50, 24, [a, b, c, a][row])).join("")).join("");
    },
  },
  leaves: {
    label: "Leaves",
    page: (r, [a, b], page) => {
      const sprig = (x, y, turn, size, col) => {
        const leaf = (d, side) => path(`M0 ${-d}q${side * 58} -22 ${side * 84} -74q${side * -66} 2 ${side * -84} 74Z`, `fill="${col}"`);
        return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" opacity=".8">${path("M0 0V-420", `stroke="${col}" stroke-width="5" fill="none"`)}${[60, 130, 200, 270, 340].map((d, i) => leaf(d, i % 2 ? 1 : -1) + leaf(d + 24, i % 2 ? -1 : 1)).join("")}</g>`;
      };
      const [x, y] = cornerOf(page), out = x ? -1 : 1, turn = y ? out * 38 : 180 - out * 38;
      return sprig(x, y, turn, 1.05, a) + sprig(x + out * 170, y, turn + out * 8, 0.62, b);
    },
  },
};

// A strip down one side, after the printed cotton: dots, diamonds and flowers.
function band(x, [a, b, c]) {
  let out = rect(x, 0, 84, H, a);
  for (let y = 0, i = 0; y < H; y += 84, i++) {
    const mx = x + 42, my = y + 42;
    out += Array.from({ length: 10 }, (_, k) => dot(x + 6, y + 4 + k * 8.4, 1.9, c) + dot(x + 78, y + 4 + k * 8.4, 1.9, c)).join("");
    out += i % 2
      ? path(`M${mx} ${my - 34}l24 34l-24 34l-24 -34Z`, `fill="none" stroke="${c}" stroke-width="3.5"`) + path(`M${mx} ${my - 17}l12 17l-12 17l-12 -17Z`, `fill="${b}"`) + [[-22, -28], [22, -28], [-22, 28], [22, 28]].map(([dx, dy]) => dot(mx + dx, my + dy, 3.4, c)).join("")
      : Array.from({ length: 8 }, (_, k) => { const t = (k / 8) * Math.PI * 2; return dot(mx + Math.cos(t) * 21, my + Math.sin(t) * 21, 6.4, c) + dot(mx + Math.cos(t + 0.39) * 32, my + Math.sin(t + 0.39) * 32, 2.2, c); }).join("") + dot(mx, my, 9, b);
  }
  return out;
}

export const DECOR = Object.entries(KINDS).map(([id, k]) => ({ id, label: k.label }));

// The decoration's colours always come from the look, so the two match.
export function decorColors(look) {
  const hsl = ([h, s], l) => `hsl(${h} ${s}% ${l}%)`;
  return [hsl(look.accent, 48), hsl(look.pop || look.paper, 46), hsl([look.paper[0], Math.min(look.paper[1], 60)], 86)];
}

const drawn = new Map();
function picture(page, last, { kind, seed, colors }) {
  const id = `${kind}|${seed}|${colors.join()}|${page}|${last}`;
  if (!drawn.has(id)) {
    const outside = page === 0 || page === last;
    const draw = outside ? KINDS[kind].cover : KINDS[kind].page;
    const shapes = draw?.(random(seed + page * 97), colors, page);
    drawn.set(id, shapes ? `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${shapes}</svg>`)}") 0 0 / 100% 100% no-repeat` : null);
    if (drawn.size > 400) drawn.delete(drawn.keys().next().value);
  }
  return drawn.get(id);
}

// The element to add to a page, or null.
export function decorElement(page, last, decor) {
  if (!KINDS[decor?.kind]) return null;
  const background = picture(page, last, decor);
  if (!background) return null;
  const outside = page === 0 || page === last;
  return { over: outside, el: { type: "static", key: `design-decor-${page}`, content: "", style: { top: 0, left: 0, width: W, height: H, zIndex: outside ? 3 : 0, background, pointerEvents: "none" } } };
}
