import { SONGS } from "./content";

const SONG_URLS = SONGS;
const MUSIC_FILTER_FREQS = [480, 850, 1700, 520, 1300, 2400, 15e3];

/** A sound effect by name, or by name with an argument (e.g. which tag). */
export type SfxDetail = string | { name: string; arg?: number };

declare global {
  interface WindowEventMap {
    /** Plays a sound effect: `dispatchEvent(new CustomEvent("sfx", { detail }))`. */
    sfx: CustomEvent<SfxDetail>;
  }
}

export interface SoundOptions {
  /** The on/off toggle; its `span` shows the state. */
  button?: HTMLElement | null;
}

/** What drives the sound each frame. */
export interface SoundFrame {
  scrollV?: number;
  sceneF?: number;
  fly?: number;
  speed?: number;
  seam?: number;
  crack?: number;
  shatter?: number;
  awake?: number;
  footer?: number;
  modal?: boolean;
  flash?: number;
}

/** The audio graph, built on the first gesture. */
interface SoundGraph {
  master: GainNode;
  tone: BiquadFilterNode;
  el: HTMLAudioElement;
  songF: BiquadFilterNode;
  songG: GainNode;
  peak: BiquadFilterNode;
  send: GainNode;
  airF: BiquadFilterNode;
  airG: GainNode;
  seamF: BiquadFilterNode;
  seamG: GainNode;
  rumbleF: BiquadFilterNode;
  rumbleG: GainNode;
  stressF: BiquadFilterNode;
  stressG: GainNode;
  flutterG: GainNode;
  subG: GainNode;
  bus: GainNode;
  noiseSrc: () => AudioBufferSourceNode;
}

interface Tone {
  type?: OscillatorType;
  a?: number;
  d?: number;
  peak?: number;
  to?: number | null;
  at?: number;
}

interface Sweep {
  from?: number;
  to?: number;
  back?: number;
  a?: number;
  d?: number;
  peak?: number;
  q?: number;
}

interface Sparkle {
  n?: number;
  dur?: number;
  fMin?: number;
  fMax?: number;
  peak?: number;
  at?: number;
}

interface LegacyWindow {
  webkitAudioContext: typeof AudioContext;
}

