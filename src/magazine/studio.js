import { cropPhoto } from "./photoAnalysis";
import { DESIGN_KEY, EMPTY_DESIGN } from "./design";
import { DECOR, decorColors } from "./decor";
import { adaptLayout, buildMagazine, choosePhotos, collectSlots } from "./layout";
import { biggestText, styleMagazine } from "./looks";
import { canMix, getMixTemplate, makeMix } from "./mix";
import { EMPTY_BRIEF, moodTemplates } from "./brief";
import { matchCase, writeWords } from "./words";

// ── The design studio ───────────────────────────────────────────────
// Makes new magazine designs for the shop out of the ones we have: pages from
// several templates, a new set of colours and fonts, drawn decoration, new photo
// layouts and a name. It all runs in the browser, so it costs nothing.
const FAT = "'Abril Fatface', serif", TALL = "'Bebas Neue', sans-serif", LOUD = "'Archivo Black', sans-serif", ROUND = "'Syne', sans-serif", THIN = "'Italiana', serif";
const PLAYFAIR = "'Playfair Display', serif", GARAMOND = "'Cormorant Garamond', serif", SANS = "'DM Sans', sans-serif", GEORGIA = "Georgia, serif";

// paper and accent are [hue, saturation]; pop is a third colour for the decoration.
export const PALETTES = [
  { name: "Marigold", moods: ["bold"], paper: [44, 88], accent: [14, 85], pop: [212, 70], fonts: [LOUD, SANS] },
  { name: "Cobalt", moods: ["bold"], paper: [214, 60], accent: [226, 78], pop: [28, 95], fonts: [TALL, SANS] },
  { name: "Tangerine", moods: ["bold"], paper: [26, 85], accent: [18, 88], pop: [175, 65], fonts: [ROUND, SANS] },
  { name: "Jacaranda", moods: ["bold", "soft"], paper: [262, 48], accent: [265, 55], pop: [44, 85], fonts: [FAT, SANS] },
  { name: "Lime", moods: ["bold"], paper: [76, 62], accent: [150, 60], pop: [262, 60], fonts: [LOUD, SANS] },
  { name: "Taxi", moods: ["bold", "dramatic"], paper: [48, 92], accent: [40, 90], pop: [0, 0], fonts: [TALL, SANS] },
  { name: "Champagne", moods: ["classic", "soft"], paper: [40, 45], accent: [38, 48], pop: [28, 30], fonts: [THIN, SANS] },
  { name: "Ink", moods: ["classic", "dramatic"], paper: [215, 18], accent: [220, 35], pop: [40, 55], fonts: [PLAYFAIR, SANS] },
  { name: "Oxford", moods: ["classic"], paper: [218, 32], accent: [350, 52], pop: [42, 60], fonts: [PLAYFAIR, GEORGIA] },
  { name: "Ivory", moods: ["classic", "natural"], paper: [38, 28], accent: [30, 35], pop: [160, 18], fonts: [GARAMOND, SANS] },
  { name: "Emerald", moods: ["classic", "dramatic"], paper: [160, 34], accent: [44, 55], pop: [158, 55], fonts: [FAT, SANS] },
  { name: "Rooibos", moods: ["natural"], paper: [18, 48], accent: [12, 62], pop: [95, 28], fonts: [FAT, SANS] },
  { name: "Karoo", moods: ["natural"], paper: [32, 42], accent: [22, 52], pop: [198, 30], fonts: [GARAMOND, SANS] },
  { name: "Fynbos", moods: ["natural", "soft"], paper: [92, 24], accent: [110, 28], pop: [16, 60], fonts: [PLAYFAIR, SANS] },
  { name: "Olive", moods: ["natural"], paper: [70, 28], accent: [64, 38], pop: [30, 62], fonts: [THIN, SANS] },
  { name: "Terracotta", moods: ["natural", "bold"], paper: [16, 55], accent: [14, 60], pop: [200, 40], fonts: [ROUND, SANS] },
  { name: "Lavender", moods: ["soft"], paper: [258, 38], accent: [262, 35], pop: [36, 60], fonts: [GARAMOND, SANS] },
  { name: "Peach", moods: ["soft"], paper: [24, 72], accent: [16, 58], pop: [160, 30], fonts: [THIN, SANS] },
  { name: "Mist", moods: ["soft", "classic"], paper: [200, 32], accent: [204, 40], pop: [30, 48], fonts: [GARAMOND, SANS] },
  { name: "Midnight", moods: ["dramatic"], paper: [232, 42], accent: [42, 60], pop: [228, 45], fonts: [THIN, SANS] },
  { name: "Ruby", moods: ["dramatic"], paper: [352, 42], accent: [352, 62], pop: [40, 58], fonts: [PLAYFAIR, SANS] },
  { name: "Plum", moods: ["dramatic", "soft"], paper: [292, 26], accent: [286, 34], pop: [38, 62], fonts: [FAT, SANS] },
  { name: "Copper", moods: ["dramatic", "classic"], paper: [20, 30], accent: [24, 62], pop: [190, 28], fonts: [ROUND, SANS] },
];

