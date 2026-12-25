import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isTemplateFullyUnavailable } from "../data/availability";
import { coverOf } from "./covers";
import { LOOKS, lookOf, lookVars } from "./looks";
import DesignSheet from "./DesignSheet";
import "./newsstand.css";

const NAMES = { "Birthdays": "Birthdays", "Wedding": "Weddings", "Baby Shower": "Baby showers", "Matric Dance": "Matric dances", "Food": "Food", "Minimalist": "Just photos" };

function Shelf({ category, designs, shop, onPick }) {
  const strip = useRef(null);
  const move = (way) => strip.current.scrollBy({ left: way * window.innerWidth * 0.6, behavior: "smooth" });
  return (
    <div className="ns-shelf" style={lookVars(category)} data-g={lookOf(category).g} data-i={lookOf(category).i} id={`shelf-${lookOf(category).label.replace(/\W+/g, "-").toLowerCase()}`}>
      <header>
        <h3 className="mc-h">{NAMES[category] || category.replace("Relationships & Friendships", "Love and friendship").replace(" & ", " and ")}</h3>
        <span>{designs.length} {designs.length === 1 ? "design" : "designs"}</span>
        <div className="ns-arrows">
          <button type="button" className="mc-round" aria-label="Back" onClick={() => move(-1)}><ChevronLeft strokeWidth={3} /></button>
          <button type="button" className="mc-round" aria-label="More designs" onClick={() => move(1)}><ChevronRight strokeWidth={3} /></button>
        </div>
      </header>
      <div className="ns-strip" ref={strip}>
        {designs.map((t) => {
          const gone = isTemplateFullyUnavailable(shop.availability, t.id, shop.pageOptions);
          return (
            <button key={t.id} type="button" onClick={() => onPick(t)}>
              <span className="mc-mag"><img loading="lazy" decoding="async" alt="" src={coverOf(t)} /></span>
              <b>{t.name}</b>
              {gone && <small>Sold out for now</small>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Every design, on coloured shelves. Picking one opens it with its real pages.
export default function Newsstand({ templates, shop, first, only, startWith, onUse, onOpen }) {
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

  const design = picked === undefined ? templates.find((t) => t.id === startWith) : picked;
  return (
    <div className="ns">
      {shelves.map(([category, designs]) => (
        <Shelf key={category} category={category} designs={designs} shop={shop} onPick={(t) => { setPicked(t); onOpen?.(t); }} />
      ))}
      {design && <DesignSheet key={design.id} template={design} shop={shop} onUse={onUse} onClose={() => setPicked(null)} />}
    </div>
  );
}
