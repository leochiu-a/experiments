import { Color, Vector3 } from "three";
import type { Vector3Tuple } from "three";

/** A world's look as written: colours as CSS strings, grading vectors as tuples. */
interface LookSource {
  skyTop: string;
  skyHorizon: string;
  skyBottom: string;
  skyMul: number;
  horizonY: number;
  skyK: number;
  nebA: string;
  nebB: string;
  nebAmt: number;
  skyFog: number;
  stars: number;
  fogColor: string;
  fogMul: number;
  fogDensity: number;
  fogFalloff: number;
  fogBase: number;
  fogNoise: number;
  glowMul: number;
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  env: number;
  exposure: number;
  contrast: number;
  saturation: number;
  lift: Vector3Tuple;
  gain: Vector3Tuple;
  tint: Vector3Tuple;
  bloom: number;
  threshold: number;
  knee: number;
  bloomRadius: number;
  streak: number;
  streakThreshold: number;
  streakTint: string;
  dirt: number;
  aperture: number;
  farMax: number;
  nearMax: number;
  maxRadius: number;
  ca: number;
  lens: number;
  fbm: number;
  grain: number;
  vignette: number;
  letterbox: number;
  dust: string;
  dustAmt: number;
  dustSize: number;
  chips: number;
  vapour: number;
  vapourScale: number;
  vapourRange: number;
  vapourAmb: number;
}
type LookKey = keyof LookSource;
type LookColorKey = { [K in LookKey]: LookSource[K] extends string ? K : never }[LookKey];
type LookVectorKey = { [K in LookKey]: LookSource[K] extends Vector3Tuple ? K : never }[LookKey];

/** A resolved look: colours as `Color`, grading vectors as `Vector3`, everything else a number. */
export type Look = {
  [K in LookKey]: K extends LookColorKey ? Color : K extends LookVectorKey ? Vector3 : number;
};

