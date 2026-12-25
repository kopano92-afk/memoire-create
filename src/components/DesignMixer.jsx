import { useEffect, useMemo, useState } from "react";
import { fetchAllAvailability, isPageAvailable } from "../data/availability";
import { fetchAllTemplates } from "../data/templates";
import { canMix, MAX_LIKES } from "../magazine/mix";
import { coverOf } from "../design/covers";
import "./MagazineMaker.css";
import "./MakerExtras.css";

const FIRST = 8;

// Lets a customer pick more designs they like. `value` holds the template ids,
// starting with the one they opened, which always stays.
export default function DesignMixer({ baseId, category, value, onChange }) {
  const [templates, setTemplates] = useState([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.all([fetchAllTemplates(), fetchAllAvailability()]).then(([all, availability]) => {
      if (live) setTemplates(all.filter((t) => t.id === baseId || (canMix(t.id) && isPageAvailable(availability, t.id, 12))));
    }).catch((err) => console.error("Could not load designs to mix:", err));
    return () => { live = false; };
  }, [baseId]);

  const sorted = useMemo(() => {
    const rank = (t) => (t.id === baseId ? 0 : t.category === category ? 1 : 2);
    return [...templates].sort((a, b) => rank(a) - rank(b));
  }, [templates, baseId, category]);
  const shown = showAll ? sorted : sorted.filter((t, i) => i < FIRST || value.includes(t.id));
  if (templates.length < 2) return null;

  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);

  return (
    <div>
      <p>Tap the others you like, up to {MAX_LIKES} in all. We make you a new design from them.</p>
      <div className="dm-list" role="group" aria-label="Designs to mix">
        {shown.map((t) => {
          const on = value.includes(t.id);
          return (
            <button key={t.id} type="button" className={`dm-card ${on ? "on" : ""}`} aria-pressed={on} disabled={t.id === baseId || (!on && value.length >= MAX_LIKES)} onClick={() => toggle(t.id)}>
              <span className="dm-cover">
                <img src={coverOf(t)} alt="" loading="lazy" decoding="async" />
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