/** The page's sound: music through a filter that follows the story, noise beds and one-shot effects. */
export function createSound({ button: e }: SoundOptions = {}) {
  let t: AudioContext | null = null,
    n: SoundGraph | null = null,
    r = readSoundPref() !== `off`,
    i = false,
    a = true,
    o = {
      seam: true,
      lift: true,
      eyes: true,
      door: true,
    },
    s: Record<string, number> = {},
    c = 0;
  function l() {
    t = new (window.AudioContext || (window as typeof window & LegacyWindow).webkitAudioContext)();
    let e = t.createGain();
    e.gain.value = 0;
    let r = t.createBiquadFilter();
    r.type = `lowpass`;
    r.frequency.value = 2e4;
    r.Q.value = 0.3;
    let i = t.createDynamicsCompressor();
    i.threshold.value = -20;
    i.knee.value = 24;
    i.ratio.value = 3;
    i.attack.value = 0.05;
    i.release.value = 0.4;
    e.connect(r).connect(i).connect(t.destination);
    let a = t.createConvolver();
    a.buffer = createReverbImpulse(t, 4.2, 2.6);
    let o = t.createGain();
    o.gain.value = 0.55;
    a.connect(o).connect(e);
    let s = t.createGain();
    s.gain.value = 0.7;
    s.connect(e);
    let c = t.createGain();
    c.connect(s);
    c.connect(a);
    let l = 0,
      u = new Audio(SONG_URLS[0]);
    u.preload = `auto`;
    u.crossOrigin = `anonymous`;
    u.addEventListener(`ended`, () => {
      l = (l + 1) % SONG_URLS.length;
      u.src = SONG_URLS[l];
      u.play().catch(() => {});
    });
    let d = t.createBiquadFilter();
    d.type = `lowpass`;
    d.frequency.value = MUSIC_FILTER_FREQS[0];
    d.Q.value = 0.9;
    let f = t.createGain();
    f.gain.value = 0.8;
    let p = t.createGain();
    p.gain.value = 0.12;
    let m = t.createBiquadFilter();
    m.type = `peaking`;
    m.frequency.value = 900;
    m.Q.value = 1.6;
    m.gain.value = 0;
    t.createMediaElementSource(u).connect(d).connect(m).connect(f);
    f.connect(e);
    f.connect(p).connect(a);
    let h = t.createBuffer(1, t.sampleRate * 3, t.sampleRate),
      g = h.getChannelData(0),
      _ = 0,
      v = 0,
      y = 0;
    for (let e = 0; e < g.length; e++) {
      let t = Math.random() * 2 - 1;
      _ = 0.997 * _ + t * 0.029;
      v = 0.985 * v + t * 0.032;
      y = 0.95 * y + t * 0.048;
      g[e] = (_ + v + y + t * 0.02) * 0.9;
    }
    let b = () => {
        let e = t!.createBufferSource();
        return ((e.buffer = h), (e.loop = true), e.start(0, Math.random() * 2.5), e);
      },
      x = t.createBiquadFilter();
    x.type = `lowpass`;
    x.frequency.value = 300;
    x.Q.value = 0.9;
    let S = t.createGain();
    S.gain.value = 0;
    b().connect(x).connect(S).connect(c);
    let C = t.createBiquadFilter();
    C.type = `bandpass`;
    C.frequency.value = 400;
    C.Q.value = 0.8;
    let w = t.createGain();
    w.gain.value = 0;
    b().connect(C).connect(w).connect(c);
    let T = t.createBiquadFilter();
    T.type = `lowpass`;
    T.frequency.value = 120;
    T.Q.value = 0.7;
    let E = t.createGain();
    E.gain.value = 0;
    b().connect(T).connect(E).connect(c);
    let D = t.createBiquadFilter();
    D.type = `bandpass`;
    D.frequency.value = 2600;
    D.Q.value = 1.2;
    let O = t.createGain();
    O.gain.value = 0;
    let k = t.createOscillator();
    k.frequency.value = 5.3;
    let A = t.createGain();
    A.gain.value = 0;
    k.connect(A).connect(O.gain);
    k.start();
    b().connect(D).connect(O).connect(c);
    let j = t.createGain();
    j.gain.value = 0;
    let M = t.createOscillator();
    M.type = `sine`;
    M.frequency.value = 41.2;
    M.connect(j).connect(c);
    M.start();
    n = {
      master: e,
      tone: r,
      el: u,
      songF: d,
      songG: f,
      peak: m,
      send: p,
      airF: x,
      airG: S,
      seamF: C,
      seamG: w,
      rumbleF: T,
      rumbleG: E,
      stressF: D,
      stressG: O,
      flutterG: A,
      subG: j,
      bus: c,
      noiseSrc: b,
    };
  }
  function u() {
    if (!t) return;
    let e = t.currentTime,
      r = t.createOscillator();
    r.type = `sine`;
    r.frequency.setValueAtTime(78, e);
    r.frequency.exponentialRampToValueAtTime(36, e + 1.6);
    let i = t.createGain();
    i.gain.setValueAtTime(1e-4, e);
    i.gain.exponentialRampToValueAtTime(0.3, e + 0.04);
    i.gain.exponentialRampToValueAtTime(1e-4, e + 2.2);
    r.connect(i).connect(n!.bus);
    r.start(e);
    r.stop(e + 2.3);
    h({
      from: 260,
      to: 1700,
      back: 380,
      a: 0.5,
      d: 2.2,
      peak: 0.12,
      q: 0.8,
    });
    d({
      n: 46,
      dur: 2.4,
      fMin: 2600,
      fMax: 8200,
      peak: 0.05,
      at: 0.05,
    });
  }
  function d({
    n: e = 30,
    dur: r = 1.5,
    fMin: i = 2500,
    fMax: a = 8e3,
    peak: o = 0.04,
    at: s = 0,
  }: Sparkle = {}) {
    let c = t!.currentTime + s;
    for (let s = 0; s < e; s++) {
      let e = Math.random() ** 1.8,
        s = c + e * r,
        l = n!.noiseSrc(),
        u = t!.createBiquadFilter();
      u.type = `bandpass`;
      u.Q.value = 9;
      u.frequency.value = i * (a / i) ** +Math.random();
      let d = t!.createGain(),
        f = 0.012 + Math.random() * 0.05;
      p(d, s, 0.002, o * (1 - e * 0.8) * (0.4 + Math.random() * 0.6), f);
      l.connect(u).connect(d).connect(n!.bus);
      l.stop(s + f + 0.05);
    }
  }
  function f(e: number) {
    let r = t!.currentTime,
      i = n!.noiseSrc(),
      a = t!.createBiquadFilter();
    a.type = `bandpass`;
    a.Q.value = 4 + Math.random() * 6;
    a.frequency.value = 1400 * 4 ** Math.random();
    let o = t!.createGain(),
      s = 0.008 + Math.random() * 0.03;
    p(o, r, 0.001, (0.012 + Math.random() * 0.04) * e, s);
    i.connect(a).connect(o).connect(n!.bus);
    i.stop(r + s + 0.05);
    Math.random() < 0.18 &&
      m(160 + Math.random() * 90, {
        a: 0.002,
        d: 0.12,
        peak: 0.03 * e,
        to: 70,
      });
  }
  let p = (e: GainNode, t: number, n: number, r: number, i: number) => {
    e.gain.setValueAtTime(1e-4, t);
    e.gain.exponentialRampToValueAtTime(r, t + n);
    e.gain.exponentialRampToValueAtTime(1e-4, t + n + i);
  };
  function m(
    e: number,
    { type: r = `sine`, a: i = 0.005, d: a = 0.25, peak: o = 0.08, to: s = null, at: c = 0 }: Tone = {},
  ) {
    let l = t!.currentTime + c,
      u = t!.createOscillator();
    u.type = r;
    u.frequency.setValueAtTime(e, l);
    s && u.frequency.exponentialRampToValueAtTime(s, l + i + a);
    let d = t!.createGain();
    p(d, l, i, o, a);
    u.connect(d).connect(n!.bus);
    u.start(l);
    u.stop(l + i + a + 0.05);
  }
  function h({
    from: e = 300,
    to: r = 2400,
    back: i = 400,
    a = 0.35,
    d: o = 0.9,
    peak: s = 0.2,
    q: c = 1.4,
  }: Sweep = {}) {
    let l = t!.currentTime,
      u = n!.noiseSrc(),
      d = t!.createBiquadFilter();
    d.type = `bandpass`;
    d.Q.value = c;
    d.frequency.setValueAtTime(e, l);
    d.frequency.exponentialRampToValueAtTime(r, l + a);
    d.frequency.exponentialRampToValueAtTime(i, l + a + o);
    let f = t!.createGain();
    p(f, l, a, s, o);
    u.connect(d).connect(f).connect(n!.bus);
    u.stop(l + a + o + 0.1);
  }
  let g: Record<string, (arg?: number) => void> = {
    tag: (e = 0) => {
      let t = [880, 988, 1175, 1319, 1568][e % 5];
      m(t, {
        d: 0.35,
        peak: 0.05,
      });
      m(t * 2, {
        d: 0.12,
        peak: 0.015,
      });
    },
    card: () =>
      m(1320, {
        type: `triangle`,
        d: 0.09,
        peak: 0.03,
      }),
    open: () => {
      m(420, {
        d: 0.35,
        peak: 0.07,
        to: 840,
      });
      h({
        from: 500,
        to: 3e3,
        back: 900,
        a: 0.12,
        d: 0.35,
        peak: 0.07,
      });
    },
    close: () => {
      m(760, {
        d: 0.3,
        peak: 0.05,
        to: 380,
      });
      h({
        from: 2600,
        to: 700,
        back: 300,
        a: 0.08,
        d: 0.3,
        peak: 0.05,
      });
    },
    seam: () =>
      h({
        from: 220,
        to: 2600,
        back: 260,
        a: 0.45,
        d: 1.1,
        peak: 0.16,
        q: 0.9,
      }),
    eyes: () => {
      m(38, {
        a: 0.5,
        d: 1.6,
        peak: 0.16,
        to: 55,
      });
      h({
        from: 180,
        to: 2600,
        back: 900,
        a: 1.1,
        d: 0.9,
        peak: 0.1,
        q: 2.2,
      });
      [110, 164.8, 220].forEach((e, t) =>
        m(e, {
          type: `triangle`,
          a: 0.45,
          d: 1.8,
          peak: 0.022 - t * 0.004,
          at: 0.5 + t * 0.05,
        }),
      );
    },
    release: () => {
      m(48, {
        a: 0.01,
        d: 2,
        peak: 0.34,
        to: 28,
      });
      m(96, {
        type: `triangle`,
        a: 0.01,
        d: 0.7,
        peak: 0.07,
        to: 48,
      });
      h({
        from: 2400,
        to: 600,
        back: 140,
        a: 0.04,
        d: 1.8,
        peak: 0.2,
        q: 0.7,
      });
      d({
        n: 26,
        dur: 1.4,
        fMin: 3e3,
        fMax: 9e3,
        peak: 0.03,
        at: 0.04,
      });
    },
    hover: () =>
      m(2100, {
        type: `sine`,
        d: 0.05,
        peak: 0.012,
      }),
    click: () => {
      m(900, {
        d: 0.08,
        peak: 0.03,
        to: 600,
      });
    },
    title: () => {
      m(523.3, {
        a: 0.02,
        d: 1.1,
        peak: 0.025,
      });
      m(784, {
        a: 0.02,
        d: 1.3,
        peak: 0.018,
        at: 0.09,
      });
    },
    door: () => {
      m(55, {
        a: 0.02,
        d: 1.6,
        peak: 0.3,
        to: 30,
      });
      h({
        from: 3e3,
        to: 400,
        back: 120,
        a: 0.2,
        d: 1.5,
        peak: 0.16,
        q: 0.8,
      });
    },
    aura: (e = 1) => {
      m(92, {
        a: 0.03,
        d: 0.9,
        peak: 0.06 * e,
        to: 58,
      });
      m(184, {
        type: `triangle`,
        a: 0.02,
        d: 0.45,
        peak: 0.012 * e,
        to: 116,
      });
      h({
        from: 720,
        to: 260,
        back: 140,
        a: 0.06,
        d: 0.8,
        peak: 0.045 * e,
        q: 1.1,
      });
    },
    lift: () => {
      m(70, {
        a: 0.01,
        d: 0.6,
        peak: 0.25,
        to: 36,
      });
      h({
        from: 150,
        to: 1800,
        back: 500,
        a: 0.7,
        d: 1.4,
        peak: 0.18,
      });
    },
  };
  function _(e: string, n?: number) {
    if (!t || !i || !g[e]) return;
    let r = performance.now();
    r - (s[e] || 0) < 60 || ((s[e] = r), g[e](n));
  }
  addEventListener(`sfx`, (e) => {
    let d = e.detail;
    typeof d === `string` ? _(d) : _(d.name, d.arg);
  });
  let v: Element | null = null;
  addEventListener(`pointerover`, (e) => {
    let r = e.target as Element,
      t = r.closest && r.closest(`a, button, .wl, .wm-thumb`);
    t && t !== v && _(`hover`);
    v = t;
  });
  addEventListener(
    `click`,
    (e) => {
      let t = e.target as Element;
      t.closest && t.closest(`a, button`) && _(`click`);
    },
    true,
  );
  function y() {
    r &&
      (t || l(),
      t!.state === `suspended` && t!.resume(),
      (i = true),
      n!.el.play().catch(() => {}),
      n!.master.gain.setTargetAtTime(0.9, t!.currentTime, 1.6),
      S());
  }
  function b() {
    t &&
      (n!.master.gain.setTargetAtTime(0, t.currentTime, 0.25),
      setTimeout(() => {
        i || n!.el.pause();
      }, 900),
      (i = false),
      S());
  }
  function x() {
    r = !r || !i;
    writeSoundPref(r ? `on` : `off`);
    r ? y() : b();
  }
  function S() {
    if (!e) return;
    let t = i && r;
    e.setAttribute(`aria-pressed`, String(t));
    e.classList.toggle(`on`, t);
    let n = e.querySelector(`span`);
    n && (n.textContent = t ? `on` : `off`);
  }
  let C = (t: Event) => {
    (e && e.contains(t.target as Node | null)) ||
      (!i && r && y(), i && (removeEventListener(`pointerdown`, C), removeEventListener(`keydown`, C)));
  };
  addEventListener(`pointerdown`, C);
  addEventListener(`keydown`, C);
  e &&
    e.addEventListener(`click`, (e) => {
      e.stopPropagation();
      x();
    });
  document.addEventListener(`visibilitychange`, () => {
    t && (document.hidden ? (t.suspend(), n!.el.pause()) : i && (t.resume(), n!.el.play().catch(() => {})));
  });
  S();
  function w({
    scrollV: e = 0,
    sceneF: r = 0,
    fly: s = 0,
    speed: l = 0,
    seam: d = 0,
    crack: p = 0,
    shatter: m = 0,
    awake: h = 0,
    footer: g = 0,
    modal: v = false,
    flash: y = 0,
  }: SoundFrame) {
    if (!t || !i) return;
    let b = t.currentTime,
      x = MUSIC_FILTER_FREQS.length - 1,
      S = Math.floor(Math.max(0, Math.min(x, r))),
      C = Math.min(x, S + 1),
      w = Math.max(0, Math.min(1, r - S)),
      T = Math.exp(Math.log(MUSIC_FILTER_FREQS[S]) * (1 - w) + Math.log(MUSIC_FILTER_FREQS[C]) * w),
      E = Math.max(0, Math.min(1, p)) * (1 - Math.min(1, m * 1.4));
    T *= 1 - E * 0.55;
    T *= 1 + Math.min(1, m) * (1 - h) * 1.5;
    T *= 1 + s * 0.25;
    T *= 1 - Math.min(1, Math.max(0, (l - 25) / 90)) * 0.55 * (1 - s);
    let D = Math.min(1, e * 1.6);
    T *= 1 - D * 0.6;
    n!.send.gain.setTargetAtTime(0.12 + D * 0.9, b, 0.15);
    n!.peak.gain.setTargetAtTime(D * 9, b, 0.12);
    n!.peak.frequency.setTargetAtTime(500 + D * 2200, b, 0.15);
    T *= 1 - Math.min(1, d) * 0.88;
    let O = v ? 0.3 : 1;
    v && (T = Math.min(T, 420));
    T = Math.min(T, 2e4 - g * 19300);
    n!.songF.frequency.setTargetAtTime(Math.max(120, Math.min(19e3, T)), b, 0.18);
    n!.songF.Q.value = 0.9 + d * 3;
    n!.songG.gain.setTargetAtTime(0.8 * O * (1 - g * 0.3), b, 0.4);
    let k = Math.min(1, l / 60);
    n!.airG.gain.setTargetAtTime((s * 0.13 + k * 0.09) * O, b, 0.35);
    n!.airF.frequency.setTargetAtTime(260 + s * 240 + k * 900, b, 0.3);
    n!.seamG.gain.setTargetAtTime(d * 0.3 * O, b, 0.12);
    n!.seamF.frequency.setTargetAtTime(280 + d * 1300, b, 0.12);
    let A = Math.max(0, Math.min(1, p)) * (1 - Math.min(1, m * 1.6));
    n!.rumbleG.gain.setTargetAtTime(A * 0.22 * O, b, 0.5);
    n!.rumbleF.frequency.setTargetAtTime(90 + A * 260, b, 0.5);
    n!.stressG.gain.setTargetAtTime(A * A * 0.012 * O, b, 0.4);
    n!.flutterG.gain.setTargetAtTime(A * A * 0.008 * O, b, 0.4);
    n!.stressF.frequency.setTargetAtTime(1800 + A * 1800, b, 0.6);
    let j = Math.min(0.1, Math.max(0, b - c));
    c = b;
    A > 0.04 && Math.random() < (1.5 + 16 * A * A) * j && f(O * (0.5 + A));
    n!.subG.gain.setTargetAtTime(h * (1 - s) * 0.04 * O, b, 0.6);
    m > 0.02 && a && ((a = false), u());
    d > 0.7 && o.seam ? ((o.seam = false), _(`seam`)) : d < 0.3 && (o.seam = true);
    y > 0.4 && o.door ? ((o.door = false), _(`door`)) : y < 0.1 && (o.door = true);
    h > 0.55 && o.eyes ? ((o.eyes = false), _(`eyes`)) : h < 0.3 && (o.eyes = true);
    s > 0.05 && s < 0.9 && o.lift ? ((o.lift = false), _(`lift`)) : s <= 0.001 && (o.lift = true);
    m <= 0.001 && (a = true);
  }
  function T(e: boolean) {
    r = e;
    writeSoundPref(r ? `on` : `off`);
    r ? y() : S();
  }
  return {
    update: w,
    toggle: x,
    sfx: _,
    enter: T,
    get on() {
      return i && r;
    },
  };
}
function createReverbImpulse(e: AudioContext, t: number, n: number) {
  let r = Math.floor(e.sampleRate * t),
    i = e.createBuffer(2, r, e.sampleRate);
  for (let e = 0; e < 2; e++) {
    let t = i.getChannelData(e);
    for (let e = 0; e < r; e++) t[e] = (Math.random() * 2 - 1) * (1 - e / r) ** n;
  }
  return i;
}
function readSoundPref() {
  try {
    return localStorage.getItem(`ot-sound`);
  } catch {
    return null;
  }
}
function writeSoundPref(e: string) {
  try {
    localStorage.setItem(`ot-sound`, e);
  } catch {}
}

/** The handle `createSound` returns: `update` each frame, `toggle`, `sfx`, `enter` and `on`. */
export type Sound = ReturnType<typeof createSound>;