const DECOR_FOR = {
  soft: ["blobs", "leaves", "arcs", "sparkle", "lines"], bold: ["confetti", "checker", "burst", "halftone", "steps", "arcs", "waves", "shweshwe"],
  classic: ["deco", "lines", "leaves", "shweshwe"], natural: ["leaves", "blobs", "waves", "steps", "shweshwe", "arcs"], dramatic: ["deco", "burst", "halftone", "sparkle", "lines", "checker"],
};

const NOUNS = {
  Wedding: ["Vows", "Promise", "Forever", "First Dance", "Union", "Yes"], Birthdays: ["Party", "Encore", "Candles", "Toast", "Big Day", "Cake Club"],
  Graduation: ["Honours", "Finale", "Cap Toss", "Milestone", "Next Chapter"], "Matric Dance": ["Entrance", "Last Dance", "Red Carpet", "Big Night", "Arrival"],
  "Relationships & Friendships": ["Duet", "Always", "Letters", "Us Two", "Day Ones"], "Fashion & Travel": ["Postcards", "Runway", "Departures", "Atlas", "Off Duty"],
  "Baby Shower": ["Lullaby", "Little One", "Hello", "Nest", "First Steps"], Food: ["Table", "Feast", "Kitchen", "Sunday Lunch", "Second Helping"], Minimalist: ["Archive", "Edit", "Album", "Quiet Days", "Contact Sheet"],
};
const SAYS = { confetti: "confetti in the margins", burst: "a sunburst behind the photos", arcs: "rainbow arcs in the corners", checker: "a checkerboard edge", blobs: "soft shapes behind the photos", lines: "fine editorial lines", halftone: "comic-print dots", waves: "wavy stripes", sparkle: "sparkles on every page", deco: "an art deco frame", shweshwe: "a shweshwe print edge", steps: "painted step patterns", leaves: "leaves growing in from the corners" };

const one = (list) => list[Math.floor(Math.random() * list.length)];
const shuffled = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
const other = (list, not) => one(list.length > 1 ? list.filter((x) => x !== not) : list);
const seed = () => 1 + Math.floor(Math.random() * 1e6);

const palettesFor = (mood) => PALETTES.filter((p) => p.moods.includes(mood));
const RICH = { bold: 0.6, natural: 0.72, soft: 0.76 };
const lookOf = ({ paper, accent, pop, fonts, name }, mood) => ({ paper, accent, pop, fonts, name, deep: true, ...(RICH[mood] && { rich: RICH[mood] }) });
export const newName = (look, category, not) => `${look.name} ${other(NOUNS[category] || NOUNS.Minimalist, not)}`;
export const newDecor = (mood, look, not) => ({ kind: other(DECOR_FOR[mood], not), seed: seed(), colors: decorColors(look) });

// Which designs to take pages from. The first gives the covers and the price.
function pickSources(templates, category, mood, likes) {
  const usable = templates.filter((t) => typeof t.id === "number" && canMix(t.id));
  if (likes.length > 1) return shuffled(likes).slice(0, 4);
  const inMood = new Set(moodTemplates(mood));
  // Pages made for another occasion have titles that would not fit this one.
  const rank = (t) => Math.random() + (t.category === category ? 2 : 0) + (inMood.has(t.id) ? 0.5 : 0);
  const rest = usable.map((t) => [rank(t), t]).sort((a, b) => b[0] - a[0]).map(([, t]) => t);
  const first = likes[0] || (rest.find((t) => t.category === category) || rest[0]).id;
  return [first, ...rest.filter((t) => t.id !== first).slice(0, 2 + Math.floor(Math.random() * 2)).map((t) => t.id)];
}

// The words on the pages: ready-made lines instead of filler, and the design's
// own name where a template prints its name.
function wordsFor(Template, mix, templates, category, name) {
  const words = writeWords(Template, category, EMPTY_BRIEF);
  [0, Template.PAGES.length - 1].forEach((page) => { const el = biggestText(Template, page); if (el && (page === 0 || biggestText(Template, 0)?.defaultText === el.defaultText)) words[el.key] = matchCase(name, el.defaultText); });
  Template.PAGES.forEach((els, page) => {
    const old = templates.find((t) => t.id === mix.pages[page])?.name;
    if (!old) return;
    const bare = old.replace(/^the /i, "");
    els.filter((el) => el.type === "text" && el.defaultText).forEach((el) => {
      const said = el.defaultText.trim().replace(/\s+/g, " ").toLowerCase();
      if (said === old.toLowerCase() || said === bare.toLowerCase()) words[el.key] = matchCase(name, el.defaultText);
    });
  });
  return words;
}

