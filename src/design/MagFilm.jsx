import { useEffect, useState } from "react";
import { coverOf } from "./covers";
import MagPage from "./MagPage";
import useFilled from "./useFilled";

const STAY = 2600; // how long each page is on screen, in ms
const MOST = 12;
const NOBODY = { files: [], name: "" }; // always the design's own photos and words
const LOOK_AT = ["50% 30%", "30% 60%", "70% 40%", "50% 70%"];

// A design's real pages, turning by themselves like a film. No buttons.
export default function MagFilm({ template, playing }) {
  const filled = useFilled(template, NOBODY);
  const count = Math.min(MOST, filled?.count || 1);
  const [at, setAt] = useState(0); // keeps counting up, so the last page turns to the cover

  useEffect(() => {
    if (!playing || count < 2) return;
    const turn = setInterval(() => setAt((n) => n + 1), STAY);
    return () => clearInterval(turn);
  }, [playing, count]);

  const cover = template.baseId ? null : coverOf(template);
  const shown = [at - 1, at, at + 1].filter((n) => n >= 0);
  return (
    <span className="mf" style={{ "--stay": `${STAY}ms` }} aria-hidden="true">
      {cover && <img className="mf-back" src={cover} alt="" />}
      <span className="mf-book">
        {shown.map((n) => (
          <span key={n} className={`mf-leaf ${n < at ? "gone" : ""} ${n === at && playing ? "on" : ""}`} style={{ zIndex: n < at ? 3 : n === at ? 2 : 1, "--at": LOOK_AT[n % LOOK_AT.length] }}>
            <span className="mf-zoom"><MagPage flat templateId={template.id} page={n % count} data={filled?.data} poster={n % count ? undefined : cover || undefined} /></span>
          </span>
        ))}
      </span>
      <span className="mf-name">{template.name}</span>
      <span className="mf-bar"><i key={Math.floor(at / count)} style={{ transform: `scaleX(${((at % count) + (playing ? 1 : 0)) / count})` }} /></span>
    </span>
  );
}
