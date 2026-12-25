import { createContext, createElement, Fragment, useContext, useMemo, useSyncExternalStore } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { WORDS } from "./siteWords";

// Everything the owner can change about the website from the admin site. It is
// public, so nothing private may go in here. It sits next to the template
// defaults because the live database rules let every visitor read that
// collection, while most of the settings collection is closed to them.
//
// words:    { [key]: text }      only what differs from siteWords.js
// pictures: { [key]: url }
// hidden:   { [section]: true }
// notice:   { on, text, link }
// film:     { url, name } or null for the film that comes with the site
// tap:      { templateId, plays: "pages" | "video", videoUrl, videoName } or null
// faqs:     [{ category, items: [{ q, a }] }] or null for the ones in faqs.js
const EMPTY = { words: {}, pictures: {}, hidden: {}, notice: null, film: null, tap: null, faqs: null };
const PARTS = Object.keys(EMPTY);
const KEY = "memoire-site"; // the last copy, so returning visitors never see old words flash by
const target = () => doc(db, "template_defaults", "homepage");
const clean = (data) => Object.fromEntries(PARTS.map((k) => [k, data?.[k] ?? EMPTY[k]]));

const cached = () => {
  try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return EMPTY; }
};

let site = null;
let loading = null;
const listeners = new Set();
const put = (next) => {
  site = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private browsing */ }
  listeners.forEach((tell) => tell());
};
const now = () => (site ??= cached());

// Rejects when the saved copy can't be read, so an editor never saves over it.
export function loadSite() {
  loading ??= getDoc(target()).then((snap) => { put(clean(snap.data())); return site; }).catch((err) => { loading = null; throw err; });
  return loading;
}

const subscribe = (tell) => {
  listeners.add(tell);
  loadSite().catch((err) => console.error("Failed to load the website's words and pictures:", err));
  return () => listeners.delete(tell);
};

export async function saveSite(changes) {
  await setDoc(target(), { ...changes, updatedAt: serverTimestamp() }, { mergeFields: [...Object.keys(changes), "updatedAt"] });
  put({ ...now(), ...changes });
}

// The editor in the admin site shows the real pages with changes that are not saved yet.
export const SiteDraft = createContext(null);
export const useEditing = () => useContext(SiteDraft) !== null;
export function useSite() {
  const live = useSyncExternalStore(subscribe, now);
  return useContext(SiteDraft) || live;
}

// *Stars* around words make them gold and slanted, as in "Your *turn*".
export const plainWords = (text) => text.replace(/\*([^*]+)\*/g, "$1");
const pretty = (text) => text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? createElement("em", { key: i }, part) : part));

export const wordsOf = (site, key) => site.words[key] ?? WORDS[key] ?? "";

// One piece of text on the website that the owner can change. `fill` holds the
// values for parts such as {designs}.
export function T({ k, fill }) {
  const site = useSite();
  const editing = useEditing();
  const text = wordsOf(site, k).replace(/\{(\w+)\}/g, (all, name) => fill?.[name] ?? all);
  return editing ? createElement("span", { "data-edit": k }, text ? pretty(text) : "(empty)") : createElement(Fragment, null, pretty(text));
}

// One picture on the website that the owner can change.
export function Pic({ k, src, ...rest }) {
  const site = useSite();
  const editing = useEditing();
  return createElement("img", { alt: "", ...rest, src: site.pictures[k] || src, ...(editing && { "data-pic": k }) });
}

// The Tap to unlock choice with its design, or null when nothing is picked (or the design is gone).
export function tapDesign(tap, templates) {
  const template = tap && templates.find((t) => t.id === tap.templateId);
  return template ? { template, video: tap.plays === "video" && tap.videoUrl ? tap.videoUrl : null } : null;
}
export function useTapDesign(templates) {
  const { tap } = useSite();
  return useMemo(() => tapDesign(tap, templates), [tap, templates]);
}
