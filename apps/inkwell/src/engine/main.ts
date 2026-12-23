import Lenis from "lenis";
import * as THREE from "three";
import { shared } from "./ink";
import { loadModels } from "./models";
import { INKS } from "./props";
import { BUILDERS, type Section, type Story } from "./scenes";
import { poster, shelf } from "./shelf";
import { Sound } from "./sound";
import { H, Stage, type Frame } from "./stage";
import { Trail } from "./trail";

// Drives the page: the document scrolls, and every section that is on screen is drawn at the place
// the document gives it. React owns the words and the buttons; this owns the canvas, the scroll,
// and what follows the pointer.

/** What the disc under the pointer offers, by section. */
export type Zone = "move" | "pour" | "hold" | "turn" | null;
/** Where the page is dark behind the header: the section, from and to which viewport height of it. */
const DARK: Record<string, [number, number]> = {
  wander: [0, 0.3],
  hand: [0, 9],
  dark: [0.55, 9],
  hall: [0, 9],
  choice: [1.5, 9],
  pour: [0, 9],
  drift: [0, 9],
  footer: [0, 9],
};
const ZONES: Record<string, Zone> = { hand: "move", pour: "pour", drift: "hold", shelf: "turn" };

export type Hooks = {
  progress: (k: number) => void;
  /** The reader picked a bottle in the story. */
  picked: (ink: number) => void;
  zone: (z: Zone) => void;
  /** The section under the header, and the half of the page the reader is in. */
  place: (section: string, dark: boolean) => void;
  /** An unrecoverable failure: the page falls back to its still version. */
  failed: () => void;
};
export type Engine = {
  enter: () => void;
  choose: (ink: number) => void;
  /** The keyboard's way to what the pointer does: go to a scene, point at a bottle, take it… */
  show: (scene: string, stop: [number, number]) => void;
  aim: (ink: number) => void;
  pick: (ink: number) => void;
  /** …hold in a zone until told otherwise or the zone is left, and move while holding. */
  hold: (zone: Zone) => void;
  nudge: (x: number, y: number) => void;
  sound: (on: boolean) => void;
  go: (selector: string) => void;
  stop: () => void;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rest = () => new Promise((r) => setTimeout(r));

export async function start(canvas: HTMLCanvasElement, hooks: Hooks): Promise<Engine | null> {
  const root = document.documentElement;
  const undo = new AbortController();
  const { signal } = undo;
  const trail = new Trail();
  let stage: Stage;
  try {
    stage = new Stage(canvas, trail);
    await Promise.all([
      loadModels(),
      document.fonts.load('100px "Colourless Display"', "THE COLOURLESS PILGRIMAGE"),
      document.fonts.load('800 28px "Rubik Variable"', "INKWELL"),
    ]);
  } catch (error) {
    console.warn(error);
    hooks.failed();
    return null;
  }

  const story: Story = {
    chosen: 0,
    hovered: -1,
    poured: 0,
    hold: 0,
    title: [{ value: 0 }, { value: 0 }],
    risen: { value: 0 },
  };
  const builders: Record<string, (s: Story) => Section> = { ...BUILDERS, poster, shelf };
  const els = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
  type Strip = { name: string; el: HTMLElement; section: Section; top: number; height: number };
  const strips: Strip[] = [];
  const places = [...document.querySelectorAll<HTMLElement>("[data-place]")];

  const pointer = { x: 0, y: 0, down: false, seen: false };
  let [width, height] = [1, 1];
  const measure = () => {
    [width, height] = [canvas.clientWidth, canvas.clientHeight];
    stage.resize(width, height);
    for (const s of strips) {
      const r = s.el.getBoundingClientRect();
      s.top = r.top + window.scrollY;
      s.height = r.height;
    }
    if (!pointer.seen) [pointer.x, pointer.y] = [width * 0.86, height * 0.6];
  };
  const frame: Frame = {
    time: 0,
    dt: 0,
    W: 16,
    narrow: false,
    y: 0,
    p: 0,
    tall: 1,
    pointer: { x: 0, y: 0, down: false, speed: 0 },
  };
  const draw = (s: Strip, i: number, scroll: number) => {
    const top = s.top - scroll;
    frame.W = (width / height) * H;
    frame.narrow = width < 768;
    frame.y = (top / height - 0.5) * H;
    frame.tall = s.height / height;
    frame.p = clamp((height - top) / (height + s.height));
    frame.pointer.x = (pointer.x / width - 0.5) * frame.W;
    frame.pointer.y = frame.y + (0.5 - pointer.y / height) * H;
    frame.pointer.down = pointer.down;
    s.section.update(frame);
    s.section.views.forEach((v, k) => stage.draw(v, top, top + s.height, frame.y, i * 3.7 + k * 1.3));
  };

  // Build the scenes behind the gate, one per task, drawing each once so nothing compiles later.
  for (const [i, el] of els.entries()) {
    const name = el.dataset.scene!;
    strips.push({ name, el, section: builders[name](story), top: 0, height: 0 });
    hooks.progress((i + 0.5) / els.length);
    await rest();
    if (signal.aborted) return null;
  }
  measure();
  for (const [i, s] of strips.entries()) {
    const views = s.section.views;
    await Promise.all(views.map((v) => stage.compile(v)));
    draw(s, i, s.top + s.height / 2 - height / 2);
    hooks.progress(0.5 + (i + 1) / strips.length / 2);
    await rest();
  }
  stage.clear();

  // --- scroll
  const lenis = new Lenis({ wheelMultiplier: 2.4, lerp: 0.09 });
  lenis.stop();
  const watch = new ResizeObserver(measure);
  watch.observe(canvas);
  watch.observe(document.body);

  // --- pointer
  const disc = document.querySelector<HTMLElement>("[data-disc]");
  let zone: Zone = null;
  let mid = "";
  let aimed = -1;
  let keyed: Zone = null;
  const at = (e: PointerEvent) => {
    [pointer.x, pointer.y, pointer.seen] = [e.clientX, e.clientY, true];
    trail.move(e.clientX / width, 1 - e.clientY / height);
  };
  window.addEventListener("pointermove", at, { signal, passive: true });
  window.addEventListener(
    "pointerdown",
    (e) => {
      at(e);
      if ((e.target as Element).closest("a, button")) return;
      pointer.down = true;
      if (story.hovered < 0 && mid === "choice") story.hovered = pickAt();
    },
    { signal, passive: true },
  );
  for (const type of ["pointerup", "pointercancel", "blur"])
    window.addEventListener(type, () => (pointer.down = false), { signal });
  // A long press on a phone is how the story is held; it should not open a menu.
  window.addEventListener("contextmenu", (e) => zone && e.preventDefault(), { signal });

  const pickAt = () => {
    const s = strips.find((x) => x.name === "choice");
    if (!s?.section.pick) return -1;
    const top = s.top - lenis.animatedScroll;
    frame.y = (top / height - 0.5) * H;
    frame.pointer.x = (pointer.x / width - 0.5) * frame.W;
    frame.pointer.y = frame.y + (0.5 - pointer.y / height) * H;
    return s.section.pick(frame);
  };
  window.addEventListener(
    "click",
    (e) => {
      if (mid !== "choice" || (e.target as Element).closest("a, button")) return;
      const i = pickAt();
      if (i < 0) return;
      pick(i);
    },
    { signal },
  );

  // --- state
  let sound: Sound | null = null;
  const dye = new THREE.Color(INKS[0].hex);
  const choose = (i: number) => {
    story.chosen = i;
    dye.setHex(INKS[i].hex);
  };
  const pick = (i: number) => {
    choose(i);
    hooks.picked(i);
    sound?.note(i);
  };
  let entered = false;
  let since = 0;
  let last = performance.now();
  let raf = 0;
  let place = "";
  const slow = { time: 0, frames: 0 };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    lenis.raf(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!entered) return;
    frame.time += dt;
    frame.dt = dt;
    since += dt;
    story.risen.value = clamp((since - 0.4) / 2.6);
    story.risen.value = story.risen.value ** 2 * (3 - 2 * story.risen.value);
    story.title[0].value = clamp((since - 0.8) / 2.4);
    shared.uTime.value = frame.time;
    shared.uStep.value = Math.floor(frame.time * 8);
    shared.uDye.value.lerp(dye, 1 - Math.exp(-dt * 5));
    trail.update(dt);
    frame.pointer.speed = trail.speed;

    const scroll = lenis.animatedScroll;
    const under = (y: number) => strips.find((s) => s.top <= scroll + y && s.top + s.height > scroll + y);
    mid = under(height * 0.55)?.name ?? "";
    const next = ZONES[mid] ?? null;
    if (next !== zone) {
      hooks.zone((zone = next));
      if (keyed !== zone) keyed = null;
    }
    const held = zone !== null && zone !== "turn" && (pointer.down || keyed === zone);
    story.hold += ((held ? 1 : 0) - story.hold) * (1 - Math.exp(-dt * (held ? 5 : 3)));
    const over = mid === "choice" && pointer.seen ? pickAt() : -1;
    story.hovered = aimed >= 0 ? aimed : over;
    root.style.cursor = over >= 0 ? "pointer" : "";
    if (disc) {
      disc.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      disc.toggleAttribute("data-held", held);
    }

    stage.clear();
    strips.forEach((s, i) => {
      if (s.top - scroll < height && s.top + s.height > scroll) draw(s, i, scroll);
    });
    root.style.setProperty("--read", String(clamp(scroll / Math.max(1, lenis.limit))));
    const here = places.findLast((e) => e.getBoundingClientRect().top <= 40);
    if (here) {
      const [name, at] = [here.dataset.place!, -here.getBoundingClientRect().top / height];
      const dark = name in DARK && at >= DARK[name][0] && at < DARK[name][1];
      if (place !== name + dark) {
        place = name + dark;
        hooks.place(name, dark);
      }
    }
    sound?.mix(
      clamp(Math.abs(lenis.velocity) / 90),
      mid === "portal" || mid === "approach" ? 1 : 0,
      held && zone === "pour" ? 1 : 0,
    );

    // If the machine cannot keep up, draw fewer pixels rather than fewer frames.
    slow.time += dt;
    if (++slow.frames === 90) {
      if (slow.time / 90 > 0.024 && stage.quality > 0.6) {
        stage.quality -= 0.15;
        measure();
      }
      slow.time = slow.frames = 0;
    }
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  document.addEventListener("visibilitychange", run, { signal });
  canvas.addEventListener("webglcontextlost", () => location.reload(), { signal });
  run();
  hooks.progress(1);

  return {
    enter() {
      entered = true;
      setTimeout(() => !signal.aborted && lenis.start(), 1400);
    },
    choose,
    show(scene, [wide, narrow]) {
      const s = strips.find((x) => x.name === scene);
      if (!s) return;
      const to = s.top + (width < 768 ? narrow : wide) * height;
      const far = Math.abs(to - lenis.animatedScroll) > height * 2;
      lenis.scrollTo(to, { immediate: far, force: true });
    },
    aim: (i) => (aimed = i),
    pick,
    hold(next) {
      keyed = next;
      // The hand starts on the wall, wherever the pointer was left.
      if (next === "move") [pointer.x, pointer.y] = [width * 0.42, height * 0.45];
    },
    nudge(x, y) {
      pointer.x = clamp(pointer.x + x * width * 0.04, 0, width);
      pointer.y = clamp(pointer.y + y * height * 0.05, 0, height);
      trail.move(pointer.x / width, 1 - pointer.y / height);
    },
    sound(on) {
      sound ??= new Sound();
      sound.set(on);
    },
    go(selector) {
      const el = document.querySelector<HTMLElement>(selector);
      if (el) lenis.scrollTo(el, { immediate: true, force: true });
    },
    stop() {
      undo.abort();
      cancelAnimationFrame(raf);
      watch.disconnect();
      lenis.destroy();
      sound?.dispose();
      for (const s of strips) for (const v of s.section.views) disposeScene(v.scene);
      stage.dispose();
    },
  };
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    (m.material as THREE.Material).dispose();
  });
}
