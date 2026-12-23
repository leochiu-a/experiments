import { routeOf } from "@/lib/base-path";
// Small shared helpers for the press: easing, camera paths, CSS values, timing (bundle 2824–3001).

export type Vec3 = [number, number, number];

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const degrees = (value: number) => (value * Math.PI) / 180;

/** Smootherstep of a clamped value. */
export const smoother = (value: number) => {
  const t = clamp(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Smoothstep of a clamped value. */
export const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

const catmullRom = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 *
  (2 * p1 +
    (p2 - p0) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
    (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);

export type CameraKey = { at: number; eye: Vec3; target: Vec3; fov: number; roll: number };
export type CameraPose = { eye: Vec3; target: Vec3; fov: number; roll: number };

/** The camera at `at` along a path of keys, through a Catmull-Rom spline. */
export function cameraAlong(keys: CameraKey[], at: number): CameraPose {
  let index = keys.findIndex((key, i) => i < keys.length - 1 && at <= keys[i + 1].at);
  if (index < 0) index = keys.length - 2;
  const [k0, k1, k2, k3] = [
    keys[Math.max(0, index - 1)],
    keys[index],
    keys[index + 1],
    keys[Math.min(keys.length - 1, index + 2)],
  ];
  const t = (at - k1.at) / (k2.at - k1.at);
  const vector = (pick: (key: CameraKey) => Vec3) =>
    [0, 1, 2].map((axis) =>
      catmullRom(pick(k0)[axis], pick(k1)[axis], pick(k2)[axis], pick(k3)[axis], t),
    ) as Vec3;
  return {
    eye: vector((key) => key.eye),
    target: vector((key) => key.target),
    fov: catmullRom(k0.fov, k1.fov, k2.fov, k3.fov, t),
    roll: catmullRom(k0.roll, k1.roll, k2.roll, k3.roll, t),
  };
}

export const cssValue = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** A CSS custom property holding a time, in milliseconds. */
export function cssTime(name: string) {
  const value = cssValue(name);
  const number = parseFloat(value) || 0;
  return /\d\s*ms$/.test(value) ? number : /\d\s*s$/.test(value) ? number * 1000 : number;
}

export const paperColour = () => cssValue("--paper") || "#eeeae3";

/** Resolves after `count` animation frames. */
export const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const next = (left: number) => requestAnimationFrame(() => (left > 1 ? next(left - 1) : resolve()));
    next(count);
  });

/** The large viewport height (100lvh), which does not change as mobile toolbars come and go. */
export function largeViewportHeight() {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
  document.body.append(probe);
  const height = probe.offsetHeight;
  probe.remove();
  return Math.max(height, window.innerHeight);
}

/** Fades an element out over the snap time, then resolves. */
export function fadeOut(element: Element, duration = cssTime("--t-snap") || 120) {
  return element.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: "linear", fill: "forwards" });
}

/** The roll of pages: the element holding every page view. */
export const rollElement = () =>
  document.querySelector<HTMLElement>("[data-taxi]") ?? document.querySelector<HTMLElement>("#stories");

/** The page path in view, with a trailing slash. */
export const currentPath = () => {
  const route = routeOf(location.pathname);
  return route.endsWith("/") ? route : `${route}/`;
};
