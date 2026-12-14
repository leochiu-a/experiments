import { Vector3 } from "three";

const layoutCenter = new Vector3(0, 0, -160);
const LAYOUT_RADIUS = 160;
const polarPoint = (e, t) => {
  let n = (e * Math.PI) / 180;
  return [layoutCenter.x + LAYOUT_RADIUS * Math.cos(n), t, layoutCenter.z + LAYOUT_RADIUS * Math.sin(n)];
};
const yawToward = (e, t) => Math.atan2(-(t[0] - e[0]), -(t[2] - e[2]));
export function createLayout() {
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
