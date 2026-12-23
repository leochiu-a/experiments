// Sculpts the pilgrim's head, hair, hood, hands and feet as signed distance functions and writes
// them as one quantised mesh file, public/models/pilgrim.bin (read by src/engine/models.ts).
//   node scripts/sculpt.mjs            write the meshes
//   node scripts/sculpt.mjs preview <out> [name…]    only ray-march them to <out>/<name>.pgm
// Units: the head is 0.24 tall and faces +z; everything is y-up.
import fs from "node:fs";
import { MeshoptSimplifier } from "meshoptimizer";

await MeshoptSimplifier.ready;

// --- vectors and primitives -------------------------------------------------------------------
const len = Math.hypot;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const sphere = (p, c, r) => len(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
const ellipsoid = (p, c, r) => {
  const [x, y, z] = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
  const k0 = len(x / r[0], y / r[1], z / r[2]);
  const k1 = len(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
/** A capsule whose radius runs from ra to rb. */
const cone = (p, a, b, ra, rb) => {
  const [bx, by, bz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const [px, py, pz] = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  return len(px - bx * t, py - by * t, pz - bz * t) - mix(ra, rb, t);
};
const chain = (p, pts, k) => {
  let d = 1e9;
  for (let i = 0; i < pts.length - 1; i++)
    d = smin(d, cone(p, pts[i], pts[i + 1], pts[i][3], pts[i + 1][3]), k);
  return d;
};
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
};
const smax = (a, b, k) => -smin(-a, -b, k);
const rot = (p, axis, a) => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const [x, y, z] = p;
  if (axis === "x") return [x, y * c - z * s, y * s + z * c];
  if (axis === "y") return [x * c + z * s, y, -x * s + z * c];
  return [x * c - y * s, x * s + y * c, z];
};
const noise = (x, y, z) =>
  Math.sin(x * 1.7 + 1.3) * Math.sin(y * 2.1 + 0.7) * Math.sin(z * 1.9 + 2.1) +
  0.5 * Math.sin(x * 3.9 + z * 2.3) * Math.sin(y * 4.3 + 0.4);

// --- head -------------------------------------------------------------------------------------
function face(p0) {
  const p = [Math.abs(p0[0]), p0[1], p0[2]];
  let d = ellipsoid(p, [0, 0.032, -0.012], [0.074, 0.09, 0.093]);
  d = smin(d, cone(p, [0, -0.02, 0.036], [0, -0.084, 0.058], 0.056, 0.031), 0.04);
  d = smin(d, ellipsoid(p, [0.043, -0.058, 0.012], [0.019, 0.026, 0.034]), 0.04); // jaw corner
  d = smin(d, ellipsoid(p, [0, -0.098, 0.077], [0.021, 0.015, 0.016]), 0.018); // chin
  d = smin(d, cone(p, [0, 0.03, 0.082], [0.05, 0.03, 0.057], 0.011, 0.01), 0.018); // brow
  d = smin(d, ellipsoid(p, [0.047, -0.014, 0.052], [0.017, 0.013, 0.024]), 0.02); // cheekbone
  d = smax(d, -ellipsoid(p, [0.05, -0.05, 0.075], [0.016, 0.026, 0.02]), 0.03); // hollow cheek
  d = smax(d, -ellipsoid(p, [0.031, 0.006, 0.096], [0.02, 0.013, 0.02]), 0.012); // eye socket
  d = smin(
    d,
    chain(
      p,
      [
        [0, 0.034, 0.084, 0.008],
        [0, 0.004, 0.0975, 0.008],
        [0, -0.019, 0.1105, 0.0088],
      ],
      0.006,
    ),
    0.012,
  );
  d = smin(d, sphere(p, [0.0105, -0.024, 0.098], 0.0082), 0.008); // nostril wing
  d = smax(d, -sphere(p, [0.0065, -0.032, 0.102], 0.0042), 0.004);
  d = smin(d, ellipsoid(p, [0, -0.053, 0.087], [0.029, 0.022, 0.0155]), 0.018); // muzzle
  d = smin(d, cone(p, [0, -0.049, 0.1015], [0.022, -0.054, 0.088], 0.0055, 0.003), 0.005);
  d = smin(d, cone(p, [0, -0.063, 0.0995], [0.018, -0.06, 0.088], 0.007, 0.003), 0.005);
  d = smax(d, -cone(p, [0, -0.056, 0.11], [0.025, -0.0575, 0.09], 0.0022, 0.0015), 0.003);
  const eye = sphere(p, [0.031, 0.006, 0.071], 0.0155);
  let lids = Math.max(sphere(p, [0.031, 0.006, 0.071], 0.0178), -(p[1] - 0.006 - 0.0045) * 0.9);
  lids = Math.min(lids, Math.max(sphere(p, [0.031, 0.006, 0.071], 0.0172), p[1] - 0.006 + 0.0065));
  d = smin(d, lids, 0.006);
  d = Math.min(d, eye);
  // ear
  const q = rot([p[0] - 0.073, p[1] + 0.004, p[2] + 0.006], "y", -0.35);
  let ear = ellipsoid(q, [0, 0, 0], [0.008, 0.031, 0.019]);
  ear = smax(ear, -ellipsoid(q, [0.008, 0.003, 0.002], [0.007, 0.02, 0.011]), 0.005);
  d = smin(d, ear, 0.008);
  // neck, with the two cords that show in profile
  d = smin(d, cone(p, [0, -0.07, -0.022], [0, -0.24, -0.04], 0.05, 0.056), 0.03);
  d = smin(d, cone(p, [0.05, -0.05, -0.02], [0.014, -0.2, 0.012], 0.01, 0.012), 0.016);
  d = smin(d, sphere(p, [0, -0.135, 0.026], 0.01), 0.018);
  return d;
}

const locks = (p, list, k = 0.02) => {
  let d = 1e9;
  for (const l of list) d = smin(d, chain(p, l, 0.01), k);
  return d;
};
// Grooves along a lock, so the ink finds strands to draw.
const strands = (p, amp, f = 260) =>
  amp * Math.sin(Math.atan2(p[0], p[2] + 0.02) * 26 + p[1] * f * 0.06) * 0.5;

const scalp = (p) => {
  let d = ellipsoid(p, [0, 0.038, -0.018], [0.086, 0.099, 0.104]);
  // Open at the face: a hairline from the temples over the forehead.
  d = smax(d, -ellipsoid(p, [0, -0.035, 0.11], [0.072, 0.118, 0.105]), 0.012);
  return smax(d, -(p[1] + 0.06), 0.03);
};
function hairCalm(p0) {
  const p = [Math.abs(p0[0]), p0[1], p0[2]];
  let d = scalp(p);
  const fall = locks(p, [
    [
      [0.02, 0.05, -0.1, 0.03],
      [0.026, -0.1, -0.098, 0.034],
      [0.024, -0.26, -0.085, 0.018],
    ],
    [
      [0.06, 0.03, -0.075, 0.03],
      [0.068, -0.1, -0.075, 0.032],
      [0.064, -0.28, -0.062, 0.014],
    ],
    [
      [0.078, 0.02, -0.035, 0.022],
      [0.086, -0.09, -0.032, 0.026],
      [0.082, -0.25, -0.012, 0.01],
    ],
    [
      [0.074, 0.06, 0.02, 0.012],
      [0.088, -0.03, 0.008, 0.014],
      [0.084, -0.17, 0.022, 0.006],
    ],
  ]);
  d = smin(d, fall, 0.03);
  // Keep the face clear.
  d = smax(d, -ellipsoid(p, [0, -0.05, 0.1], [0.071, 0.16, 0.1]), 0.01);
  return (d + strands(p, 0.006)) * 0.8;
}
function hairWind(p) {
  let d = scalp([Math.abs(p[0]), p[1], p[2]]);
  const w = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 8;
    const y = 0.075 - a * 0.13;
    const wob = Math.sin(i * 2.4) * 0.025;
    w.push([
      [0.055, y, -0.05 + Math.sin(i * 1.7) * 0.03, 0.02],
      [0.13 + 0.02 * Math.sin(i * 3.1), y - 0.012 + wob * 0.6, -0.07 + wob, 0.013],
      [0.215 + 0.045 * Math.sin(i * 5.3), y - 0.05 + wob * 1.7, -0.06 - wob, 0.0075],
      [0.3 + 0.07 * Math.sin(i * 4.1), y - 0.045 + wob * 2.6, -0.075, 0.0025],
    ]);
  }
  d = smin(d, locks(p, w, 0.012), 0.03);
  d = smin(
    d,
    locks(p, [
      [
        [0, 0, -0.095, 0.03],
        [0.02, -0.08, -0.09, 0.03],
        [0.07, -0.15, -0.075, 0.008],
      ],
    ]),
    0.03,
  );
  return (d + strands(p, 0.004)) * 0.75;
}
/** Hair streaming straight up, for the figure that has let go of the floor. */
function hairRise(p) {
  let d = scalp([Math.abs(p[0]), p[1], p[2]]);
  const w = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const [x, z] = [Math.cos(a) * 0.05, Math.sin(a) * 0.05 - 0.02];
    w.push([
      [x, 0.08, z, 0.035],
      [x * 0.75 + 0.02, 0.19, z * 0.7 - 0.02, 0.026],
      [x * 0.6 - 0.02 + Math.sin(i * 2) * 0.012, 0.29, z * 0.6, 0.015],
      [x * 0.5 + 0.035, 0.36 + Math.sin(i * 3) * 0.04, z * 0.5 - 0.02, 0.003],
    ]);
  }
  d = smin(d, locks(p, w, 0.015), 0.03);
  return (d + strands(p, 0.006)) * 0.75;
}
function hood(p) {
  const bend = [p[0], p[1], p[2]];
  let d = ellipsoid(bend, [0, 0.04, -0.03], [0.118, 0.135, 0.14]);
  d = smin(d, cone(bend, [0, 0.12, -0.05], [0, 0.135, -0.16], 0.065, 0.02), 0.07); // the peak
  d = smin(d, cone(bend, [0, -0.02, -0.03], [0, -0.17, -0.05], 0.115, 0.135), 0.08);
  d += 0.004 * Math.sin(p[1] * 60 + p[2] * 40) * smoothstep(0.02, -0.12, p[1]);
  const inner = d + 0.012;
  const open = ellipsoid(p, [0, -0.012, 0.135], [0.08, 0.125, 0.15]);
  d = smax(d, -inner, 0.004);
  d = smax(d, -open, 0.012);
  return smax(d, -(p[1] + 0.175), 0.01) * 0.85;
}

