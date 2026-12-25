import { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";

// What the owner picks for the homepage. It sits next to the template defaults
// because the live database rules let visitors read that collection; most of the
// settings collection is closed to visitors who are not signed in.
const homepage = () => doc(db, "template_defaults", "homepage");

// tap: null (the visitor's own cover and the sample film), or
// { templateId, plays: "pages" | "video", videoUrl, videoName }.
export async function loadTapChoice() {
  const snap = await getDoc(homepage());
  return snap.data()?.tap || null;
}

export const saveTapChoice = (tap) => setDoc(homepage(), { tap, updatedAt: serverTimestamp() }, { mergeFields: ["tap", "updatedAt"] });

export function useTapChoice() {
  const [tap, setTap] = useState(null);
  useEffect(() => {
    let on = true;
    loadTapChoice().then((t) => on && setTap(t)).catch((err) => console.error("Failed to load the homepage choice:", err));
    return () => { on = false; };
  }, []);
  return tap;
}

// The saved choice with its design, or null when nothing is picked (or the design is gone).
export function tapDesign(tap, templates) {
  const template = tap && templates.find((t) => t.id === tap.templateId);
  return template ? { template, video: tap.plays === "video" && tap.videoUrl ? tap.videoUrl : null } : null;
}
