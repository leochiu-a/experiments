import {
  Euler,
  Matrix4,
  Mesh,
  NoColorSpace,
  Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { href } from "@/lib/base-path";
import { LOGO, RINGS } from "@/lib/logo";
import { PHONE } from "@/lib/motion";
import { backdrop, crust, glass, lay, packet, photograph, Seeds, sketches, Word } from "./air";
import { type Bench, FOOT, loadBench, SUN } from "./bench";
import { Curve } from "./curve";
import { Hand, loadHand, POSES } from "./hand";
import { MIDDLE } from "./profile";
import { Saucer, saucerGeometry, Stamp } from "./saucer";
import { paint, shared, VOIDS } from "./shared";

// One saucer, one camera, one canvas behind the whole page. Where everything is follows from one number: how many
// windows the page has been scrolled (`v`). The first 45 windows are pinned, so they can be written as a timeline.
// From the reviews on, things follow the page's own boxes.

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before `a`, 1 after `b`, slow at both ends. */
export const ease = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Up over [a, b], down again over [c, d]. */
const span = (v: number, a: number, b: number, c: number, d: number) => ease(v, a, b) * (1 - ease(v, c, d));

/** Rows of numbers along `v`; between two rows every number is eased. */
function along<T extends number[]>(rows: T[], v: number): number[] {
  let i = 0;
  while (i < rows.length - 2 && v > rows[i + 1][0]) i++;
  const [a, b] = [rows[i], rows[i + 1]];
  const t = ease(v, a[0], b[0]);
  return a.map((x, k) => mix(x, b[k], t));
}

const FOV = 25.4;
const TAN = Math.tan((FOV * Math.PI) / 360);
const RAD = Math.PI / 180;

// v, what is looked at (x y z), how far away, how high above it and round it in degrees, and where in the window
// it lands (from the middle, in windows).
type Shot = [number, number, number, number, number, number, number, number, number];
const SHOTS: Shot[] = [
  [0, 0, 0.2, 0, 10.8, 90, 0, 0, 0],
  [1, 0, 0.2, 0, 8.6, 90, 0, 0, 0],
  [17, 0.1, 1.25, 0, 13.2, 6, -3, 0, 0.09],
  [19.5, 0.1, 1.25, 0, 13.2, 6, -3, 0, 0.09],
  [21, 0.1, 1.2, 0, 18.5, 7, 0, 0, 0.09],
  [22.1, 0.1, 1.2, 0, 16.4, 6, 0, 0.16, 0.11],
  [23.4, 0.1, 1.2, 0, 15.9, 6, 1, 0.16, 0.11],
  [24.2, 0.1, 1.2, 0, 15.2, 6, 1, 0.16, 0.11],
  [25.2, 0.1, 1.2, 0, 13.4, 7, 2, 0.16, 0.13],
  [25.9, 0, 0.2, 0, 14.6, 90, -34, 0.16, 0],
  [27, 0, 0.2, 0, 14.6, 90, -34, 0.16, 0],
  [31, 0, 0.2, 0, 12, 90, 5, 0, 0],
  [32.1, 0, 0.2, 0, 11.4, 90, 0, 0, 0],
  [33, 0, 0.2, 0, 15.2, 29, 0, -0.01, 0.2],
  [34.6, 0, 0.2, 0, 14.8, 28, 0, -0.01, 0.2],
  [35.7, 0, 0.22, 0.95, 1.95, 15, -8, 0, -0.03],
  [36.4, 0, 0.22, 0.95, 1.75, 9, -4, 0, 0.02],
  [38.8, 0, 0.22, 0.95, 1.7, 8, 5, 0, 0.02],
];
const PHONE_SHOTS: Shot[] = [
  [0, 0, 0.2, 0, 14.4, 90, 6, 0, 0.03],
  [1, 0, 0.2, 0, 11, 90, 0, 0, 0],
  [17, 0.1, 1.25, 0, 20, 6, -3, 0, 0.12],
  [19.5, 0.1, 1.25, 0, 20, 6, -3, 0, 0.12],
  [21, 0.1, 1.2, 0, 27, 7, 0, 0, 0.12],
  [22.1, 0.1, 1.2, 0, 21, 6, 0, 0, 0],
  [24.2, 0.1, 1.2, 0, 20, 6, 1, 0, 0],
  [25.2, 0.1, 1.2, 0, 18, 7, 2, 0, 0.02],
  [25.9, 0, 0.2, 0, 21, 90, -34, 0, 0],
  [27, 0, 0.2, 0, 21, 90, -34, 0, 0],
  [31, 0, 0.2, 0, 11, 90, 5, 0, 0],
  [32.1, 0, 0.2, 0, 10.6, 90, 0, 0, 0],
  [33, 0, 0.2, 0, 16, 25, 0, -0.03, 0.2],
  [34.6, 0, 0.2, 0, 15.4, 24, 0, -0.03, 0.2],
  [35.7, 0, 0.22, 0.95, 2.3, 15, -8, 0, 0.02],
  [36.4, 0, 0.22, 0.95, 2.1, 9, -4, 0, 0.08],
  [38.8, 0, 0.22, 0.95, 2, 8, 5, 0, 0.08],
];

// v, the middle of the saucer in windows, its radius in window heights (on a phone: widths), and how it is turned.
type Pose = [number, number, number, number, number, number, number];
const T = Math.PI;
const GNOME = { y: 0.643, r: 0.1415 };
const POSES_AIR: Pose[] = [
  [0.95, 0.5, 0.5, 0.277, 0, 0, 0],
  [1.5, 0.5, 0.5, 0.29, -0.5, -0.75, 0],
  [2, 0.5, 0.52, 0.29, -1.9, -0.6, 0.55],
  [2.5, 0.5, 0.52, 0.3, -T * 1.4, 0.15, 0.35],
  [3, 0.5, 0.5, 0.29, -T * 1.86, 0.45, 0.1],
  [3.5, 0.5, 0.5, 0.24, -T * 2, 0, 0],
  [4, 0.5, 0.497, 0.185, -T * 2 - 0.1, 0, 0],
  [4.5, 0.5, 0.497, 0.146, -T * 2 - 0.16, 0, 0],
  [8.3, 0.5, 0.497, 0.146, -T * 2 - 0.16, 0, 0],
  [9, 0.5, 0.5, 0.142, -T * 2, T, 0],
  [9.5, 0.5, 0.5, 0.146, -T * 2, T * 2, 0],
  [10.05, 0.5, 0.5, 0.146, -T * 2, T * 2, 0],
  [10.5, 0.5, 0.41, 0.162, -T * 2 - 0.85, T * 2, 0.05],
  [11, 0.5, 0.33, 0.155, -T * 3, T * 2, 0.1],
  [11.5, 0.5, 0.42, 0.12, -T * 3.6, T * 2.1, 0.3],
];
const PHONE_AIR: Pose[] = [
  [0.95, 0.5, 0.53, 0.41, 0, 0, 0],
  [1.5, 0.5, 0.53, 0.42, -0.5, -0.75, 0],
  [2, 0.5, 0.53, 0.5, -1.9, -0.6, 0.55],
  [2.5, 0.5, 0.54, 0.5, -T * 1.4, 0.15, 0.35],
  [3, 0.5, 0.54, 0.52, -T * 1.86, 0.45, 0.1],
  [3.5, 0.5, 0.54, 0.5, -T * 2, 0, 0],
  [4, 0.5, 0.54, 0.38, -T * 2 - 0.1, 0, 0],
  [4.5, 0.5, 0.54, 0.33, -T * 2 - 0.16, 0, 0],
  [8.3, 0.5, 0.54, 0.33, -T * 2 - 0.16, 0, 0],
  [9, 0.5, 0.55, 0.22, -T * 2, T, 0],
  [9.5, 0.5, 0.55, 0.23, -T * 2, T * 2, 0],
  [10.05, 0.5, 0.55, 0.23, -T * 2, T * 2, 0],
  [10.5, 0.5, 0.48, 0.24, -T * 2 - 0.85, T * 2, 0.05],
  [11, 0.5, 0.45, 0.22, -T * 3, T * 2, 0.1],
  [11.5, 0.5, 0.5, 0.16, -T * 3.6, T * 2.1, 0.3],
];

/** Where the row of worn things stands: 0 for the first, 7 for the last. */
export const gallery = (v: number) => clamp((v - 13.5) / 5.25) * 7;

export type Frame = { x: number; y: number; w: number; h: number };
export type Moment = {
  v: number;
  w: number;
  h: number;
  phone: boolean;
  /** The dotted frame, and the picture inside it. */
  frame: Frame;
  /** The word that is worn, for the line above it. */
  word: { x: number; top: number };
};

/** The boxes of the page the scene follows once it is no longer pinned. */
export type Boxes = Record<"dirt" | "reviews" | "social" | "product" | "open" | "footer", HTMLElement>;

const e = new Euler();
const q = new Quaternion();
const p = new Vector3();
const m = new Matrix4();
const facing = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0));

