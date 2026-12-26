import { useEffect, useMemo, useState } from "react";
import { EMPTY_BRIEF } from "../magazine/brief";
import { writeWords } from "../magazine/words";
import { getDesign } from "../magazine/design";
import { loadDefaults, useDefaults } from "./MagPage";

// Designs without their own sample photos borrow some from the same occasion.
const SAMPLES = { "Birthdays": 60, "Matric Dance": 43, "Graduation": 46, "Wedding": 52, "Relationships & Friendships": 52, "Fashion & Travel": 32, "Minimalist": 28 };

// The design filled with the visitor's photos and name when they have added
// some, or with sample photos. Only on screen: nothing is uploaded.
export default function useFilled(template, issue) {
  const own = useDefaults(template.id);
  const [samples, setSamples] = useState([]);
  const [Template, setTemplate] = useState(null);

  useEffect(() => {
    let on = true;
    Promise.all([import("../magazine/mix"), loadDefaults(template.id)]).then(([m, d]) => on && setTemplate(() => m.resolveTemplate(template.id, getDesign(d.textStyles))));
    const id = SAMPLES[template.category];
    if (id) loadDefaults(id).then((d) => on && setSamples(Object.values(d.photos || {}).filter((u) => typeof u === "string")));
    return () => { on = false; };
  }, [template]);

  const mine = useMemo(() => issue.files.slice(0, 24).map((f) => URL.createObjectURL(f)), [issue.files]);
  useEffect(() => () => mine.forEach((u) => URL.revokeObjectURL(u)), [mine]);

  return useMemo(() => {
    if (!own || !Template) return null;
    const pool = mine.length ? mine : samples;
    const photos = mine.length ? {} : { ...own.photos };
    let n = mine.length ? 0 : 1;
    (Template.PAGES || []).flat().forEach((el) => {
      if (el.type !== "slot" || photos[el.key] || !pool.length) return;
      photos[el.key] = pool[n % pool.length];
      n += 1;
    });
    Object.entries(getDesign(own.textStyles).splits).forEach(([key, half]) => { if (!photos[half.key]) photos[half.key] = pool.length ? pool[n++ % pool.length] : photos[key]; });
    const textValues = { ...own.textValues };
    if (issue.name.trim() && Template.PAGES) Object.assign(textValues, writeWords(Template, template.category, { ...EMPTY_BRIEF, names: issue.name }));
    return { data: { ...own, photos, textValues }, count: Template.PAGE_COUNT || Template.PAGES?.length || 1 };
  }, [own, Template, samples, mine, issue.name, template.category]);
}
