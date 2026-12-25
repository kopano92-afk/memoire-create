// The colour of each occasion. The colour a customer picks follows them from
// the homepage to the receipt. g: ground, i: ink on it, a: masthead,
// dark: the ink to use on white when i is too light for that.
export const LOOKS = {
  "Birthdays": { label: "Birthday", g: "#ff9fbc", i: "#4a0a22", a: "#ffffff", occ: "birthday" },
  "Matric Dance": { label: "Matric dance", g: "#0d4d3d", dark: "#0d4d3d", i: "#ffd9b8", a: "#ffd9b8", fade: "#05261d", occ: "matric" },
  "Graduation": { label: "Graduation", g: "#ffc02e", i: "#23140a", a: "#ffffff", occ: "graduation" },
  "Wedding": { label: "Wedding", g: "#cfe3bd", i: "#17351f", a: "#ffffff", occ: "wedding" },
  "Relationships & Friendships": { label: "Love & friendship", g: "#d92a17", dark: "#d92a17", i: "#ffffff", a: "#ffd2cc", fade: "#5c0d04" },
  "Fashion & Travel": { label: "Fashion & travel", g: "#2d4bff", dark: "#2d4bff", i: "#ffffff", a: "#ffd93b", fade: "#101f8a", occ: "because" },
  "Baby Shower": { label: "Baby", g: "#bfe2f5", i: "#0f3148", a: "#ffffff" },
  "Food": { label: "Food", g: "#ff7d1f", i: "#2b0f00", a: "#ffffff" },
  "Minimalist": { label: "Just my photos", g: "#e4e4e6", i: "#000000", a: "#ffffff" },
};
export const FALLBACK = "Birthdays";

export const lookOf = (category) => LOOKS[category] || (category?.startsWith("Food") ? LOOKS.Food : LOOKS.Minimalist);

export const lookVars = (category) => {
  const l = lookOf(category);
  return { "--g": l.g, "--i": l.i, "--a": l.a, "--fade": l.fade || l.i, "--ink": l.dark || l.i, "--onink": l.dark ? l.i : l.g };
};

export function applyLook(category) {
  const root = document.documentElement.style;
  Object.entries(lookVars(category)).forEach(([k, v]) => root.setProperty(k, v));
}

// Occasions with a photographed cover on the homepage.
// m: masthead colour on the cover.
export const COVERS = {
  birthday: { category: "Birthdays", name: "Lerato", m: "#ffffff", lines: ["The birthday issue", "Cake first,\nquestions later"] },
  matric: { category: "Matric Dance", name: "Ayanda", m: "#ffd9b8", lines: ["The matric dance issue", "The dress, the car,\nthe entrance"] },
  graduation: { category: "Graduation", name: "Zinhle", m: "#ffc02e", lines: ["The graduation issue", "All those nights.\nNow this day."] },
  wedding: { category: "Wedding", name: "Forever", m: "#ffffff", lines: ["The wedding issue", "The vows, the veil,\nthe dance floor"] },
  because: { category: "Fashion & Travel", name: "Naledi", m: "#e3202b", light: true, lines: ["The no-reason issue", "Some people belong\non a cover"] },
};
export const occOf = (category) => lookOf(category).occ || "because";

// One plain sentence per design, for the newsstand.
export const BLURBS = {
  30: "Pink, white and mostly photos, with one full page for birthday wishes.",
  58: "Loud colour, thick borders and tilted polaroids.",
  60: "Disposable-camera colours with yellow date stamps.",
  41: "Clean pages and big serif headlines.",
  59: "One dramatic full-page photo after another.",
  43: "Made for the send-off: dark pages, gold serif type and diagonal photo cuts.",
  35: "Your night told like a diary, from getting ready to the last song.",
  36: "Heavy headlines across full-page photos.",
  37: "Black, white and formal.",
  42: "Stacked wide photos, made for the car and the couple.",
  45: "Every page is one edge-to-edge photo with a short title.",
  46: "Full-page photos with solid blocks of colour in the corners.",
  1: "A classic for matric and varsity graduates.",
  44: "Full-page photos with very little text.",
  47: "Forest green and cream, with polaroids and round cut-outs.",
  64: "A formal class-year cover with room for a long story.",
  52: "Soft white pages, arched frames and overlapping photos.",
  55: "Rounded frames and fine lines on dusty rose.",
  54: "Sage green, wide margins and framed photos, like an art book.",
  53: "Full-page photos with crisp white text panels.",
  27: "A black-and-white wedding story with polaroid collages.",
  50: "Warm film light and handwritten notes over full-page photos.",
  51: "A scrapbook of arches, polaroids and film strips.",
  48: "Flash photos and handwriting, for couples and best friends.",
  49: "Full-page portraits with a frosted panel for your words.",
  29: "A travel journal with polaroids, tape and postmarks.",
  32: "White space, bright shapes and clean photo grids.",
  20: "Oversized headlines and an interview layout.",
  33: "Wide, film-like photos with quiet titles.",
  34: "Framed photos with plenty of air around them.",
  17: "High-contrast black and white.",
  18: "Warm tones for travel and portraits.",
  31: "Photos hung like a gallery show.",
  39: "Arched frames and soft green pages.",
  57: "Midnight blue with round moon-shaped photos.",
  56: "Soft oat and blush, like a baby book.",
  40: "Navy and gold with an oval portrait.",
  38: "One big photo and a handwritten title.",
  62: "Cherry red and lemon yellow with recipe cards.",
  61: "Rich photos and full recipe pages.",
  26: "Pink and yellow pages with a four-step recipe layout.",
  63: "Dark, full-page food photos with menu panels.",
  25: "Big type, recipe cards and interviews.",
  28: "Almost no words. The photos do the talking.",
  21: "Sharp headlines and angled photos for work stories.",
  23: "Grey and white with a seven-photo page.",
  19: "White space and quiet type.",
  22: "Soft tones and a nine-photo page.",
  24: "Portraits, short text and one dark feature page.",
};