export class Director {
  readonly curve: Curve;
  readonly stamp = new Stamp();
  readonly pointer = new Vector2(-999, -999);
  /** How many saucers are stacked, 1 to 3, and whether the one on the bench shows its foot. */
  stack = 1;
  flipped = false;
  private renderer: WebGLRenderer;
  private ortho = new OrthographicCamera(0, 1, 0, -1, -500, 500);
  private camera = new PerspectiveCamera(FOV, 1, 0.05, 90);
  private under = new Scene();
  private world = new Scene();
  private over = new Scene();
  private w = 1;
  private h = 1;
  private ratio = 1;
  private phone = false;
  private small = innerWidth < PHONE;
  private saucer: Saucer;
  private more: Saucer[] = [];
  private lifts = [0, 0];
  private flip = 0;
  private bench!: Bench;
  private back!: ReturnType<typeof backdrop>;
  private chalk!: ReturnType<typeof sketches>;
  private worn!: Word;
  private dirt!: Word;
  private gnome!: ReturnType<typeof photograph>;
  private light = glass();
  private slabs!: ReturnType<typeof crust>;
  private pack = packet();
  private hand?: Hand;
  private touch = 0;
  private seeds = new Seeds();
  private last = new Vector2(-999, -999);
  private spot = new Vector2(0.75, 0.6);

