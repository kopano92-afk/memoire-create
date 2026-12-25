import { NFC_PAGE } from "./design";

// ── Ready-made words ────────────────────────────────────────────────
// Turns the quick answers into headlines, captions and letters by filling the
// text boxes a template already has. No AI service is involved.
const PLACEHOLDER = /lorem ipsum|goes here|go here|periodical publication|author name|photographer|photography by|^by [A-Z]+|editor's letter|place a photo caption|here, you can place|photo caption|drop-cap|second column|closing column|your readers|cover story|engaging photos|wedding is a ceremony|western custom|flower (bouquet|symbolism)|arrangement of flowers|integer laoreet|bouquet may seem|include some contact/i;
const SKIP_KEYS = /barcode|^num|numeral|plate|ing-list|meth-list|rdesc|^desc\d|bg-num|stat|price|qr|nfc|contact/i;
const EDITION = /vol\. ?\d|issue no|issue number|month year|^'\d\d/i;

const LINES = {
  "Relationships & Friendships": ["Every photo here is a day worth keeping.", "The small moments turned out to be the big ones.", "Some people just make life better.", "Here is to everything still ahead of us."],
  Wedding: ["Two families, one very full heart.", "A day we will tell stories about for years.", "Everyone we love, in one place.", "The start of everything."],
  Birthdays: ["Another year of stories worth telling.", "Surrounded by the people who matter most.", "Here is to more laughs, more cake and more of you.", "Some people make every room brighter."],
  Graduation: ["Every early morning led here.", "The hard work finally has a photo to go with it.", "This one is for everyone who helped along the way.", "The next chapter starts now."],
  "Matric Dance": ["Twelve years, one unforgettable night.", "Dressed up, grown up and ready for it.", "The photos our children will laugh at one day.", "One last night, all together."],
  "Baby Shower": ["You were loved long before you arrived.", "So many people cannot wait to meet you.", "Tiny clothes, big dreams.", "The best chapter is about to begin."],
  Food: ["Good food tastes better when it is shared.", "Made slowly, eaten quickly.", "Every plate has a story.", "Pull up a chair, there is always enough."],
  "Fashion & Travel": ["The view was good. The company was better.", "Collected along the way.", "Some days just look like a magazine.", "Proof that we were there."],
  Minimalist: ["The ordinary days, kept properly.", "Nothing staged, everything real.", "A few moments worth holding on to.", "Kept here so we do not forget."],
};

const OPENINGS = {
  "Relationships & Friendships": "This is for all the days we want to keep.",
  Wedding: "This is the story of the day everything changed.",
  Birthdays: "Today is all about you.",
  Graduation: "You did it, and we could not be prouder.",
  "Matric Dance": "This was the night everyone talked about for months.",
  "Baby Shower": "We have been dreaming about you for a long time.",
  Food: "This one is for everyone who has ever asked for the recipe.",
  "Fashion & Travel": "These are the days we keep going back to.",
  Minimalist: "These pages hold the moments that mattered.",
};

