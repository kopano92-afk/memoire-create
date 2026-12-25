import { useEffect, useMemo, useRef, useState } from "react";
import { fetchAllAvailability, isPageAvailable } from "../data/availability";
import { fetchAllTemplates } from "../data/templates";
import { getDesign } from "../magazine/design";
import { canMix, MAX_LIKES, resolveTemplate } from "../magazine/mix";
import MagazineTemplate from "./MagazineTemplate";
import "./MagazineMaker.css";
import "./MakerExtras.css";

const FIRST = 8;

function Cover({ template, scale }) {
  const photos = useMemo(() => {
    const slots = resolveTemplate(template.id, getDesign()).PAGES[0].filter((el) => /^slot/.test(el.type));
    return Object.fromEntries(slots.map((el) => [el.key, template.coverImg]));
  }, [template]);
  return (
    <span className="dm-page" style={{ transform: `scale(${scale})` }} aria-hidden="true">
      <MagazineTemplate templateId={template.id} photos={photos} />
    </span>
  );
}

// Lets a customer pick more designs they like. `value` holds the template ids,
// starting with the one they opened, which always stays.
export default function DesignMixer({ baseId, category, value, onChange }) {
  const [templates, setTemplates] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [scale, setScale] = useState(0.12);
  const listRef = useRef(null);

  useEffect(() => {
    let live = true;
    Promise.all([fetchAllTemplates(), fetchAllAvailability()]).then(([all, availability]) => {
      if (live) setTemplates(all.filter((t) => t.id === baseId || (canMix(t.id) && isPageAvailable(availability, t.id, 12))));
    }).catch((err) => console.error("Could not load designs to mix:", err));
    return () => { live = false; };
  }, [baseId]);

  useEffect(() => {
    const cover = listRef.current?.querySelector(".dm-cover");
    if (!cover) return;
    const observer = new ResizeObserver(() => setScale(cover.clientWidth / 1000));
    observer.observe(cover);
    return () => observer.disconnect();
  }, [templates]);

  const sorted = useMemo(() => {
    const rank = (t) => (t.id === baseId ? 0 : t.category === category ? 1 : 2);
    return [...templates].sort((a, b) => rank(a) - rank(b));
  }, [templates, baseId, category]);
  const shown = showAll ? sorted : sorted.filter((t, i) => i < FIRST || value.includes(t.id));
  if (templates.length < 2) return null;

  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);

  return (
    <div className="mm-field">
      <span className="mm-label" id="dm-title">Like more than one design?</span>
      <p className="mm-lead">Tap the others you like, up to {MAX_LIKES} in all, and we make you a new design from them.</p>
      <div className="dm-list" ref={listRef} role="group" aria-labelledby="dm-title" style={{ marginTop: 16 }}>
        {shown.map((t) => {
          const on = value.includes(t.id);
          return (
            <button key={t.id} type="button" className={`dm-card ${on ? "on" : ""}`} aria-pressed={on} disabled={t.id === baseId || (!on && value.length >= MAX_LIKES)} onClick={() => toggle(t.id)}>
              <span className="dm-cover">
                <Cover template={t} scale={scale} />
                {on && <span className="dm-mark">{t.id === baseId ? "Your pick" : "Liked"}</span>}
              </span>
              {t.name}
            </button>
          );
        })}
      </div>
      {!showAll && sorted.length > shown.length && <button type="button" className="mm-link dm-more" onClick={() => setShowAll(true)}>Show all {sorted.length} designs</button>}
    </div>
  );
}