  constructor(
    private canvas: HTMLCanvasElement,
    curve: HTMLCanvasElement,
    private boxes: Boxes,
  ) {
    const context = canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    if (!context) throw new Error("no WebGL2");
    this.renderer = new WebGLRenderer({ canvas, context });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.autoClear = false;
    this.curve = new Curve(curve);
    const g = saucerGeometry(this.small ? 96 : 160);
    this.saucer = new Saucer(g, this.stamp);
    this.more = [0, 1].map(() => {
      const s = new Saucer(g, this.stamp);
      s.uniforms.uRainbow = this.saucer.uniforms.uRainbow;
      s.mesh.visible = false;
      return s;
    });
    this.world.add(this.saucer.mesh, ...this.more.map((s) => s.mesh), this.pack.group);
    this.over.add(this.light.mesh, this.seeds.mesh);
  }

  /** What the first window needs. `step` is told each time a part has come. */
  async load(step: () => void) {
    const picture = (name: string) => this.picture(name);
    const told = <X>(x: Promise<X>) => x.finally(step);
    const [bench, shade, chalk] = await Promise.all([
      told(loadBench(this.small)),
      told(picture("fronds")),
      told(picture("sketches")),
      told(document.fonts.load('700 40px "Hanken Grotesk Variable"')),
    ]);
    this.bench = bench;
    this.back = backdrop(shade);
    this.chalk = sketches(chalk);
    this.worn = new Word("it gets around");
    this.dirt = new Word("it’s just dirt");
    this.world.add(bench.group);
    this.under.add(this.back.mesh, this.chalk.mesh, this.worn.mesh, this.dirt.mesh);
    this.size();
    await this.renderer.compileAsync(this.under, this.ortho);
    await this.renderer.compileAsync(this.world, this.camera);
    await this.renderer.compileAsync(this.over, this.ortho);
    step();
  }

  /** The rest, while the first window is looked at. */
  async later() {
    const s = this.small ? "-small" : "";
    const [gnome, crusted] = await Promise.all([
      this.picture(`gnome${s}`),
      this.picture(`crust${s}`),
      loadHand(),
    ]);
    this.gnome = photograph(gnome);
    this.slabs = crust(crusted);
    this.hand = new Hand(this.saucer.uniforms.uRainbow);
    this.hand.group.visible = this.slabs.group.visible = this.gnome.mesh.visible = false;
    await Promise.all([
      this.renderer.compileAsync(this.gnome.mesh, this.ortho, this.under),
      this.renderer.compileAsync(this.slabs.group, this.ortho, this.over),
      this.renderer.compileAsync(this.hand.group, this.camera, this.world),
    ]);
    for (const t of [gnome, crusted]) {
      this.renderer.initTexture(t);
      await new Promise((r) => setTimeout(r, 60));
    }
    this.under.add(this.gnome.mesh);
    this.over.add(this.slabs.group);
    this.world.add(this.hand.group);
    await this.warm();
  }

  /** A program is only finished by its first drawing, so everything is drawn once, a pixel wide, one a frame. */
  private async warm() {
    const { renderer } = this;
    for (const [scene, camera] of [
      [this.world, this.camera],
      [this.under, this.ortho],
      [this.over, this.ortho],
    ] as const)
      for (const part of scene.children) {
        await new Promise(requestAnimationFrame);
        const was: [Object3D, boolean, boolean][] = [];
        part.traverse((o) => {
          was.push([o, o.visible, o.frustumCulled]);
          o.visible = true;
          o.frustumCulled = false;
        });
        renderer.setScissorTest(true);
        renderer.setScissor(0, 0, 1, 1);
        renderer.render(part, camera);
        renderer.setScissorTest(false);
        for (const [o, visible, culled] of was) {
          o.visible = visible;
          o.frustumCulled = culled;
        }
      }
  }

  private async picture(name: string): Promise<Texture> {
    const t = await new TextureLoader().loadAsync(href(`/pictures/${name}.webp`));
    t.colorSpace = NoColorSpace;
    return t;
  }

