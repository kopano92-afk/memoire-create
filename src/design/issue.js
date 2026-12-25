// The magazine a visitor starts on the homepage: name, occasion and photos.
// It follows them to the designs page and into the magazine maker. The photos
// only live in memory, so they are never uploaded before the customer uses them.
import { useSyncExternalStore } from "react";
import { FALLBACK, LOOKS, applyLook } from "./looks";

const KEY = "memoire-cover";
const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { name: String(saved.name || "").slice(0, 40), category: LOOKS[saved.category] ? saved.category : FALLBACK };
  } catch {
    return { name: "", category: FALLBACK };
  }
};

let issue = { ...read(), files: [], shots: [], likes: [] };
const listeners = new Set();
applyLook(issue.category);

export function setIssue(changes) {
  if (changes.category && !LOOKS[changes.category]) delete changes.category;
  issue = { ...issue, ...changes };
  if (changes.category) applyLook(changes.category);
  try {
    localStorage.setItem(KEY, JSON.stringify({ name: issue.name, category: issue.category }));
  } catch { /* private browsing */ }
  listeners.forEach((tell) => tell());
}

export const getIssue = () => issue;
export const useIssue = () => useSyncExternalStore((tell) => { listeners.add(tell); return () => listeners.delete(tell); }, getIssue);

// Opens photos as canvases small enough to draw on a cover.
export async function addShots(files) {
  const good = [];
  const shots = [];
  for (const file of files) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((yes, no) => {
        const i = new Image();
        i.onload = () => yes(i);
        i.onerror = no;
        i.src = url;
      });
      const r = Math.min(1, 1500 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = img.naturalWidth * r;
      c.height = img.naturalHeight * r;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      if (shots.length < 12) shots.push(c);
      good.push(file);
    } catch { /* not a photo this browser can open */ } finally {
      URL.revokeObjectURL(url);
    }
  }
  if (good.length) setIssue({ files: good, shots });
  return good.length;
}
