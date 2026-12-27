// The shape of the island, written down once as functions. The ground, the sea, the grass, the physics and the map all
// read the same baked field, so nothing can disagree about where the shore is.
import { createNoise2D } from "simplex-noise";
import {
  CatmullRomCurve3,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  RGBAFormat,
  Vector3,
} from "three";
import { LOOP, ROAD_HALF, WORLD } from "@/lib/places";

type Circle = [x: number, z: number, r: number];
type Lane = [ax: number, az: number, bx: number, bz: number, r: number];

const SEA_BED = 2.6;
export const SEA_LEVEL = -0.5;

const LAND: Circle[] = [
  [0, 2, 20],
  [37, -13, 19],
  [44, 15, 16],
  [64, 18, 13],
  [-4, 46, 20],
  [-25, 46, 15],
  [18, 47, 15],
  [41, 46, 14],
  [-36, -20, 21],
  [-64, 40, 8],
  [76, -34, 7],
  [70, 58, 6],
];
const BRIDGES: Lane[] = [
  [0, 0, 36, -12, 9],
  [0, 4, 44, 16, 9],
  [0, 4, -4, 44, 9],
  [0, 0, -36, -12, 10],
  [52, 18, 43, 44, 6],
];
/** Where the ground is kept clear of grass. */
const PATHS: Lane[] = [
  [0, 0, 32, -4, 3.2],
  [0, 0, 20, 13, 3.2],
  [18, 14, 66, 17, 4.6],
  [0, 0, -4, 38, 3.6],
  [-28, 46, 21, 46, 7.6],
  [0, 0, -30, -8, 3.6],
  [-42, -12, -28, -12, 8],
  [54, 18, 42, 42, 3],
  [38, 46, 43, 46, 8],
  [-2, 4, 2, 4, 8],
  [33, -6, 41, -6, 7],
];

const noise = createNoise2D(() => 0.42);
const lane = (x: number, z: number, [ax, az, bx, bz, r]: Lane) => {
  const [dx, dz] = [bx - ax, bz - az];
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return r - Math.hypot(x - ax - dx * t, z - az - dz * t);
};
/** Rounds the corner where two shapes meet. */
const join = (a: number, b: number, k = 5) => {
  const h = Math.max(0, k - Math.abs(a - b)) / k;
  return Math.max(a, b) + (h * h * k) / 4;
};
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const loop = new CatmullRomCurve3(
  LOOP.map(([x, z]) => new Vector3(x, 0, z)),
  true,
  "centripetal",
);
const SAMPLES = 160;
const road = loop.getSpacedPoints(SAMPLES);
const toRoad = (x: number, z: number) => {
  let best = Infinity;
  for (let i = 0; i < SAMPLES; i += 1) {
    const [a, b] = [road[i]!, road[i + 1]!];
    const [dx, dz] = [b.x - a.x, b.z - a.z];
    const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
    const [ex, ez] = [x - a.x - dx * t, z - a.z - dz * t];
    best = Math.min(best, ex * ex + ez * ez);
  }
  return Math.sqrt(best);
};

const SIZE = 384;
const CHANNELS = 3;
/** Shore distance (land positive), grass 0..1, distance from the middle of the road. */
const field = new Float32Array(SIZE * SIZE * CHANNELS);
let baked = false;

function bake() {
  if (baked) return;
  for (let j = 0; j < SIZE; j += 1)
    for (let i = 0; i < SIZE; i += 1) {
      const x = ((i + 0.5) / SIZE - 0.5) * WORLD;
      const z = ((j + 0.5) / SIZE - 0.5) * WORLD;
      const far = toRoad(x, z);
      let land = 11.5 - far;
      for (const [cx, cz, r] of LAND) land = join(land, r - Math.hypot(x - cx, z - cz));
      for (const b of BRIDGES) land = join(land, lane(x, z, b));
      land += noise(x * 0.045, z * 0.045) * 2.2 + noise(x * 0.13, z * 0.13) * 0.6;
      let path = ROAD_HALF + 0.9 - far;
      for (const p of PATHS) path = Math.max(path, lane(x, z, p) + noise(x * 0.12, z * 0.12) * 1.3);
      const at = (j * SIZE + i) * CHANNELS;
      field[at] = land;
      field[at + 1] = smooth(0, 1.6, Math.min(land - 1.5, -path));
      field[at + 2] = far;
    }
  baked = true;
}

function read(x: number, z: number, channel: number) {
  // Whoever asks first: the ground of the physics is built before the picture for the shaders.
  bake();
  const u = Math.min(SIZE - 1.001, Math.max(0, (x / WORLD + 0.5) * SIZE - 0.5));
  const v = Math.min(SIZE - 1.001, Math.max(0, (z / WORLD + 0.5) * SIZE - 0.5));
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const at = (a: number, b: number) => field[(b * SIZE + a) * CHANNELS + channel]!;
  const top = at(i, j) + (at(i + 1, j) - at(i, j)) * (u - i);
  const low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * (u - i);
  return top + (low - top) * (v - j);
}
export const shoreAt = (x: number, z: number) => read(x, z, 0);
export const grassAt = (x: number, z: number) => read(x, z, 1);
export const roadAt = (x: number, z: number) => read(x, z, 2);
export const heightAt = (x: number, z: number) => -SEA_BED * (1 - smooth(-9, 1, shoreAt(x, z)));

/** The field as a texture for the shaders. Half floats: eight bits show as steps in the foam. */
export function landTexture() {
  bake();
  const data = new Uint16Array(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    for (let c = 0; c < CHANNELS; c += 1) data[i * 4 + c] = DataUtils.toHalfFloat(field[i * CHANNELS + c]!);
    data[i * 4 + 3] = DataUtils.toHalfFloat(1);
  }
  const texture = new DataTexture(data, SIZE, SIZE, RGBAFormat, HalfFloatType);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