// --- hands ------------------------------------------------------------------------------------
// The hand points along -x from a wrist at the origin, palm down (-y), thumb toward +z.
function finger(p, root, lengths, radii, pitch, yaw) {
  let [x, y, z] = root;
  let a = 0;
  let d = 1e9;
  const tip = [];
  for (let i = 0; i < 3; i++) {
    a += pitch[i];
    const c = Math.cos(a) * lengths[i];
    const q = [x - c * Math.cos(yaw), y + Math.sin(a) * lengths[i], z + c * Math.sin(yaw)];
    d = smin(d, cone(p, [x, y, z], q, radii[i], radii[i + 1]), 0.004);
    d = smin(d, sphere(p, [x, y, z], radii[i] * 1.09), 0.005); // knuckle
    [x, y, z] = q;
    tip.splice(0, 3, x, y, z);
  }
  // The nail: a flat cut on the back of the last joint.
  const up = [Math.sin(a), Math.cos(a)];
  const h = (p[0] - tip[0]) * up[0] + (p[1] - tip[1]) * up[1];
  const near = len(p[0] - tip[0] - 0.003, p[1] - tip[1], p[2] - tip[2]);
  if (near < 0.013) d = smax(d, h - radii[3] * 0.8, 0.0015);
  return d;
}
const palm = (p, arm = 0.3) => {
  let d = ellipsoid(p, [-0.05, 0, 0], [0.055, 0.017, 0.044]);
  d = smin(d, cone(p, [-0.03, -0.002, -0.022], [-0.092, 0.002, -0.031], 0.015, 0.012), 0.012);
  d = smin(d, cone(p, [-0.03, 0, 0.018], [-0.098, 0.004, 0.024], 0.016, 0.013), 0.012);
  d = smin(d, ellipsoid(p, [-0.036, -0.01, 0.03], [0.036, 0.016, 0.019]), 0.016); // ball of the thumb
  for (const z of [-0.026, -0.008, 0.01, 0.026]) {
    d = smin(d, cone(p, [-0.03, 0.014, z * 0.5], [-0.09, 0.012, z], 0.0028, 0.0035), 0.007); // tendons
  }
  d = smin(d, cone(p, [0.0, 0, 0], [0.05, 0.004, 0], 0.024, 0.026), 0.022);
  d = smin(d, cone(p, [0.05, 0.004, 0], [arm, 0.012, 0], 0.027, 0.045), 0.03);
  return smin(d, sphere(p, [0.012, 0.014, -0.02], 0.009), 0.012); // wrist bone
};
function handReach(p0) {
  const p = rot(p0, "x", 0.25);
  let d = palm(p, 0.34);
  const f = [
    [
      [-0.098, 0.005, 0.027],
      [0.046, 0.03, 0.023],
      [0.0098, 0.0088, 0.0078, 0.006],
      [0.12, -0.1, -0.16],
      0.07,
    ],
    [[-0.103, 0.006, 0.008], [0.05, 0.033, 0.024], [0.01, 0.009, 0.008, 0.006], [-0.2, -0.38, -0.3], 0.01],
    [
      [-0.1, 0.004, -0.011],
      [0.046, 0.031, 0.023],
      [0.0095, 0.0086, 0.0076, 0.0058],
      [-0.42, -0.5, -0.38],
      -0.05,
    ],
    [
      [-0.09, 0.001, -0.029],
      [0.037, 0.024, 0.02],
      [0.0085, 0.0076, 0.0068, 0.005],
      [-0.6, -0.55, -0.4],
      -0.12,
    ],
  ];
  for (const a of f) d = smin(d, finger(p, ...a), 0.006);
  d = smin(
    d,
    finger(
      p,
      [-0.03, -0.008, 0.038],
      [0.04, 0.033, 0.026],
      [0.014, 0.0108, 0.0098, 0.007],
      [-0.32, -0.12, 0.22],
      0.5,
    ),
    0.012,
  );
  return d;
}
/** Fingers wrapped round an upright cylinder of radius 0.036 standing at (-0.075, *, 0.0) below the palm. */
function handGrip(p) {
  let d = palm(p, 0.3);
  const curl = (root, l, r, yaw, k) => finger(p, root, l, r, [-0.35 * k, -1.05 * k, -0.95 * k], yaw);
  d = smin(
    d,
    curl([-0.097, 0.004, 0.028], [0.044, 0.032, 0.024], [0.0102, 0.0095, 0.0085, 0.0065], 0.12, 1),
    0.006,
  );
  d = smin(
    d,
    curl([-0.103, 0.005, 0.009], [0.047, 0.035, 0.025], [0.0105, 0.0098, 0.0088, 0.0068], 0.03, 1.02),
    0.006,
  );
  d = smin(
    d,
    curl([-0.1, 0.003, -0.011], [0.044, 0.033, 0.024], [0.01, 0.0093, 0.0084, 0.0064], -0.04, 1.06),
    0.006,
  );
  d = smin(
    d,
    curl([-0.09, 0.0, -0.029], [0.036, 0.026, 0.02], [0.009, 0.0082, 0.0074, 0.0056], -0.12, 1.1),
    0.006,
  );
  d = smin(
    d,
    finger(
      p,
      [-0.026, -0.012, 0.034],
      [0.042, 0.034, 0.026],
      [0.015, 0.012, 0.0105, 0.008],
      [-0.75, -0.35, -0.2],
      0.42,
    ),
    0.012,
  );
  return d;
}
// The foot points along +z, sole at y = 0, ankle over the origin.
function foot(p) {
  let d = cone(p, [0, 0.075, -0.005], [0, 0.26, -0.015], 0.034, 0.042);
  d = smin(d, ellipsoid(p, [0, 0.026, -0.035], [0.028, 0.03, 0.036]), 0.035); // heel
  d = smin(d, cone(p, [0, 0.055, 0.0], [0.004, 0.024, 0.115], 0.036, 0.024), 0.04);
  d = smin(d, ellipsoid(p, [-0.004, 0.018, 0.125], [0.042, 0.018, 0.038]), 0.03); // ball
  d = smin(d, sphere(p, [0.03, 0.08, -0.008], 0.013), 0.02); // ankle bones
  d = smin(d, sphere(p, [-0.03, 0.088, -0.004], 0.013), 0.02);
  const toes = [
    [0.026, 0.0125, 0.052],
    [0.006, 0.0095, 0.052],
    [-0.01, 0.0088, 0.046],
    [-0.024, 0.008, 0.038],
    [-0.036, 0.0075, 0.028],
  ];
  for (const [x, r, l] of toes) {
    const t = cone(p, [x * 0.9, 0.02, 0.135], [x * 1.12, r * 1.15, 0.135 + l * 0.75], r, r * 0.92);
    d = smin(d, smin(t, sphere(p, [x * 1.14, r, 0.135 + l * 0.85], r * 1.02), 0.004), 0.007);
  }
  for (const x of [-0.02, -0.007, 0.007, 0.021])
    d = smin(d, cone(p, [x * 0.4, 0.062, 0.03], [x, 0.036, 0.13], 0.003, 0.004), 0.01);
  return smax(d, -(p[1] + 0.001), 0.006);
}
/** A broken stone: a ball cut by planes, then chipped. */
const stone = (seed) => {
  const r = (n) => {
    const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const planes = Array.from({ length: 13 }, (_, i) => {
    const z = r(i) * 2 - 1;
    const a = r(i + 40) * Math.PI * 2;
    const s = Math.sqrt(1 - z * z);
    return [Math.cos(a) * s, z, Math.sin(a) * s, 0.055 + r(i + 80) * 0.035];
  });
  return (p) => {
    const q = [p[0], p[1] * 1.45, p[2] * 1.15];
    let d = len(...q) - 0.1;
    for (const [x, y, z, h] of planes) d = smax(d, q[0] * x + q[1] * y + q[2] * z - h, 0.006);
    return (d + 0.0025 * noise(p[0] * 55 + seed, p[1] * 55, p[2] * 55)) * 0.62;
  };
};

// --- naive surface nets -----------------------------------------------------------------------
function polygonize(f, min, max, step) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / step) + 1);
  const [nx, ny, nz] = n;
  const grid = new Float32Array(nx * ny * nz).fill(1);
  const at = (x, y, z) => x + nx * (y + ny * z);
  // Coarse blocks far from the surface are skipped.
  const B = 6;
  for (let bz = 0; bz < nz; bz += B)
    for (let by = 0; by < ny; by += B)
      for (let bx = 0; bx < nx; bx += B) {
        const c = f([
          min[0] + (bx + B / 2) * step,
          min[1] + (by + B / 2) * step,
          min[2] + (bz + B / 2) * step,
        ]);
        const far = Math.abs(c) > B * step * 1.35;
        for (let z = bz; z < Math.min(nz, bz + B); z++)
          for (let y = by; y < Math.min(ny, by + B); y++)
            for (let x = bx; x < Math.min(nx, bx + B); x++)
              grid[at(x, y, z)] = far ? c : f([min[0] + x * step, min[1] + y * step, min[2] + z * step]);
      }
  const index = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [];
  const tris = [];
  const corner = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const edges = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        const o = at(x, y, z);
        let mask = 0;
        for (let i = 0; i < 8; i++) if (grid[o + corner[i]] < 0) mask |= 1 << i;
        if (mask === 0 || mask === 255) continue;
        const s = [0, 0, 0];
        let count = 0;
        for (const [a, b] of edges) {
          const [ga, gb] = [grid[o + corner[a]], grid[o + corner[b]]];
          if (ga < 0 === gb < 0) continue;
          const t = ga / (ga - gb);
          for (let k = 0; k < 3; k++) s[k] += mix((a >> k) & 1, (b >> k) & 1, t);
          count++;
        }
        index[o] = pos.length / 3;
        pos.push(
          min[0] + (x + s[0] / count) * step,
          min[1] + (y + s[1] / count) * step,
          min[2] + (z + s[2] / count) * step,
        );
      }
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) tris.push(a, c, b, b, c, d);
    else tris.push(a, b, c, b, d, c);
  };
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const o = at(x, y, z);
        const inside = grid[o] < 0;
        const [dx, dy, dz] = [1, nx, nx * ny];
        if (inside !== grid[o + dx] < 0)
          quad(index[o - dy - dz], index[o - dz], index[o - dy], index[o], !inside);
        if (inside !== grid[o + dy] < 0)
          quad(index[o - dx - dz], index[o - dx], index[o - dz], index[o], !inside);
        if (inside !== grid[o + dz] < 0)
          quad(index[o - dx - dy], index[o - dy], index[o - dx], index[o], !inside);
      }
  const nor = [];
  const ao = [];
  const e = step * 0.5;
  for (let i = 0; i < pos.length; i += 3) {
    const p = [pos[i], pos[i + 1], pos[i + 2]];
    const g = [0, 1, 2].map((k) => {
      const a = [...p];
      const b = [...p];
      a[k] += e;
      b[k] -= e;
      return f(a) - f(b);
    });
    const l = len(...g) || 1;
    const u = g.map((v) => v / l);
    nor.push(...u);
    let occ = 0;
    for (const h of [0.008, 0.02, 0.04]) occ += clamp(1 - f(p.map((v, k) => v + u[k] * h)) / h, 0, 1) / 3;
    ao.push(occ);
  }
  return { pos, nor, ao, tris };
}

