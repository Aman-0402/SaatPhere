// What surrounds the hero stage and stays while the functions change: stars, sky lanterns, fairy lights and diyas.
import {
  AdditiveBlending, BufferGeometry, CircleGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh,
  Mesh, MeshBasicMaterial, Object3D, Points, PointsMaterial, SphereGeometry,
} from "three";
import { mat, seeded } from "./kit";
import { spot } from "./studio";

export function buildScenery() {
  const root = new Group();
  const rand = seeded(17);
  const dummy = new Object3D();

  // Stars, far behind.
  const stars = new BufferGeometry();
  stars.setAttribute("position", new Float32BufferAttribute(Array.from({ length: 220 }, () => [(rand() - 0.5) * 46, rand() * 17 - 2, -14 - rand() * 8]).flat(), 3));
  const starry = new PointsMaterial({ color: "#ffe9c4", size: 0.09, transparent: true, opacity: 0.8, depthWrite: false });
  root.add(new Points(stars, starry));

  // A warm pool of light under the platform.
  const pool = new Mesh(new CircleGeometry(7, 48), new MeshBasicMaterial({ map: spot(), color: "#ff9a3c", transparent: true, opacity: 0.34, blending: AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = -0.06;
  root.add(pool);

  // A ring of diyas round the floor.
  const count = 44;
  const bowls = new InstancedMesh(new CylinderGeometry(0.09, 0.055, 0.07, 12), mat("#a5482a"), count);
  const flames = new InstancedMesh(new SphereGeometry(0.035, 8, 8), new MeshBasicMaterial({ color: "#ffd27a" }), count);
  const ring = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return [Math.cos(a) * 4.32, Math.sin(a) * 4.32] as const;
  });
  ring.forEach(([x, z], i) => {
    dummy.position.set(x, 0.02, z);
    dummy.updateMatrix();
    bowls.setMatrixAt(i, dummy.matrix);
  });
  root.add(bowls, flames);

  // Sky lanterns drifting up.
  const lanterns = new InstancedMesh(
    new CylinderGeometry(0.17, 0.12, 0.3, 12, 1, true),
    new MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, side: 2 }),
    26,
  );
  const tints = ["#ffb347", "#ff8a3d", "#ffd27a"].map((c) => new Color(c));
  const drift = Array.from({ length: 26 }, (_, i) => {
    lanterns.setColorAt(i, tints[i % 3]);
    const side = i % 2 ? 1 : -1;
    return { x: side > 0 ? 4 + rand() * 8 : -7 - rand() * 6, z: -3 - rand() * 8, y: rand() * 10, s: 0.16 + rand() * 0.22, size: 0.6 + rand() * 0.8, a: rand() * 6 };
  });
  root.add(lanterns);

  // Two swags of fairy lights behind the stage.
  const bulbs = new InstancedMesh(new SphereGeometry(0.04, 8, 8), new MeshBasicMaterial({ color: "#ffe3a0" }), 66);
  for (let i = 0; i < 66; i++) {
    const row = i < 33 ? 0 : 1;
    const t = (i % 33) / 32;
    dummy.position.set(-7 + t * 14, 5.1 - row * 0.55 - Math.sin(t * Math.PI * (2 + row)) ** 2 * 0.55, -3.6 - row * 0.8);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  }
  root.add(bulbs);

  const tick = (t: number) => {
    ring.forEach(([x, z], i) => {
      dummy.position.set(x, 0.1, z);
      dummy.scale.set(1, 1.5 + Math.sin(t * 9 + i * 2.3) * 0.4, 1);
      dummy.updateMatrix();
      flames.setMatrixAt(i, dummy.matrix);
    });
    drift.forEach((d, i) => {
      dummy.position.set(d.x + Math.sin(t * 0.4 + d.a) * 0.4, ((d.y + t * d.s) % 10) - 1.5, d.z);
      dummy.scale.setScalar(d.size);
      dummy.updateMatrix();
      lanterns.setMatrixAt(i, dummy.matrix);
    });
    dummy.scale.setScalar(1);
    flames.instanceMatrix.needsUpdate = lanterns.instanceMatrix.needsUpdate = true;
    starry.opacity = 0.6 + Math.sin(t * 1.3) * 0.2;
  };
  tick(3);
  return { group: root, tick };
}