// Draws a recipe: { category, mood, sources, mix, look, decor, layout, name, desc }.
// `pool` are addresses of sample photos, `own` the owner's sorted photos.
export async function drawDesign(recipe, { templates, pool, own = [] }) {
  const { mix, look, decor, name, category } = recipe;
  const Template = getMixTemplate(mix);
  let { layout } = recipe;
  let placements = recipe.placements || [];
  if (!layout) {
    if (own.length) {
      const room = collectSlots(Template, true, EMPTY_DESIGN).length;
      const chosen = choosePhotos(own, Math.min(own.length, Math.round(room * 1.2)), 0.4);
      ({ layout, placements } = buildMagazine({ Template, nfc: true, overrides: {}, photos: chosen, current: EMPTY_DESIGN, coverId: null, remix: true, chaos: 0.3 }));
    } else {
      const now = collectSlots(Template, true, EMPTY_DESIGN).length;
      layout = adaptLayout({ Template, nfc: true, target: now + Math.floor(Math.random() * 7) - 3, remix: true });
    }
  }
  const words = wordsFor(Template, mix, templates, category, name);
  const { colors, styles } = await styleMagazine({ Template, look, layout, textValues: {}, words, lockedText: new Set(), coverRoom: 800 });

  const photos = {};
  const uploads = {};
  (placements || []).forEach(({ slot, photo, crop }) => { uploads[slot.key] = { photo, crop }; });
  await Promise.all(Object.entries(uploads).map(async ([key, { photo, crop }]) => { photos[key] = URL.createObjectURL(await cropPhoto(photo.thumb, crop, 700, 900, 0.85)); }));
  const samples = recipe.samples || shuffled(pool);
  let at = 0;
  collectSlots(Template, true, layout).sort((a, b) => Number(!!b.cover) - Number(!!a.cover)).forEach((s) => {
    if (!photos[s.key]) photos[s.key] = recipe.kept?.[s.key] || samples[at++ % samples.length] || "";
  });

  const design = {
    ...EMPTY_DESIGN, ...layout, colors, mix, look, decor, name, category,
    styled: Object.fromEntries(Object.keys(styles).map((k) => [k, true])),
  };
  return { recipe: { ...recipe, layout, placements, samples }, uploads, preset: { photos, textValues: words, textStyles: { ...styles, [DESIGN_KEY]: design } } };
}

export function newRecipe({ templates, category, mood, likes = [] }, taken = {}) {
  const feel = mood || one(Object.keys(DECOR_FOR));
  const sources = pickSources(templates, category, feel, likes);
  const palettes = palettesFor(feel);
  const look = lookOf(one(palettes.filter((p) => !taken.looks?.has(p.name)).length ? palettes.filter((p) => !taken.looks?.has(p.name)) : palettes), feel);
  const kinds = DECOR_FOR[feel].filter((k) => !taken.decor?.has(k));
  const decor = { ...newDecor(feel, look), ...(kinds.length && { kind: one(kinds) }) };
  taken.looks?.add(look.name);
  taken.decor?.add(decor.kind);
  let name = newName(look, category);
  for (let i = 0; i < 12 && taken.names?.has(name); i++) name = newName(look, category);
  taken.names?.add(name);
  const recipe = { category, mood: feel, sources, mix: makeMix(sources), look, decor, name };
  return { ...recipe, desc: describe(recipe) };
}

export function describe({ look, decor }) {
  const big = { [FAT]: "Rounded, heavy headlines", [TALL]: "Tall poster headlines", [LOUD]: "Big, loud headlines", [ROUND]: "Wide, modern headlines", [THIN]: "Slim, elegant headlines", [PLAYFAIR]: "Classic serif headlines", [GARAMOND]: "Light serif headlines" }[look.fonts[0]] || "Big headlines";
  return `${big} on ${look.name.toLowerCase()} pages${decor ? `, with ${SAYS[decor.kind]}` : ""}.`;
}

// One change to a design. Everything else about it stays the same. `named` means
// the owner chose the name, so it is left alone.
const renamed = (r, isNew) => (r.named ? r : { ...r, ...(isNew && { name: newName(r.look, r.category) }), desc: describe(r) });
export const CHANGES = {
  colours: (r) => {
    const look = lookOf(one(palettesFor(r.mood).filter((p) => p.name !== r.look.name)), r.mood);
    return renamed({ ...r, look, decor: r.decor && { ...r.decor, colors: decorColors(look) } }, true);
  },
  cover: (r) => {
    const [first, ...rest] = r.sources;
    const sources = [...rest, first];
    return { ...r, sources, mix: { likes: sources, pages: r.mix.pages.map((id, i) => (i === 0 || i === 11 ? sources[0] : id)) }, layout: null, placements: null };
  },
  pages: (r) => ({ ...r, mix: makeMix(r.sources, { previous: r.mix, locked: { 0: r.sources[0], 11: r.sources[0] } }), layout: null, placements: null }),
  layout: (r) => ({ ...r, layout: null, placements: null }),
  photos: (r) => ({ ...r, samples: null, kept: null, ...(r.placements?.length && { layout: null, placements: null }) }),
};
export const withDecor = (r, kind) => renamed({ ...r, decor: kind ? { kind, seed: seed(), colors: decorColors(r.look) } : null });

// A saved design, opened again.
export function recipeOf(saved) {
  const { mix, look, decor, boxes, splits, flips } = saved.textStyles[DESIGN_KEY];
  return { category: saved.category, mood: saved.mood, sources: mix.likes, mix, look, decor, name: saved.name, desc: saved.desc, named: true, layout: { boxes, splits, flips }, kept: saved.photos };
}
export { DECOR };
