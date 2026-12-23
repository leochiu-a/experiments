// Sculpts one open right hand as a distance field, binds it to a finger skeleton and writes it as a
// quantised skinned mesh: public/models/hand.bin and src/engine/hand.json (read by engine/hand.ts).
//   node scripts/hand.mjs
// Units: the palm is 1 tall. Wrist at the origin, fingers up (+y), palm facing +z, thumb at +x.
import fs from "node:fs";
import { MeshoptSimplifier } from "meshoptimizer";

await MeshoptSimplifier.ready;

const len = Math.hypot;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
};
const smax = (a, b, k) => -smin(-a, -b, k);
const ellipsoid = (p, c, r) => {
  const [x, y, z] = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
  const k0 = len(x / r[0], y / r[1], z / r[2]);
  const k1 = len(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2);
  return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
/** Distance to a tapered capsule, and how far along it the nearest point is. */
const cone = (p, a, b, ra, rb) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = clamp((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 0, 1);
  return [len(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - mix(ra, rb, t), t];
};

// Joints of each finger from the knuckle to the tip, and the radius there.
const FINGERS = [
  // thumb
  {
    j: [
      [0.25, 0.2, 0.08],
      [0.5, 0.52, 0.16],
      [0.7, 0.83, 0.18],
      [0.82, 1.08, 0.17],
    ],
    r: [0.16, 0.128, 0.114, 0.084],
  },
  {
    j: [
      [0.31, 0.98, 0.0],
      [0.375, 1.42, 0.02],
      [0.41, 1.7, 0.025],
      [0.425, 1.9, 0.02],
    ],
    r: [0.112, 0.1, 0.09, 0.068],
  },
  {
    j: [
      [0.105, 1.04, -0.01],
      [0.115, 1.53, 0.01],
      [0.12, 1.84, 0.02],
      [0.125, 2.06, 0.015],
    ],
    r: [0.114, 0.102, 0.092, 0.07],
  },
  {
    j: [
      [-0.1, 1.0, -0.005],
      [-0.135, 1.45, 0.015],
      [-0.155, 1.75, 0.02],
      [-0.165, 1.96, 0.015],
    ],
    r: [0.108, 0.095, 0.086, 0.066],
  },
  {
    j: [
      [-0.285, 0.9, 0.015],
      [-0.365, 1.24, 0.03],
      [-0.41, 1.45, 0.035],
      [-0.44, 1.63, 0.03],
    ],
    r: [0.097, 0.083, 0.075, 0.058],
  },
];

function finger(p, { j, r }, thumb) {
  let d = 1e9;
  for (let i = 0; i < 3; i++) {
    const [a, b] = [j[i], j[i + 1]];
    const c = cone(p, a, b, r[i], r[i + 1]);
    d = smin(d, c[0], 0.02);
    // The pad on the palm side, and a little waist between the joints.
    const m = [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5), mix(a[2], b[2], 0.5)];
    const l = len(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const pad = i === 2 ? 0.05 : 0.035;
    if (!thumb || i > 0)
      d = smin(
        d,
        ellipsoid(
          p,
          [m[0], m[1] + (i === 2 ? l * 0.12 : 0), m[2] + pad],
          [r[i] * 0.86, l * 0.52, r[i] * 0.74],
        ),
        0.07,
      );
    if (i > 0) {
      // The joint: wider, creased on the palm side, wrinkled on the back.
      d = smin(d, ellipsoid(p, [a[0], a[1], a[2] - 0.018], [r[i] * 1.04, r[i] * 1.3, r[i] * 0.97]), 0.05);
      const s = p[1] - a[1] - (thumb ? (p[0] - a[0]) * -0.6 : 0);
      const near = Math.exp(-(((p[0] - a[0]) / (r[i] * 1.6)) ** 2));
      const front = smooth(0.0, 0.06, p[2] - a[2]);
      const back = smooth(0.0, 0.05, a[2] - p[2]);
      d +=
        near * front * 0.0075 * (Math.exp(-((s / 0.013) ** 2)) + 0.5 * Math.exp(-(((s - 0.04) / 0.01) ** 2)));
      d += near * back * 0.003 * (0.5 + 0.5 * Math.cos(s * 150)) * Math.exp(-((s / 0.06) ** 2));
    }
  }
  // The nail: a plate set into the back of the last joint.
  const [a, b] = [j[2], j[3]];
  const u = [b[0] - a[0], b[1] - a[1]];
  const l = len(...u);
  const q = [p[0] - b[0], p[1] - b[1], p[2] - b[2]];
  const along = (q[0] * u[0] + q[1] * u[1]) / l;
  const across = (q[0] * u[1] - q[1] * u[0]) / l;
  const w = r[3] * (thumb ? 0.98 : 0.86);
  const plate = Math.max(
    Math.abs(across) - w * Math.sqrt(clamp(1 - ((along + 0.02) / 0.115) ** 4, 0, 1)),
    Math.abs(along + 0.02) - 0.1,
  );
  if (q[2] < 0) {
    d += 0.012 * Math.exp(-((plate / 0.009) ** 2));
    if (plate < 0) d = smax(d, -(q[2] + r[3] * 0.93 - across * across * 1.6), 0.012);
  }
  return d;
}

const LINES = [
  // heart, head and life lines on the palm: points in x, y
  [
    [-0.36, 0.72],
    [-0.12, 0.72],
    [0.08, 0.79],
    [0.2, 0.93],
  ],
  [
    [0.36, 0.72],
    [0.16, 0.68],
    [-0.08, 0.58],
    [-0.28, 0.45],
  ],
  [
    [0.37, 0.7],
    [0.16, 0.6],
    [0.04, 0.4],
    [0.03, 0.12],
  ],
];
const groove = (x, y) => {
  let g = 0;
  for (const l of LINES)
    for (let i = 0; i < 3; i++) {
      const [a, b] = [l[i], l[i + 1]];
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
      g = Math.max(
        g,
        Math.exp(
          -(
            (len(x - a[0] - dx * t, y - a[1] - dy * t) /
              (0.016 + 0.01 * Math.abs(Math.sin(x * 19 + y * 7)))) **
            2
          ),
        ),
      );
    }
  return g;
};

function palm(p) {
  let d = 1e9;
  const wrist = [
    [0.15, 0.02, 0],
    [0.05, 0, -0.01],
    [-0.05, 0, -0.01],
    [-0.14, 0.02, 0],
  ];
  FINGERS.slice(1).forEach((f, i) => {
    d = smin(d, cone(p, wrist[i], f.j[0], 0.15, 0.122 - i * 0.004)[0], 0.1);
  });
  d = smin(d, ellipsoid(p, [0.27, 0.36, 0.1], [0.17, 0.3, 0.14]), 0.12); // ball of the thumb
  d = smin(d, ellipsoid(p, [-0.24, 0.36, 0.08], [0.13, 0.33, 0.125]), 0.12); // heel
  d = smin(d, ellipsoid(p, [0.0, 0.88, 0.075], [0.36, 0.1, 0.085]), 0.09); // pads under the fingers
  d = smax(d, -ellipsoid(p, [0.01, 0.56, 0.3], [0.2, 0.3, 0.165]), 0.14); // hollow
  // Tendons and knuckles on the back.
  FINGERS.slice(1).forEach((f, i) => {
    d = smin(
      d,
      cone(p, [wrist[i][0] * 0.6, 0.15, -0.135], [f.j[0][0], f.j[0][1] - 0.05, -0.115], 0.014, 0.02)[0],
      0.05,
    );
    d = smin(d, ellipsoid(p, [f.j[0][0], f.j[0][1] - 0.01, -0.06], [0.085, 0.1, 0.075]), 0.06);
  });
  // The web between thumb and first finger.
  d = smin(d, cone(p, [0.33, 0.72, 0.05], [0.45, 0.55, 0.12], 0.05, 0.05)[0], 0.12);
  // Forearm: two bones at the wrist, muscle further down.
  d = smin(d, cone(p, [0.09, 0.05, 0], [0.11, -0.5, 0], 0.17, 0.18)[0], 0.12);
  d = smin(d, cone(p, [-0.09, 0.05, 0], [-0.11, -0.5, 0], 0.16, 0.18)[0], 0.12);
  d = smin(d, cone(p, [0.0, -0.4, 0], [0.0, -1.7, -0.03], 0.25, 0.42)[0], 0.25);
  d = smin(d, cone(p, [0.0, -1.7, -0.03], [0.0, -3.1, -0.03], 0.42, 0.45)[0], 0.25);
  d = smin(d, ellipsoid(p, [-0.17, -0.1, -0.12], [0.055, 0.07, 0.05]), 0.08); // wrist bone
  d = smin(d, cone(p, [0.03, -0.02, 0.15], [0.03, -0.7, 0.23], 0.018, 0.02)[0], 0.07); // tendons
  d = smin(d, cone(p, [0.09, -0.02, 0.145], [0.1, -0.7, 0.2], 0.014, 0.018)[0], 0.07);
  if (p[2] > 0) {
    d += 0.0075 * groove(p[0], p[1]) * smooth(0.02, 0.1, p[2]);
    const y = p[1] - p[0] * p[0] * 0.5;
    d +=
      0.0045 *
      Math.exp(-((p[0] / 0.14) ** 2)) *
      (Math.exp(-(((y + 0.0) / 0.012) ** 2)) + 0.6 * Math.exp(-(((y + 0.08) / 0.011) ** 2)));
  }
  return d;
}

const parts = (p) => [palm(p), ...FINGERS.map((f, i) => finger(p, f, i === 0))];
function hand(p) {
  const [body, ...f] = parts(p);
  // Fingers keep apart: each blends with the palm, not with its neighbours.
  let d = 1e9;
  f.forEach((v, i) => (d = Math.min(d, smin(body, v, i === 0 ? 0.13 : 0.075))));
  return d;
}

// Bones: 0 forearm, 1 hand, then three per finger.
function weights(p) {
  const w = new Map();
  const add = (b, v) => v > 0.002 && w.set(b, (w.get(b) ?? 0) + v);
  const forearm = smooth(0.16, -0.22, p[1]);
  const d = FINGERS.map(({ j, r }) =>
    Math.min(...[0, 1, 2].map((i) => cone(p, j[i], j[i + 1], r[i], r[i + 1])[0])),
  );
  const best = d.indexOf(Math.min(...d));
  const { j } = FINGERS[best];
  const thumb = best === 0;
  // How far p is past each joint, along the bone after it.
  const past = [0, 1, 2].map((i) => {
    const u = [0, 1, 2].map((k) => j[i + 1][k] - j[i][k]);
    const l = len(...u);
    return u.reduce((s, v, k) => s + v * (p[k] - j[i][k]), 0) / l;
  });
  const soft = thumb ? 0.16 : 0.09;
  let on = smooth(-soft, soft * (thumb ? 1.4 : 0.8), past[0]);
  if (thumb) on *= smooth(0.16, 0.02, d[0]);
  const second = on * smooth(-0.07, 0.07, past[1]);
  const third = second * smooth(-0.055, 0.055, past[2]);
  const b = 2 + best * 3;
  add(0, forearm);
  add(1, (1 - forearm) * (1 - on));
  add(b, (1 - forearm) * (on - second));
  add(b + 1, (1 - forearm) * (second - third));
  add(b + 2, (1 - forearm) * third);
  return [...w].sort((a, c) => c[1] - a[1]).slice(0, 4);
}

// --- naive surface nets
function polygonize(f, min, max, step) {
  const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / step) + 1);
  const grid = new Float32Array(nx * ny * nz).fill(1);
  const at = (x, y, z) => x + nx * (y + ny * z);
  const B = 6;
  for (let bz = 0; bz < nz; bz += B)
    for (let by = 0; by < ny; by += B)
      for (let bx = 0; bx < nx; bx += B) {
        const c = f([min[0] + (bx + 3) * step, min[1] + (by + 3) * step, min[2] + (bz + 3) * step]);
        const far = Math.abs(c) > B * step * 1.35;
        for (let z = bz; z < Math.min(nz, bz + B); z++)
          for (let y = by; y < Math.min(ny, by + B); y++)
            for (let x = bx; x < Math.min(nx, bx + B); x++)
              grid[at(x, y, z)] = far ? c : f([min[0] + x * step, min[1] + y * step, min[2] + z * step]);
      }
  const index = new Int32Array(nx * ny * nz).fill(-1);
  const [pos, tris] = [[], []];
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
  const [dx, dy, dz] = [1, nx, nx * ny];
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const o = at(x, y, z);
        const inside = grid[o] < 0;
        if (inside !== grid[o + dx] < 0)
          quad(index[o - dy - dz], index[o - dz], index[o - dy], index[o], !inside);
        if (inside !== grid[o + dy] < 0)
          quad(index[o - dx - dz], index[o - dx], index[o - dz], index[o], !inside);
        if (inside !== grid[o + dz] < 0)
          quad(index[o - dx - dy], index[o - dy], index[o - dx], index[o], !inside);
      }
  return { pos, tris };
}

