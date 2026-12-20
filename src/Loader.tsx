import { useEffect, useRef, useState } from "react";
import { PLACE } from "./site";

const KEY = "saatphere-intro";
const SECONDS = 4.6;

/** Phones get the flat drawing, so they never download Three.js. */
const onPhone = () => !matchMedia("(min-width: 760px)").matches;

/** Show the intro once per visit, and not with reduced motion. Wide screens also need WebGL2. `?intro` forces it. */
function wantsIntro() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (!onPhone() && typeof WebGL2RenderingContext === "undefined") return false;
    if (new URLSearchParams(location.search).has("intro")) return true;
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** Two drawn garlands that slide together. */
function Flat() {
  const ring = (cx: number, colors: [string, string]) =>
    Array.from({ length: 36 }, (_, i) => {
      const a = (i / 36) * Math.PI * 2;
      return <circle key={i} cx={cx + Math.cos(a) * 68} cy={130 + Math.sin(a) * 80} r="9" fill={colors[Math.floor(i / 3) % 2]} />;
    });
  return (
    <svg className="intro-garlands" viewBox="0 0 280 260">
      <g className="from-left">{ring(105, ["#d3122f", "#fff1dc"])}</g>
      <g className="from-right">{ring(175, ["#f59a0b", "#ffd23f"])}</g>
    </svg>
  );
}

/** A full-screen intro: two garlands meet, the name appears, and the page shows. */
export default function Loader() {
  const [open, setOpen] = useState(wantsIntro);
  const [flat] = useState(onPhone);
  const [ready, setReady] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  const close = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: the intro will just show again */
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add("intro");
    let gone = false;
    let stop = () => {};
    let timer = 0;
    // The clock and the words start when there is something to see.
    const run = () => {
      setReady(true);
      timer = window.setTimeout(close, SECONDS * 1000);
    };
    if (flat) run();
    else
      import("./loader3d")
        .then(({ startLoader }) => {
          if (gone || !host.current) return;
          stop = startLoader(host.current);
          run();
        })
        .catch(close);
    return () => {
      gone = true;
      clearTimeout(timer);
      stop();
      html.classList.remove("intro");
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className={`intro-screen fixed inset-0 z-[100] text-white ${ready ? "go" : ""}`} role="status" aria-label={`Loading ${PLACE.name}`}>
      <div ref={host} className={`absolute inset-0 grid place-items-center overflow-hidden ${flat ? "intro-flat" : ""}`} aria-hidden>
        {flat && <Flat />}
      </div>
      {ready && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(2rem,env(safe-area-inset-bottom))] px-4 text-center" aria-hidden>
          <p className="intro-name font-display text-6xl font-bold text-white sm:text-8xl">{PLACE.name}</p>
          <p className="intro-tag text-xl text-zari sm:text-2xl">Seven steps, planned</p>
        </div>
      )}
      <button type="button" onClick={close} className="btn absolute right-4 top-4 border-white text-white">Skip</button>
    </div>
  );
}
