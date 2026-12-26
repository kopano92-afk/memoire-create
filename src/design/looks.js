// What each occasion is called, and which photographed cover it uses. The
// colours are the same for every occasion: they live in theme.css.
export const LOOKS = {
  "Matric Dance": { label: "Matric dance", occ: "matric" },
  "Wedding": { label: "Wedding", occ: "wedding" },
  "Graduation": { label: "Graduation", occ: "graduation" },
  "Birthdays": { label: "Birthday", occ: "birthday" },
  "Relationships & Friendships": { label: "Love & friendship" },
  "Fashion & Travel": { label: "Fashion & travel", occ: "because" },
  "Baby Shower": { label: "Baby" },
  "Food": { label: "Food" },
  "Minimalist": { label: "Just my photos" },
};
export const FALLBACK = "Matric Dance";

export const lookOf = (category) => LOOKS[category] || (category?.startsWith("Food") ? LOOKS.Food : LOOKS.Minimalist);

// Occasions with a photographed cover on the homepage.
// name: the magazine title until the visitor types their own. Never a person's
// name: samples only show titles. The film in public/site/film shows them too.
// m: masthead colour on the cover.
export const COVERS = {
  birthday: { category: "Birthdays", name: "Celebrate", m: "#ffffff", lines: ["The birthday issue", "Cake first,\nquestions later"] },
  matric: { category: "Matric Dance", name: "Send-Off", m: "#e8d5b0", lines: ["The matric dance issue", "The dress, the car,\nthe entrance"] },
  graduation: { category: "Graduation", name: "The Grad", m: "#e8d5b0", lines: ["The graduation issue", "All those nights.\nNow this day."] },
  wedding: { category: "Wedding", name: "Forever", m: "#ffffff", lines: ["The wedding issue", "The vows, the veil,\nthe dance floor"] },
  because: { category: "Fashion & Travel", name: "Studio", m: "#1a1714", light: true, lines: ["The no-reason issue", "Some people belong\non a cover"] },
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
