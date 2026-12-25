import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./BookReveal.css";

// The finished magazine as a 3D book. Pages come from `renderPage(index)`, which
// draws at the template's full size and is scaled down here.
export default function BookReveal({ pageCount, stageWidth, stageHeight, renderPage, title, onClose, closeLabel = "Keep editing", primaryLabel, onPrimary }) {
  const leaves = Math.ceil(pageCount / 2);
  const [turned, setTurned] = useState(0);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1); // a closed magazine has the whole stage to itself
  const [landed, setLanded] = useState(false);
  const stageRef = useRef(null);
  const closeRef = useRef(null);
  const swipeRef = useRef(null);

  useEffect(() => {
    const measure = () => {
      const box = stageRef.current?.getBoundingClientRect();
      if (!box) return;
      const w = Math.max(120, Math.min((box.width - 32) / 2, ((box.height - 40) * stageWidth) / stageHeight));
      setWidth(w);
      setZoom(Math.max(1, Math.min((box.width * 0.78) / w, ((box.height - 60) * stageWidth) / stageHeight / w)));
    };
    measure();
    window.addEventListener("resize", measure);
    const timer = setTimeout(() => setLanded(true), 60);
    closeRef.current?.focus();
    return () => { window.removeEventListener("resize", measure); clearTimeout(timer); };
  }, [stageWidth, stageHeight]);

  const go = (step) => setTurned((t) => Math.max(0, Math.min(leaves, t + step)));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const height = (width * stageHeight) / stageWidth;
  const face = (index) => (
    <div className="br-page mc-sheetpage" style={{ width: stageWidth, height: stageHeight, transform: `scale(${width / stageWidth})` }}>
      {index < pageCount && renderPage(index)}
    </div>
  );
  const shift = turned === 0 ? -0.5 : turned === leaves ? 0.5 : 0;
  const label = turned === 0 ? "Front cover" : turned === leaves ? "Back cover" : `Pages ${turned * 2} and ${turned * 2 + 1}`;

  return (
    <div className="mc br-root" role="dialog" aria-modal="true" aria-label={title}>
      <div className="br-top">
        <span className="br-title mc-h">{title}</span>
        <button ref={closeRef} type="button" className="mc-btn line small" onClick={onClose}>{closeLabel}</button>
      </div>

      <div
        className="br-stage" ref={stageRef}
        onPointerMove={(e) => {
          const box = stageRef.current.getBoundingClientRect();
          stageRef.current.style.setProperty("--rx", `${((e.clientY - box.top) / box.height - 0.5) * -14}deg`);
          stageRef.current.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 18}deg`);
        }}
        onPointerDown={(e) => { swipeRef.current = e.clientX; }}
        onPointerUp={(e) => {
          if (swipeRef.current === null) return;
          const moved = e.clientX - swipeRef.current;
          swipeRef.current = null;
          if (Math.abs(moved) > 30) return go(moved < 0 ? 1 : -1);
          const box = stageRef.current.getBoundingClientRect();
          go(turned > 0 && e.clientX < box.left + box.width / 2 ? -1 : 1);
        }}
      >
        {width > 0 && (
          <div className={`br-book ${landed ? "landed" : ""}`} style={{ width: width * 2, height, "--shift": `${shift * width * (shift ? zoom : 1)}px`, "--zoom": shift ? zoom : 1 }}>
            {Array.from({ length: leaves }).map((_, i) => {
              const isTurned = i < turned;
              const near = Math.abs(i - turned) <= 2;
              return (
                <div
                  key={i} className={`br-leaf ${isTurned ? "turned" : ""}`}
                  style={{ width, height, zIndex: isTurned ? i + 1 : leaves - i, visibility: near ? "visible" : "hidden" }}
                >
                  <div className="br-face">{near && face(i * 2)}</div>
                  <div className="br-face br-back">{near && face(i * 2 + 1)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="br-bottom">
        <div className="br-turn">
          <button type="button" className="mc-round" aria-label="Previous pages" disabled={turned === 0} onClick={() => go(-1)}><ChevronLeft size={24} strokeWidth={1.75} /></button>
          <span aria-live="polite">{turned === 0 ? "Tap the cover to open it" : label}</span>
          <button type="button" className="mc-round" aria-label="Next pages" disabled={turned === leaves} onClick={() => go(1)}><ChevronRight size={24} strokeWidth={1.75} /></button>
        </div>
        {onPrimary && <button type="button" className="mc-btn" onClick={onPrimary}>{primaryLabel}</button>}
      </div>
    </div>
  );
}
