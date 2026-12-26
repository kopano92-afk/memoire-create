import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { isTemplateFullyUnavailable } from "../data/availability";
import DesignCover from "./DesignCover";
import { LOOKS, lookOf } from "./looks";
import DesignSheet from "./DesignSheet";
import MixTray, { MAX_LIKES, toggleLike } from "./MixTray";
import Rack from "./Rack";
import { useIssue } from "./issue";
import "./newsstand.css";

const NAMES = { "Birthdays": "Birthdays", "Wedding": "Weddings", "Baby Shower": "Baby showers", "Matric Dance": "Matric dances", "Food": "Food", "Minimalist": "Just photos" };

function Shelf({ category, designs, shop, onPick }) {
  const strip = useRef(null);
  const { likes } = useIssue();
  const move = (way) => strip.current.scrollBy({ left: way * window.innerWidth * 0.6, behavior: "smooth" });
  return (
    <div className="ns-shelf" id={`shelf-${lookOf(category).label.replace(/\W+/g, "-").toLowerCase()}`}>
      <header>
        <h3 className="mc-h">{NAMES[category] || category.replace("Relationships & Friendships", "Love and friendship").replace(" & ", " and ")}</h3>
        <span>{designs.length} {designs.length === 1 ? "design" : "designs"}</span>
        <div className="ns-arrows">
          <button type="button" className="mc-round" aria-label="Back" onClick={() => move(-1)}><ChevronLeft strokeWidth={1.75} /></button>
          <button type="button" className="mc-round" aria-label="More designs" onClick={() => move(1)}><ChevronRight strokeWidth={1.75} /></button>
        </div>
      </header>
      <div className="ns-strip" ref={strip}>
        {designs.map((t) => {
          const gone = isTemplateFullyUnavailable(shop.availability, t.id, shop.pageOptions);
          return (
            <div className="ns-item" key={t.id}>
              <button type="button" onClick={() => onPick(t)}>
                <span className="mc-mag"><DesignCover template={t} /></span>
                <b>{t.name}</b>
                {gone ? <small>Sold out for now</small> : t.baseId && <small>New</small>}
              </button>
              {!gone && !t.baseId && (
                <button type="button" className="mc-round ns-like" aria-label={`Like ${t.name}`} aria-pressed={likes.includes(t.id)} disabled={likes.length >= MAX_LIKES && !likes.includes(t.id)} onClick={() => toggleLike(t.id, likes)}>
                  <Heart size={22} strokeWidth={1.75} fill={likes.includes(t.id) ? "currentColor" : "none"} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Every design, on shelves. Picking one opens it with its real pages.
export default function Newsstand({ templates, shop, first, only, startWith, rack, onUse, onMix }) {
  const [picked, setPicked] = useState(undefined); // undefined: nothing opened or closed yet
  const shelves = useMemo(() => {
    const by = new Map();
    templates.forEach((t) => {
      const key = t.category?.startsWith("Food") ? "Food" : t.category;
      by.set(key, [...(by.get(key) || []), t]);
    });
    const order = Object.keys(LOOKS);
    const rank = (c) => (c === first ? -1 : order.includes(c) ? order.indexOf(c) : 99);
    return [...by.entries()].filter(([c]) => !only || c === only).sort(([a], [b]) => rank(a) - rank(b));
  }, [templates, first, only]);

  const rackDesigns = useMemo(() => templates.filter((t) => !t.baseId), [templates]); // it spins pictures, not drawn pages
  const design = picked === undefined ? templates.find((t) => t.id === startWith) : picked;
  return (
    <div className="ns">
      {rack && <Rack templates={rackDesigns} onPick={setPicked} />}
      {shelves.map(([category, designs]) => (
        <Shelf key={category} category={category} designs={designs} shop={shop} onPick={setPicked} />
      ))}
      {design && <DesignSheet key={design.id} template={design} shop={shop} onUse={onUse} onClose={() => setPicked(null)} />}
      {!design && <MixTray templates={templates} onMix={onMix} />}
    </div>
  );
}
