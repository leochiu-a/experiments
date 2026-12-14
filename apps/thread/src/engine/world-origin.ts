import { Euler, Group, Mesh, Plane, Vector2, Vector3 } from "three";
import { createDust } from "./dust";
import { createHologramLabel, createLaserLine } from "./hologram";
import { clamp, damp, mulberry32 } from "./math";
import { createRockGeometry } from "./rocks";
import { createSurfaceMaterial } from "./surface-material";
import { World } from "./world";
import type { WorldContext } from "./world";

/** The first world: a ring of basalt round the red cross, with its hologram readouts. It adds nothing to `World`. */
export type OriginWorld = World;

/** Redraws a hologram label's text; `createHologramLabel` hangs it on the mesh's `userData.draw`. */
type LabelDraw = (lines: string[]) => void;
const labelDraw = (label: Mesh): LabelDraw => label.userData.draw;

interface OriginRock {
  m: Mesh;
  base: Vector3;
  rot: Euler;
  ang: number;
  spin: Vector3;
  phase: number;
  push: number;
  shard?: boolean;
}

export function createOriginWorld(e: WorldContext): OriginWorld {
  let t = new World({
      id: `origin`,
      index: 0,
      origin: e.layout.origin,
      yaw: e.layout.originYaw,
    }),
    n = mulberry32(100),
    r = createSurfaceMaterial({
      key: `basalt`,
      color: `#3b3b40`,
      roughness: 0.8,
      bump: 0.07,
      bumpFreq: 1.9,
      bump2: 0.016,
      bumpFreq2: 11,
      variation: 0.38,
      varFreq: 0.65,
      cavity: `#070708`,
      cavityAmt: 0.55,
    });
  e.materials.basalt = r;
  let i = new Group();
  t.group.add(i);
  let a = 6.3,
    o: OriginRock[] = [];
  for (let e = 0; e < 8; e++) {
    let t = Math.PI / 8 + (Math.PI / 4) * e + (n() - 0.5) * 0.16,
      s = 1.75 + n() * 0.85,
      c = new Mesh(
        createRockGeometry({
          seed: 100 + e * 3,
          detail: 5,
          amp: 0.16,
          cuts: 11 + (e % 3),
          cutDepth: 0.46,
          cutJitter: 0.34,
          flat: 1,
          scale: [1.22, 0.8 + n() * 0.22, 1],
        }),
        r,
      );
    c.castShadow = true;
    c.receiveShadow = true;
    c.scale.setScalar(s);
    let l = a + (n() - 0.5) * 0.9;
    c.position.set(Math.cos(t) * l, Math.sin(t) * l, 4.4 + (n() - 0.5) * 0.8);
    c.rotation.set(n() * 6.28, n() * 6.28, n() * 6.28);
    i.add(c);
    o.push({
      m: c,
      base: c.position.clone(),
      rot: c.rotation.clone(),
      ang: t,
      spin: new Vector3(n() - 0.5, n() - 0.5, n() - 0.5).multiplyScalar(0.12),
      phase: n() * 10,
      push: 0,
    });
  }
  for (let e = 0; e < 14; e++) {
    let t = new Mesh(
        createRockGeometry({
          seed: 300 + e,
          detail: 2,
          amp: 0.3,
          cuts: 5,
        }),
        r,
      ),
      s = 0.08 + n() * 0.22;
    t.scale.setScalar(s);
    let c = n() * Math.PI * 2,
      l = a * (0.75 + n() * 0.55);
    t.position.set(Math.cos(c) * l, Math.sin(c) * l, 2.2 + n() * 2.4);
    i.add(t);
    o.push({
      m: t,
      base: t.position.clone(),
      rot: new Euler(n() * 6, n() * 6, 0),
      ang: c,
      spin: new Vector3(n(), n(), n()).multiplyScalar(0.8),
      phase: n() * 10,
      push: 0,
      shard: true,
    });
  }
  let s = new Group();
  t.group.add(s);
  let c = createLaserLine([0, -8.6, 0], [0, 8.6, 0], {
      width: 0.34,
      intensity: 6,
      centerGap: 0.12,
      gaps: [2.2, 4.9],
    }),
    l = createLaserLine([-9.2, 0, 0], [9.2, 0, 0], {
      width: 0.34,
      intensity: 6,
      centerGap: 0.12,
      gaps: [1.2, 3.6, 5.6],
      spark: 0.7,
    });
  s.add(c.mesh, l.mesh);
  let u = [];
  for (let [e, t, n, r] of [
    [0, 1.6, 0.34, 0],
    [0, -1.6, 0.34, 0],
    [1.6, 0, 0.34, 1],
    [-1.6, 0, 0.34, 1],
    [0, 3.1, 0.2, 0],
    [0, -3.1, 0.2, 0],
    [3.1, 0, 0.2, 1],
    [-3.1, 0, 0.2, 1],
  ]) {
    let i = r
      ? createLaserLine([e, -n, 0], [e, n, 0], {
          width: 0.12,
          intensity: 3.5,
          spark: 0,
        })
      : createLaserLine([-n, t, 0], [n, t, 0], {
          width: 0.12,
          intensity: 3.5,
          spark: 0,
        });
    s.add(i.mesh);
    u.push(i);
  }
  let d = [
    createHologramLabel([`SYSTEM_TARGET: ORIGIN`, `SECTOR 00 · 0x3F9A`], {
      w: 3.2,
      h: 0.52,
      width: 640,
      height: 104,
    }),
    createHologramLabel([`RANGE 14.20`], {
      w: 1.6,
      h: 0.3,
      width: 320,
      height: 60,
    }),
    createHologramLabel([`THREAD_PROTOCOL: ACTIVE`, `LOCK ▲ 00.0%`], {
      w: 3.2,
      h: 0.52,
      width: 640,
      height: 104,
    }),
    createHologramLabel([`◢ ACQUIRING`], {
      w: 1.6,
      h: 0.3,
      width: 320,
      height: 60,
    }),
  ];
  d[0].position.set(-4.3, 0.48, 0.02);
  d[1].position.set(3.3, 0.34, 0.02);
  d[2].position.set(4.5, -0.48, 0.02);
  d[3].position.set(-3.3, -0.34, 0.02);
  d.forEach((e) => s.add(e));
  let f = createDust({
    mode: `swirl`,
    count: 900,
    seed: 21,
    center: [0, 0, 0],
    spread: [7.5, 1.6, 7.5],
    size: 0.03,
    color: `#ff3a22`,
    color2: `#ffb08a`,
    intensity: 3,
    speed: 0.6,
    repel: 1.2,
    twinkle: 0.6,
  });
  f.points.rotation.x = Math.PI / 2;
  t.group.add(f.points);
  let p = createDust({
    mode: `float`,
    count: 1400,
    seed: 22,
    center: [0, -2, 0],
    spread: [16, 10, 10],
    size: 0.025,
    color: `#b8cbd4`,
    intensity: 1.2,
    speed: 0.4,
    repel: 1.8,
  });
  t.group.add(p.points);
  t.addLight([0, 0, 0.6], `#ff2410`, 520, 24);
  t.addLight([4, 16, 10], `#b4ccd8`, 900, 80);
  t.addLight([0, -16, -2], `#3d6b7b`, 260, 48);
  t.setKey([0, 0, 0], [0.25, 1, 0.55], `#9db6c4`, 0.8, 12, 160);
  t.setGlow([0, 0, 0], `#ff2412`, 0.16, () => 0.9 + 0.1 * Math.sin(performance.now() * 0.004));
  t.thread.push(t.w(0, 140, 0), t.w(0, 40, 0), t.w(0, 9, 0), t.w(0, 0, 0), t.w(0, -9, 0), t.w(0.5, -24, -3));
  let m = new Vector3(),
    h = new Vector3(),
    g = new Plane(),
    _ = new Vector3(),
    v = new Vector2(),
    y = 0;
  return (
    t.onUpdate(({ t: e, dt: n, local: r, raycaster: a, input: u }) => {
      i.rotation.z = -0.5 + r * 0.9 + e * 0.012;
      i.rotation.y = Math.sin(e * 0.1) * 0.04;
      let f = a.ray.origin,
        p = a.ray.direction;
      i.updateMatrixWorld();
      for (let t of o) {
        m.copy(t.base).applyMatrix4(i.matrixWorld);
        h.copy(m).sub(f);
        let r = Math.max(h.dot(p), 0),
          a = h.addScaledVector(p, -r).length(),
          o = Math.exp(-(a * a) / 6) * (0.6 + u.energy * 1.6);
        t.push = Number.isFinite(o) ? damp(Number.isFinite(t.push) ? t.push : 0, o, 4, n) : 0;
        let s = t.push * (t.shard ? 2.2 : 1.2),
          c = Math.sin(e * 0.4 + t.phase) * 0.12;
        t.m.position.set(
          t.base.x + Math.cos(t.ang) * s,
          t.base.y + Math.sin(t.ang) * s + c,
          t.base.z + s * 0.6,
        );
        t.m.rotation.set(
          t.rot.x + e * t.spin.x + t.push * 0.4,
          t.rot.y + e * t.spin.y,
          t.rot.z + e * t.spin.z,
        );
      }
      t.group.getWorldPosition(m);
      g.setFromNormalAndCoplanarPoint(t.dir(0, 0, 1), m);
      a.ray.intersectPlane(g, _) &&
        (t.group.worldToLocal(_), v.set(clamp(_.x * 0.08, -0.6, 0.6), clamp(_.y * 0.08, -0.6, 0.6)));
      s.position.x = damp(s.position.x, v.x, 2.5, n);
      s.position.y = damp(s.position.y, v.y, 2.5, n);
      let b = clamp(r * 1.25, 0, 1);
      if (((y -= n), y <= 0)) {
        y = 0.12;
        let e = (14.2 - b * 14.2 + Math.abs(u.ndc.x) * 0.9).toFixed(2);
        labelDraw(d[1])([`RANGE ${e.padStart(5, `0`)}`]);
        labelDraw(d[2])([`THREAD_PROTOCOL: ACTIVE`, `LOCK ▲ ${(b * 100).toFixed(1).padStart(4, `0`)}%`]);
        labelDraw(d[3])([b > 0.98 ? `◢ LOCKED` : `◢ ACQUIRING`]);
        labelDraw(d[0])([
          `SYSTEM_TARGET: ORIGIN`,
          `SECTOR 00 · 0x${(16282 + Math.floor((u.ndc.x + 1) * 97)).toString(16).toUpperCase()}`,
        ]);
      }
      let x = 0.85 + 0.15 * Math.sin(e * 3.1);
      c.uniforms.uOpacity.value = x;
      l.uniforms.uOpacity.value = x * (0.7 + b * 0.3);
    }),
    t
  );
}