const MODELS = {
  head: [face, [-0.1, -0.24, -0.13], [0.1, 0.14, 0.14], 0.0027],
  hairCalm: [hairCalm, [-0.14, -0.33, -0.16], [0.14, 0.16, 0.1], 0.004],
  hairWind: [hairWind, [-0.12, -0.2, -0.17], [0.42, 0.16, 0.1], 0.0036],
  hairRise: [hairRise, [-0.13, -0.08, -0.15], [0.14, 0.44, 0.1], 0.004],
  hood: [hood, [-0.18, -0.2, -0.22], [0.18, 0.22, 0.17], 0.0045],
  handReach: [handReach, [-0.24, -0.12, -0.07], [0.34, 0.07, 0.11], 0.0023],
  handGrip: [handGrip, [-0.18, -0.12, -0.07], [0.3, 0.07, 0.11], 0.0024],
  foot: [foot, [-0.07, -0.01, -0.09], [0.07, 0.26, 0.21], 0.0033],
  stone0: [stone(1), [-0.12, -0.12, -0.12], [0.12, 0.12, 0.12], 0.006],
  stone1: [stone(4), [-0.12, -0.12, -0.12], [0.12, 0.12, 0.12], 0.006],
  stone2: [stone(9), [-0.12, -0.12, -0.12], [0.12, 0.12, 0.12], 0.006],
};

