// The home page below the hero: the wedding week, a quick budget, and who makes the phone calls.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check } from "lucide-react";
import { photo } from "./fx";
import { estimate, rupees } from "./logic.js";
import { href } from "./nav";
import { FUNCTIONS, LEVELS, PALETTES, type FunctionId, type LevelId, type PaletteId } from "./site";

const dayLabel = (day: number) => (day === 0 ? "The wedding day" : `${Math.abs(day)} day${Math.abs(day) > 1 ? "s" : ""} ${day < 0 ? "before" : "after"}`);

function DayCard({ f, index }: { f: (typeof FUNCTIONS)[number]; index: number }) {
  const [palette, setPalette] = useState<PaletteId>(PALETTES[index % PALETTES.length].id);
  const theme = PALETTES.find((p) => p.id === palette)!;
  return (
    <li className="day-card" data-fn={f.id} style={{ "--i": index } as CSSProperties}>
      <div className="day-picture">
        <img key={palette} src={photo(`${f.id}-${palette}`)} alt={`${f.name} decor in ${theme.name} colours, 3D preview`} width={1100} height={825} loading="lazy" decoding="async" />
      </div>
      <div className="day-text">
        <p className="day-when">{dayLabel(f.day)} · {f.time}</p>
        <h3>{f.name}</h3>
        <p className="text-lg text-white/85">{f.about}</p>
        <ul>
          {f.includes.map((item) => <li key={item}><Check size={18} aria-hidden />{item}</li>)}
        </ul>
        <div className="flex gap-1" role="group" aria-label={`${f.name} colours`}>
          {PALETTES.map((p) => (
            <button key={p.id} type="button" className="dye" aria-label={`${p.name} colours`} aria-pressed={palette === p.id}
              style={{ background: `linear-gradient(135deg, ${p.main} 50%, ${p.drape} 50%)` }} onClick={() => setPalette(p.id)} />
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-zari">From <b className="text-2xl">{rupees(f.base)}</b></p>
          <a className="btn border-zari bg-zari text-ink" href={href(`plan/?f=${f.id}&p=${palette}`)}>Plan the {f.name.toLowerCase()}<ArrowRight size={16} aria-hidden /></a>
        </div>
      </div>
    </li>
  );
}

/** The five functions in order. On tall screens each card slides over the one before. */
export function Week() {
  return (
    <section className="wrap py-14 md:py-20">
      <h2 className="title" data-reveal>Your wedding week</h2>
      <p className="mt-3 max-w-xl text-lg text-muted" data-reveal>Five functions in the order they happen. Try colours on each one.</p>
      <ol className="week">
        {FUNCTIONS.map((f, i) => <DayCard key={f.id} f={f} index={i} />)}
      </ol>
      <p className="mt-4 text-sm text-muted">Pictures are 3D previews of decor ideas, not photos of past events. Prices are samples.</p>
    </section>
  );
}

/** A budget in three taps, carried over to the planner. */
export function Budget() {
  const [chosen, setChosen] = useState<FunctionId[]>(() => FUNCTIONS.map((f) => f.id));
  const [guests, setGuests] = useState(300);
  const [level, setLevel] = useState<LevelId>("classic");
  const { lines, total } = estimate(FUNCTIONS, chosen, guests, LEVELS.find((l) => l.id === level)!.factor);
  const toggle = (id: FunctionId) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  return (
    <section className="budget">
      <div className="wrap grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
        <div className="grid min-w-0 gap-6">
          <div data-reveal>
            <h2 className="title">What will it cost?</h2>
            <p className="mt-3 text-lg text-white/80">Move the guests, switch functions on and off. The total follows.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Functions in the budget">
            {FUNCTIONS.map((f) => (
              <button key={f.id} type="button" className="chip" aria-pressed={chosen.includes(f.id)} onClick={() => toggle(f.id)}>{f.name}</button>
            ))}
          </div>
          <label className="grid gap-2 font-bold">
            <span>Guests per function: <b className="text-2xl text-zari">{guests}</b></span>
            <input type="range" className="h-11 w-full accent-zari" min={50} max={1000} step={25} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Style">
            {LEVELS.map((l) => (
              <button key={l.id} type="button" className="chip" aria-pressed={level === l.id} onClick={() => setLevel(l.id)}>{l.name}</button>
            ))}
          </div>
        </div>
        <div className="bill" data-reveal="right">
          <p className="text-muted">Rough total</p>
          <p className="bill-total" aria-live="polite">{rupees(total)}</p>
          <ul className="grid gap-3">
            {lines.map((l) => (
              <li key={l.id}>
                <p className="flex justify-between gap-3 font-bold"><span>{l.name}</span><span>{rupees(l.cost)}</span></p>
                <span className="bar" aria-hidden><span style={{ width: `${(l.cost / total) * 100}%` }} /></span>
              </li>
            ))}
            {lines.length === 0 && <li className="text-muted">Switch on at least one function.</li>}
          </ul>
          <a className="btn btn-solid" href={href(`plan/?fs=${chosen.join(",")}&g=${guests}&l=${level}`)}>Get the day plan for this<ArrowRight size={16} aria-hidden /></a>
          <p className="text-sm text-muted">From sample prices. The real price is fixed after a visit.</p>
        </div>
      </div>
    </section>
  );
}

const VENDORS = ["Venue", "Caterer", "Florist", "Decorator", "Pandit", "Photographer", "Band", "DJ", "Mehendi artist", "Makeup artist", "Tent house", "Guest cars"];
const YOU = { alone: [50, 50], planned: [9, 50] } as const;
const DESK = [40, 50] as const;
const spotFor = (i: number, planned: boolean) => {
  if (planned) return [i < 6 ? 68 : 89, 8 + (i % 6) * 16.8];
  const a = (i / VENDORS.length) * Math.PI * 2 - Math.PI / 2;
  return [50 + Math.cos(a) * 38, 50 + Math.sin(a) * 43];
};
const at = ([x, y]: readonly number[]) => ({ "--x": `${x}%`, "--y": `${y}%` }) as CSSProperties;

/** Twelve phone calls, or one. */
export function Calls() {
  const [planned, setPlanned] = useState(false);
  const root = useRef<HTMLElement>(null);
  const touched = useRef(false);

  // Shows the tangle first, then sorts it out on its own.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      timer = window.setTimeout(() => touched.current || setPlanned(true), 2200);
    }, { threshold: 0.6 });
    watch.observe(root.current!.querySelector(".calls-map")!);
    return () => {
      watch.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const pick = (value: boolean) => {
    touched.current = true;
    setPlanned(value);
  };
  const from = planned ? DESK : YOU.alone;

  return (
    <section ref={root} className="wrap py-14 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="title" data-reveal>Who makes all the calls?</h2>
          <p className="mt-3 max-w-xl text-lg text-muted" aria-live="polite">
            {planned ? "You call one coordinator. We call everyone else and hold them to the time." : `On your own: ${VENDORS.length} people to chase, in the week you want to enjoy.`}
          </p>
        </div>
        <div className="switch" role="group" aria-label="Compare">
          <button type="button" aria-pressed={!planned} onClick={() => pick(false)}>On your own</button>
          <button type="button" aria-pressed={planned} onClick={() => pick(true)}>With SaatPhere</button>
        </div>
      </div>
      <div className="calls-map" data-planned={planned || undefined}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {VENDORS.map((v, i) => {
            const [x, y] = spotFor(i, planned);
            return <line key={v} x1={from[0]} y1={from[1]} x2={x} y2={y} />;
          })}
          {planned && <line className="one" x1={YOU.planned[0]} y1={YOU.planned[1]} x2={DESK[0]} y2={DESK[1]} />}
        </svg>
        <span className="node you" style={at(planned ? YOU.planned : YOU.alone)}>You</span>
        {planned && <span className="node desk" style={at(DESK)}>Your coordinator</span>}
        <ul>
          {VENDORS.map((v, i) => <li key={v} className="node" style={at(spotFor(i, planned))}>{v}</li>)}
        </ul>
      </div>
    </section>
  );
}
