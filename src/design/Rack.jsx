import { useEffect, useMemo, useRef } from "react";
import { coverOf } from "./covers";
import "./rack.css";

const TIERS = 3;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A shop rack with every cover on it. Drag to spin it, tap a cover to open it.
// The shelves below hold the same designs for keyboards and screen readers.
export default function Rack({ templates, onPick }) {
  const root = useRef(null);
  const drum = useRef(null);
  const spin = useRef({ angle: 0, speed: 0.12, held: false, x: 0, moved: 0, on: false });

  // Neighbours come from different occasions, so the rack looks full of colour.
  const cards = useMemo(() => {
    const by = {};
    templates.forEach((t) => (by[t.category] ||= []).push(t));
    const groups = Object.values(by).sort((a, b) => b.length - a.length);
    const mixed = [];
    for (let i = 0; mixed.length < templates.length; i++) groups.forEach((g) => g[i] && mixed.push(g[i]));
    const per = Math.max(9, Math.floor(mixed.length / TIERS));
    return mixed.slice(0, per * TIERS).map((t, i) => ({ t, tier: i % TIERS, turn: (Math.floor(i / TIERS) + (i % TIERS) / TIERS) * (360 / per), per }));
  }, [templates]);
  const per = cards[0]?.per || 16;

  useEffect(() => {
    const s = spin.current;
    let frame;
    let last = 0;
    let scrolled = window.scrollY;
    const step = (now) => {
      frame = requestAnimationFrame(step);
      const dt = Math.min(3, (now - last) / 16.7);
      last = now;
      if (!s.held) {
        s.angle += s.speed * dt;
        const rest = calm() ? 0 : Math.sign(s.speed || 1) * 0.12;
        s.speed += (rest - s.speed) * 0.03 * dt;
      }
      if (!calm()) s.angle += (window.scrollY - scrolled) * 0.05;
      scrolled = window.scrollY;
      if (drum.current) drum.current.style.transform = `rotateY(${s.angle}deg)`;
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) { scrolled = window.scrollY; last = performance.now(); frame = requestAnimationFrame(step); }
    });
    seen.observe(root.current);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); };
  }, []);

  const down = (e) => Object.assign(spin.current, { held: true, x: e.clientX, moved: 0, speed: 0 });
  const move = (e) => {
    const s = spin.current;
    if (!s.held) return;
    const by = (e.clientX - s.x) * (window.innerWidth < 700 ? 0.32 : 0.2);
    s.x = e.clientX;
    s.moved += Math.abs(by);
    s.angle += by;
    s.speed = by * 0.6 + s.speed * 0.4;
    if (s.moved > 1.5 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const up = () => { spin.current.held = false; };

  return (
    <div className="rk" ref={root} aria-hidden="true" style={{ "--per": per, "--gap": Math.tan(Math.PI / per) }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      <div className="rk-scene">
        <i className="rk-pole" />
        <div className="rk-drum" ref={drum}>
          {cards.map(({ t, tier, turn }) => (
            <button type="button" tabIndex={-1} key={t.id} style={{ "--turn": `${turn}deg`, "--tier": tier - 1 }} onClick={() => spin.current.moved < 1.5 && onPick(t)}>
              <img src={coverOf(t)} alt="" draggable={false} loading="lazy" decoding="async" />
              <i />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
