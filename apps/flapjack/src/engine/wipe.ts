import { gsap } from "./gsap";
import { context, GLYPH, program, square } from "./gl/kit";
import { colour } from "./gl/kit";
import { hold } from "./scroll";

// What lies over everything: the sheet a visit opens with, and the wall of glyphs between two pages.
// Both are the same glyph again. The first grows out of one F in the middle of the window; the second
// is sixteen pixels a cell and comes and goes in patches.

const SHEET = /* glsl */ `
in vec2 vUv;
out vec4 outColor;
uniform vec2 uView;
uniform vec3 uFrom, uTo;
uniform float uCell, uSpread, uFill, uGone, uCover, uTint;
${GLYPH}
void main() {
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uView;
  if (uCover >= 0.0) {
    vec2 cell = floor(px / 16.0);
    float n = 0.5 * hash(cell) + 0.5 * cloud(cell * 0.14);
    float on = lit(px, 16.0, clamp(uCover * 1.8 - n * 0.8, 0.0, 1.0));
    outColor = vec4(uTo * on, on);
    return;
  }
  // One cell sits in the very middle; the others gather round it as it shrinks.
  vec2 at = px - uView * 0.5 + uCell * 0.5;
  vec2 cell = floor(at / uCell);
  float n = 0.6 * hash(cell + 3.0) + 0.4 * cloud(cell * 0.23);
  float first = step(length(cell), 0.1);
  float tone = max(first, step(n, uSpread * 1.02)) * (7.0 / 16.0);
  tone += clamp(uFill * 1.6 - n * 0.6, 0.0, 1.0) * (9.0 / 16.0);
  float ink = lit(at, uCell, tone * step(0.001, uSpread + first * uTint));
  float gone = lit(px, 16.0, clamp(uGone * 1.6 - (0.5 * hash(floor(px / 16.0)) + 0.5 * cloud(floor(px / 16.0) * 0.14)) * 0.6, 0.0, 1.0));
  float alpha = 1.0 - gone;
  outColor = vec4(mix(vec3(0), mix(uFrom, uTo, uFill), ink) * alpha, alpha);
}`;

let sheet: ReturnType<typeof build> | undefined;
const upper = () => (sheet === undefined ? (sheet = build()) : sheet);

function build() {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-sheet]");
  const gl = canvas && context(canvas, true);
  const on =
    gl &&
    program(
      gl,
      `layout(location=0) in vec2 a; out vec2 vUv; void main() { vUv = a; gl_Position = vec4(a * 2.0 - 1.0, 0, 1); }`,
      SHEET,
    );
  if (!canvas || !gl || !on) return null;
  const draw = square(gl);
  const now = { cell: 160, spread: 0, fill: 0, gone: 0, cover: -1, tint: 0 };
  const paint = () => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(innerWidth * ratio), Math.round(innerHeight * ratio)];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    on.use();
    on.set("uView", innerWidth, innerHeight);
    on.set("uCell", now.cell);
    on.set("uSpread", now.spread);
    on.set("uFill", now.fill);
    on.set("uGone", now.gone);
    on.set("uCover", now.cover);
    on.set("uTint", now.tint);
    draw();
  };
  const colours = (from: string, to: string) => {
    on.use();
    on.set("uFrom", ...colour(from));
    on.set("uTo", ...colour(to));
  };
  return { canvas, now, paint, colours };
}

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name);

let opened: Promise<void> | undefined;

/** Counts to a hundred while the page's first needs arrive, then opens. Once per load.
    `through` runs as the sheet begins to go: what is behind may start. */
export function open(needs: Promise<unknown>[], through: () => void): Promise<void> {
  const root = document.documentElement;
  if (opened) return opened.then(through);
  const cover = document.querySelector<HTMLElement>("[data-intro-sheet]");
  if (!cover || root.dataset.intro === undefined) {
    opened = Promise.resolve();
    through();
    return opened;
  }
  const release = hold();
  const count = cover.querySelector<HTMLElement>("[data-count]");
  const at = { value: 0 };
  const say = () => count && (count.textContent = `${Math.round(at.value)}%`);
  let done = 0;
  const climb = () =>
    gsap.to(at, {
      value: (++done / needs.length) * 100,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: say,
      overwrite: true,
    });
  needs.forEach((need) => void need.then(climb, climb));
  const late = new Promise((resolve) => setTimeout(resolve, 6000));

  opened = Promise.race([Promise.all(needs), late])
    .then(() => gsap.to(at, { value: 100, duration: 0.5, onUpdate: say, overwrite: true }))
    .then(
      () =>
        new Promise<void>((resolve) => {
          const top = upper();
          const finish = () => {
            delete root.dataset.intro;
            if (top) top.canvas.hidden = true;
            release();
            removeEventListener("pointerdown", hurry);
            removeEventListener("keydown", hurry);
          };
          const story = gsap.timeline({ onComplete: finish });
          // A click or a key says the reader has seen it.
          const hurry = () => void story.timeScale(4);
          addEventListener("pointerdown", hurry);
          addEventListener("keydown", hurry);
          story.to(count, {
            yPercent: -110,
            clipPath: "inset(110% 0 -10% 0)",
            duration: 0.45,
            ease: "power4.in",
          });
          const start = () => {
            through();
            resolve();
          };
          if (!top) {
            story.to(cover, { opacity: 0, duration: 0.8 }).add(start, "<");
            return;
          }
          const { now } = top;
          top.canvas.hidden = false;
          top.colours(css("--ink"), css("--ground"));
          Object.assign(now, { cell: 160, spread: 0, fill: 0, gone: 0, cover: -1, tint: 0 });
          top.paint();
          cover.style.background = "none";
          story.eventCallback("onUpdate", top.paint);
          story
            .set(now, { tint: 1 }, 0.4)
            .to(now, { cell: 16, duration: 2.4, ease: "power3.in" }, 0.45)
            .to(now, { spread: 1, duration: 1.7, ease: "power3.in" }, 0.65)
            .to(now, { fill: 1, duration: 1.7, ease: "power3.in" }, 1.15)
            .to(now, { gone: 1, duration: 1.1, ease: "power2.in" }, 2.35)
            .add(start, 2.45);
        }),
    );
  return opened;
}

/** The wall between two pages. `cover` puts it up, `clear` takes it down. */
export async function cover() {
  const top = upper();
  if (!top) return;
  top.canvas.hidden = false;
  // The other theme's ground, so the wall always shows.
  top.colours("#000000", css("--wall"));
  top.now.cover = 0;
  await gsap.to(top.now, { cover: 1, duration: 0.65, ease: "sine.out", onUpdate: top.paint });
}
export function clear() {
  const top = upper();
  if (!top || top.now.cover < 0) return;
  gsap.to(top.now, {
    cover: 0,
    duration: 0.65,
    delay: 0.15,
    ease: "power2.in",
    onUpdate: top.paint,
    onComplete: () => {
      top.now.cover = -1;
      top.canvas.hidden = true;
    },
  });
}
