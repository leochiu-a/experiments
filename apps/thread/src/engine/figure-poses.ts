import type { Vector3Tuple } from "three";

export const DEG = Math.PI / 180;

/** The bones the figure poses, in the order they are posed. */
export type BoneName =
  | "spine"
  | "spine1"
  | "chest"
  | "neck"
  | "head"
  | "shoulderL"
  | "shoulderR"
  | "upper_armL"
  | "upper_armR"
  | "forearmL"
  | "forearmR"
  | "handL"
  | "handR"
  | "thighL"
  | "thighR"
  | "shinL"
  | "shinR"
  | "footL"
  | "footR";

/** A pose: per bone, a world-axis rotation in degrees (x, y, z, applied YXZ) on top of the rest pose. */
export type Pose = Record<BoneName, Vector3Tuple>;

export const EMBRYO_POSE: Pose = {
  spine: [16, 0, 2],
  spine1: [16, 0, 1],
  chest: [11, 2, 0],
  neck: [15, 0, 0],
  head: [16, 5, -3],
  shoulderL: [0, -10, 3],
  shoulderR: [0, 10, -3],
  upper_armL: [-52, -12, 8],
  upper_armR: [-46, 10, -10],
  forearmL: [-80, -22, 0],
  forearmR: [-86, 24, 0],
  handL: [12, 0, 6],
  handR: [10, 0, -6],
  thighL: [-100, -4, 5],
  thighR: [-92, 4, -4],
  shinL: [116, 0, 0],
  shinR: [108, 0, 0],
  footL: [30, 0, 2],
  footR: [26, 0, -2],
};
export const POWER_POSE: Pose = {
  spine: [-4, 0, 0],
  spine1: [-5, 0, 0],
  chest: [-7, 0, 0],
  neck: [-1, 0, 0],
  head: [-3, 0, 0],
  shoulderL: [0, 6, 8],
  shoulderR: [0, -6, -8],
  upper_armL: [10, 0, 24],
  upper_armR: [10, 0, -24],
  forearmL: [-62, 8, 0],
  forearmR: [-62, -8, 0],
  handL: [-12, 0, 0],
  handR: [-12, 0, 0],
  thighL: [-14, 0, 11],
  thighR: [-14, 0, -11],
  shinL: [26, 0, 0],
  shinR: [26, 0, 0],
  footL: [14, 0, -6],
  footR: [14, 0, 6],
};
export const FLY_POSE: Pose = {
  spine: [-6, 0, 0],
  spine1: [-7, 0, 0],
  chest: [-8, 0, 0],
  neck: [-28, 0, 0],
  head: [-26, 0, 0],
  shoulderL: [0, 8, 6],
  shoulderR: [0, -8, -6],
  upper_armL: [30, 0, 14],
  upper_armR: [30, 0, -14],
  forearmL: [-16, 0, 0],
  forearmR: [-16, 0, 0],
  handL: [-4, 0, 0],
  handR: [-4, 0, 0],
  thighL: [6, 0, 6],
  thighR: [3, 0, -6],
  shinL: [22, 0, 0],
  shinR: [12, 0, 0],
  footL: [44, 0, 0],
  footR: [40, 0, 0],
};
// (Object.keys is typed string[]; the keys of a Pose are exactly the bone names)
export const BONE_NAMES = Object.keys(EMBRYO_POSE) as BoneName[];