const DEFAULT_LOOK: LookSource = {
  skyTop: `#000000`,
  skyHorizon: `#000000`,
  skyBottom: `#000000`,
  skyMul: 1,
  horizonY: 0,
  skyK: 3,
  nebA: `#000000`,
  nebB: `#000000`,
  nebAmt: 0,
  skyFog: 0.3,
  stars: 0,
  fogColor: `#000000`,
  fogMul: 1,
  fogDensity: 0.01,
  fogFalloff: 0.05,
  fogBase: 0,
  fogNoise: 0.5,
  glowMul: 1,
  hemiSky: `#ffffff`,
  hemiGround: `#000000`,
  hemi: 0.3,
  env: 0.3,
  exposure: 1,
  contrast: 1.04,
  saturation: 1,
  lift: [0, 0, 0],
  gain: [1, 1, 1],
  tint: [1, 1, 1],
  bloom: 0.9,
  threshold: 1,
  knee: 0.6,
  bloomRadius: 1,
  streak: 0.3,
  streakThreshold: 1.2,
  streakTint: `#ff5040`,
  dirt: 0.6,
  aperture: 5,
  farMax: 4,
  nearMax: 12,
  maxRadius: 10,
  ca: 0.003,
  lens: 0.05,
  fbm: 0.001,
  grain: 0.07,
  vignette: 0.55,
  letterbox: 0,
  dust: `#ffffff`,
  dustAmt: 0.8,
  dustSize: 1,
  chips: 1,
  vapour: 0.35,
  vapourScale: 0.3,
  vapourRange: 30,
  vapourAmb: 0.05,
};
const WORLD_LOOKS_SOURCE: Partial<LookSource>[] = [
  {
    skyTop: `#010204`,
    skyHorizon: `#081116`,
    skyBottom: `#04080a`,
    horizonY: -0.12,
    nebA: `#10323d`,
    nebB: `#3c0b0e`,
    nebAmt: 0.6,
    skyFog: 0.02,
    stars: 1,
    fogColor: `#05080a`,
    fogDensity: 0.0012,
    fogFalloff: 0.01,
    fogBase: -40,
    fogNoise: 0.1,
    hemiSky: `#5f7f8e`,
    hemiGround: `#050505`,
    hemi: 0.18,
    env: 0.18,
    exposure: 1,
    contrast: 1.07,
    saturation: 1.03,
    lift: [0.004, 0.008, 0.012],
    bloom: 1.05,
    threshold: 0.85,
    streak: 0.55,
    streakThreshold: 1,
    streakTint: `#ff4a38`,
    dirt: 0.9,
    aperture: 5,
    farMax: 2.2,
    nearMax: 12,
    ca: 0.0036,
    lens: 0.06,
    fbm: 9e-4,
    grain: 0.075,
    vignette: 0.62,
    dust: `#a9bec8`,
    dustAmt: 0.9,
    vapour: 0.4,
    vapourScale: 0.16,
    vapourRange: 46,
    vapourAmb: 0.22,
  },
  {
    skyTop: `#010302`,
    skyHorizon: `#07170c`,
    skyBottom: `#020604`,
    horizonY: -0.05,
    nebA: `#0e3b1d`,
    nebB: `#05180f`,
    nebAmt: 0.22,
    skyFog: 0.45,
    stars: 0.18,
    fogColor: `#081a0e`,
    fogDensity: 0.028,
    fogFalloff: 0.1,
    fogBase: 0.5,
    fogNoise: 0.85,
    hemiSky: `#4d8a5c`,
    hemiGround: `#040704`,
    hemi: 0.14,
    env: 0.2,
    exposure: 1.05,
    contrast: 1.08,
    lift: [0, 0.012, 0.004],
    bloom: 0.9,
    threshold: 1,
    streak: 0.22,
    streakTint: `#66ff99`,
    dirt: 0.6,
    aperture: 6,
    farMax: 5,
    nearMax: 12,
    ca: 0.003,
    lens: 0.05,
    fbm: 8e-4,
    grain: 0.085,
    vignette: 0.66,
    dust: `#9fe0ab`,
    dustAmt: 0.9,
    vapour: 0.3,
    vapourScale: 0.3,
    vapourRange: 30,
    vapourAmb: 0.06,
  },
  {
    skyTop: `#070102`,
    skyHorizon: `#d23a18`,
    skyBottom: `#1c0503`,
    skyMul: 1.1,
    horizonY: -0.01,
    skyK: 7,
    nebA: `#3a0705`,
    nebB: `#7a1606`,
    nebAmt: 0.1,
    skyFog: 0.12,
    stars: 0.05,
    fogColor: `#3a0904`,
    fogDensity: 0.016,
    fogFalloff: 0.2,
    fogBase: -0.5,
    fogNoise: 0.5,
    hemiSky: `#ff8a55`,
    hemiGround: `#1a0503`,
    hemi: 0.45,
    env: 0.7,
    exposure: 1,
    contrast: 1.05,
    saturation: 1.06,
    lift: [0.012, 0, 0],
    bloom: 0.8,
    threshold: 1.1,
    streak: 0.2,
    streakTint: `#ffb080`,
    dirt: 0.5,
    aperture: 5,
    farMax: 4,
    nearMax: 12,
    ca: 0.0042,
    lens: 0.05,
    fbm: 0.0026,
    grain: 0.07,
    vignette: 0.55,
    dust: `#ffb070`,
    dustAmt: 1,
    vapour: 0.45,
    vapourScale: 0.2,
    vapourRange: 40,
    vapourAmb: 0.1,
  },
  {
    skyTop: `#020101`,
    skyHorizon: `#140504`,
    skyBottom: `#050101`,
    horizonY: -0.1,
    nebA: `#2e0907`,
    nebB: `#10323d`,
    nebAmt: 0.45,
    skyFog: 0.04,
    stars: 0.85,
    fogColor: `#0b0302`,
    fogDensity: 0.01,
    fogFalloff: 0.05,
    fogBase: -6,
    fogNoise: 0.45,
    hemiSky: `#7e5a52`,
    hemiGround: `#070202`,
    hemi: 0.1,
    env: 0.16,
    exposure: 1,
    contrast: 1.1,
    saturation: 1.03,
    lift: [0.006, 0, 0],
    bloom: 0.95,
    threshold: 1.1,
    knee: 0.35,
    streak: 0.4,
    streakThreshold: 1.45,
    streakTint: `#ff4a38`,
    dirt: 0.6,
    aperture: 5,
    farMax: 3,
    nearMax: 12,
    ca: 0.0036,
    lens: 0.05,
    fbm: 0.001,
    grain: 0.065,
    vignette: 0.66,
    dust: `#e0a090`,
    dustAmt: 0.85,
    chips: 1,
    vapour: 0.7,
    vapourScale: 0.26,
    vapourRange: 32,
    vapourAmb: 0.12,
  },
  {
    skyTop: `#353b41`,
    skyHorizon: `#7d858b`,
    skyBottom: `#15171a`,
    horizonY: -0.03,
    nebA: `#2a3038`,
    nebB: `#3a1c1c`,
    nebAmt: 0.1,
    skyFog: 0.3,
    stars: 0.95,
    fogColor: `#596168`,
    fogDensity: 0.006,
    fogFalloff: 0.06,
    fogBase: -4,
    fogNoise: 0.45,
    hemiSky: `#8a939c`,
    hemiGround: `#050505`,
    hemi: 0.3,
    env: 0.2,
    exposure: 1,
    contrast: 1.1,
    lift: [0, 0, 0.004],
    bloom: 1,
    threshold: 1,
    streak: 0.5,
    streakTint: `#ff3020`,
    dirt: 0.7,
    aperture: 4,
    farMax: 2.5,
    nearMax: 10,
    ca: 0.003,
    lens: 0.05,
    fbm: 0.0014,
    grain: 0.08,
    vignette: 0.6,
    dust: `#c8ccd0`,
    dustAmt: 0.6,
    vapour: 0.5,
    vapourScale: 0.12,
    vapourRange: 60,
    vapourAmb: 0.3,
  },
  {
    skyTop: `#050000`,
    skyHorizon: `#2c0301`,
    skyBottom: `#070000`,
    nebAmt: 0,
    stars: 0,
    skyFog: 0.85,
    fogColor: `#3c0502`,
    fogDensity: 0.04,
    fogFalloff: 0.03,
    fogBase: 0,
    fogNoise: 0.9,
    hemiSky: `#ff2a18`,
    hemiGround: `#000000`,
    hemi: 0.15,
    env: 0.15,
    exposure: 1.05,
    contrast: 1.12,
    saturation: 1.1,
    lift: [0.012, 0, 0],
    bloom: 1.1,
    threshold: 0.8,
    streak: 0.35,
    streakTint: `#ff4030`,
    dirt: 0.8,
    aperture: 6,
    farMax: 6,
    nearMax: 12,
    ca: 0.005,
    lens: 0.06,
    fbm: 0.0016,
    grain: 0.09,
    vignette: 0.7,
    dust: `#ff6a55`,
    dustAmt: 1,
    vapour: 0.5,
    vapourScale: 0.22,
    vapourRange: 40,
    vapourAmb: 0.08,
  },
  {
    skyTop: `#010204`,
    skyHorizon: `#0a0d12`,
    skyBottom: `#030405`,
    horizonY: -0.2,
    nebA: `#122c38`,
    nebB: `#3d0c10`,
    nebAmt: 0.75,
    skyFog: 0.1,
    stars: 1,
    fogColor: `#0a0e12`,
    fogDensity: 0.0011,
    fogFalloff: 0.004,
    fogBase: -200,
    fogNoise: 0.2,
    hemiSky: `#6a7f8a`,
    hemiGround: `#050505`,
    hemi: 0.55,
    env: 0.3,
    exposure: 1.1,
    contrast: 1.06,
    lift: [0.004, 0.006, 0.01],
    bloom: 1.2,
    threshold: 0.8,
    streak: 0.5,
    streakThreshold: 0.9,
    streakTint: `#ff4a38`,
    dirt: 0.9,
    aperture: 2.5,
    farMax: 1.5,
    nearMax: 8,
    ca: 0.004,
    lens: 0.07,
    fbm: 8e-4,
    grain: 0.07,
    vignette: 0.65,
    dust: `#a9bec8`,
    dustAmt: 0.5,
    vapour: 0.15,
    vapourScale: 0.05,
    vapourRange: 120,
    vapourAmb: 0.12,
  },
];
const LOOK_COLOR_KEYS: readonly LookKey[] = [
  `skyTop`,
  `skyHorizon`,
  `skyBottom`,
  `nebA`,
  `nebB`,
  `fogColor`,
  `hemiSky`,
  `hemiGround`,
  `streakTint`,
  `dust`,
];
const LOOK_VECTOR_KEYS: readonly LookKey[] = [`lift`, `gain`, `tint`];
const isColorKey = (k: LookKey): k is LookColorKey => LOOK_COLOR_KEYS.includes(k);
const isVectorKey = (k: LookKey): k is LookVectorKey => LOOK_VECTOR_KEYS.includes(k);
function resolveLook(e: Partial<LookSource>): Look {
  let t: LookSource = {
      ...DEFAULT_LOOK,
      ...e,
    },
    n: Record<string, Color | Vector3 | number> = {};
  for (let e of Object.keys(t) as LookKey[])
    n[e] = isColorKey(e) ? new Color(t[e]) : isVectorKey(e) ? new Vector3(...t[e]) : t[e];
  // every key of the source was resolved above
  let look = n as Look;
  for (let e of [`skyTop`, `skyHorizon`, `skyBottom`] as const) look[e].multiplyScalar(t.skyMul);
  look.fogColor.multiplyScalar(t.fogMul);
  return look;
}
export const worldLooks = WORLD_LOOKS_SOURCE.map(resolveLook);
export function createDefaultLook() {
  return resolveLook({});
}
export function lerpLook(e: Look, t: Look, n: number, r: Look) {
  for (let k in r) {
    let i = k as LookKey;
    isColorKey(i)
      ? r[i].copy(e[i]).lerp(t[i], n)
      : isVectorKey(i)
        ? r[i].lerpVectors(e[i], t[i], n)
        : (r[i] = e[i] + (t[i] - e[i]) * n);
  }
  return r;
}
