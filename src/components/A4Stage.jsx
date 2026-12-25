import { useState, useEffect, useRef } from "react";

export const A4_W = 794;
export const A4_H = 1123;

export const TEMPLATE_CANVAS_SIZES = {
  1: { width: 1000,  height: 1414 },
  17: { width: 1000,  height: 1414 },
  18: { width: 1000,  height: 1414 },
  19: { width: 1000,  height: 1414 },
  20: { width: 1000,  height: 1414 },
  21: { width: 1000,  height: 1414 },
  22: { width: 1000,  height: 1414 },
  23: { width: 1000,  height: 1414 },
  24: { width: 1000,  height: 1414 },
  25: { width: 1000,  height: 1414 },
  26: { width: 1000,  height: 1414 },
  27: { width: 1000,  height: 1414 },
  28: { width: 1000,  height: 1414 },
  29: { width: 1000,  height: 1414 },
  30: { width: 1000,  height: 1414 },
  31: { width: 1000,  height: 1414 },
  32: { width: 1000,  height: 1414 },
  33: { width: 1000,  height: 1414 },
  34: { width: 1000,  height: 1414 },
  35: { width: 1000,  height: 1414 },
  36: { width: 1000,  height: 1414 },
  37: { width: 1000,  height: 1414 },
  38: { width: 1000,  height: 1414 },
  39: { width: 1000,  height: 1414 },
  40: { width: 1000,  height: 1414 },
  41: { width: 1000,  height: 1414 },
  42: { width: 1000,  height: 1414 },
  43: { width: 1000,  height: 1414 },
  44: { width: 1000,  height: 1414 },
  45: { width: 1000,  height: 1414 },
  46: { width: 1000,  height: 1414 },
  47: { width: 1000,  height: 1414 },
  48: { width: 1000,  height: 1414 },
  49: { width: 1000,  height: 1414 },
  50: { width: 1000,  height: 1414 },
  51: { width: 1000,  height: 1414 },
  52: { width: 1000,  height: 1414 },
  53: { width: 1000,  height: 1414 },
  54: { width: 1000,  height: 1414 },
  55: { width: 1000,  height: 1414 },
  56: { width: 1000,  height: 1414 },
  57: { width: 1000,  height: 1414 },
  58: { width: 1000,  height: 1414 },
  59: { width: 1000,  height: 1414 },
  60: { width: 1000,  height: 1414 },
  61: { width: 1000,  height: 1414 },
  62: { width: 1000,  height: 1414 },
  63: { width: 1000,  height: 1414 },
  64: { width: 1000,  height: 1414 },
};

export function getCanvasSize(templateId) {
  if (Number.isNaN(Number(templateId))) return { width: 1000, height: 1414 }; // designs from the studio
  return TEMPLATE_CANVAS_SIZES[Number(templateId)] || { width: A4_W, height: A4_H };
}

export function A4Stage({ children, onScaleChange, className = "", pageWidth = A4_W, pageHeight = A4_H }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [measured, setMeasured] = useState(false);

  useEffect(() => {
    const update = () => {
      if (!wrapRef.current) return;
      const container = wrapRef.current.closest('.editor-stage-wrap, .preview-measure, .admin-stage-wrap') || wrapRef.current.parentElement;
      const parentWidth = container.clientWidth || container.offsetWidth;
      const parentHeight = container.clientHeight || container.offsetHeight;
      if (!parentWidth || !parentHeight) return;

      const padding = window.innerWidth <= 700 ? 16 : 48;
      const availW = Math.max(100, parentWidth - padding);
      const availH = Math.max(100, parentHeight - padding);
      const nextScale = Math.min(availW / pageWidth, availH / pageHeight, 1);

      if (nextScale > 0 && !isNaN(nextScale)) {
        setScale(nextScale);
        setMeasured(true);
        onScaleChange && onScaleChange(nextScale);
      }
    };

    update();
    const container = wrapRef.current?.closest('.editor-stage-wrap, .preview-measure, .admin-stage-wrap') || wrapRef.current?.parentElement;
    const ro = new ResizeObserver(() => requestAnimationFrame(update));
    if (container) ro.observe(container);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [onScaleChange, pageWidth, pageHeight]);

  return (
    <div ref={wrapRef} className={className} style={{ width: pageWidth * scale, height: pageHeight * scale, margin: "0 auto", opacity: measured ? 1 : 0, transition: "opacity 0.15s ease-out" }}>
      <div data-magazine-page className="mc-sheetpage" style={{ width: pageWidth, height: pageHeight, transform: `scale(${scale})`, transformOrigin: "top left", background: "white", boxShadow: "0 18px 50px rgba(20,18,15,0.14)", position: "relative", overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
}