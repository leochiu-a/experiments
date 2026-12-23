export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before `a`, 1 after `b`, smooth in between. */
export const ramp = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Move towards a value at a rate that does not depend on the frame rate. */
export const damp = (from: number, to: number, rate: number, dt: number) =>
  to + (from - to) * Math.exp(-rate * dt);

/** Numbers placed along 0..1, read as one smooth line through all of them. */
export function track(keys: [number, ...number[]][], p: number): number[] {
  const n = keys.length;
  if (p <= keys[0][0]) return keys[0].slice(1);
  if (p >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0;
  while (p > keys[i + 1][0]) i++;
  const [a, b, c, d] = [keys[Math.max(0, i - 1)], keys[i], keys[i + 1], keys[Math.min(n - 1, i + 2)]];
  const span = c[0] - b[0];
  const t = (p - b[0]) / span;
  const [t2, t3] = [t * t, t * t * t];
  return b.slice(1).map((_, k) => {
    const j = k + 1;
    const m0 = a === b ? 0 : ((c[j] - a[j]) / (c[0] - a[0])) * span;
    const m1 = c === d ? 0 : ((d[j] - b[j]) / (d[0] - b[0])) * span;
    return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[j] + (t3 - t2) * m1;
  });
}

/** Steady random numbers, so the scenes are built the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
