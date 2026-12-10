// A camera that flies along keyframes as a scroll or timeline value goes 0 → 1, through a
// Catmull-Rom spline (smooth through every key). Works for raw WebGL (feed lookAt/perspective)
// and three.js (copy into camera).
//
// Design keys in screen units: with fov θ and viewport height h, the distance at which a plane of
// height h exactly fills the screen is facing = (h / 2) / tan(θ / 2). The first and last keys at
// `facing` make the 3D scene start and end pixel-identical to the flat DOM page it replaces.
//
// Holds: duplicating a key does NOT hold the camera still. Catmull-Rom between two equal keys still
// drifts toward the next key by 0.5·(P1 − P3)·t²(1 − t). To hold, clamp the parameter instead:
// cameraAlong(keys, held(p, 0.04, 0.96)) stays exactly on the first key for p ≤ 0.04 and on the last
// for p ≥ 0.96. Swap DOM ↔ canvas inside those ranges (e.g. at 0.02 / 0.98), never at p = 0 or 1:
// sub-pixel layout means scroll progress may stop at 0.9993 and never reach 1.

export type Vec3 = [number, number, number];
export type CameraKey = { at: number; eye: Vec3; target: Vec3; fov: number; roll: number };
export type CameraPose = Omit<CameraKey, "at">;

export const degrees = (value: number) => (value * Math.PI) / 180;

/** Distance at which a plane `height` tall fills a viewport of that height at vertical fov (radians). */
export const facingDistance = (height: number, fov: number) => height / 2 / Math.tan(fov / 2);

/** Maps p so the path holds on its first key for p ≤ start and on its last key for p ≥ end. */
export const held = (p: number, start: number, end: number) => Math.min(1, Math.max(0, (p - start) / (end - start)));

const catmullRom = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);

/** The pose at `at` (0–1) along `keys`, which must be sorted by `at` and span 0 to 1. */
export function cameraAlong(keys: CameraKey[], at: number): CameraPose {
  let index = keys.findIndex((key, i) => i < keys.length - 1 && at <= keys[i + 1].at);
  if (index < 0) index = keys.length - 2;
  const k0 = keys[Math.max(0, index - 1)];
  const k1 = keys[index];
  const k2 = keys[index + 1];
  const k3 = keys[Math.min(keys.length - 1, index + 2)];
  const t = Math.min(1, Math.max(0, (at - k1.at) / (k2.at - k1.at)));
  const vec = (pick: (key: CameraKey) => Vec3) =>
    [0, 1, 2].map((axis) => catmullRom(pick(k0)[axis], pick(k1)[axis], pick(k2)[axis], pick(k3)[axis], t)) as Vec3;
  return {
    eye: vec((key) => key.eye),
    target: vec((key) => key.target),
    fov: catmullRom(k0.fov, k1.fov, k2.fov, k3.fov, t),
    roll: catmullRom(k0.roll, k1.roll, k2.roll, k3.roll, t),
  };
}
