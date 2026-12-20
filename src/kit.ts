// Small building blocks for the 3D scenes.
import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, Material, Mesh,
  MeshStandardMaterial, Object3D, SphereGeometry, Vector3, type MeshStandardMaterialParameters,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const mat = (color: string | number, extra: MeshStandardMaterialParameters = {}) => new MeshStandardMaterial({ color, roughness: 0.65, ...extra });

export function mesh(parent: Object3D, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
  const m = new Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export const box = (parent: Object3D, w: number, h: number, d: number, material: Material, x = 0, y = 0, z = 0, round = 0) =>
  mesh(parent, round ? new RoundedBoxGeometry(w, h, d, 3, round) : new BoxGeometry(w, h, d), material, x, y, z);

export const tube = (parent: Object3D, top: number, bottom: number, h: number, material: Material, x = 0, y = 0, z = 0) =>
  mesh(parent, new CylinderGeometry(top, bottom, h, 24), material, x, y, z);

export const ball = (parent: Object3D, r: number, material: Material, x = 0, y = 0, z = 0) =>
  mesh(parent, new SphereGeometry(r, 24, 16), material, x, y, z);

/** A repeatable random number source, so every visit builds the same scene. */
export const seeded = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Thousands of flower heads drawn in one call. Add them while building, then `plant` once. */
export function makeFlowers() {
  const spots: { at: Vector3; size: number; color: string }[] = [];
  const add = (at: Vector3, size: number, color: string) => spots.push({ at, size, color });
  return {
    add,
    /** A hanging string from `a` to `b`, sagging in the middle, alternating two colours. */
    garland(a: Vector3, b: Vector3, sag: number, colors: [string, string], size = 0.075) {
      const n = Math.max(2, Math.ceil((a.distanceTo(b) + sag) / (size * 1.5)));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const at = a.clone().lerp(b, t);
        at.y -= Math.sin(t * Math.PI) * sag;
        add(at, size, colors[Math.floor(i / 3) % 2]);
      }
    },
    plant(parent: Object3D) {
      const heads = new InstancedMesh(new IcosahedronGeometry(1, 1), mat("#ffffff", { roughness: 0.85, flatShading: true }), spots.length);
      const dummy = new Object3D();
      const color = new Color();
      const rand = seeded(11);
      spots.forEach((s, i) => {
        dummy.position.copy(s.at);
        dummy.scale.setScalar(s.size * (0.85 + rand() * 0.3));
        dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
        dummy.updateMatrix();
        heads.setMatrixAt(i, dummy.matrix);
        heads.setColorAt(i, color.set(s.color));
      });
      heads.instanceMatrix.setUsage(DynamicDrawUsage);
      heads.castShadow = true;
      parent.add(heads);
      return heads;
    },
  };
}
export type Flowers = ReturnType<typeof makeFlowers>;
