import { Vector3 } from "three";
import type { Vector3Tuple } from "three";

const layoutCenter = new Vector3(0, 0, -160);
const LAYOUT_RADIUS = 160;
const polarPoint = (degrees: number, y: number): Vector3Tuple => {
  let n = (degrees * Math.PI) / 180;
  return [layoutCenter.x + LAYOUT_RADIUS * Math.cos(n), y, layoutCenter.z + LAYOUT_RADIUS * Math.sin(n)];
};
const yawToward = (from: Vector3Tuple, to: Vector3Tuple) =>
  Math.atan2(-(to[0] - from[0]), -(to[2] - from[2]));

/** Where each world sits on the descending ring, and which way it faces. */
export interface Layout {
  origin: Vector3Tuple;
  memory: Vector3Tuple;
  refraction: Vector3Tuple;
  work: Vector3Tuple;
  threshold: Vector3Tuple;
  originYaw: number;
  memoryYaw: number;
  refractionYaw: number;
  workYaw: number;
  thresholdYaw: number;
}

export function createLayout(): Layout {
  let e = polarPoint(90, 0),
    t = polarPoint(142, -65),
    n = polarPoint(194, -130),
    r = polarPoint(246, -195),
    i = polarPoint(304, -260);
  return {
    origin: e,
    memory: t,
    refraction: n,
    work: r,
    threshold: i,
    originYaw: yawToward(e, t),
    memoryYaw: yawToward(e, t),
    refractionYaw: yawToward(t, n),
    workYaw: yawToward(n, r),
    thresholdYaw: yawToward(r, i),
  };
}
