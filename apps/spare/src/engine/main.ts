import { BASE_PATH } from "@/lib/base-path";
import { Dawn } from "./acts/dawn";
import { No } from "./acts/no";
import { Paper } from "./acts/paper";
import { Town, type PinSpot } from "./acts/town";
import { HOLDS, LENGTHS, type PlaceId } from "./content";
import { clamp, damp, ramp } from "./ease";
import { loadHand } from "./hand";
import { Sound } from "./sound";
import { picture, Stage, tint, type Act, type Frame } from "./stage";
import { loadFaces } from "./words";

// Runs the story. The document never scrolls: the wheel, a finger or the keys move a position along
// the act, and an act ends either by itself or by being held. React owns every control; this owns
// the canvas, the position, and tells React when something it shows has changed.

export type View = {
  act: number;
  /** The end of an act that has to be held is in reach. */
  hold: boolean;
  /** The scene behind the controls is dark. */
  dark: boolean;
};
export type Hooks = {
  progress: (k: number) => void;
  view: (v: View) => void;
  /** The ring is closed and the story begins. */
  opened: () => void;
  /** Every frame: place in the whole story (act + progress), the hold, and where the map's places are. */
  frame: (at: number, hold: number, pins: PinSpot[] | null) => void;
};
export type Engine = {
  /** Draw the ring for the reader. */
  draw: () => void;
  hold: (on: boolean) => void;
  go: (act: number) => void;
  pan: (x: number, y: number) => void;
  zoom: (k: number) => void;
  visit: (id: PlaceId) => void;
  sound: (on: boolean) => void;
  stop: () => void;
};

const rest = () => new Promise((r) => setTimeout(r));
/** "#at=2.4": open the story there, past the gate. The still pictures are taken this way. */
const asked = () => /^#at=(\d)(\.\d+)?$/.exec(location.hash);

