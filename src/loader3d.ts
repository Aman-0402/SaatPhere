// The intro: two garlands swing in from the sides and meet in a ring, petals burst.
import { DoubleSide, Group, InstancedMesh, Object3D, PlaneGeometry, TorusGeometry, Vector3 } from "three";
import { makeFlowers, mat, mesh, seeded } from "./kit";
import { makeStudio } from "./studio";

export function startLoader(host: HTMLElement) {
  const studio = makeStudio(host, { fov: 30, shadows: false });
  studio.renderer.toneMappingExposure = 0.95;

  const garland = (main: string, second: string) => {
    const group = new Group();
    const f = makeFlowers();
    for (let strand = 0; strand < 3; strand++)
      for (let i = 0; i < 110; i++) {
        const a = (i / 110) * Math.PI * 2;
        const r = 1.45 + Math.sin(a * 9 + strand * 2.1) * 0.07;
        f.add(new Vector3(Math.cos(a) * r, Math.sin(a) * r * 1.12, Math.cos(a * 9 + strand * 2.1) * 0.09), 0.095, Math.floor((i + strand) / 7) % 2 ? main : second);
      }
    for (let i = 0; i < 40; i++) f.add(new Vector3((i % 5 - 2) * 0.07, -1.62 - Math.floor(i / 5) * 0.09, 0), 0.085, i % 2 ? main : second);
    f.plant(group);
    studio.scene.add(group);
    return group;
  };
  const left = garland("#d3122f", "#fff1dc");
  const right = garland("#f59a0b", "#ffd23f");

  const ring = new Group();
  const gold = mat("#e7b45a", { metalness: 1, roughness: 0.22 });
  for (const s of [-1, 1]) mesh(ring, new TorusGeometry(0.42, 0.06, 20, 60), gold, s * 0.24).rotation.y = s * 0.4;
  studio.scene.add(ring);

  const rand = seeded(4);
  const petals = new InstancedMesh(new PlaneGeometry(0.14, 0.1), mat("#ffffff", { side: DoubleSide }), 220);
  const bits = Array.from({ length: 220 }, () => ({ a: rand() * Math.PI * 2, v: 1.5 + rand() * 4, z: (rand() - 0.5) * 3, s: rand() * 6 }));
  const tints = ["#e0527c", "#ffd23f", "#f59a0b"].map((c) => mat(c).color);
  bits.forEach((_, i) => petals.setColorAt(i, tints[i % 3]));
  petals.visible = false;
  studio.scene.add(petals);

  let aspect = 1.6;
  studio.fit((a) => (aspect = a));
  const dummy = new Object3D();
  const ease = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
  const began = performance.now();
  let raf = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const t = (now - began) / 1000;
    const k = ease(t / 1.9);
    for (const [g, s] of [[left, -1], [right, 1]] as const) {
      g.position.set(s * (6.5 * (1 - k) + 0.55 * k), 0.45 + Math.sin(k * Math.PI) * 1.1 * s * 0.5, s * 0.25);
      g.rotation.set(0, s * (1.4 * (1 - k) + 0.18) + Math.sin(t * 1.2) * 0.08, s * (1.1 * (1 - k)) + Math.sin(t * 2 + s) * 0.04);
    }
    const r = ease((t - 1.8) / 0.7);
    ring.scale.setScalar(r);
    ring.visible = r > 0;
    ring.position.set(0, 0.45, 0.6);
    ring.rotation.y = t * 1.1;
    const burst = t - 1.85;
    petals.visible = burst > 0;
    if (petals.visible) {
      bits.forEach((b, i) => {
        const reach = b.v * (1 - Math.exp(-burst * 2));
        dummy.position.set(Math.cos(b.a) * reach, 0.45 + Math.sin(b.a) * reach - burst * burst * 0.35, b.z);
        dummy.rotation.set(burst * 3 + b.s, b.s, burst * 2 + b.s);
        dummy.updateMatrix();
        petals.setMatrixAt(i, dummy.matrix);
      });
      petals.instanceMatrix.needsUpdate = true;
    }
    const distance = 12.5 * Math.max(1, 1.2 / aspect) - ease(t / 4) * 1.2;
    studio.camera.position.set(0, 0, distance);
    studio.camera.lookAt(0, -0.35, 0);
    studio.renderer.render(studio.scene, studio.camera);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    studio.dispose();
  };
}
