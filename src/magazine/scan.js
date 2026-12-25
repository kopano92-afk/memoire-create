import { NFC_PAGE } from "./design";
import { matchCase } from "./words";

// ── The Scan & Tap page ─────────────────────────────────────────────
// Page 11 can hold an NFC tag, one or two QR codes, or none of them, in which
// case the template shows another photo page there instead. The choice lives in
// the magazine's design as { tag, codes }, so print and digital always match.

export const SCAN_KINDS = [
  { id: "video", label: "A video", qr: "Scan for the video", tag: "Tap to watch the video" },
  { id: "photos", label: "More photos", qr: "Scan for more photos", tag: "Tap to see more photos" },
  { id: "song", label: "A song or playlist", qr: "Scan for the music", tag: "Tap to hear the music" },
  { id: "message", label: "A message", qr: "Scan for a message", tag: "Tap to open a message" },
  { id: "other", label: "Something else", qr: "Scan to open", tag: "Tap to open" },
];
const kindOf = (id) => SCAN_KINDS.find((k) => k.id === (id || "other"));

// Magazines made before this choice existed only have the order's nfc setting.
export const showsScanPage = (design, nfc) =>
  design?.scan ? !!design.scan.tag || design.scan.codes > 0 : nfc !== false;
export const wantsTag = (design, nfc) => (design?.scan ? !!design.scan.tag : nfc !== false);
export const codesWanted = (design, nfc) => (design?.scan ? design.scan.codes : nfc !== false ? 2 : 0);

export function parseNfcValue(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed;
  } catch {
    // An older value: just the link itself.
  }
  return { type: "link", url: raw };
}
export const stringifyNfcValue = (value) => JSON.stringify(value);

// Adds https:// when it was left out. Returns null when it is not a web link.
export function cleanLink(text) {
  const t = (text || "").trim();
  if (!t || /\s/.test(t)) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(t) ? t : `https://${t}`);
    return /^https?:$/.test(url.protocol) && /\.[a-z]{2,}$/i.test(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
}

// The fields on a template's Scan & Tap page that hold a link.
export function scanFields(Template) {
  const fields = {};
  (Template.PAGES?.[NFC_PAGE] || []).forEach((el) => {
    if (!/^(qr|nfc)/.test(el.type)) return;
    if (/nfc/i.test(el.key)) fields.tag = el.key;
    else if (/qr-?1/i.test(el.key)) fields.qr1 = el.key;
    else if (/qr-?2/i.test(el.key)) fields.qr2 = el.key;
  });
  return fields;
}

// What the customer chose so far, in the shape the choice screen edits.
// `on` is null until they have chosen.
export function readScan(Template, design, nfc, textValues) {
  const f = scanFields(Template);
  const tagValue = textValues[f.tag] || "";
  const links = [textValues[f.qr1] || "", textValues[f.qr2] || ""];
  const kinds = design.scan?.kinds || [];
  const chosen = !!design.scan || !!tagValue || links.some(Boolean);
  return {
    on: chosen ? showsScanPage(design, nfc) : null,
    tag: design.scan ? !!design.scan.tag : true,
    tagValue,
    tagKind: design.scan?.tagKind || "",
    codes: design.scan ? design.scan.codes : links.filter(Boolean).length,
    links: links.map((url, i) => ({ url, kind: kinds[i] || "" })),
  };
}

export const isScanOn = (choice) => !!choice.on && (choice.tag || choice.codes > 0);

export function scanDesign(choice) {
  if (!isScanOn(choice)) return { tag: false, codes: 0 };
  return { tag: choice.tag, codes: choice.codes, tagKind: choice.tagKind, kinds: choice.links.map((l) => l.kind) };
}