const { pos, tris } = polygonize(hand, [-0.62, -3.0, -0.56], [1.0, 2.18, 0.5], 0.0165);
const nor = [];
const ao = [];
for (let i = 0; i < pos.length; i += 3) {
  const p = [pos[i], pos[i + 1], pos[i + 2]];
  const e = 0.006;
  const g = [0, 1, 2].map((k) => {
    const [a, b] = [[...p], [...p]];
    a[k] += e;
    b[k] -= e;
    return hand(a) - hand(b);
  });
  const l = len(...g) || 1;
  nor.push(g[0] / l, g[1] / l, g[2] / l);
  let occ = 0;
  for (const h of [0.03, 0.08, 0.16])
    occ += clamp(1 - hand(p.map((v, k) => v + (g[k] / l) * h)) / h, 0, 1) / 3;
  ao.push(occ);
}
const [kept] = MeshoptSimplifier.simplifyWithAttributes(
  new Uint32Array(tris),
  new Float32Array(pos),
  3,
  new Float32Array(nor),
  3,
  [0.5, 0.5, 0.5],
  null,
  54000,
  0.0012,
);
const map = new Map();
for (const v of kept) if (!map.has(v)) map.set(v, map.size);
const n = map.size;
const scale = 3.2;
const P = new Int16Array(n * 4);
const N = new Int8Array(n * 4);
const SI = new Uint8Array(n * 4);
const SW = new Uint8Array(n * 4);
for (const [v, i] of map) {
  for (let k = 0; k < 3; k++) {
    P[i * 4 + k] = clamp(Math.round((pos[v * 3 + k] / scale) * 32767), -32767, 32767);
    N[i * 4 + k] = Math.round(nor[v * 3 + k] * 127);
  }
  N[i * 4 + 3] = Math.round(ao[v] * 127);
  const w = weights(pos.slice(v * 3, v * 3 + 3));
  const sum = w.reduce((s, x) => s + x[1], 0);
  let left = 255;
  w.forEach(([b, x], k) => {
    const q = k === w.length - 1 ? left : Math.min(left, Math.round((x / sum) * 255));
    [SI[i * 4 + k], SW[i * 4 + k]] = [b, q];
    left -= q;
  });
}
if (n > 65535) throw new Error(`${n} vertices`);
const I = new Uint16Array(kept.length);
kept.forEach((v, i) => (I[i] = map.get(v)));
const chunks = [P, N, SI, SW, I].map((t) => Buffer.from(t.buffer, t.byteOffset, t.byteLength));
let offset = 0;
const [position, normal, bone, weight, index] = chunks.map((c) => {
  const o = offset;
  offset += c.length;
  return o;
});
fs.mkdirSync(new URL("../public/models/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../public/models/hand.bin", import.meta.url), Buffer.concat(chunks));
fs.writeFileSync(
  new URL("../src/engine/hand.json", import.meta.url),
  JSON.stringify(
    {
      count: n,
      scale,
      indices: I.length,
      position,
      normal,
      bone,
      weight,
      index,
      joints: FINGERS.map((f) => f.j),
    },
    null,
    2,
  ) + "\n",
);
console.log(n, "vertices", I.length / 3, "triangles", (offset / 1024).toFixed(0), "KB");
