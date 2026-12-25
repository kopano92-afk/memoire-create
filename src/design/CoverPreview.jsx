import { useEffect, useRef } from "react";
import { drawCover, fontsReady } from "./cover";
import { useIssue } from "./issue";

// The customer's cover so far: their name, occasion and first photo.
export default function CoverPreview({ className = "", style }) {
  const { name, category, shots } = useIssue();
  const canvas = useRef(null);
  useEffect(() => {
    let on = true;
    fontsReady().then(() => on && drawCover(canvas.current, { name, category, shots })).catch(() => {});
    return () => { on = false; };
  }, [name, category, shots]);
  return <canvas ref={canvas} className={className} style={style} width="1000" height="1414" role="img" aria-label="Your cover so far" />;
}
