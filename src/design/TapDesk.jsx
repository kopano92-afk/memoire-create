import { useEffect, useRef, useState } from "react";
import DesignCover from "./DesignCover";
import MagFilm from "./MagFilm";
import "./tapdesk.css";

const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A phone that touches a magazine and starts to play. `choice` is the design
// picked in the admin panel: { template, video }. Without one the magazine wears
// the visitor's own cover (`coverRef`) and the phone plays the sample film.
export default function TapDesk({ choice, coverRef, drawn }) {
  const desk = useRef(null);
  const phone = useRef(null);
  const video = useRef(null);
  const mini = useRef(null);
  const drag = useRef(null);
  const moved = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [ping, setPing] = useState(false);
  const [broken, setBroken] = useState(null); // an uploaded video this browser can't play
  const pages = choice && (!choice.video || broken === choice.video);

  useEffect(() => {
    if (drawn && mini.current) mini.current.getContext("2d").drawImage(coverRef.current, 0, 0, 600, 848);
  }, [drawn, coverRef]);

  // Phones that save battery only let a video start once the visitor touches the page.
  useEffect(() => {
    if (!playing || pages) return;
    const start = () => { if (video.current?.paused) video.current.play().catch(() => {}); };
    start();
    const touches = ["touchend", "pointerup", "keydown"];
    touches.forEach((t) => window.addEventListener(t, start, { passive: true }));
    return () => touches.forEach((t) => window.removeEventListener(t, start));
  }, [playing, pages]);

  const play = () => {
    if (playing) return;
    setPlaying(true);
    setPing(true);
    setTimeout(() => setPing(false), 1300);
    video.current?.play().catch(() => {});
    navigator.vibrate?.(30);
  };
  // Shows itself once, the first time it scrolls into view.
  const show = useRef(null);
  useEffect(() => { show.current = () => { if (!playing && !drag.current) click(); }; });
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      show.current();
    }, { threshold: 0.6 });
    seen.observe(desk.current);
    return () => seen.disconnect();
  }, []);
  const mag = () => desk.current.querySelector(".mag");
  const touching = () => {
    if (!phone.current || !mag()) return;
    const a = phone.current.getBoundingClientRect();
    const b = mag().getBoundingClientRect();
    return a.left + a.width * 0.35 < b.right && a.bottom - a.height * 0.3 > b.top;
  };
  const place = (t) => { if (phone.current) phone.current.style.transform = t; };
  const home = () => { drag.current = null; if (phone.current) phone.current.style.transition = ""; place(""); };
  function click() {
    if (moved.current > 12) return;
    if (playing) {
      setPlaying(false);
      if (video.current) { video.current.pause(); video.current.currentTime = 0; }
      return;
    }
    place(`translate(${-(phone.current.offsetLeft - mag().offsetWidth * 0.42)}px, ${desk.current.clientHeight - phone.current.offsetHeight - 10}px) rotate(-7deg)`);
    setTimeout(() => { play(); setTimeout(home, 650); }, calm ? 0 : 480);
  }

  return (
    <div ref={desk} className={`lp-desk ${playing ? "play" : ""} ${ping ? "ping" : ""}`}>
      <div className="mag">{choice ? <DesignCover eager template={choice.template} label={`The ${choice.template.name} magazine`} /> : <canvas ref={mini} width="600" height="848" />}<i /><i /></div>
      <button
        type="button" ref={phone} className="lp-phone" aria-label="Touch the phone to the magazine to play the video" onClick={click}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; moved.current = 0; phone.current.style.transition = "none"; phone.current.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const x = e.clientX - drag.current.x;
          const y = e.clientY - drag.current.y;
          moved.current = Math.max(moved.current, Math.hypot(x, y));
          place(`translate(${x}px, ${y}px)`);
          if (moved.current > 12 && touching()) play();
        }}
        onPointerUp={home} onPointerCancel={home}
      >
        {pages
          ? <MagFilm template={choice.template} playing={playing} />
          : <video key={choice?.video} ref={video} src={choice?.video || "/site/tap.mp4"} muted loop playsInline preload={choice ? "metadata" : "none"} onError={() => choice && setBroken(choice.video)} />}
        <b>Drag me onto the magazine</b>
      </button>
    </div>
  );
}
