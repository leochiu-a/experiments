// The story's picture: AI video clips cut into webp frames (public/frames, see the app README),
// drawn onto one canvas, cover-fit, at whatever frame the scroll timeline asks for.
import { BASE_PATH } from "./base-path";

const CLIPS = [
  { dir: "01", count: 120 }, // an egg cracks, butter and flour fall into the bowl
  { dir: "02", count: 120 }, // mixed into dough
  { dir: "03", count: 232 }, // rolled out, rolled up, the croissant floats
  { dir: "04", count: 211 }, // into the oven, baked golden, a white flash, plated
];

export const FRAME_URLS = CLIPS.flatMap((clip) =>
  Array.from(
    { length: clip.count },
    (_, i) => `${BASE_PATH}/frames/${clip.dir}/${String(i + 1).padStart(3, "0")}.webp`,
  ),
);
export const FRAME_COUNT = FRAME_URLS.length;

// From this frame on the plate sits left of centre, to leave room for the closing copy. On a
// portrait screen the cover crop keeps that part instead of the middle.
const PLATE_FROM = 598;
const PLATE_FOCUS_X = 0.3;

/** Loads coarse-to-fine so any scroll position soon has a close frame; draws the nearest loaded one. */
export function createSequence(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const frames: (HTMLImageElement | null)[] = Array.from({ length: FRAME_COUNT }, () => null);
  const state = { frame: 0 };
  let stopped = false;

  const load = (i: number) => {
    const img = new Image();
    img.src = FRAME_URLS[i];
    return img.decode().then(
      () => img,
      () => null,
    );
  };

  const nearestLoaded = (i: number) => {
    for (let d = 0; d < FRAME_COUNT; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  };

  function render() {
    const i = Math.round(state.frame);
    const img = nearestLoaded(i);
    if (!img) return;
    const cw = canvas.width;
    const ch = canvas.height;
    const s = Math.max(cw / img.width, ch / img.height);
    const w = img.width * s;
    const h = img.height * s;
    const fx = i >= PLATE_FROM ? PLATE_FOCUS_X : 0.5;
    const x = Math.min(0, Math.max(cw - w, cw / 2 - fx * w));
    ctx.drawImage(img, x, (ch - h) / 2, w, h);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    render();
  }

  async function loadRest() {
    const order: number[] = [];
    const seen = new Set([0]);
    for (let step = 16; step >= 1; step /= 2)
      for (let i = 0; i < FRAME_COUNT; i += step)
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
    const worker = async () => {
      while (order.length && !stopped) {
        const i = order.shift()!;
        frames[i] = await load(i);
        if (Math.abs(i - Math.round(state.frame)) < 16) render();
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  }

  window.addEventListener("resize", resize);
  resize();
  load(0).then((img) => {
    if (stopped) return;
    frames[0] = img;
    render();
    loadRest();
  });

  return {
    state,
    render,
    stop() {
      stopped = true;
      window.removeEventListener("resize", resize);
    },
  };
}