if (process.argv[2] === "preview") {
  const [, , , out, ...only] = process.argv;
  const S = 300;
  for (const [name, [f, a, b]] of Object.entries(MODELS)) {
    if (only.length && !only.includes(name)) continue;
    const mid = a.map((v, i) => (v + b[i]) / 2);
    const half = Math.max(...a.map((v, i) => b[i] - v)) / 2;
    const views = [
      (x, y, z) => [x, y, z],
      (x, y, z) => [-z, y, x],
      (x, y, z) => [z * 0.6 + x * 0.8, y, z * 0.8 - x * 0.6],
      (x, y, z) => [x, z, -y],
    ];
    const buf = Buffer.alloc(S * S * views.length, 245);
    views.forEach((view, v) => {
      for (let j = 0; j < S; j++)
        for (let i = 0; i < S; i++) {
          const [x, y] = [((i / S) * 2 - 1) * half, (1 - (j / S) * 2) * half];
          const pt = (z) => view(x, y, z).map((c, k) => c + mid[k]);
          let z = half * 1.4;
          let d = 1;
          for (let s = 0; s < 90 && z > -half * 1.4; s++) {
            d = f(pt(z));
            if (d < 0.0004) break;
            z -= d * 0.8;
          }
          if (d >= 0.0004) continue;
          const e = 0.0008;
          const g = [
            f(view(x + e, y, z).map((c, k) => c + mid[k])) - d,
            f(view(x, y + e, z).map((c, k) => c + mid[k])) - d,
            f(view(x, y, z + e).map((c, k) => c + mid[k])) - d,
          ];
          const l = len(...g) || 1;
          buf[(j * views.length + v) * S + i] = clamp(
            30 + 190 * Math.max(0, (g[0] * -0.55 + g[1] * 0.5 + g[2] * 0.65) / l),
            0,
            255,
          );
        }
    });
    fs.writeFileSync(
      `${out}/${name}.pgm`,
      Buffer.concat([Buffer.from(`P5 ${S * views.length} ${S} 255\n`), buf]),
    );
  }
  process.exit();
}

