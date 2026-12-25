import { useEffect, useMemo, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { getDesign } from "../magazine/design";
import { mixOverrides } from "../magazine/mix";

const loaded = new Map();

async function loadOne(id) {
  if (loaded.has(id)) return loaded.get(id);
  const [overrides, defaults] = await Promise.all(["template_overrides", "template_defaults"].map((c) => getDoc(doc(db, c, String(id)))));
  const d = defaults.data() || {};
  const setup = {
    elements: overrides.data()?.elements || {}, photos: d.photos || {}, textValues: d.textValues || {}, textStyles: d.textStyles || {},
  };
  loaded.set(id, setup);
  return setup;
}

// The owner's changes to each template: extra elements, sample photos and words.
export async function loadSetups(ids = []) {
  const list = await Promise.all(ids.map((id) => loadOne(id).catch((err) => {
    console.error(`Could not load the setup of template ${id}:`, err);
    return {};
  })));
  return Object.fromEntries(ids.map((id, i) => [id, list[i]]));
}

const NONE = {};
export function useTemplateSetups(ids) {
  const [setups, setSetups] = useState(NONE);
  const wanted = (ids || []).join();
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    loadSetups(wanted.split(",").map(Number)).then((s) => { if (live) setSetups(s); });
    return () => { live = false; };
  }, [wanted]);
  return wanted ? setups : NONE;
}

// Extra elements to draw over a saved magazine: the template's own, or for a mix,
// those of the template each page came from.
export function useMixOverrides(textStyles, own) {
  const { mix } = useMemo(() => getDesign(textStyles), [textStyles]);
  const setups = useTemplateSetups(mix?.likes);
  return useMemo(() => mixOverrides(mix, own, setups), [mix, own, setups]);
}
