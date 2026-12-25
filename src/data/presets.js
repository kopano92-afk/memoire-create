import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";

// Designs made in the admin design studio, kept in templates/{id}. Each one is a
// finished magazine to start from: { kind: "studio", live, name, desc, category,
// baseId, photos, textValues, textStyles }. An order for one carries `baseId`,
// the design its cover comes from, so prices, stock and printing work as usual.
export const isPresetId = (id) => typeof id === "string" && id !== "" && Number.isNaN(Number(id));

const known = new Map();
const remember = (id, data) => { known.set(id, Promise.resolve(data)); return data; };
export const forgetPreset = (id) => known.delete(id);

const fits = (d) => d?.kind === "studio" && d.textStyles?._design?.mix;

// null when the design is gone.
export function loadPreset(id) {
  if (!known.has(id)) {
    known.set(id, getDoc(doc(db, "templates", id)).then((snap) => (fits(snap.data()) ? snap.data() : null)).catch((err) => { known.delete(id); throw err; }));
  }
  return known.get(id);
}

export async function fetchPresets() {
  const snap = await getDocs(collection(db, "templates"));
  return snap.docs.filter((d) => fits(d.data())).map((d) => ({ ...remember(d.id, d.data()), id: d.id }))
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

// A studio design in the shape the shop lists its designs in.
export const asTemplate = ({ id, name, desc, category, baseId }) => ({ id, name, desc, category, baseId, sections: [] });
