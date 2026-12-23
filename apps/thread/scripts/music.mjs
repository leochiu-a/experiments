// Renders the two music loops the sound module plays in turn (public/media/audio/thread-a.mp3 and
// thread-b.mp3), in place of the original's licensed songs. Pure synthesis, seeded, so a rerun gives
// the same files: a detuned pad through a slow filter, a sub bass on the roots, a soft kick, an
// arpeggio and air. Needs ffmpeg (with libmp3lame) on PATH.
//
//   node scripts/music.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "public/media/audio");
const RATE = 44100;
const TAU = Math.PI * 2;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One loop: chords (midi note lists, one per `barsPerChord` bars) at `bpm`, `bars` long. */
function render({ bpm, bars, barsPerChord, chords, seed, arp, kickFrom, hatFrom }) {
  const beat = 60 / bpm;
  const seconds = bars * 4 * beat;
  const n = Math.ceil(seconds * RATE);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rnd = random(seed);
  const chordAt = (t) => chords[Math.floor(t / (4 * beat * barsPerChord)) % chords.length];

  // Pad: three detuned saws per note, stereo spread, one-pole lowpass whose cutoff breathes.
  const voices = 3;
  const phase = new Float64Array(8 * voices).map(() => rnd());
  let lpL = 0,
    lpR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const chord = chordAt(t);
    let l = 0,
      r = 0;
    chord.forEach((note, k) => {
      for (let v = 0; v < voices; v++) {
        const j = k * voices + v;
        const f = midi(note) * (1 + (v - 1) * 0.004);
        phase[j] = (phase[j] + f / RATE) % 1;
        const s = phase[j] * 2 - 1;
        const pan = (v - 1) * 0.6;
        l += s * (1 - pan) * 0.5;
        r += s * (1 + pan) * 0.5;
      }
    });
    const cutoff = 420 + 380 * (0.5 + 0.5 * Math.sin((TAU * t) / (8 * beat * 4)));
    const a = 1 - Math.exp((-TAU * cutoff) / RATE);
    lpL += a * (l - lpL);
    lpR += a * (r - lpR);
    // the pad breathes with each chord (phases run on through changes, so they never click)
    const inChord = (t % (4 * beat * barsPerChord)) / (4 * beat * barsPerChord);
    const swell = 0.8 + 0.2 * Math.sin(Math.PI * inChord);
    L[i] += lpL * 0.055 * swell;
    R[i] += lpR * 0.055 * swell;
  }

  const add = (start, length, fn) => {
    const i0 = Math.floor(start * RATE);
    const i1 = Math.min(n, i0 + Math.floor(length * RATE));
    for (let i = i0; i < i1; i++) {
      const [l, r] = fn((i - i0) / RATE);
      L[i] += l;
      R[i] += r;
    }
  };

  // Sub bass on beats 1 and 3: the chord's root, two octaves down.
  for (let b = 0; b < bars * 4; b += 2) {
    const t0 = b * beat;
    const f = midi(chordAt(t0)[0] - 24);
    add(t0, beat * 1.9, (t) => {
      const env = Math.min(1, t / 0.02) * Math.exp(-t * 1.3);
      const s = Math.sin(TAU * f * t) * env * 0.22;
      return [s, s];
    });
  }
  // Soft kick on every beat once the loop has opened up.
  for (let b = kickFrom * 4; b < bars * 4; b++) {
    add(b * beat, 0.5, (t) => {
      const f = 46 + 90 * Math.exp(-t * 28);
      const s = Math.sin(TAU * f * t) * Math.exp(-t * 9) * 0.3;
      return [s, s];
    });
  }
  // Air: filtered noise on the off-beats.
  for (let b = hatFrom * 4; b < bars * 4; b++) {
    let hp = 0,
      prev = 0;
    const pan = rnd() * 0.6 - 0.3;
    add((b + 0.5) * beat, 0.09, (t) => {
      const x = rnd() * 2 - 1;
      hp = 0.82 * (hp + x - prev);
      prev = x;
      const s = hp * Math.exp(-t * 55) * 0.05;
      return [s * (1 - pan), s * (1 + pan)];
    });
  }
  // Arpeggio: the chord's notes an octave up, in eighths, a triangle pluck with a ping-pong echo.
  for (let e = arp.from * 8; e < bars * 8; e++) {
    if (rnd() < arp.rest) continue;
    const t0 = e * (beat / 2);
    const chord = chordAt(t0);
    const note = chord[arp.order[e % arp.order.length] % chord.length] + 12;
    const f = midi(note);
    for (const [delay, gl, gr] of [
      [0, 0.06, 0.06],
      [beat * 0.75, 0.035, 0],
      [beat * 1.5, 0, 0.022],
    ]) {
      add(t0 + delay, 0.6, (t) => {
        const p = (f * t) % 1;
        const tri = 4 * Math.abs(p - 0.5) - 1;
        const env = Math.min(1, t / 0.004) * Math.exp(-t * 7);
        return [tri * env * gl, tri * env * gr];
      });
    }
  }

  // Fade in and out so the next loop takes over without a click; then normalise.
  const fade = Math.floor(2 * RATE);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const g = Math.min(1, i / fade, (n - 1 - i) / fade);
    L[i] *= g;
    R[i] *= g;
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const pcm = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    pcm.writeInt16LE(Math.round((L[i] / peak) * 0.89 * 32767), i * 4);
    pcm.writeInt16LE(Math.round((R[i] / peak) * 0.89 * 32767), i * 4 + 2);
  }
  return pcm;
}

const D = 50,
  E = 52,
  F = 53,
  G = 55,
  A = 57,
  Bb = 58,
  C = 60;
const LOOPS = {
  // D minor, i – VI – III – VII
  "thread-a": {
    bpm: 84,
    bars: 32,
    barsPerChord: 2,
    seed: 7,
    chords: [
      [D, F, A, C],
      [Bb - 12, D, F, A],
      [F, A, C, C + 4],
      [C - 12, G, C, C + 2],
    ],
    arp: { from: 8, rest: 0.18, order: [0, 2, 1, 3, 2, 1] },
    kickFrom: 8,
    hatFrom: 16,
  },
  // D minor, i – iv – VI – V, slower and sparer
  "thread-b": {
    bpm: 76,
    bars: 28,
    barsPerChord: 2,
    seed: 19,
    chords: [
      [D, F, A, C],
      [G - 12, Bb - 12, D, F],
      [Bb - 12, D, F, A],
      [A - 12, C + 1 - 12, E, G],
    ],
    arp: { from: 4, rest: 0.35, order: [3, 1, 2, 0] },
    kickFrom: 12,
    hatFrom: 20,
  },
};

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [name, loop] of Object.entries(LOOPS)) {
  const raw = join(out, `${name}.raw`);
  writeFileSync(raw, render(loop));
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-f",
    "s16le",
    "-ar",
    String(RATE),
    "-ac",
    "2",
    "-i",
    raw,
    "-c:a",
    "libmp3lame",
    "-b:a",
    "128k",
    join(out, `${name}.mp3`),
  ]);
  rmSync(raw);
  console.log(name);
}
