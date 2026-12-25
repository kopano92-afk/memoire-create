import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase/config";
import { formatGiftDate, earliestGiftDate } from "../data/gift";
import { faqs } from "../data/faqs";
import { pickFile } from "../utils/pickFile";
import { Pause, Play } from "lucide-react";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import Newsstand from "../design/Newsstand";
import Barcode from "../design/Barcode";
import Questions from "../design/Questions";
import useShop from "../design/useShop";
import { addShots, setIssue, useIssue } from "../design/issue";
import { COVERS, LOOKS, lookVars, occOf } from "../design/looks";
import { drawCover, fontsReady, pagesFor } from "../design/cover";
import "./landing.css";

const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPREADS = 5;

const SAY = [
  ["Open it", "Twelve full-colour pages, already designed. You bring the photos and the words."],
  ["Change anything", "Every photo, heading and caption is yours to edit, right on your phone."],
  ["Take your time", "It saves while you work. Stop tonight, finish on Sunday."],
  ["See it first", "Look through the whole magazine before you pay for it."],
  ["The page that plays", "One page holds a QR code and a chip. Both open your video."],
];

const displayName = (issue) => issue.name.trim() || COVERS[occOf(issue.category)].name;

// Runs once when the element first comes into view.
function useSeen(amount = 0.35) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); watch.disconnect(); } }, { threshold: amount });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [amount]);
  return [ref, seen];
}

// Each occasion has three seconds in the film, in this order.
const WORLDS = ["Birthdays", "Matric Dance", "Graduation", "Wedding", "Fashion & Travel"];
const WORLD_SECONDS = 3;

// The first screen: covers whose people step off the page. The buttons, the
// headline and the bar on top take the colours of whichever cover is on.
function Film({ world, setWorld, onMake, making }) {
  const film = useRef(null);
  const [playing, setPlaying] = useState(!calm);
  const [shape] = useState(() => (window.innerWidth < window.innerHeight * 0.8 ? "tall" : "wide"));

  useEffect(() => {
    let frame;
    const el = film.current;
    // Where the browser can, follow the frame on screen instead of the clock.
    const ask = (fn) => (el.requestVideoFrameCallback ? el.requestVideoFrameCallback(fn) : requestAnimationFrame(fn));
    const stop = () => (el.cancelVideoFrameCallback ? el.cancelVideoFrameCallback(frame) : cancelAnimationFrame(frame));
    const watch = (now, shown) => {
      frame = ask(watch);
      setWorld(Math.min(WORLDS.length - 1, Math.floor(((shown?.mediaTime ?? el.currentTime) + 0.01) / WORLD_SECONDS)));
    };
    const seen = new IntersectionObserver(([e]) => {
      stop();
      if (e.isIntersecting) { watch(); if (!calm && el.dataset.held !== "1") el.play().catch(() => {}); } else el.pause();
    });
    seen.observe(el);
    return () => { stop(); seen.disconnect(); };
  }, [setWorld]);

  const goTo = (i) => {
    const el = film.current;
    el.currentTime = i * WORLD_SECONDS + (el.paused ? 1.4 : 0.05);
    setWorld(i);
    setIssue({ category: WORLDS[i] });
  };
  const toggle = () => {
    const el = film.current;
    el.dataset.held = el.paused ? "" : "1";
    if (el.paused) el.play().catch(() => {}); else el.pause();
  };
  const make = () => { setIssue({ category: WORLDS[world] }); onMake(WORLDS[world]); };

  return (
    <section className="lf" style={lookVars(WORLDS[world])} data-film="">
      <video ref={film} muted loop playsInline autoPlay={!calm} preload="auto" aria-hidden="true"
        poster={`/site/film/${shape}.webp`}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source src={`/site/film/${shape}.mp4`} type="video/mp4" />
        <source src={`/site/film/${shape}.webm`} type="video/webm" />
      </video>
      <div className="lf-in">
        <h1 className="mc-h"><span>You’re on</span><span>the cover</span></h1>
        <div className="lf-do">
          <p className="mc-lead">Your photos, printed as a real magazine and delivered anywhere in South Africa.</p>
          <div className="mc-chips">
            <button type="button" className="mc-btn" onClick={make} disabled={!making}>Make my magazine</button>
            <a className="mc-btn line" href="#templates">See the designs</a>
          </div>
        </div>
        <div className="lf-bar">
          <ol aria-label="What is it for?">
            {WORLDS.map((w, i) => (
              <li key={w}><button type="button" aria-pressed={i === world} onClick={() => goTo(i)}><i><b key={`${i === world}`} style={{ animationPlayState: playing ? "running" : "paused" }} /></i><span>{LOOKS[w].occ === "because" ? "Just because" : LOOKS[w].label}</span></button></li>
            ))}
          </ol>
          <button type="button" className="mc-round" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"}>{playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button>
        </div>
      </div>
    </section>
  );
}