/** Drops triangles the shading does not need: the normals still come from the full field. */
function simplify({ pos, nor, ao, tris }, error) {
  const vertices = new Float32Array(pos);
  const [kept] = MeshoptSimplifier.simplifyWithAttributes(
    new Uint32Array(tris),
    vertices,
    3,
    new Float32Array(nor),
    3,
    [0.4, 0.4, 0.4],
    null,
    900,
    error,
    ["LockBorder"],
  );
  const map = new Map();
  const out = { pos: [], nor: [], ao: [], tris: [] };
  for (const v of kept) {
    if (!map.has(v)) {
      map.set(v, map.size);
      out.pos.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]);
      out.nor.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]);
      out.ao.push(ao[v]);
    }
    out.tris.push(map.get(v));
  }
  return out;
}

const header = {};
const chunks = [];
let offset = 0;
const push = (typed) => {
  const b = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
  const pad = (4 - (b.length % 4)) % 4;
  chunks.push(b, Buffer.alloc(pad));
  const start = offset;
  offset += b.length + pad;
  return start;
};
for (const [name, [f, a, b, step]] of Object.entries(MODELS)) {
  const { pos, nor, ao, tris } = simplify(polygonize(f, a, b, step), 0.0007);
  const count = pos.length / 3;
  const scale = Math.max(...a.map((v, i) => Math.max(Math.abs(v), Math.abs(b[i]))));
  const P = new Int16Array(count * 4);
  const N = new Int8Array(count * 4);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 3; k++) {
      P[i * 4 + k] = Math.max(-32767, Math.min(32767, Math.round((pos[i * 3 + k] / scale) * 32767)));
      N[i * 4 + k] = Math.round(nor[i * 3 + k] * 127);
    }
    N[i * 4 + 3] = Math.round(ao[i] * 127);
  }
  if (count > 65535) throw new Error(`${name}: ${count} vertices`);
  header[name] = {
    count,
    scale,
    tris: tris.length,
    position: push(P),
    normal: push(N),
    index: push(new Uint16Array(tris)),
  };
  console.log(name, count, tris.length / 3);
}
fs.mkdirSync(new URL("../public/models/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../public/models/pilgrim.bin", import.meta.url), Buffer.concat(chunks));
fs.writeFileSync(
  new URL("../src/engine/pilgrim.json", import.meta.url),
  JSON.stringify(header, null, 2) + "\n",
);
console.log((offset / 1024).toFixed(0), "KB");
