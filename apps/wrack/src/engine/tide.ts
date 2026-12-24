// The tide table. Scroll is `v`, in windows; everything the page shows follows from what this returns for it, so any
// moment can be opened with one scrollTo and runs both ways.

export type Moment = {
  /** Where still water meets the beach, and the top of the window on it. In stretches from the top of the beach. */
  line: number;
  cam: number;
  /** 0–1: how far the letters are from the first sentence to the last. */
  swap: number;
  /** 0–1: silt in the water while they move. */
  silt: number;
  /** 0–1: the chair on its way out. */
  taken: number;
  turn: "high" | "falling" | "low" | "rising" | "end";
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** Stretches of beach, each one window tall. */
export const STRETCHES = 6;
const HIGH = -0.42;
const LOW = STRETCHES - 0.14;
/** Where the water stands over the window on the way home. */
const OVER = 0.25;
const EBB = 1.4;
const WALK = 0.85;

type Phase = {
  length: number;
  at: (t: number, rest: number) => Partial<Moment> & Pick<Moment, "line" | "cam">;
};

const phases: Phase[] = [
  { length: 0.15, at: (t) => ({ line: mix(HIGH, HIGH + 0.05, t), cam: 0, turn: "high" }) },
];
for (let n = 0; n < STRETCHES; n++) {
  const last = n === STRETCHES - 1;
  const from = n ? n + 0.05 : HIGH + 0.05;
  const to = last ? LOW - 0.03 : n + 0.99;
  phases.push({ length: n ? EBB : EBB + 0.4, at: (t) => ({ line: mix(from, to, t), cam: n }) });
  if (!last)
    phases.push({
      length: WALK,
      at: (t) => ({ line: n + mix(0.99, 1.05, t), cam: n + smooth(clamp(t * 1.25 - 0.25)) }),
    });
}
phases.push(
  { length: 0.9, at: (t) => ({ line: mix(LOW - 0.03, LOW, smooth(t)), cam: STRETCHES - 1, turn: "low" }) },
  {
    length: 0.95,
    at: (t) => ({
      line: mix(LOW, STRETCHES - 1 - OVER, t * mix(0.4, 1, t)),
      cam: STRETCHES - 1,
      turn: "rising",
      taken: span(t, 0.35, 1),
    }),
  },
  {
    length: 2,
    at: (t) => {
      const cam = (STRETCHES - 1) * (1 - smooth(t));
      return { line: cam - OVER, cam, turn: "rising", taken: 1 };
    },
  },
  {
    length: 1.3,
    at: (t) => ({
      line: -OVER,
      cam: 0,
      turn: "rising",
      swap: t,
      silt: Math.sin(Math.PI * t) ** 0.7,
      taken: 1,
    }),
  },
  {
    length: 1.2,
    at: (t, rest) => ({ line: mix(-OVER, rest, 1 - (1 - t) ** 1.6), cam: 0, turn: "end", swap: 1, taken: 1 }),
  },
  { length: 0.3, at: (_, rest) => ({ line: rest, cam: 0, turn: "end", swap: 1, taken: 1 }) },
);

const starts: number[] = [];
export const LENGTH = phases.reduce((sum, phase) => (starts.push(sum), sum + phase.length), 0);

/** `rest` is where the last wave leaves the line at the end: engine/layout.ts measures it from the letters. */
export function tideAt(v: number, rest: number): Moment {
  let n = phases.length - 1;
  while (n > 0 && v < starts[n]!) n--;
  const phase = phases[n]!;
  return {
    swap: 0,
    silt: 0,
    taken: 0,
    turn: "falling",
    ...phase.at(clamp((v - starts[n]!) / phase.length), rest),
  };
}

export { LOW };