function Stage({ issue, coverRef, onDrawn, onMake, making }) {
  const stage = useRef(null);
  const pin = useRef(null);
  const slot = useRef(null);
  const gl = useRef(null);
  const book = useRef(null);
  const progress = useRef(0);
  const [mode, setMode] = useState("wait"); // wait, live (3D) or plain
  const [line, setLine] = useState(-1);
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState("");
  const { category, name, shots } = issue;

  useEffect(() => {
    let on = true;
    let raf = 0;
    let visible = true;
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    watch.observe(stage.current);
    const sizes = new ResizeObserver(() => book.current?.size());
    import("../design/magazine3d").then(({ createMagazine }) => {
      if (!on) return;
      try {
        const m = createMagazine({ canvas: gl.current, pin: pin.current, slot: slot.current, cover: coverRef.current, calm });
        m.size();
        book.current = m;
        sizes.observe(pin.current);
        sizes.observe(slot.current);
        setMode("live");
        const loop = (t) => { if (visible) m.frame(t, progress.current); raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
      } catch {
        setMode("plain"); // no WebGL: the flat cover stays
      }
    }).catch(() => on && setMode("plain"));
    return () => {
      on = false;
      cancelAnimationFrame(raf);
      watch.disconnect();
      sizes.disconnect();
      book.current?.dispose();
      book.current = null;
    };
  }, [coverRef]);

  useEffect(() => {
    const onScroll = () => {
      if (!stage.current) return;
      const r = stage.current.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      progress.current = p;
      setLine(p < 0.012 ? -1 : Math.min(SPREADS - 1, Math.floor(p * SPREADS + 0.12)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cover: redrawn as the visitor types.
  useEffect(() => {
    let on = true;
    fontsReady().then(() => on && drawCover(coverRef.current, { category, name, shots })).then(() => {
      if (!on) return;
      book.current?.coverChanged();
      onDrawn();
    }).catch(() => {});
    return () => { on = false; };
  }, [category, name, shots, coverRef, onDrawn, mode]);

  // Inside pages: the visitor's photos, or samples for the occasion.
  useEffect(() => {
    if (mode !== "live") return;
    let on = true;
    pagesFor({ category, shots }).then((pages) => on && book.current?.setPages(pages)).catch(() => {});
    return () => { on = false; };
  }, [category, shots, mode]);

  const pick = (next) => { if (next !== category) { setIssue({ category: next }); book.current?.spin(); } };
  const add = () => pickFile({
    multiple: true,
    onFiles: async (list) => {
      if (!list.length) return;
      setAdding(true);
      const count = await addShots(Array.from(list).slice(0, 150));
      setAdding(false);
      setNote(count ? "" : "Those photos wouldn't open here. Try a JPG or PNG.");
      if (count) book.current?.spin();
    },
  });

  // Drag to turn it around, tap to open it.
  const drag = useRef(null);
  const down = (e) => { drag.current = { x: e.clientX, y: e.clientY, moved: 0 }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    d.moved += Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y);
    book.current?.drag(e.clientX - d.x, e.clientY - d.y);
    d.x = e.clientX;
    d.y = e.clientY;
  };
  const openIt = () => {
    const step = (stage.current.offsetHeight - window.innerHeight) / SPREADS;
    window.scrollTo({ top: stage.current.offsetTop + step * 0.75, behavior: calm ? "auto" : "smooth" });
  };
  const up = (e) => {
    if (drag.current?.moved < 8 && e.type === "pointerup" && mode === "live") openIt();
    drag.current = null;
    book.current?.rest();
  };

  return (
    <section ref={stage} className={`lp-stage ${mode} ${mode === "live" && line >= 0 ? "read" : ""}`} data-nav="g">
      <div className="lp-pin" ref={pin}>
        <h2 className="mc-h lp-big"><span>Now put</span><span>them on it</span></h2>
        <button type="button" ref={slot} className="lp-slot" aria-label="Open the magazine" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => { if (e.key === "Enter") openIt(); }}>
          <canvas ref={coverRef} width="1000" height="1414" />
        </button>
        <canvas ref={gl} aria-hidden="true" />
        <div className="lp-ctl">
          <p>Type a name, add a photo, and turn the magazine around with your finger.</p>
          <div className="lp-occ" role="group" aria-label="What is it for?">
            {Object.entries(LOOKS).map(([key, l]) => (
              <button key={key} type="button" className="mc-chip" aria-pressed={key === category} onClick={() => pick(key)}>{l.label}</button>
            ))}
          </div>
          <div className="lp-row">
            <label className="lp-name"><span>Name</span>
              <input value={name} maxLength={24} autoComplete="off" spellCheck="false" enterKeyHint="done" placeholder={COVERS[occOf(category)].name}
                onChange={(e) => setIssue({ name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
            </label>
            <button type="button" className="mc-btn line" onClick={add} disabled={adding}>{adding ? "Opening…" : shots.length ? "Change photos" : "Add photos"}</button>
            <button type="button" className="mc-btn go" onClick={onMake} disabled={!making}>Make this magazine</button>
          </div>
          {note && <p role="alert">{note}</p>}
        </div>
        <div className="lp-say">
          {SAY.map(([h, p], i) => <div key={h} className={i === line ? "on" : ""}><h2 className="mc-h">{h}</h2><p>{p}</p></div>)}
        </div>
      </div>
    </section>
  );
}

// Three ways to lay out the same photos: [photo, x, y, w, h] in % of the page.
const LAYOUTS = [
  [[0, 0, 0, 100, 58], [4, 0, 59, 49.5, 41], [8, 50.5, 59, 49.5, 41]],
  [[9, 5, 4, 90, 52], [1, 5, 58, 28.6, 38], [5, 35.7, 58, 28.6, 38], [7, 66.4, 58, 28.6, 38]],
  [[2, 0, 0, 49.5, 49.6], [6, 50.5, 0, 49.5, 49.6], [10, 0, 50.4, 49.5, 49.6], [7, 50.5, 50.4, 49.5, 49.6]],
];
const PILE = [[4, 6, -9], [66, 3, 7], [36, 20, -4], [70, 40, 11], [8, 38, 6], [30, 52, -12], [58, 60, 5], [2, 68, -5], [44, 2, 9], [20, 26, -2], [62, 24, -10], [18, 66, 12]];
const OUT = { 3: ["Double", 0, 73, -8], 11: ["Blurry", 78, 8, 8] };
// Where the rest wait once a page is laid out.
const WAIT = [[1, 4, -7], [2, 20, 6], [0, 37, -4], [1, 54, 8], [81, 26, -6], [80, 43, 5], [82, 60, -8], [80, 76, 6], [2, 88, -3]];

function Sorting({ onMake }) {
  const [ref, seen] = useSeen();
  const [layout, setLayout] = useState(0);
  const used = LAYOUTS[layout];
  let spare = 0;
  return (
    <section className="lp-sec rev mc-paper" data-nav="white">
      <div className="words">
        <h2 className="mc-h mc-h2">A pile of photos in, a magazine out</h2>
        <p className="mc-lead">Drop in every photo from the day. We put the blurry ones and the doubles to one side, choose the best, and lay out every page with headlines that fit. It takes about a minute.</p>
        <p className="mc-lead">Don’t like a page? Shuffle it. Your photos are sorted on your own phone, not on ours.</p>
        <div className="mc-chips">
          <button type="button" className="mc-btn" onClick={onMake}>Try it with my photos</button>
          <button type="button" className="mc-btn line" onClick={() => setLayout((n) => (n + 1) % LAYOUTS.length)}>Shuffle this page</button>
        </div>
      </div>
      <div ref={ref} className={`lp-table ${seen ? "on" : ""}`} aria-hidden="true">
        <div className="lp-sheet" />
        {PILE.map(([px, py, pr], i) => {
          const spot = used.find(([k]) => k === i);
          let box = { "--x": `${px}%`, "--y": `${py}%`, "--w": "28%", "--h": "33%", "--r": `${pr}deg` };
          let kind = "";
          if (seen && spot) {
            const [, x, y, w, h] = spot;
            box = { "--x": `${21 + x * 0.58}%`, "--y": `${2 + y * 0.7736}%`, "--w": `${w * 0.58}%`, "--h": `${h * 0.7736}%`, "--r": "0deg" };
            kind = "placed";
          } else if (seen && OUT[i]) {
            const [, x, y, r] = OUT[i];
            box = { "--x": `${x}%`, "--y": `${y}%`, "--w": "20%", "--h": "24%", "--r": `${r}deg` };
            kind = "out";
          } else if (seen) {
            const [x, y, r] = WAIT[spare++];
            box = { "--x": `${x}%`, "--y": `${y}%`, "--w": "15%", "--h": "17%", "--r": `${r}deg` };
          }
          return (
            <span key={i} className={`lp-photo ${kind}`} style={{ ...box, "--n": i, zIndex: spot ? 1 : 2 }}>
              <img src={`/site/sort/${String(i).padStart(2, "0")}.webp`} alt="" loading="lazy" />
              {OUT[i] && <em>{OUT[i][0]}</em>}
            </span>
          );
        })}
      </div>
    </section>
  );
}

const GIVEN = [
  { img: 0, x: 15.5, y: 6, w: 59, h: 36, f: ["-120%", "-60%", "-20deg"], tag: ["Sipho added a photo", 2, 0] },
  { img: 2, x: 15.5, y: 43.5, w: 28, h: 21, f: ["-160%", "60%", "14deg"], tag: ["Auntie Nomsa added a photo", 0, 61] },
  { text: "I’ve never seen your father dance like that. Not once in forty years.", by: "Gogo", x: 46, y: 44, w: 29, h: 21, f: ["190%", "20%", "8deg"], tag: ["Gogo wrote you something", 34, 36] },
  { img: 1, x: 15.5, y: 66, w: 59, h: 17.5, f: ["120%", "160%", "-12deg"], tag: ["Lindiwe added a photo", 40, 82] },
];

function Together() {
  const [ref, seen] = useSeen();
  return (
    <section className="lp-sec lp-friends" data-nav="i">
      <div className="words">
        <h2 className="mc-h mc-h2">Everyone who was there gets a page</h2>
        <p className="mc-lead">Send one link to the family group. They add photos and messages from their own phones, without an account, and it all lands with you. You choose what goes in.</p>
        <p className="mc-lead">Make it a surprise: pick the day it should arrive, add a note, and we keep the price out of the parcel.</p>
        <Link className="mc-btn flip" to="/templates">Start one together</Link>
      </div>
      <div ref={ref} className={`lp-spread ${seen ? "on" : ""}`} aria-hidden="true">
        <div />
        {GIVEN.map((g, n) => (
          <span key={n}>
            <span className="lp-give" style={{ "--x": `${g.x}%`, "--y": `${g.y}%`, "--w": `${g.w}%`, "--h": `${g.h}%`, "--fx": g.f[0], "--fy": g.f[1], "--fr": g.f[2], "--n": n }}>
              {g.text ? <><q>{g.text}</q><small>{g.by}</small></> : <img src={`/site/friends/${g.img}.webp`} alt="" loading="lazy" />}
            </span>
            <span className="lp-tag" style={{ "--x": `${g.tag[1]}%`, "--y": `${g.tag[2]}%`, "--n": n }}>{g.tag[0]}</span>
          </span>
        ))}
      </div>
    </section>
  );
}

function Tap({ coverRef, drawn }) {
  const desk = useRef(null);
  const phone = useRef(null);
  const video = useRef(null);
  const mini = useRef(null);
  const drag = useRef(null);
  const moved = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [ping, setPing] = useState(false);

  useEffect(() => {
    if (drawn) mini.current.getContext("2d").drawImage(coverRef.current, 0, 0, 600, 848);
  }, [drawn, coverRef]);

  const play = () => {
    if (playing) return;
    setPlaying(true);
    setPing(true);
    setTimeout(() => setPing(false), 1300);
    video.current.play().catch(() => {});
    navigator.vibrate?.(30);
  };
  const mag = () => desk.current.querySelector(".mag");
  const touching = () => {
    if (!phone.current || !mag()) return;
    const a = phone.current.getBoundingClientRect();
    const b = mag().getBoundingClientRect();
    return a.left + a.width * 0.35 < b.right && a.bottom - a.height * 0.3 > b.top;
  };
  const place = (t) => { phone.current.style.transform = t; };
  const home = () => { drag.current = null; phone.current.style.transition = ""; place(""); };
  const click = () => {
    if (moved.current > 12) return;
    if (playing) { setPlaying(false); video.current.pause(); video.current.currentTime = 0; return; }
    place(`translate(${-(phone.current.offsetLeft - mag().offsetWidth * 0.42)}px, ${desk.current.clientHeight - phone.current.offsetHeight - 10}px) rotate(-7deg)`);
    setTimeout(() => { play(); setTimeout(home, 650); }, calm ? 0 : 480);
  };

  return (
    <section className="lp-sec lp-tap" data-nav="g">
      <div className="words">
        <h2 className="mc-h mc-h2">Tap it and it plays</h2>
        <p className="mc-lead">A chip in your magazine holds a video: the speech, the first dance, a message from Gogo. Touch a phone to it and it starts. No app needed, and it’s free with every order.</p>
      </div>
      <div ref={desk} className={`lp-desk ${playing ? "play" : ""} ${ping ? "ping" : ""}`}>
        <div className="mag"><canvas ref={mini} width="600" height="848" /><i /><i /></div>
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
          <video ref={video} src="/site/tap.mp4" muted loop playsInline preload="none" />
          <b>Drag me onto the magazine</b>
        </button>
      </div>
    </section>
  );
}

function Price({ shop }) {
  const delivery = shop.deliveryOptions.filter((d) => !d.disabled);
  const [pages, setPages] = useState(12);
  const [way, setWay] = useState("door_to_door_economy");
  const size = shop.pageOptions.find((p) => p.pages === pages) || shop.pageOptions[0];
  const ship = delivery.find((d) => d.id === way) || delivery[0];
  return (
    <section className="lp-sec lp-price" id="pricing" data-nav="g">
      <div className="words">
        <h2 className="mc-h mc-h2">What it costs, when it lands</h2>
        <p className="mc-lead">One price for the magazine, plus delivery. The design and the video chip are included.</p>
        <fieldset>
          <legend className="mc-label">How many pages?</legend>
          {shop.pageOptions.map((p) => (
            <label className="mc-opt" key={p.pages}>
              <input type="radio" name="lp-pages" checked={pages === p.pages} onChange={() => setPages(p.pages)} />
              <span><b>{p.pages} pages</b>{p.pages === 24 && <small>On some designs, more coming</small>}</span>
              <b>R{p.price}</b>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend className="mc-label">How should it get to you?</legend>
          {delivery.map((d) => (
            <label className="mc-opt" key={d.id}>
              <input type="radio" name="lp-ship" checked={ship.id === d.id} onChange={() => setWay(d.id)} />
              <span><b>{d.label.replace(" — ", ", ")}</b><small>{d.eta.replace("–", " to ")}</small></span>
              <b>R{d.price}</b>
            </label>
          ))}
        </fieldset>
      </div>
      <div className="mc-slipwrap"><div className="mc-slip" aria-live="polite">
        <p>Your total</p>
        <p className="mc-total" style={{ margin: "14px 0 10px" }}>R{size.price + ship.price}</p>
        <p className="lp-when">Order today and it should be with you by {formatGiftDate(earliestGiftDate(ship.id))}.</p>
        <p className="mc-small" style={{ margin: "8px 0 22px" }}>Counts printing and the slowest courier time, and skips weekends and public holidays.</p>
        <dl>
          <dt>Magazine, {size.pages} pages</dt><dd>R{size.price}</dd>
          <dt>Design and editing</dt><dd>Included</dd>
          <dt>Video chip and QR page</dt><dd>Free</dd>
          <dt>{ship.label.replace(" — ", ", ")}</dt><dd>R{ship.price}</dd>
        </dl>
        <div style={{ height: 24 }} />
        <Barcode />
      </div></div>
    </section>
  );
}

function useReviews() {
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        const config = await getDoc(doc(db, "settings", "reviews_config"));
        if (!config.exists() || config.data().showReviews === false) return;
        const snap = await getDocs(query(collection(db, "reviews"), where("featured", "==", true)));
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setReviews(list.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0)).slice(0, 6));
      } catch (err) {
        console.error("Failed to load reviews:", err);
      }
    })();
  }, []);
  return reviews;
}

// The visitor's name across the full width, like a masthead.
function Masthead({ text }) {
  const svg = useRef(null);
  const word = useRef(null);
  useEffect(() => {
    const fit = () => {
      if (!svg.current) return;
      const box = svg.current.getBoundingClientRect();
      const want = (box.width / box.height) * 150;
      let best = [Infinity, 100];
      for (const s of [50, 62, 75, 88, 100, 112, 125, 150]) {
        word.current.style.fontStretch = `${s}%`;
        const off = Math.abs(Math.log(want / (word.current.getComputedTextLength() || 1)));
        if (off < best[0]) best = [off, s];
      }
      word.current.style.fontStretch = `${best[1]}%`;
      svg.current.setAttribute("viewBox", `0 0 ${word.current.getComputedTextLength() || 600} 150`);
    };
    fontsReady().then(() => svg.current && fit());
    const watch = new ResizeObserver(fit);
    watch.observe(svg.current);
    return () => watch.disconnect();
  }, [text]);
  return <div className="mast" aria-hidden="true"><svg ref={svg} preserveAspectRatio="none"><text ref={word} y="146">{text}</text></svg></div>;
}

function End({ issue, onMake }) {
  const own = issue.shots.length > 0;
  const src = useMemo(() => (own ? issue.shots[0].toDataURL("image/jpeg", 0.85) : `/site/issues/${occOf(issue.category)}/cut.webp`), [own, issue.shots, issue.category]);
  return (
    <section className={`lp-end ${own ? "own" : ""}`} data-nav="g">
      <Masthead text={displayName(issue).toLocaleUpperCase()} />
      <img className="who" alt="" src={src} loading="lazy" />
      <div className="fade" />
      <div className="txt">
        <h2 className="mc-h">{issue.name.trim() ? `Your turn, ${issue.name.trim()}` : "Your turn"}</h2>
        <button type="button" className="mc-btn white" onClick={onMake}>Make this magazine</button>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const issue = useIssue();
  const navigate = useNavigate();
  const { templates, shop, use, surprise, mix } = useShop();
  const reviews = useReviews();
  const cover = useRef(null);
  const [drawn, setDrawn] = useState(0);
  const [nav, setNav] = useState({});
  const onDrawn = useCallback(() => setDrawn((n) => n + 1), []);
  const make = (category) => surprise({ category: typeof category === "string" ? category : issue.category, mood: "bold" });
  const [world, setWorld] = useState(0);

  // The bar on top takes the colour of whatever is under it.
  useEffect(() => {
    let was = "";
    const onScroll = () => {
      let tone = "g";
      let bar = {};
      for (const el of document.querySelectorAll("[data-nav], [data-film], .ns-shelf")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 32 && r.bottom > 32) {
          if (el.dataset.film !== undefined) { tone = "film"; bar = null; continue; }
          tone = el.dataset.nav || el.dataset.g;
          bar = { g: ["var(--g)", "var(--i)"], i: ["var(--i)", "var(--g)"], white: ["#fff", "#000"] }[tone] || [el.dataset.g, el.dataset.i];
          bar = { "--navbg": bar[0], "--navc": bar[1] };
        }
      }
      document.documentElement.classList.toggle("hero", window.scrollY < window.innerHeight * 1.6);
      const solid = window.scrollY > window.innerHeight * 6;
      if (tone + solid === was) return;
      was = tone + solid;
      setNav({ solid, style: bar });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); document.documentElement.classList.remove("hero"); };
  }, []);

  return (
    <div className="mc">
      <SiteNav over solid={nav.solid} style={nav.style === null ? { "--navbg": "transparent", "--navc": LOOKS[WORLDS[world]].i } : nav.style} />
      <main>
        <Film world={world} setWorld={setWorld} onMake={make} making={templates.length > 0} />
        <Stage issue={issue} coverRef={cover} onDrawn={onDrawn} onMake={make} making={templates.length > 0} />
        <Sorting onMake={make} />
        <Together />
        <Tap coverRef={cover} drawn={drawn} />
        <section id="templates">
          <div className="lp-sec head mc-paper" data-nav="white">
            <h2 className="mc-h mc-h2">{templates.length || 49} covers. Pick yours.</h2>
            <p className="mc-lead">Every design comes with its pages already laid out. Spin the rack and open one. Like two or more, and we mix them into a new design for you.</p>
          </div>
          <Newsstand templates={templates} shop={shop} first={issue.category} rack onUse={use} onMix={mix} />
        </section>
        <Price shop={shop} />
        {reviews.length > 0 && (
          <section className="lp-sec mc-paper" data-nav="white">
            <div className="words"><h2 className="mc-h mc-h2">From people who have one</h2></div>
            <div className="lp-quotes">
              {reviews.map((r) => (
                <figure key={r.id}>
                  <blockquote>{r.text}</blockquote>
                  <footer>{r.name}, {r.rating} out of 5{r.userId ? ", bought one" : ""}</footer>
                </figure>
              ))}
            </div>
          </section>
        )}
        <section className="lp-sec mc-paper" data-nav="white" style={{ alignItems: "start" }}>
          <div className="words">
            <h2 className="mc-h mc-h2">Before you order</h2>
            <Link className="mc-link" to="/faq" style={{ display: "inline-flex", alignItems: "center" }}>All questions and answers</Link>
          </div>
          <Questions items={faqs(shop.pageOptions).flatMap((g) => g.items).filter((i) => /preview|own photos|as a gift|printing take|made|changes|account|pay\?/.test(i.q)).slice(0, 7)} />
        </section>
        <End issue={issue} onMake={templates.length ? make : () => navigate("/templates")} />
      </main>
      <SiteFooter />
    </div>
  );
}
