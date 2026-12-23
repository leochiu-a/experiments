import * as THREE from "three";

// Two small tiling textures, made once in code: the engraver's lines and a cloud noise.

const hash = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Value noise that repeats every `period` cells. */
function tiling(x: number, y: number, period: number, seed: number) {
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [smooth(x - ix), smooth(y - iy)];
  const at = (a: number, b: number) =>
    hash((((ix + a) % period) + period) % period, ((((iy + b) % period) + period) % period) + seed);
  const top = at(0, 0) + (at(1, 0) - at(0, 0)) * fx;
  const low = at(0, 1) + (at(1, 1) - at(0, 1)) * fx;
  return top + (low - top) * fy;
}
const fbm = (x: number, y: number, period: number, seed: number, octaves: number) => {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * tiling(x * 2 ** i, y * 2 ** i, period * 2 ** i, seed + i * 17);
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
};

function texture(size: number, value: (u: number, v: number) => number, mipmaps = true) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = Math.round(255 * Math.min(1, Math.max(0, value(x / size, y / size))));
      data.set([v, v, v, 255], (y * size + x) * 4);
    }
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = mipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  map.generateMipmaps = mipmaps;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

/** How many lines cross one tile of the line texture. */
export const LINES = 16;

/** Vertical hand-cut lines, as a height: threshold it and the lines swell or break up. */
export const makeLines = () =>
  texture(512, (u, v) => {
    const warp = (tiling(u * 8, v * 7, 8, 5) - 0.5) * 1.1 + (tiling(u * 16, v * 22, 16, 9) - 0.5) * 0.35;
    const x = u * LINES + warp;
    const ridge = Math.abs((x - Math.floor(x)) * 2 - 1);
    const breaks =
      (tiling(u * LINES, v * 9, LINES, 21) - 0.5) * 0.45 + (tiling(u * 64, v * 64, 64, 33) - 0.5) * 0.22;
    return ridge * 0.86 + 0.07 + breaks;
  });

export const makeNoise = () => texture(256, (u, v) => (fbm(u * 6, v * 6, 6, 41, 5) - 0.5) * 1.7 + 0.5);
