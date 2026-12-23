// Small vector and quaternion maths for the stone (bundle 2212–2255, 9164–9196, 10321–10340).

export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, by: number): Vec3 => [a[0] * by, a[1] * by, a[2] * by];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const normalize = (a: Vec3): Vec3 => scale(a, 1 / (length(a) || 1));
export const mix = (a: Vec3, b: Vec3, by: number): Vec3 => [
  a[0] + (b[0] - a[0]) * by,
  a[1] + (b[1] - a[1]) * by,
  a[2] + (b[2] - a[2]) * by,
];
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

export const UNTURNED: Quat = [0, 0, 0, 1];

const normalizeQuat = (q: Quat): Quat => {
  const size = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / size, q[1] / size, q[2] / size, q[3] / size];
};

/** The turn that takes the x, y and z axes to `right`, `up` and `back`. */
export function turnFromAxes(right: Vec3, up: Vec3, back: Vec3): Quat {
  const [r0, r1, r2] = right;
  const [u0, u1, u2] = up;
  const [b0, b1, b2] = back;
  const trace = r0 + u1 + b2;
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    return normalizeQuat([(u2 - b1) / s, (b0 - r2) / s, (r1 - u0) / s, s / 4]);
  }
  if (r0 > u1 && r0 > b2) {
    const s = Math.sqrt(1 + r0 - u1 - b2) * 2;
    return normalizeQuat([s / 4, (u0 + r1) / s, (b0 + r2) / s, (u2 - b1) / s]);
  }
  if (u1 > b2) {
    const s = Math.sqrt(1 + u1 - r0 - b2) * 2;
    return normalizeQuat([(u0 + r1) / s, s / 4, (b1 + u2) / s, (b0 - r2) / s]);
  }
  const s = Math.sqrt(1 + b2 - r0 - u1) * 2;
  return normalizeQuat([(b0 + r2) / s, (b1 + u2) / s, s / 4, (r1 - u0) / s]);
}

/** Part of the way from one turn to another, the short way round. */
export function blendTurn(from: Quat, to: Quat, by: number): Quat {
  const sign = from[0] * to[0] + from[1] * to[1] + from[2] * to[2] + from[3] * to[3] < 0 ? -1 : 1;
  return normalizeQuat([
    from[0] + (to[0] * sign - from[0]) * by,
    from[1] + (to[1] * sign - from[1]) * by,
    from[2] + (to[2] * sign - from[2]) * by,
    from[3] + (to[3] * sign - from[3]) * by,
  ]);
}

/**
 * The camera: a view looking from `eye` to `target`, rolled by `roll`, through a lens of field
 * `fov` (radians) at `aspect`, as one column-major matrix (bundle `F`, 2222).
 */
export function viewMatrix(
  eye: Vec3,
  target: Vec3,
  roll: number,
  fov: number,
  aspect: number,
  near: number,
  far: number,
): Float32Array {
  const back = normalize(sub(eye, target));
  const side = normalize(cross([0, 1, 0], back));
  const top = cross(back, side);
  const right: Vec3 = [
    side[0] * Math.cos(roll) + top[0] * Math.sin(roll),
    side[1] * Math.cos(roll) + top[1] * Math.sin(roll),
    side[2] * Math.cos(roll) + top[2] * Math.sin(roll),
  ];
  const up = cross(back, right);
  const focal = 1 / Math.tan(fov / 2);
  const depth = (far + near) / (near - far);
  const shift = (2 * far * near) / (near - far);
  const rows = [
    right[0],
    up[0],
    back[0],
    right[1],
    up[1],
    back[1],
    right[2],
    up[2],
    back[2],
    -dot(right, eye),
    -dot(up, eye),
    -dot(back, eye),
  ];
  const matrix = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    const x = rows[column * 3];
    const y = rows[column * 3 + 1];
    const z = rows[column * 3 + 2];
    matrix[column * 4] = (focal / aspect) * x;
    matrix[column * 4 + 1] = focal * y;
    matrix[column * 4 + 2] = depth * z + (column === 3 ? shift : 0);
    matrix[column * 4 + 3] = -z;
  }
  return matrix;
}
