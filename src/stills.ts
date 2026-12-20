// Dev only, not part of the build. Renders every picture the site uses: run `npm run dev`, then in the browser console
// `(await import("/src/stills.ts")).shoot()` returns [file name, webp data URL] pairs for public/photos/.
import { buildScene } from "./scenes";
import { FUNCTIONS, PALETTES, type FunctionId, type PaletteId } from "./site";
import { makeStudio } from "./studio";
import { disposeGroup, dress, frame } from "./view3d";

export async function shoot() {
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:0;top:0;width:1100px;height:825px;z-index:9999";
  document.body.append(host);
  const studio = makeStudio(host, { fov: 34, preserve: true });
  studio.renderer.setPixelRatio(1);
  studio.fit(() => {});
  const out: [string, string][] = [];
  const draw = (name: string, fn: FunctionId, palette: PaletteId, turn: number, sky: [string, string]) => {
    const scene = buildScene(fn, palette);
    scene.tick(2.4);
    studio.scene.add(scene.group);
    dress(studio, fn);
    host.style.background = "none";
    frame(studio, studio.camera.aspect, turn);
    studio.renderer.render(studio.scene, studio.camera);
    // The sky is painted behind the transparent render.
    const c = document.createElement("canvas");
    c.width = studio.canvas.width;
    c.height = studio.canvas.height;
    const g = c.getContext("2d")!;
    const fade = g.createLinearGradient(0, 0, 0, c.height);
    fade.addColorStop(0, sky[0]);
    fade.addColorStop(1, sky[1]);
    g.fillStyle = fade;
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(studio.canvas, 0, 0);
    out.push([name, c.toDataURL("image/webp", 0.8)]);
    disposeGroup(scene.group);
  };
  const night: [string, string] = ["#1a0b2e", "#4a1a45"];
  const day: [string, string] = ["#5c1a3a", "#c7724a"];
  const skyFor = (fn: FunctionId) => (fn === "sangeet" || fn === "reception" ? night : day);
  for (const f of FUNCTIONS) for (const p of PALETTES) draw(`${f.id}-${p.id}`, f.id, p.id, 0.12, skyFor(f.id));
  FUNCTIONS.forEach((f, i) => draw(`s${i + 1}`, f.id, PALETTES[(i + 1) % 4].id, -0.55, skyFor(f.id)));
  draw("s6", "phera", "royal", 0.7, day);
  draw("s7", "reception", "rose", 0.6, night);
  draw("s8", "haldi", "mint", -0.7, day);
  draw("hero", "phera", "marigold", -0.25, night);
  studio.dispose();
  host.remove();
  return out;
}