// A link that is filled in but would not open. Empty ones can be added later.
export function hasBadLink(choice) {
  if (!isScanOn(choice)) return false;
  const tag = parseNfcValue(choice.tagValue);
  if (choice.tag && tag?.type === "link" && tag.url && !cleanLink(tag.url)) return true;
  return choice.links.slice(0, choice.codes).some((l) => l.url.trim() && !cleanLink(l.url));
}

// { [fieldKey]: link } for the page. Anything not wanted is left out.
export function scanValues(Template, choice) {
  const values = {};
  if (!isScanOn(choice)) return values;
  const f = scanFields(Template);
  if (choice.tag && f.tag) {
    const tag = parseNfcValue(choice.tagValue);
    if (tag?.type === "media") values[f.tag] = choice.tagValue;
    else if (cleanLink(tag?.url)) values[f.tag] = stringifyNfcValue({ type: "link", url: cleanLink(tag.url) });
  }
  [f.qr1, f.qr2].slice(0, choice.codes).forEach((key, i) => {
    const url = cleanLink(choice.links[i].url);
    if (key && url) values[key] = url;
  });
  return values;
}

// Wording on the page that matches what is there to scan or tap.
export function scanWords(Template, choice) {
  const words = {};
  if (!isScanOn(choice)) return words;
  const uploaded = parseNfcValue(choice.tagValue);
  const tagKind = kindOf(choice.tagKind || (uploaded?.type === "media" && (uploaded.mediaType === "video" ? "video" : "photos")));
  (Template.PAGES?.[NFC_PAGE] || []).filter((el) => el.type === "text").forEach((el) => {
    const old = el.defaultText || "";
    const set = (text) => { if (text) words[el.key] = matchCase(text, old); };
    if (/nfc/i.test(el.key)) {
      if (/note/i.test(el.key)) set("Hold your phone close to this circle to open it.");
      else set(tagKind.tag);
      return;
    }
    const code = /qr-?([12])/i.exec(el.key);
    if (code) return set(kindOf(choice.links[code[1] - 1].kind).qr);
    if (!/scan|tap|nfc|qr/i.test(old)) return;
    const camera = `oint your phone camera at ${choice.codes > 1 ? "a code" : "the code"}`;
    if (old.length > 40) set(!choice.codes ? "Hold your phone near the circle and it opens by itself." : choice.tag ? `P${camera}, or hold your phone near the circle.` : `P${camera} to open it.`);
    else if (!choice.tag || !choice.codes) set(choice.tag ? "Tap me" : "Scan me");
  });
  return words;
}

// The design to print: a code nobody added a link to is left off the page.
export function printableDesign(Template, design, nfc, textValues) {
  const f = scanFields(Template);
  if (!f.qr1 || !showsScanPage(design, nfc)) return design;
  const codes = codesWanted(design, nfc), tag = wantsTag(design, nfc);
  const skip = ["qr1", "qr2"].filter((part) => !textValues[f[part]]);
  const left = ["qr1", "qr2"].slice(0, codes).some((part) => !skip.includes(part));
  return { ...design, scan: { ...design.scan, tag, codes: left ? codes : 0, skip } };
}

// Lines for the order summary, and what still has no link.
export function describeScan(Template, design, nfc, textValues) {
  const f = scanFields(Template);
  const extras = [], missing = [];
  const add = (label, key, opens) => {
    extras.push({ label, detail: opens || "No link added yet" });
    if (!opens && key) missing.push(label);
  };
  if (wantsTag(design, nfc)) {
    const tag = parseNfcValue(textValues[f.tag]);
    add("NFC tag", f.tag, tag?.type === "media" ? `Opens the ${tag.mediaType === "video" ? "video" : "photo"} you uploaded` : tag?.url && `Opens ${tag.url}`);
  }
  const codes = codesWanted(design, nfc);
  [f.qr1, f.qr2].slice(0, codes).forEach((key, i) => {
    const url = textValues[key];
    add(codes > 1 ? `QR code ${i + 1}` : "QR code", key, url && `Opens ${url}`);
  });
  return { extras, missing };
}
