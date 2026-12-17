import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";

// Fetches ALL templates' availability in one read, shaped as:
// { [templateId]: { "12": { available: true }, "24": { available: false, reason } } }
export async function fetchAllAvailability() {
  try {
    const snap = await getDocs(collection(db, "template_availability"));
    const out = {};
    snap.forEach((d) => {
      out[d.id] = d.data().pageCounts || {};
    });
    return out;
  } catch (err) {
    console.error("Failed to load availability, defaulting to all available:", err.message);
    return {};
  }
}

export async function fetchTemplateAvailability(templateId) {
  try {
    const snap = await getDoc(doc(db, "template_availability", String(templateId)));
    return snap.exists() ? (snap.data().pageCounts || {}) : {};
  } catch (err) {
    console.error("Failed to load template availability:", err.message);
    return {};
  }
}

// entry missing / available !== false => available
export function isPageAvailable(availability, templateId, pageCount) {
  const entry = availability?.[templateId]?.[String(pageCount)];
  return !(entry && entry.available === false);
}

export function getUnavailableReason(availability, templateId, pageCount) {
  const entry = availability?.[templateId]?.[String(pageCount)];
  return entry && entry.available === false ? (entry.reason || "Currently unavailable") : null;
}

export function isTemplateFullyUnavailable(availability, templateId, pageOptions) {
  return pageOptions.every((p) => !isPageAvailable(availability, templateId, p.pages));
}