  size() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.w = w;
    this.h = h;
    this.phone = w < PHONE;
    this.ratio = Math.min(this.phone ? 2 : 1.6, devicePixelRatio || 1);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.ortho.right = w;
    this.ortho.bottom = -h;
    this.ortho.updateProjectionMatrix();
    this.camera.aspect = w / h;
    this.curve.size(w, h);
    shared.uView.value.set(w * this.ratio, h * this.ratio);
  }

  private pad() {
    return this.w * (this.phone ? 16 / 375 : 0.03125);
  }

  /** The dotted frame at a moment: a square, then a portrait, then the whole window. */
  private frame(v: number): Frame {
    const { w, h, phone } = this;
    const pw = phone ? Math.min(0.48 * h, 0.8 * w) : 0.8 * h * (85 / 110);
    const ph = (pw * 110) / 85;
    const s = phone ? pw : 0.48 * h;
    const tall = ease(v, 10.6, 11.5);
    const full = ease(v, 20.9, 22.1);
    const fw = mix(mix(s, pw, tall), w, full);
    const fh = mix(mix(s, ph, tall), h, full);
    const cy = mix(phone ? 0.55 * h : 0.5 * h, 0.5 * h, full);
    return { x: (w - fw) / 2, y: cy - fh / 2, w: fw, h: fh };
  }

  private shoot(v: number) {
    const [, x, y, z, far, up, round, sx, sy] = along(this.phone ? PHONE_SHOTS : SHOTS, v);
    const c = this.camera;
    const [a, b] = [up * RAD, round * RAD];
    // Out from the target, and the way that is up in the picture: no pole to trip over from above.
    const out = p.set(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b));
    const top = new Vector3(-Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b));
    const right = new Vector3().crossVectors(top, out);
    c.quaternion.setFromRotationMatrix(m.makeBasis(right, top, out));
    c.position.set(x, y, z).addScaledVector(out, far);
    c.setViewOffset(this.w, this.h, -sx * this.w, -sy * this.h, this.w, this.h);
    c.updateMatrixWorld();
    return { sx, sy };
  }

  /** A pose before the camera for a place, a radius in pixels and a turn. The perspective is a real one: a larger
      saucer is a nearer one. */
  private before(x: number, y: number, r: number, sx: number, sy: number) {
    const far = this.h / 2 / (TAN * r);
    const px = 1 / r;
    return p.set((x - this.w * (0.5 + sx)) * px, -(y - this.h * (0.5 + sy)) * px, -far);
  }

  draw(v: number, time: number, dt: number): Moment {
    const { w, h, phone } = this;
    const unit = phone ? w : h;
    const rects = {
      dirt: this.boxes.dirt.getBoundingClientRect(),
      reviews: this.boxes.reviews.getBoundingClientRect(),
      social: this.boxes.social.getBoundingClientRect(),
      product: this.boxes.product.getBoundingClientRect(),
      open: this.boxes.open.getBoundingClientRect(),
      footer: this.boxes.footer.getBoundingClientRect(),
    };
    const frame = this.frame(v);
    shared.uTime.value = time % 1000;

    // ------------------------------------------------ the bench, and how it is graded
    const benched = v < 0.96 || (v > 17.8 && v < 26.6) || (v > 31.05 && v < 38.85);
    const dark =
      ease(v, 0.12, 0.95) * (1 - ease(v, 16, 17)) +
      ease(v, 25.75, 26.15) * 0.72 +
      ease(v, 26.15, 26.6) * 0.28 -
      ease(v, 31.1, 31.6) +
      ease(v, 36.1, 36.6) * 0.38 +
      ease(v, 38.35, 38.8) * 0.62;
    shared.uDark.value = clamp(dark);
    shared.uGrey.value = v < 39 ? ease(v, 35.55, 36.05) : 0;
    shared.uHeat.value = span(v, 23.65, 24.0, 25.15, 25.4);
    const lift = ease(v, 25.15, 25.6);
    const potted = v > 17 && v < 25.6;
    if (benched) {
      this.bench.pot(potted);
      this.bench.group.children.forEach((o, i) => {
        if (i > 3 && i < 6) o.position.y = lift * 14;
      });
      this.bench.steam.visible = shared.uHeat.value > 0.01;
    }

    // ------------------------------------------------ the dark it all stands in
    const late = rects.reviews.top < h;
    const black = late ? ease(h - rects.product.top, 0.9 * h, 1.7 * h) : 0;
    const [from, to, k] =
      !late && v > 32
        ? ([VOIDS.black, VOIDS.dirt, ease(v, 39.5, 41)] as const)
        : late
          ? ([VOIDS.stage, VOIDS.black, black] as const)
          : ([VOIDS.warm, VOIDS.warm, 0] as const);
    shared.uVoid.value.copy(from.base).lerp(to.base, k);
    shared.uLamp.value.copy(from.lamp).lerp(to.lamp, k);
    shared.uLampAt.value.copy(from.at).lerp(to.at, k);
    if (phone) shared.uLampAt.value.z *= 0.5;
    this.back.uniforms.uCream.value = ease(v, 42.9, 43.3);
    this.back.uniforms.uSplit.value = (h - rects.reviews.top) * this.ratio;

    // ------------------------------------------------ the saucer
    const { sx, sy } = this.shoot(v);
    const air = this.saucer;
    const s = air.mesh;
    let shown = true;
    let inAir = 1;
    const rows = phone ? PHONE_AIR : POSES_AIR;
    let turn = 0;
    let [, x, y, r, rx, ry, rz] = along(rows, v);
    if (v < 1) inAir = ease(v, 0.08, 0.92);
    else if (v > 11.5 && v < 17) {
      // Onto the gnome's belt.
      const land = ease(v, 11.5, 12.1);
      x = mix(x, 0.5, land);
      y = mix(y, (frame.y + frame.h * GNOME.y) / h, land);
      r = mix(r, (GNOME.r * frame.h) / unit, land);
      rx = mix(rx, -T * 4, land);
      ry = mix(ry, T * 2, land);
      rz = mix(rz, 0, land);
      shown = v < 13.45;
    } else if (benched) inAir = 0;
    else if (v > 26 && rects.reviews.top > h * 0.75) shown = false;
    let tilt = 0;
    if (late) {
      const t = rects.reviews.top / h;
      const into = rects.product.top / h;
      if (rects.social.top > 0) {
        [x, y] = [0.5, Math.max(phone ? 0.55 : 0.49, 0.5 + t)];
        r = phone ? 0.27 : 0.215;
        const g = -t;
        rx = -0.05 - Math.max(0, g - 0.1) * 1.35;
        ry = 0.3 * Math.sin(g * 1.6);
        rz = 0.35 * Math.sin(g * 1.1);
      } else {
        shown = into < 1.25 && rects.open.top > -0.2 * h;
        const g = ease(-into, -0.35, 0.55);
        const at = Math.max(0, into);
        x = 0.5;
        y = mix(0.4, phone ? 0.68 : 0.775, g) + at * 0.9;
        // The page takes it along when the screen it stands in lets go.
        y += Math.min(0, rects.product.bottom / h - 1);
        r = mix(phone ? 0.27 : 0.21, phone ? 0.25 : 0.2, g);
        rx = -mix(0, 1.12, g) - 0.05 * Math.sin(time * 0.8) * g;
        ry = 0;
        rz = 0.04 * Math.sin(time * 0.55) * g;
        turn = (time * 0.25) % (T * 2);
        tilt = g;
      }
    }
    const drift = inAir * (1 - span(v, 4.2, 4.6, 8.2, 8.6)) * (v > 12 && v < 14 ? 0 : 1);
    this.before(x * w, y * h + Math.sin(time * 0.9) * 0.004 * h * drift, r * unit, sx, sy);
    q.setFromEuler(e.set(rx + Math.sin(time * 0.7) * 0.03 * drift, ry, rz, "ZYX"));
    q.multiply(facing);
    if (turn) q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn));
    if (inAir < 1) {
      // The way it lies on the bench, seen from the camera, so that both can be mixed.
      const over_ = v > 30 ? 1 - ease(v, 32.15, 32.95) : 0;
      const want = this.flipped && v > 32 && v < 34.9 ? 1 : 0;
      this.flip += (want - this.flip) * (1 - Math.exp(-dt * 5));
      if (Math.abs(want - this.flip) < 0.001) this.flip = want;
      const half = over_ + this.flip;
      const up = Math.sin(Math.PI * clamp(over_)) * 1.7 + Math.sin(Math.PI * this.flip) * 1.9;
      const lies = FOOT + mix(MIDDLE, 0.442 - MIDDLE, clamp(half)) + up;
      const world = m
        .makeRotationFromEuler(e.set(half * T, 0, 0, "XYZ"))
        .setPosition(0, lies + 0.002, 0)
        .premultiply(new Matrix4().copy(this.camera.matrixWorld).invert());
      const [bp, bq, bs] = [new Vector3(), new Quaternion(), new Vector3()];
      world.decompose(bp, bq, bs);
      q.slerp(bq, 1 - inAir);
      p.lerp(bp, 1 - inAir);
    }
    s.quaternion.copy(this.camera.quaternion).multiply(q);
    s.position.copy(p).applyMatrix4(this.camera.matrixWorld);
    s.updateMatrixWorld();
    s.visible = shown;
    this.light_(v, inAir, late, tilt);
    if (benched) this.bench.shade(s);

    // Two more of them, let out from under the first.
    this.more.forEach((one, i) => {
      const want = this.stack > i + 1 && tilt > 0 ? 1 : 0;
      this.lifts[i] += (want - this.lifts[i]) * (1 - Math.exp(-dt * 7));
      one.mesh.visible = shown && this.lifts[i] > 0.02;
      if (!one.mesh.visible) return;
      const axis = new Vector3(0, 1, 0).applyQuaternion(s.quaternion);
      one.mesh.quaternion.copy(s.quaternion);
      one.mesh.position.copy(s.position).addScaledVector(axis, -this.lifts[i] * 0.34 * (i + 1));
      one.sun.copy(air.sun);
      for (const key of ["uSunColor", "uSky", "uGround"] as const)
        one.uniforms[key].value.copy(air.uniforms[key].value);
    });
    if (tilt > 0) {
      const axis = new Vector3(0, 1, 0).applyQuaternion(s.quaternion);
      const raise = (this.lifts[0] + this.lifts[1]) * 0.17 * tilt;
      for (const one of [air, ...this.more]) one.mesh.position.addScaledVector(axis, raise);
    }

    this.hold(v, time, dt, r * unit, x * w, y * h, sx, sy);

    // ------------------------------------------------ the packet
    const tear = clamp((v - 9.9) / 0.95);
    const packed = ease(v, 9.05, 9.45);
    this.pack.group.visible = v > 9.05 && v < 10.95;
    if (this.pack.group.visible) {
      this.pack.uniforms.uTear.value = tear;
      this.pack.uniforms.uShown.value = packed;
      this.before(w * 0.5, h * (phone ? 0.55 : 0.5), (phone ? 0.23 : 0.146) * unit, sx, sy);
      this.pack.group.quaternion.copy(this.camera.quaternion);
      this.pack.group.position.copy(p).applyMatrix4(this.camera.matrixWorld);
      this.pack.halves.forEach((half, i) => {
        const side = i ? 1 : -1;
        const away = ease(tear, 0.3, 1.15);
        half.position.set(side * away * (phone ? 5 : 9), away * (i ? 1.1 : -0.3), away * -0.5);
        half.rotation.set(away * 0.9, side * away * 1.2, -side * (tear * 0.12 + away * 0.9));
        half.scale.setScalar(mix(0.8, 1, packed));
      });
    }

    // ------------------------------------------------ words, pictures, chalk
    const word = this.wear(v, frame);
    const bare = v > 40.4 && rects.dirt.bottom > 0;
    this.dirt.mesh.visible = bare;
    if (bare) {
      const u = this.dirt.uniforms;
      this.dirt.lay(rects.dirt.left, rects.dirt.top + rects.dirt.height / 2, rects.dirt.width);
      u.uWipe.value = clamp((v - 40.75) / 1.05);
      u.uLit.value = span(v, 41.5, 42.2, 42.75, 43);
      u.uColor.value.copy(paint("#ffedd7")).lerp(paint("#100904"), ease(v, 42.95, 43.25));
      u.uShown.value = 1;
    }
    if (this.slabs) this.earth(v, time);
    this.sketch(v, time, late, rects.product, tilt);
    this.circle(v, time);

    // ------------------------------------------------ light on the glass, seeds
    const on = span(v, 5.55, 6, 7.75, 8.05);
    this.light.mesh.visible = on > 0;
    this.light.uniforms.uOn.value = on;
    air.uniforms.uRainbow.value.set(on * 0.8, (time * 0.11) % 1, 0);

    const seen = rects.footer.top < h * 1.25;
    this.seeds.mesh.visible = seen;
    if (seen) {
      const move = new Vector2().subVectors(this.pointer, this.last).clampLength(0, 90);
      if (this.last.x < -900) move.set(0, 0);
      this.seeds.uniforms.uShown.value = ease(h - rects.footer.top, -0.1 * h, 0.35 * h);
      const lamp = this.seeds.uniforms.uAt.value;
      const idle = this.pointer.x < -900;
      const lx = idle ? w * (0.42 + 0.2 * Math.sin(time * 0.4)) : this.pointer.x;
      const ly = idle ? h * (0.66 + 0.12 * Math.cos(time * 0.33)) : this.pointer.y;
      lamp.lerp(p.set(lx, -ly, 150), 1 - Math.exp(-dt * 6));
      const tall = phone ? Math.max(h, rects.footer.height * 0.6) : h;
      this.seeds.update(dt, w, tall, rects.footer.bottom - tall, this.pointer, move);
    }
    this.last.copy(this.pointer);

    // ------------------------------------------------ and the picture
    const R = this.renderer;
    const partly = v > 17.8 && v < 22.1;
    R.setScissorTest(false);
    R.clear();
    if (!benched || partly || v < 0.96) R.render(this.under, this.ortho);
    if (benched || shown || this.pack.group.visible) {
      this.bench.group.visible = benched;
      if (partly) {
        const slide = (7 - gallery(v)) * frame.w;
        const wide = Math.max(0, frame.w - slide);
        R.setScissor(frame.x + slide, h - frame.y - frame.h, wide, frame.h);
        R.setScissorTest(true);
      }
      R.clearDepth();
      R.render(this.world, this.camera);
      R.setScissorTest(false);
    }
    R.render(this.over, this.ortho);
    return { v, w, h, phone, frame, word };
  }

  /** The lamps: the sun on the bench, a low warm one in the dark. */
  private light_(v: number, inAir: number, late: boolean, tilt: number) {
    const { uniforms: u, sun } = this.saucer;
    // In the dark the light goes round while it tumbles, and comes from above when it is held.
    const held = ease(v, 3.1, 3.7);
    const a = late ? 0.6 : mix(0.9, 2.2, ease(v, 1, 2.6)) + held * 0.3;
    p.set(Math.cos(a) * 0.75, mix(0.35, 0.95, held), Math.sin(a) * mix(0.75, 0.32, held) + 0.12);
    if (late) p.set(0.45, 0.8, mix(0.42, 0.75, tilt));
    if (v > 8.6 && v < 17) p.lerp(new Vector3(0.35, 0.65, 0.75), ease(v, 8.6, 9.2));
    const worn = v > 11.5 && v < 14 ? ease(v, 11.6, 12.4) : 0;
    p.normalize().applyQuaternion(this.camera.quaternion);
    sun.copy(SUN).lerp(p, inAir).normalize();
    const dim = held * (1 - ease(v, 8.5, 9.2)) * (late ? 0 : 1);
    const bright = mix(mix(2.7, 2.4, inAir), 1.1, dim * inAir) * (1 - worn * 0.38) * (late ? 0.72 : 1);
    u.uSunColor.value.setRGB(1, 0.83, 0.6).multiplyScalar(bright);
    u.uSky.value.setRGB(0.44, 0.45, 0.5).multiplyScalar(mix(1, late ? 0.24 : 0.17, inAir));
    u.uGround.value.setRGB(0.34, 0.2, 0.12).multiplyScalar(mix(1, late ? 0.35 : 0.3, inAir));
    u.uFine.value = ease(v, 34.8, 35.6) * (v < 39 ? 1 : 0);
    u.uLidded.value = v > 17 && v < 25.4 ? 1 : 0;
    u.uStamped.value = 1;
    u.uDark.value = shared.uDark.value * (1 - inAir);
  }

  private hold(v: number, time: number, dt: number, r: number, x: number, y: number, sx: number, sy: number) {
    if (!this.hand) return;
    const { group, uniforms } = this.hand;
    const here = v > 3.7 && v < 8.95;
    group.visible = here;
    if (!here) return;
    const grip = span(v, 4.0, 4.5, 8.2, 8.6);
    const come = span(v, 3.7, 4.45, 8.25, 8.95);
    const over_ =
      Math.hypot(this.pointer.x - x, this.pointer.y - (y + r * 2.1)) < r * 1.7 && v > 4.4 && v < 8.2;
    this.touch += ((over_ ? 1 : 0) - this.touch) * (1 - Math.exp(-dt * 5));
    this.hand.pose(POSES.open, POSES.hold, grip - this.touch * 0.16 * (0.6 + 0.4 * Math.sin(time * 7)), time);
    this.before(x, y, r, sx, sy);
    group.quaternion
      .copy(this.camera.quaternion)
      .multiply(q.setFromEuler(e.set(-0.5, -0.3 + (1 - come) * 0.5, 0.05 + this.touch * 0.04, "XYZ")));
    p.add(new Vector3(0.1, -2.7 - (1 - come) * 3.9, 0.15));
    group.position.copy(p).applyMatrix4(this.camera.matrixWorld);
    group.scale.setScalar(1.95);
    uniforms.uEye.value.copy(this.camera.position);
    uniforms.uSun.value.set(-0.45, 0.72, 0.45).normalize().applyQuaternion(this.camera.quaternion);
    uniforms.uGone.value = 1 - ease(v, 3.7, 4.0) * (1 - ease(v, 8.6, 8.95));
  }

  /** The word that flies in from the right, lights up, and shrinks to a caption. */
  private wear(v: number, frame: Frame) {
    const { w, h, phone, worn } = this;
    const pad = this.pad();
    const u = worn.uniforms;
    let [x, y, wide] = [pad, h * 0.5, w - pad * 2];
    if (phone) {
      // On a phone it passes below the packet, and the caption is the page's own.
      wide = w * 0.82;
      y = h * 0.81;
      x = mix(w * 1.1, -w * 1.1, clamp((v - 9) / 2.3));
      worn.mesh.visible = v > 9 && v < 11.3;
    } else {
      const small = ease(v, 11.2, 12.9);
      wide = mix(wide, Math.min(w / 1800, (h / 1024) * 1.25) * 228, small);
      y = mix(y, h * 0.327, small);
      x += (1 - ease(v, 9.25, 10)) * w;
      worn.mesh.visible = v > 9.2 && v < 21.2;
    }
    u.uLit.value = span(v, 10.2, 10.9, 11.4, 12.2);
    u.uShown.value = 1 - ease(v, 20.8, 21.1);
    if (worn.mesh.visible) worn.lay(x, y, wide);
    if (this.gnome) {
      const g = this.gnome;
      const slide = gallery(v) * frame.w;
      g.mesh.visible = v > 10.9 && v < 13.6;
      g.uniforms.uShown.value = ease(v, 10.95, 11.35);
      g.uniforms.uBlur.value = 1 - ease(v, 11.1, 12.4);
      lay(g.mesh, frame.x - slide, frame.y, frame.w, frame.h);
    }
    return { x: pad, top: y - wide * 0.075 };
  }

  private earth(v: number, time: number) {
    const { group, uniforms } = this.slabs;
    group.visible = v > 38.75 && v < 42.4;
    uniforms.uBright.value = ease(v, 38.85, 39.5);
    uniforms.uOpen.value = clamp((v - 40.45) / 1.5);
    uniforms.uDrift.value = Math.sin(time * 0.1) * 0.3 + (v - 39) * 0.25;
  }

  private sketch(v: number, time: number, late: boolean, product: DOMRect, tilt: number) {
    const u = this.chalk.uniforms;
    const { w, h } = this;
    let level = 0;
    if (late) {
      const t = product.top / h;
      level = tilt * (1 - ease(-(product.bottom / h - 1), 0.05, 0.6)) * (t < 0.4 ? 1 : 0);
      u.uInk.value.copy(paint("#ff2408"));
      const idle = this.pointer.x < -900;
      this.spot.lerp(
        new Vector2(
          idle ? 0.5 + 0.25 * Math.sin(time * 0.5) : this.pointer.x / w,
          idle ? 0.68 + 0.1 * Math.cos(time * 0.7) : 1 - this.pointer.y / h,
        ),
        0.09,
      );
      u.uSpot.value.set(this.spot.x, this.spot.y, 0.3);
      u.uSecond.value.set(0.5 + 0.3 * Math.sin(time * 0.31), 0.7, 0.2);
    } else {
      level = span(v, 26.35, 26.8, 28.0, 28.6) * 0.75;
      u.uInk.value.copy(paint("#d2490f"));
      // One sheet after the other catches the light.
      const n = Math.floor(time / 1.7);
      const lit = Math.sin(((time / 1.7) % 1) * Math.PI);
      const place = (i: number) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
      u.uSpot.value.set(
        0.45 + 0.42 * Math.abs(place(n)),
        0.25 + 0.55 * Math.abs(place(n + 9)),
        0.05 + 0.3 * lit,
      );
      u.uSecond.value.set(
        0.45 + 0.4 * Math.abs(place(n + 4)),
        0.3 + 0.5 * Math.abs(place(n + 2)),
        0.05 + 0.24 * lit,
      );
    }
    u.uLevel.value = level;
    this.chalk.mesh.visible = level > 0;
  }

  /** How round it is, and how the round thing turns out to be a letter. */
  private circle(v: number, time: number) {
    const { curve, w, h, phone } = this;
    if (v < 25.8 || v > 31.7) {
      if (v > 0.5 || !("loading" in document.documentElement.dataset)) curve.clear();
      return;
    }
    curve.clear();
    const pad = this.pad();
    const far = phone ? 21 : 14.6;
    const px = h / 2 / (TAN * (far - 0.2));
    const scale = (w - pad * 2) / LOGO.width;
    const go = ease(v, 27.5, 28.5);
    const start = { x: w * (0.5 + (phone ? 0 : 0.16)), y: h * 0.5 };
    const outer = mix(px, (phone ? 1.6 : 1) * RINGS.outer * scale, go);
    const inner = mix(px * mix(0.9, 0.79, ease(v, 26.3, 26.9)), (phone ? 1.6 : 1) * RINGS.inner * scale, go);
    const alpha = ease(v, 25.85, 26.2);
    const split = ease(v, 28.95, 29.65);
    const fin = 1 - ease(v, 30.1, 30.6);
    const x = mix(start.x, w / 2, go);
    const settle = mix(1, phone ? 1 / 1.6 : 1, split);
    const ring = {
      y: start.y,
      outer: outer * settle,
      inner: inner * settle,
      square: span(v, 26.35, 26.75, 27, 27.5) * (0.85 + 0.15 * Math.sin(time * 2)),
      guides: 1 - split,
    };
    curve.ring({ ...ring, x: mix(x, pad + RINGS.first * scale, split), alpha: alpha * fin });
    if (split > 0) curve.ring({ ...ring, x: mix(x, pad + RINGS.last * scale, split), alpha: fin * split });
    // The word shrinks to the size it is stamped in.
    const stamp = 0.569 * (h / 2 / (TAN * 11.6)) * (phone ? 1.05 : 1);
    const wide = mix(w - pad * 2, stamp, ease(v, 30.5, 31.15));
    curve.word(
      (w - wide) / 2,
      h * 0.5 - (wide * LOGO.height) / LOGO.width / 2,
      wide / LOGO.width,
      0.15 * ease(v, 29.1, 29.8) * (1 - ease(v, 31.2, 31.6)),
    );
  }

  destroy() {
    for (const scene of [this.under, this.world, this.over])
      scene.traverse((o) => {
        const { geometry, material } = o as Mesh;
        geometry?.dispose();
        if (material && !Array.isArray(material)) material.dispose();
      });
    this.renderer.dispose();
  }
}