const sentence = (text) => {
  const t = (text || "").trim();
  if (!t) return "";
  const s = t[0].toUpperCase() + t.slice(1);
  return /[.!?…"”]$/.test(s) ? s : `${s}.`;
};
const isUpper = (s) => /[A-Z]/.test(s) && s === s.toUpperCase();
const isLower = (s) => /[a-z]/.test(s) && s === s.toLowerCase();
export const matchCase = (text, like) => (isUpper(like) ? text.toUpperCase() : isLower(like) ? text.toLowerCase() : text);

function takeSentences(list, limit) {
  let out = "";
  for (const s of list) {
    const next = out ? `${out} ${s}` : s;
    if (next.length > limit) { if (out) break; else continue; }
    out = next;
  }
  return out;
}

const dateParts = (date) => {
  const [year, month] = (date || "").split("-").map(Number);
  if (!year) return null;
  const name = month ? new Date(year, month - 1, 1).toLocaleString("en-ZA", { month: "long" }) : "";
  return { year: String(year), month: name, monthNumber: month, label: name ? `${name} ${year}` : String(year) };
};

// Returns { [fieldKey]: text } for the boxes that should change.
export function writeWords(Template, category, brief) {
  const names = brief.names.trim();
  const place = brief.place.trim();
  const when = dateParts(brief.date);
  const { story, love, study, age, message } = brief.answers || {};
  const lines = [...(LINES[category] || LINES.Minimalist)];
  const personal = [sentence(story), sentence(love)].filter(Boolean);
  const paragraph = [OPENINGS[category] || OPENINGS.Minimalist, ...personal, sentence(message), ...lines].filter(Boolean);
  const captions = [...personal, place && when ? `${place}, ${when.label}.` : sentence(place || when?.label), ...lines].filter(Boolean);
  let captionAt = 0;
  const nextCaption = (limit) => {
    for (let i = 0; i < captions.length; i++) {
      const c = captions[(captionAt + i) % captions.length];
      if (c.length <= limit) { captionAt += i + 1; return c; }
    }
    return "";
  };
  // Long text boxes start at different sentences so pages do not repeat.
  let turn = 0;
  const nextParagraph = (limit) => {
    const at = turn++ % paragraph.length;
    return takeSentences([...paragraph.slice(at), ...paragraph.slice(0, at)], limit);
  };

  const pages = Template.PAGES || [];
  const last = pages.length - 1;
  const words = {};
  let quoteUsed = false, letterUsed = false;

  pages.forEach((els, page) => {
    if (page === NFC_PAGE) return;
    const texts = els.filter((el) => el.type === "text");
    const set = (el, text) => { if (text && text !== el.defaultText) words[el.key] = text; };
    texts.forEach((el) => {
      const old = el.defaultText || "";
      const key = el.key.replace(/^[a-z]+\d+-/i, "").replace(/^\d+-/, "");

      if (names && (/^your name here$/i.test(old) || /^names?$/.test(key))) return set(el, matchCase(names, old));
      if (/classyear|^year$|classline|seal-year/.test(key) || /class of '?\d\d/i.test(old)) {
        if (!when) return;
        const dated = old.replace(/\b20\d\d\b/, when.year).replace(/'\d\d\b/, `'${when.year.slice(2)}`);
        if ((page === 0 || page === last) && names && /vol\./i.test(old)) return set(el, matchCase(`${names} — class of ${when.year}`, old));
        return set(el, dated);
      }
      if (/^age$/.test(key) || /^chapter \d+$/i.test(old)) return age ? set(el, old.replace(/\d+/, age)) : undefined;
      if (SKIP_KEYS.test(key) && !EDITION.test(old)) return;
      if (study && category === "Graduation" && /^sub$/.test(key) && page === 0 && !EDITION.test(old)) return set(el, matchCase(study, old));
      if (/^(january|february|march|april|may|june|july|august|september|october|november|december)\b.*20\d\d$/i.test(old)) {
        return when ? set(el, matchCase(when.label, old)) : undefined;
      }
      if (/^\d\d\.\d\d\.20\d\d$/.test(old)) return when ? set(el, `${String(when.monthNumber || 1).padStart(2, "0")}.${when.year}`) : undefined;
      if (message && !quoteUsed && /quote/.test(key) && old.length > 30) { quoteUsed = true; return set(el, matchCase(`“${sentence(message)}”`, old)); }

      if (/letter|vows/.test(key) || (/body/.test(key) && old.length > 90 && !letterUsed && category !== "Food")) {
        letterUsed = true;
        const hello = names && /letter/.test(key) ? `Dear ${names}, ` : "";
        return set(el, hello + takeSentences(paragraph, Math.max(120, old.length)));
      }
      if (PLACEHOLDER.test(old)) {
        return set(el, matchCase(old.length > 90 ? nextParagraph(Math.min(old.length, 420)) : nextCaption(Math.max(46, old.length)) || lines[0], old));
      }
      if (/caption/.test(key) && old.length > 28 && personal.length && captionAt < personal.length + 1) {
        return set(el, matchCase(nextCaption(Math.max(60, old.length * 1.2)), old));
      }
    });

    // The front and back covers always carry the name.
    if (names && (page === 0 || page === last) && !texts.some((el) => words[el.key]?.toLowerCase().includes(names.toLowerCase()))) {
      const spot = texts.find((el) => EDITION.test(el.defaultText || "") && !/barcode/.test(el.key))
        || texts.find((el) => /(^|-)(sub\w*|eyebrow|caption|hand|tagline)$/.test(el.key))
        || (page === 0 && texts[0]);
      if (spot) {
        const extra = category === "Graduation" && study ? study : when?.label || place;
        const roomy = (spot.defaultText || "").length >= 14;
        words[spot.key] = matchCase(/the wedding of/i.test(spot.defaultText) ? `The wedding of ${names}` : roomy && extra ? `${names} — ${extra}` : names, spot.defaultText);
      }
    }
  });
  return words;
}
