import {
  BufferGeometry,
  Color,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Raycaster,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import type { Euler, IUniform, Object3D, Texture, Vector3Tuple } from "three";
import { createDust } from "./dust";
import { createGrass } from "./grass";
import { clamp, damp, mulberry32, smoothstep } from "./math";
import { createMist } from "./mist";
import { createRockField, createRockGeometry } from "./rocks";
import { RoundedBoxGeometry } from "./rounded-box";
import { sharedUniforms } from "./shared-uniforms";
import { WorkLabels, WorkModal, loadWorkMedia, projects } from "./work-ui";
import { World } from "./world";
import type { Work } from "./content";
import type { Placer } from "./rocks";
import type { LoadedMedia } from "./work-ui";
import type { WorldContext } from "./world";

/** A panel's picture or film: empty until `loadMedia` starts loading it. */
export type PanelMedia = LoadedMedia | { tex: null; video: null };

/** The uniforms of a panel's picture plane. */
export type PanelUniforms = {
  map: IUniform<Texture | null>;
  uSize: IUniform<Vector2>;
  uRad: IUniform<number>;
  uTint: IUniform<Color>;
  uReady: IUniform<number>;
  uTime: IUniform<number>;
};

/** One floating work panel round the egg. */
export interface WorkPanel {
  /** The project it shows. */
  p: Work;
  /** Its index in `projects`. */
  k: number;
  g: Group;
  base: Vector3;
  baseRot: Euler;
  tile: MeshPhysicalMaterial;
  mu: PanelUniforms;
  media: PanelMedia;
  size: Vector2;
  hover: number;
  tiltX: number;
  tiltY: number;
  phase: number;
  ang: number;
}

/** A camera key in the work world's frame: where it sits, what it looks at, and for a panel shot its focus and panel. */
export interface WorkShot {
  pos: Vector3Tuple;
  look: Vector3Tuple;
  focus?: Vector3Tuple;
  k?: number;
}

/** Scroll ranges (in story keys) of the egg's crack, shatter, awakening and lead. */
export interface EggSchedule {
  crack: [number, number];
  shatter: [number, number];
  awake: [number, number];
  lead: [number, number];
}

/** The work world: panels of the projects orbiting the egg, on grass-topped rocks. */
export class WorkWorld extends World {
  /** Where the egg floats, in the world's frame. */
  declare center: Vector3;
  /** Set by the story keys once they are laid out; null until then. */
  declare eggS: EggSchedule | null;
  declare grass: ReturnType<typeof createGrass>;
  declare panels: WorkPanel[];
  /** Starts loading every panel's media; resolves once all can be drawn. */
  declare loadMedia: () => Promise<void[]>;
  declare panelShot: (
    panel: number,
    options?: { dist?: number; lead?: number; lift?: number; mix?: number },
  ) => WorkShot;
  /** Story key index of each panel's shot, filled by the story keys. */
  declare shotS: number[];
  declare orbitShot: (angle: number, dist: number, lift?: number) => WorkShot;
  /** Index into `thread` where the thread touches the egg. */
  declare threadTouch: number;
  declare modal: WorkModal;
}

/** The panel index a tile mesh carries in `userData.panel`. */
const panelOf = (tile: Object3D): number => tile.userData.panel;

interface RockSpot {
  x: number;
  y: number;
  z: number;
  r: number;
  fl: number;
}

export function buildWorkWorld(e: WorldContext): WorkWorld {
  let t = e.layout,
    n = new WorkWorld({
      id: `work`,
      index: 3,
      origin: t.work,
      yaw: t.workYaw,
    }),
    r = mulberry32(330),
    i = new Vector3(0, 3.4, 0);
  n.center = i;
  n.eggS = null;
  // The origin world builds first and leaves the basalt here.
  let a = e.materials.basalt!,
    o = [
      [0, 0.35, 0, 2.2, 1],
      [-9.5, 1.2, -6, 1.6, 0.7],
      [10.5, 4.4, -4.5, 1.2, 0.6],
      [-7.5, 6.8, 7.5, 0.9, 0.5],
      [7, -1.6, 9.5, 1.5, 0.7],
      [-3, -3.5, -11, 2.4, 0.8],
      [13, 0.5, 6, 0.8, 0.4],
    ],
    s: RockSpot[] = [];
  o.forEach(([e, t, i, o, c], l) => {
    let u = new Mesh(
      createRockGeometry({
        seed: 900 + l,
        detail: 4,
        amp: 0.2,
        cuts: 10,
        cutDepth: 0.5,
        flat: 1,
        scale: [1.35, 0.55, 1.15],
      }),
      a,
    );
    u.position.set(e, t, i);
    u.scale.setScalar(o);
    u.rotation.set(r() * 0.3, r() * 6, r() * 0.3);
    u.castShadow = u.receiveShadow = true;
    n.group.add(u);
    s.push({
      x: e,
      y: t + o * 0.42,
      z: i,
      r: o * 1.05,
      fl: c,
    });
  });
  let c = createGrass({
    count: Math.round(22e3 * (e.quality.grass ?? 1)),
    seed: 331,
    placer: (e, t) => {
      let n = t() * s.reduce((e, t) => e + t.fl, 0),
        r = s[0];
      for (let e of s)
        if (((n -= e.fl), n <= 0)) {
          r = e;
          break;
        }
      let i = t() * Math.PI * 2,
        a = Math.sqrt(t()) * r.r * 1.14;
      e.set(r.x + Math.cos(i) * a, r.y - (a / r.r) * (a / r.r) * 0.35 * r.r, r.z + Math.sin(i) * a * 0.85);
    },
    hMin: 0.15,
    hMax: 0.95,
    width: 0.036,
    lean: 0.38,
    base: `#040202`,
    tipA: `#5a2a20`,
    tipB: `#3e3430`,
    glow: `#ff3a1e`,
    glowAmt: 0.06,
    rim: 0.16,
  });
  n.group.add(c.mesh);
  n.grass = c;
  let l = createMist({
    count: 16,
    seed: 336,
    center: [0, -1.5, 0],
    spread: [16, 1.2, 16],
    sizeMin: 8,
    sizeMax: 16,
    lit: `#4a1410`,
    litMul: 0.8,
    shadow: `#030101`,
    opacity: 0.2,
    density: 0.42,
  });
  n.group.add(l.mesh);
  let u = createDust({
    mode: `swirl`,
    count: 1100,
    seed: 337,
    center: [0, i.y, 0],
    spread: [9, 3.2, 9],
    size: 0.028,
    color: `#ff3a22`,
    color2: `#ffb08a`,
    intensity: 2.6,
    speed: 0.45,
    repel: 1.4,
    twinkle: 0.6,
  });
  n.group.add(u.points);
  let d = createDust({
    mode: `float`,
    count: 1200,
    seed: 338,
    center: [0, 3, 0],
    spread: [30, 14, 30],
    size: 0.024,
    color: `#c9a99e`,
    intensity: 1,
    speed: 0.35,
    repel: 1.8,
  });
  n.group.add(d.points);
  let f =
      (e: number, t: number, n: number, r: number, a: number): Placer =>
      (o, s) => {
        for (let c = 0; c < 30; c++) {
          let c = s() * Math.PI * 2,
            l = e + s() ** 0.8 * (t - e);
          if (
            (o.set(Math.cos(c) * l, n + s() * (r - n), Math.sin(c) * l),
            o.distanceTo(i) > a && Math.abs(Math.hypot(o.x, o.z) - p) > 1.1)
          )
            return;
        }
      },
    p = 5.7,
    m = createRockField({
      count: Math.round(100 * (e.quality.debrisK ?? 1)),
      seed: 340,
      material: a,
      variants: 5,
      detail: 3,
      sizeMin: 0.35,
      sizeMax: 1.8,
      spin: 0.05,
      push: 0.6,
      placer: f(9, 34, -7, 15, 7.5),
      orbit: {
        center: [0, 0, 0],
        speed: 0.035,
      },
    }),
    h = createRockField({
      count: Math.round(380 * (e.quality.debrisK ?? 1)),
      seed: 342,
      material: a,
      variants: 5,
      detail: 2,
      sizeMin: 0.12,
      sizeMax: 0.6,
      spin: 0.15,
      push: 1,
      placer: f(4, 22, -3, 11, 3.2),
      rock: {
        amp: 0.32,
        cuts: 4,
      },
      orbit: {
        center: [0, 0, 0],
        speed: 0.05,
      },
    }),
    g = createRockField({
      count: Math.round(2e3 * (e.quality.debrisK ?? 1)),
      seed: 341,
      material: a,
      variants: 6,
      detail: 1,
      sizeMin: 0.035,
      sizeMax: 0.32,
      spin: 0.35,
      push: 1.4,
      placer: f(2.6, 26, -5, 13, 2.6),
      rock: {
        amp: 0.3,
        cuts: 5,
      },
      orbit: {
        center: [0, 0, 0],
        speed: 0.07,
      },
    });
  n.group.add(m.group, h.group, g.group);
  let _: WorkPanel[] = [],
    v: Mesh<BufferGeometry, MeshPhysicalMaterial>[] = [],
    y: Array<() => Promise<void>> = [],
    b = [0.35, -0.3, 0.5, -0.15];
  projects.forEach((e, t) => {
    let a = 0.6 + (t / projects.length) * Math.PI * 2,
      o = new Group(),
      s = new Vector3(Math.sin(a) * p, i.y + b[t % b.length], Math.cos(a) * p);
    o.position.copy(s);
    o.lookAt(s.clone().multiplyScalar(2).setY(s.y));
    o.rotateY((t % 2 ? -1 : 1) * 0.22);
    o.rotateX((r() - 0.5) * 0.08);
    o.rotateZ((r() - 0.5) * 0.06);
    let c = o.rotation.clone(),
      l = new Color(e.color),
      u = new MeshPhysicalMaterial({
        color: `#0b0a10`,
        roughness: 0.18,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.3,
        specularIntensity: 1,
        iridescence: 0.35,
        iridescenceIOR: 1.3,
        iridescenceThicknessMinimum: 120,
        iridescenceThicknessMaximum: 480,
        emissive: l,
        emissiveIntensity: 0.05,
      }),
      d = new Mesh(new BufferGeometry(), u);
    d.userData.panel = t;
    d.castShadow = true;
    o.add(d);
    v.push(d);
    let f: PanelUniforms = {
        map: {
          value: null,
        },
        uSize: {
          value: new Vector2(1, 1),
        },
        uRad: {
          value: 0.05,
        },
        uTint: {
          value: l.clone(),
        },
        uReady: {
          value: 0,
        },
        uTime: sharedUniforms.uTime,
      },
      m = new Mesh(
        new PlaneGeometry(1, 1),
        new ShaderMaterial({
          uniforms: f,
          vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
          fragmentShader: `
          uniform sampler2D map; uniform vec2 uSize; uniform float uRad, uReady, uTime; uniform vec3 uTint;
          varying vec2 vUv;
          void main(){
            vec2 q = abs((vUv - 0.5) * uSize) - (uSize * 0.5 - uRad);
            if (length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRad > 0.0) discard;
            vec3 idle = uTint * (0.05 + 0.06 * (0.5 + 0.5 * sin(vUv.x * 3.0 + uTime * 0.8)));
            gl_FragColor = vec4(mix(idle, texture2D(map, vUv).rgb, uReady), 1.0);
          }`,
        }),
      );
    o.add(m);
    let h = 3.4,
      g = 0.07,
      x = (e: number) => {
        let t = h,
          n = h / e;
        d.geometry.dispose();
        d.geometry = new RoundedBoxGeometry(3.54, n + g * 2, 0.14, 4, 0.065);
        m.scale.set(t, n, 1);
        m.position.z = 0.07400000000000001;
        f.uSize.value.set(t, n);
        S.size.set(3.54, n + g * 2);
      };
    y.push(
      () =>
        new Promise((t) => {
          S.media = loadWorkMedia(e.cover, x, () => {
            f.uReady.value = 1;
            t();
          });
          f.map.value = S.media.tex;
        }),
    );
    n.group.add(o);
    let S: WorkPanel = {
      p: e,
      k: t,
      g: o,
      base: s,
      baseRot: c,
      tile: u,
      mu: f,
      media: {
        tex: null,
        video: null,
      },
      size: new Vector2(),
      hover: 0,
      tiltX: 0,
      tiltY: 0,
      phase: r() * 10,
      ang: a,
    };
    _.push(S);
    x(16 / 9.4);
  });
  n.panels = _;
  n.loadMedia = () => Promise.all(y.splice(0).map((e) => e()));
  n.panelShot = (e, { dist: t = 12.6, lead: n = 0.34, lift: r = 0.6, mix: a = 0.28 } = {}) => {
    let o = _[e],
      s = o.ang + n;
    return {
      pos: [Math.sin(s) * t, o.base.y + r, Math.cos(s) * t],
      look: o.base.clone().lerp(i, a).toArray(),
      focus: o.base.toArray(),
      k: e,
    };
  };
  n.shotS = [];
  n.orbitShot = (e, t, n = 0.4) => ({
    pos: [Math.sin(e) * t, i.y + n, Math.cos(e) * t],
    look: i.toArray(),
  });
  n.addLight([0.5, 2.6, -4.2], `#ff2410`, 420, 26);
  n.addLight([-5, 14, 9], `#b4ccd8`, 520, 60);
  n.addLight([3.5, -2.5, 4.5], `#ff3a1c`, 220, 24);
  n.setKey([0, 2.5, 0], [0.35, 0.95, 0.5], `#ffd2c4`, 2.4, 9, 160);
  n.setGlow([0, 3.4, -2], `#ff2412`, 0.12, () => 0.92 + 0.08 * Math.sin(performance.now() * 0.003));
  n.thread.push(
    n.w(12, 11, 24),
    n.w(5.5, 8.6, 7.5),
    n.w(2.6, 6.2, 2.4),
    n.w(2.9, 4.6, -1.6),
    n.w(0.4, 4.3, -3.4),
    n.w(-2.9, 3.9, -1.9),
    n.w(-3, 3.5, 1.5),
    n.w(-1.2, 3.3, 2.6),
    n.w(-0.4, 3.25, 1.35),
    n.w(0.05, 3.1, 0.62),
    n.w(0.35, 2.8, -1.3),
    n.w(0.7, 1.3, -3.5),
    n.w(2.6, -1.4, -9.5),
  );
  n.threadTouch = 9;
  let x = new WorkModal(projects);
  n.modal = x;
  let S = new WorkLabels(projects, (e) => x.open(e)),
    C = -1,
    w = new Raycaster(),
    T = new Vector2();
  addEventListener(`click`, (t) => {
    // A click's target is an element, or the document if nothing is under it (which has no `closest`).
    let target = t.target as Partial<Element>;
    if (
      !n.group.visible ||
      x.isOpen ||
      (target.closest && target.closest(`#ui a, #ui button, .work-modal, footer`))
    )
      return;
    T.set((t.clientX / innerWidth) * 2 - 1, -(t.clientY / innerHeight) * 2 + 1);
    w.setFromCamera(T, e.camera);
    let r = w.intersectObjects(v, false)[0];
    r && x.open(panelOf(r.object));
  });
  let E = new Vector3(),
    D = -1 / 0;
  return (
    n.onUpdate(({ t: e, dt: t, raycaster: r, camera: i, st: a, awake: o = 0 }) => {
      if (e - D > 0.8) {
        D = e;
        for (let e of _) {
          let t = e.media.video;
          t && t.paused && !document.hidden && t.play().catch(() => {});
        }
      }
      let s = x.isOpen ? null : r.intersectObjects(v, false)[0],
        c = s && o < 0.05 ? panelOf(s.object) : -1,
        l = smoothstep(0, 1, o),
        u = 1 + l * 0.9;
      c !== C && ((C = c), document.body.classList.toggle(`hovering`, c >= 0));
      let d = C;
      if (d < 0 && !x.isOpen && o < 0.05)
        for (let e = 0; e < n.shotS.length; e++) Math.abs(a.s - n.shotS[e]) < 0.55 && (d = e);
      for (let n of _) {
        let r = +(n.k === C);
        n.hover = damp(n.hover, r, 6, t);
        let i = 0,
          a = 0;
        r &&
          s &&
          (E.copy(s.point),
          n.g.worldToLocal(E),
          (i = clamp(E.x / (n.size.x / 2), -1, 1)),
          (a = clamp(E.y / (n.size.y / 2), -1, 1)));
        n.tiltX = damp(n.tiltX, -a * 0.14 * r, 5, t);
        n.tiltY = damp(n.tiltY, i * 0.18 * r, 5, t);
        let o = Math.sin(e * 0.6 + n.phase) * 0.12;
        n.g.position.set(n.base.x * u, n.base.y + o + n.hover * 0.08 - l * 1.6, n.base.z * u);
        n.g.rotation.set(
          n.baseRot.x + n.tiltX + Math.sin(e * 0.4 + n.phase) * 0.02,
          n.baseRot.y + n.tiltY,
          n.baseRot.z + Math.sin(e * 0.33 + n.phase) * 0.015,
        );
        n.g.scale.setScalar(1 + n.hover * 0.04);
        n.tile.emissiveIntensity = 0.05 + n.hover * 0.3;
      }
      d >= 0 ? S.show(d, C === d) : S.show(-1);
    }),
    (n.onHide = () => {
      _.forEach((e) => e.media.video && e.media.video.pause());
      D = -1 / 0;
      S.reset();
      C >= 0 && ((C = -1), document.body.classList.remove(`hovering`));
    }),
    n
  );
}
