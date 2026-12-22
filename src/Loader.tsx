import { useEffect, useState } from "react";
import { FUNCTIONS, PLACE } from "./site";
import { photo } from "./fx";

const KEY = "saatphere-intro";

/** Once per visit, and not with reduced motion. `?intro` forces it. Nothing heavy to download: CSS, drawn lamps and one photo. */
function wantsIntro() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (new URLSearchParams(location.search).has("intro")) return true;
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** One drawn diya. The flame is lit by CSS when its turn comes. */
function Diya() {
  return (
    <svg viewBox="0 0 48 44" aria-hidden>
      <defs>
        <radialGradient id="op-glow" cx="50%" cy="60%" r="50%"><stop offset="0" stopColor="#ffd86b" stopOpacity="0.9" /><stop offset="1" stopColor="#ffb21a" stopOpacity="0" /></radialGradient>
      </defs>
      <circle className="op-halo" cx="24" cy="18" r="17" fill="url(#op-glow)" />
      <path className="op-flame" d="M24 4c5 6 7 10 7 14a7 7 0 0 1-14 0c0-4 2-8 7-14z" fill="#ffc83d" />
      <path className="op-flame op-core" d="M24 11c2.5 3.5 3.5 5.5 3.5 8a3.5 3.5 0 0 1-7 0c0-2.5 1-4.5 3.5-8z" fill="#fff6d5" />
      <path d="M5 26h38c0 9-8 16-19 16S5 35 5 26z" fill="#c78b3a" />
      <path d="M5 26h38" stroke="#f2cf7c" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Opens the site as a wedding does: a garland is hung, the curtains part on a couple, and five lamps are lit for the five functions. About 4.8 s. */
export default function Loader() {
  const [open, setOpen] = useState(wantsIntro);
  const [seen, setSeen] = useState(false);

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
    return () => html.classList.remove("intro");
  }, [open]);

  if (!open) return null;
  return (
    <div className="intro-screen fixed inset-0 z-[100] text-white" role="status" aria-label={`Loading ${PLACE.name}`} onAnimationEnd={(e) => e.animationName === "op-out" && close()}>
      <div className="op-stage" aria-hidden>
        <div className="op-arch">
          <img className={seen ? "op-photo op-seen" : "op-photo"} src={photo("real-couple")} alt="" fetchPriority="high" onLoad={() => setSeen(true)} />
          <i className="op-curtain op-l" />
          <i className="op-curtain op-r" />
        </div>
        <svg className="op-garland" viewBox="0 0 100 133" preserveAspectRatio="none">
          <defs>
            <mask id="op-reveal" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="180">
              <path className="op-draw" pathLength="1" d="M-3 133V50a53 53 0 0 1 106 0v83" fill="none" stroke="#fff" strokeWidth="30" />
            </mask>
          </defs>
          <g mask="url(#op-reveal)" fill="none" strokeLinecap="round">
            <path d="M-3 133V50a53 53 0 0 1 106 0v83" stroke="#f59a0b" strokeWidth="5" strokeDasharray="0 6.2" />
            <path d="M-8.5 133V50a58.5 58.5 0 0 1 117 0v83" stroke="#ffd23f" strokeWidth="4.4" strokeDasharray="0 5.6" />
          </g>
        </svg>
      </div>
      <ol className="op-lamps" aria-hidden>
        {FUNCTIONS.map((f, i) => (
          <li key={f.id} style={{ "--n": i } as React.CSSProperties}><Diya /><span>{f.name}</span></li>
        ))}
      </ol>
      <p className="op-name" aria-hidden>{PLACE.name}</p>
      <p className="op-tag" aria-hidden>Seven steps, planned</p>
      <button type="button" onClick={close} className="absolute right-4 top-4 min-h-11 rounded border border-white/30 px-4 text-sm font-bold text-white/80 hover:border-zari hover:text-zari">
        Skip
      </button>
    </div>
  );
}
