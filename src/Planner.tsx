import { useState, type FormEvent } from "react";
import { CalendarDays, MessageCircle } from "lucide-react";
import { checklist, daysBetween, estimate, niceDate, planMessage, rupees, schedule, whatsappUrl } from "./logic.js";
import { photo } from "./fx";
import { CHECKLIST, FUNCTIONS, LEVELS, PALETTES, PLACE, type FunctionId, type LevelId, type PaletteId } from "./site";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const params = new URLSearchParams(location.search);
const startFn = FUNCTIONS.find((f) => f.id === params.get("f"))?.id;
const startPalette = PALETTES.find((p) => p.id === params.get("p"))?.id ?? "marigold";
// The home page budget hands over its choices.
const startList = params.get("fs")?.split(",");
const startGuests = Math.min(1000, Math.max(50, Number(params.get("g")) || 300));
const startLevel = LEVELS.find((l) => l.id === params.get("l"))?.id ?? "classic";

/** Pick functions, guests and style: see the cost, the days and what to do by when, then send it on WhatsApp. */
export function Planner() {
  const [chosen, setChosen] = useState<FunctionId[]>(() => startList ? FUNCTIONS.map((f) => f.id).filter((id) => startList.includes(id)) : (startFn && !["phera", "reception"].includes(startFn) ? [startFn, "phera", "reception"] : ["phera", "reception"]));
  const [guests, setGuests] = useState(startGuests);
  const [level, setLevel] = useState<LevelId>(startLevel);
  const [palette, setPalette] = useState<PaletteId>(startPalette);
  const [date, setDate] = useState("");

  const now = today();
  const style = LEVELS.find((l) => l.id === level)!;
  const theme = PALETTES.find((p) => p.id === palette)!;
  const { lines, total } = estimate(FUNCTIONS, chosen, guests, style.factor);
  const good = date >= now ? date : "";
  const days = schedule(FUNCTIONS, chosen, good);
  const left = good ? daysBetween(now, good) : 0;
  const most = Math.max(1, ...lines.map((l) => l.cost));
  const shown = chosen.includes("phera") ? "phera" : (chosen[0] ?? "phera");

  const toggle = (id: FunctionId) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name"));
    if (!lines.length) return;
    const text = planMessage(PLACE.name, { name, date: good, guests, level: style.name, palette: theme.name, lines, total });
    window.open(whatsappUrl(PLACE.phone, text), "_blank", "noopener");
  };

  return (
    <section className="wrap grid items-start gap-6 py-12 lg:grid-cols-2">
      <div className="panel">
        <h2 className="panel-title">Your wedding</h2>
        <label className="label">Wedding date
          <input className="field" type="date" min={now} value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {date && !good && <p className="text-sm font-bold text-wine" role="alert">That date has passed. Pick a coming date.</p>}
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-bold">Functions</legend>
          {FUNCTIONS.map((f) => (
            <label key={f.id} className="check">
              <input type="checkbox" checked={chosen.includes(f.id)} onChange={() => toggle(f.id)} />
              <span><b>{f.name}</b><small>{f.about}</small></span>
            </label>
          ))}
        </fieldset>
        <label className="label">Guests per function: {guests}
          <input type="range" className="w-full accent-wine" min={50} max={1000} step={25} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
        </label>
        <div role="group" aria-label="Style" className="grid gap-2 sm:grid-cols-3">
          {LEVELS.map((l) => (
            <button key={l.id} type="button" className="level" aria-pressed={level === l.id} onClick={() => setLevel(l.id)}><b>{l.name}</b><small>{l.about}</small></button>
          ))}
        </div>
        <label className="label">Colour theme
          <select className="field" value={palette} onChange={(e) => setPalette(e.target.value as PaletteId)}>
            {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <img className="w-full rounded-lg" src={photo(`${shown}-${palette}`)} alt={`${FUNCTIONS.find((f) => f.id === shown)!.name} in ${theme.name} colours, 3D preview`} width={1100} height={825} loading="lazy" />
      </div>

      <div className="grid gap-6">
        <div className="panel">
          <h2 className="panel-title">Estimate</h2>
          {lines.length === 0 && <p className="text-muted">Pick at least one function.</p>}
          <ul className="grid gap-3">
            {lines.map((l) => (
              <li key={l.id}>
                <p className="flex justify-between gap-3 font-bold"><span>{l.name}</span><span>{rupees(l.cost)}</span></p>
                <span className="bar" aria-hidden><span style={{ width: `${(l.cost / most) * 100}%` }} /></span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-line pt-3 text-2xl font-extrabold" aria-live="polite"><span>Total</span><span>{rupees(total)}</span></p>
          <form onSubmit={send} className="grid gap-3">
            <label className="label">Your name<input className="field" name="name" required maxLength={60} pattern=".*\S.*" autoComplete="name" /></label>
            <button type="submit" className="btn btn-solid disabled:cursor-default disabled:opacity-50" disabled={!lines.length}><MessageCircle size={18} aria-hidden />Send this plan on WhatsApp</button>
          </form>
          <p className="text-sm text-muted">A rough guide from sample prices. No payment on this site.</p>
        </div>

        {days.length > 0 && (
          <div className="panel">
            <h2 className="panel-title">Day by day</h2>
            <ol className="days">
              {days.map((d) => (
                <li key={d.id}>
                  <b>{d.name}</b>
                  <span>{d.date ? niceDate(d.date) : d.day === 0 ? "Wedding day" : `${Math.abs(d.day)} day${Math.abs(d.day) > 1 ? "s" : ""} ${d.day < 0 ? "before" : "after"}`}, {d.time}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="panel">
          <h2 className="panel-title flex items-center gap-2"><CalendarDays aria-hidden />What to do by when</h2>
          {good ? (
            <>
              <p className="font-bold text-wine" role="status">{left === 0 ? "The wedding is today." : `${left} day${left > 1 ? "s" : ""} to go.`}</p>
              <ul className="grid gap-2">
                {checklist(CHECKLIST, now, good).map((j) => (
                  <li key={j.task} className="job" data-due={j.due || undefined}><span>{j.task}</span><b>{j.due ? "Do now" : niceDate(j.by)}</b></li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-muted">Pick the wedding date to get your dates.</p>
          )}
        </div>
      </div>
    </section>
  );
}
