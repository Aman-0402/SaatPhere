// The live stage: shows one function, redresses on request, turns with a drag.
import { Color, Group, Material, Mesh } from "three";
import { buildScene } from "./scenes";
import { makeStudio } from "./studio";
import type { FunctionId, PaletteId } from "./site";

export function disposeGroup(group: Group) {
  group.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: Material) => m.dispose());
  });
  group.removeFromParent();
}

/** Sets camera and light mood for a function. Shared with the pictures rendered in stills.ts. */
export function dress(studio: ReturnType<typeof makeStudio>, fn: FunctionId) {
  const night = fn === "sangeet" || fn === "reception";
  studio.renderer.toneMappingExposure = night ? 0.8 : 0.9;
  studio.scene.environmentIntensity = night ? 0.28 : 0.55;
  studio.lamp.color = new Color(night ? "#c8b6ff" : "#ffe2b0");
}

export function frame(studio: ReturnType<typeof makeStudio>, aspect: number, turn: number) {
  const distance = 10.1 * Math.max(1, 1.32 / aspect);
  studio.camera.position.set(Math.sin(turn) * distance, distance * 0.36, Math.cos(turn) * distance);
  studio.camera.lookAt(0, 1.22, 0);
}

export function startView(host: HTMLElement, fn: FunctionId, palette: PaletteId) {
  const studio = makeStudio(host, { fov: 34 });
  let scene = buildScene(fn, palette);
  studio.scene.add(scene.group);
  dress(studio, fn);
  let aspect = 1.4;
  studio.fit((a) => (aspect = a));

  let turn = 0;
  let want = 0;
  let touched = 0;
  let from = 0;
  let dragging = false;
  let born = performance.now();
  let visible = true;
  const down = (e: PointerEvent) => {
    dragging = true;
    from = e.clientX;
    studio.canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    want = Math.max(-1.1, Math.min(1.1, want - (e.clientX - from) * 0.006));
    from = e.clientX;
    touched = performance.now();
  };
  const up = () => (dragging = false);
  studio.canvas.addEventListener("pointerdown", down);
  studio.canvas.addEventListener("pointermove", move);
  studio.canvas.addEventListener("pointerup", up);
  studio.canvas.addEventListener("pointercancel", up);
  const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  seen.observe(host);

  let raf = 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.documentElement.classList.contains("intro")) return;
    if (!still && !dragging && now - touched > 3500) want = Math.sin(now / 5200) * 0.42;
    turn += (want - turn) * 0.06;
    // A new scene rises into place.
    const k = still ? 1 : Math.min(1, (now - born) / 700);
    const ease = 1 - (1 - k) ** 3;
    scene.group.scale.setScalar(0.86 + 0.14 * ease);
    scene.group.position.y = -0.5 * (1 - ease);
    if (!still) scene.tick(now / 1000);
    frame(studio, aspect, turn);
    studio.renderer.render(studio.scene, studio.camera);
  };
  raf = requestAnimationFrame(loop);

  return {
    show(nextFn: FunctionId, nextPalette: PaletteId) {
      disposeGroup(scene.group);
      scene = buildScene(nextFn, nextPalette);
      studio.scene.add(scene.group);
      dress(studio, nextFn);
      born = performance.now();
    },
    dispose() {
      cancelAnimationFrame(raf);
      seen.disconnect();
      studio.dispose();
    },
  };
}