export async function start(canvas: HTMLCanvasElement, hooks: Hooks): Promise<Engine | null> {
  let stage: Stage;
  let acts: [Dawn, No, Paper, Town];
  try {
    stage = new Stage(canvas);
    let done = 0;
    const step = <T>(p: Promise<T>) => p.then((v) => (hooks.progress((done += 0.14)), v));
    const [, , garden, town] = await Promise.all([
      step(loadFaces()),
      step(loadHand()),
      step(picture(`${BASE_PATH}/pictures/garden.webp`)),
      step(picture(`${BASE_PATH}/pictures/town.webp`)),
    ]);
    const built: Act[] = [];
    for (const make of [
      () => new Dawn(stage, garden),
      () => new No(stage),
      () => new Paper(stage),
      () => new Town(stage, town),
    ]) {
      await rest();
      built.push(make());
      hooks.progress((done += 0.1));
    }
    acts = built as typeof acts;
  } catch (error) {
    console.warn("Spare: showing the still page.", error);
    return null;
  }
  const [dawn, , , town] = acts;
  const actAt = (i: number): Act => acts[Math.min(i, 3)];

  const f: Frame = { t: 0, dt: 0, w: 1, h: 1, asp: 1, narrow: false, px: 0, py: 0, p: 0, hold: 0, since: 0 };
  const size = () => {
    stage.resize();
    [f.w, f.h] = [stage.w, stage.h];
    f.asp = f.w / f.h;
    f.narrow = f.asp < 0.8;
  };
  size();

  let act = 0;
  let [pos, target] = [0, 0];
  let [holding, held] = [false, 0];
  let since = 0;
  const gate = {
    on: true,
    ready: 0,
    drawn: 0,
    from: Math.PI / 2,
    burst: 0,
    auto: false,
    last: null as number | null,
  };
  // A cut: the screen fills with a colour, something changes, it clears.
  let cut: { k: number; change: (() => void) | null } | null = null;
  const aim = { x: 0, y: 0 };
  const shown: View = { act: -1, hold: false, dark: false };
  let sound: Sound | null = null;

  const length = (i: number) => LENGTHS[i] * (f.narrow ? 0.7 : 1);
  const enter = (i: number, at = 0) => {
    act = i;
    pos = target = at * length(i);
    [holding, held, since] = [false, 0, 0];
    sound?.act(i);
    if (i === 4) town.reset();
  };
  const jump = (i: number, at = 0) => {
    if (cut?.change) return;
    stage.final.material.uniforms.uCutColor.value = tint([1, 2].includes(i) ? "#050505" : "#fdfefd");
    cut = { k: 0, change: () => (enter(i, at), (since = 9)) };
  };
  const free = () => !gate.on && !cut?.change && held < 1;

  const push = (d: number) => {
    if (!free()) return;
    if (act === 4) return town.zoom(1 + clamp(d, -200, 200) * 0.0012);
    if (holding) return;
    target += clamp(d, -500, 500);
    if (target < 0 && act > 0 && pos < length(act) * 0.004) {
      if (act === 2) {
        enter(1, 0.985);
        // Not through the glass this time.
        since = 9;
      } else jump(act - 1, 0.94);
      return;
    }
    target = clamp(target, 0, length(act));
  };

  // The gate: angle covered around the middle of the window, however wide the circle is.
  const ringAt = () => Math.min(0.42, f.asp * 0.62);
  const drag = (e: PointerEvent) => {
    const [x, y] = [(e.clientX / f.w) * 2 - 1, 1 - (e.clientY / f.h) * 2];
    const a = Math.atan2(y, x * f.asp);
    if (Math.hypot(x * f.asp, y) < ringAt() * 0.3) return;
    if (gate.last === null) {
      if (gate.drawn === 0) gate.from = a;
    } else {
      let d = gate.last - a;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      gate.drawn = clamp(gate.drawn + Math.abs(d) / (Math.PI * 2));
    }
    gate.last = a;
  };

  let down: { x: number; y: number; id: number } | null = null;
  const off = new AbortController();
  const on = <K extends keyof WindowEventMap>(k: K, fn: (e: WindowEventMap[K]) => void, passive = true) =>
    addEventListener(k, fn, { signal: off.signal, passive });
  const busy = (e: Event) => (e.target as Element | null)?.closest?.("[data-own]");

  on("resize", size);
  on(
    "wheel",
    (e) => {
      if (busy(e) || e.ctrlKey) return;
      e.preventDefault();
      push(e.deltaY * (e.deltaMode === 1 ? 32 : 1));
    },
    false,
  );
  on("pointermove", (e) => {
    [aim.x, aim.y] = [(e.clientX / f.w) * 2 - 1, 1 - (e.clientY / f.h) * 2];
    if (!down || e.pointerId !== down.id) return;
    const [dx, dy] = [e.clientX - down.x, e.clientY - down.y];
    [down.x, down.y] = [e.clientX, e.clientY];
    if (gate.on) drag(e);
    else if (act === 4) town.pan(-dx / f.h, dy / f.h, true);
    else if (e.pointerType === "touch") push(-dy * 3.2);
  });
  on("pointerdown", (e) => {
    if (e.target !== canvas) return;
    down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    if (gate.on && gate.ready) drag(e);
  });
  const up = () => {
    down = null;
    gate.last = null;
  };
  on("pointerup", up);
  on("pointercancel", up);
  on(
    "keydown",
    (e) => {
      const el = e.target as Element;
      if (e.metaKey || e.ctrlKey || e.altKey || el.closest("input, [data-own]")) return;
      // Space and Enter belong to whatever button has the focus.
      if (e.key === " " && el.closest("button, a")) return;
      const map = act === 4 && !gate.on;
      const step: Record<string, number> = {
        ArrowDown: 220,
        PageDown: 700,
        " ": e.shiftKey ? -700 : 700,
        ArrowUp: -220,
        PageUp: -700,
      };
      const move: Record<string, [number, number]> = {
        ArrowLeft: [-0.12, 0],
        ArrowRight: [0.12, 0],
        ArrowUp: [0, 0.12],
        ArrowDown: [0, -0.12],
      };
      if (map && move[e.key]) town.pan(...move[e.key]);
      else if (map && (e.key === "+" || e.key === "=")) town.zoom(0.8);
      else if (map && e.key === "-") town.zoom(1.25);
      else if (!map && step[e.key]) push(step[e.key]);
      else return;
      e.preventDefault();
    },
    false,
  );

  const tick = (dt: number) => {
    f.dt = dt;
    f.t += dt;
    since += dt;
    f.px = damp(f.px, aim.x, 7, dt);
    f.py = damp(f.py, aim.y, 7, dt);

    if (gate.on) {
      gate.ready = Math.min(1, gate.ready + dt * 1.2);
      if (gate.auto) gate.drawn = clamp(gate.drawn + dt / 1.5);
      else if (gate.last === null && gate.drawn > 0 && gate.drawn < 0.9)
        gate.drawn = Math.max(0, gate.drawn - dt * 0.35);
      if (gate.drawn >= 0.93) {
        if (gate.burst === 0) {
          sound?.chime();
          hooks.opened();
        }
        gate.drawn = 1;
        gate.burst = Math.min(1, gate.burst + dt / 1.7);
        if (gate.burst === 1) {
          gate.on = false;
          gate.ready = 0;
          since = 0;
        }
      }
    }
    dawn.ring(gate.ready, gate.from, gate.drawn, gate.on ? gate.burst : 1, ringAt());

    const before = pos;
    pos = damp(pos, target, 5.5, dt);
    const len = length(act) || 1;
    // Fresh through the gate, the first words come by themselves.
    f.p = act === 0 && !gate.on ? pos / len - 0.02 * (1 - ramp(since, 0, 1.4)) : pos / len;

    const near = HOLDS[act] > 0 && f.p > 0.955 && !gate.on;
    if (!near) holding = false;
    if (holding) held = Math.min(1, held + dt / HOLDS[act]);
    else if (held < 1) held = Math.max(0, held - dt * 0.9);
    f.hold = held;
    if (held === 1) {
      const to = act + 1;
      enter(to);
      sound?.chime();
      if (to === 1) sound?.glass();
      f.p = f.hold = 0;
    } else if (!HOLDS[act] && act < 4 && f.p > 0.992) {
      enter(act + 1);
      sound?.chime();
      f.p = 0;
    }
    f.since = since;
    town.map = damp(town.map, act === 4 ? 1 : 0, 2.2, dt);
    if (act !== 4) town.map = 0;

    const u = stage.final.material.uniforms;
    if (cut) {
      cut.k += dt / 0.38;
      if (cut.k >= 1 && cut.change) {
        cut.change();
        cut.change = null;
        f.p = pos / (length(act) || 1);
      }
      u.uCut.value = cut.k < 1 ? ramp(cut.k, 0, 1) : 1 - ramp(cut.k, 1.15, 2.4);
      if (cut.k > 2.4) cut = null;
    } else {
      // Out of the light of the last door.
      const k = act === 3 && since < 1.2 ? 1 - ramp(since, 0, 1.2) : 0;
      if (k) u.uCutColor.value = tint("#ffffff");
      u.uCut.value = k;
    }
    u.uRed.value = act === 0 ? held : 0;
    u.uGrain.value = [0.028, 0.09, 0.075, 0.012, 0.02][act];
    u.uVig.value = [0, 0.55, 0.6, 0, 0][act];

    const over = act === 1 ? ramp(f.p, 0.945, 0.99) : 0;
    u.uMix.value = over;
    actAt(act).update(f);
    actAt(act).draw(stage, stage.a);
    if (over > 0) {
      const next = { ...f, p: 0, hold: 0 };
      actAt(act + 1).update(next);
      actAt(act + 1).draw(stage, stage.b);
    }
    stage.show(f);

    const now: View = {
      act,
      hold: near,
      dark: act === 4 || act === 1 || act === 2 ? held < 0.7 : act === 0 && held > 0.45,
    };
    if (now.act !== shown.act || now.hold !== shown.hold || now.dark !== shown.dark)
      hooks.view({ ...Object.assign(shown, now) });
    hooks.frame(gate.on ? 0 : act + clamp(f.p), held, act === 4 ? town.spots(f) : null);
    sound?.mix(Math.abs(pos - before) / Math.max(dt, 0.001) / 5200, held);
  };

  const place = asked();
  // One frame of every act before the first is shown, so no shader compiles under the reader's hand.
  try {
    for (let i = 0; i < 4; i++) {
      await rest();
      Object.assign(f, { p: [0.6, 0.6, 0.55, 0.5][i], since: 0.5 });
      dawn.ring(1, 0, 0.5, 0, 0.4);
      actAt(i).update(f);
      actAt(i).draw(stage, i ? stage.b : stage.a);
      if (i === 2) {
        actAt(2).update({ ...f, p: 0.1 });
        actAt(2).draw(stage, stage.b);
      }
    }
  } catch (error) {
    console.warn("Spare: showing the still page.", error);
    for (const a of acts) a.dispose();
    stage.dispose();
    off.abort();
    return null;
  }
  hooks.progress(1);
  if (place) {
    gate.on = false;
    enter(Math.min(4, Number(place[1])), Number(place[2] ?? 0));
    since = 9;
    hooks.opened();
  }

  let raf = 0;
  let last = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (document.hidden) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(loop);
    stage.pace(dt);
    tick(Math.min(dt, 0.05));
  };
  const wake = () => {
    if (document.hidden || raf) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  document.addEventListener("visibilitychange", wake, { signal: off.signal });
  wake();

  return {
    draw: () => {
      gate.auto = true;
    },
    hold: (h) => {
      holding = h;
    },
    go: (i) => {
      if (free() && i !== act) jump(i);
      else if (free()) target = 0;
    },
    pan: (x, y) => town.pan(x, y),
    zoom: (k) => town.zoom(k),
    visit: (id) => town.goto(id),
    sound: (s) => {
      if (s && !sound) {
        sound = new Sound();
        sound.act(act);
      }
      sound?.set(s);
    },
    stop: () => {
      cancelAnimationFrame(raf);
      off.abort();
      sound?.dispose();
      for (const a of acts) a.dispose();
      stage.dispose();
    },
  };
}
