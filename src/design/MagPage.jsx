import { Component, Suspense, lazy, useEffect, useRef, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { isPresetId, loadPreset } from "../data/presets";
import { getCanvasSize } from "../components/A4Stage";

// The templates are a big download, so they only load when a page is shown.
const TemplatePage = lazy(() => import("./TemplatePage"));

class Quiet extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? this.props.fallback : this.props.children; }
}

const defaults = new Map();
// The sample photos and words that come with a design.
export function loadDefaults(templateId) {
  const id = String(templateId);
  if (!defaults.has(id)) {
    defaults.set(id, (isPresetId(id) ? loadPreset(id) : getDoc(doc(db, "template_defaults", id)).then((snap) => snap.data()))
      .then((d) => d || {})
      .catch(() => ({})));
  }
  return defaults.get(id);
}

export function useDefaults(templateId) {
  const [data, setData] = useState(null);
  useEffect(() => {
    let on = true;
    loadDefaults(templateId).then((d) => on && setData(d));
    return () => { on = false; };
  }, [templateId]);
  return data;
}

// One real page of a magazine, drawn at print size and scaled to fit its box.
export default function MagPage({ templateId, page = 0, data, className = "", flat, poster, label, style }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  const size = getCanvasSize(templateId);

  useEffect(() => {
    const el = ref.current;
    const sizes = new ResizeObserver(() => setWidth(el.clientWidth));
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
    sizes.observe(el);
    seen.observe(el);
    return () => { sizes.disconnect(); seen.disconnect(); };
  }, []);

  const wait = poster ? <img src={poster} alt="" /> : null;
  return (
    <span ref={ref} className={`mc-mag ${flat ? "flat" : ""} ${className}`} role="img" aria-label={label} style={{ aspectRatio: `${size.width} / ${size.height}`, ...style }}>
      {near && width > 0 && data ? (
        <Quiet fallback={wait}>
          <Suspense fallback={wait}>
            <span className="mc-sheetpage" inert style={{ display: "block", width: size.width, height: size.height, transform: `scale(${width / size.width})` }}>
              <TemplatePage templateId={templateId} page={page} data={data} />
            </span>
          </Suspense>
        </Quiet>
      ) : wait}
    </span>
  );
}
