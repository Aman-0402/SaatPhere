import { useEffect, useRef, useState } from "react";
import { ArrowRight, Rotate3d } from "lucide-react";
import { photo } from "./fx";
import { href } from "./nav";
import { FUNCTIONS, PALETTES, type FunctionId, type PaletteId } from "./site";
import { can3D, wants3D } from "./wants3d";

type View = { show: (fn: FunctionId, palette: PaletteId) => void; dispose: () => void };

/** The hero stage: pick a function and a colour theme and it redresses. Phones get pictures until they ask for 3D. */
export function Stage() {
  const [fn, setFn] = useState<FunctionId>("phera");
  const [palette, setPalette] = useState<PaletteId>("marigold");
  const [live, setLive] = useState(wants3D);
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<View | null>(null);
  const choice = useRef({ fn, palette });
  choice.current = { fn, palette };

  useEffect(() => {
    if (!live) return;
    let gone = false;
    import("./view3d")
      .then(({ startView }) => {
        if (gone || !host.current) return;
        view.current = startView(host.current, choice.current.fn, choice.current.palette);
      })
      .catch(() => setLive(false));
    return () => {
      gone = true;
      view.current?.dispose();
      view.current = null;
    };
  }, [live]);

  useEffect(() => view.current?.show(fn, palette), [fn, palette]);

  const info = FUNCTIONS.find((f) => f.id === fn)!;
  const theme = PALETTES.find((p) => p.id === palette)!;

  return (
    <div className="stage">
      <div className="stage-chips" role="group" aria-label="Function">
        {FUNCTIONS.map((f) => (
          <button key={f.id} type="button" className="chip" aria-pressed={fn === f.id} onClick={() => setFn(f.id)}>{f.name}</button>
        ))}
      </div>
      {live ? (
        <div ref={host} className="stage-view" role="img" aria-label={`3D preview of the ${info.name} in ${theme.name} colours. Drag to turn.`} />
      ) : (
        <div className="stage-flat">
          <img key={`${fn}-${palette}`} src={photo(`${fn}-${palette}`)} alt={`${info.name} in ${theme.name} colours, 3D preview`} width={1100} height={825} />
          {can3D() && <button type="button" className="chip stage-open" onClick={() => setLive(true)}><Rotate3d size={16} aria-hidden />Open in 3D</button>}
        </div>
      )}
      <div className="stage-card">
        <div className="stage-dyes" role="group" aria-label="Colour theme">
          {PALETTES.map((p) => (
            <button key={p.id} type="button" className="dye" aria-label={`${p.name} colours`} aria-pressed={palette === p.id}
              style={{ background: `linear-gradient(135deg, ${p.main} 50%, ${p.drape} 50%)` }} onClick={() => setPalette(p.id)} />
          ))}
        </div>
        <p className="stage-info" aria-live="polite"><b>{info.name}</b> <span>{info.about}</span></p>
        <a className="btn stage-go" href={href(`plan/?f=${fn}&p=${palette}`)}>Plan this<ArrowRight size={16} aria-hidden /></a>
      </div>
    </div>
  );
}
