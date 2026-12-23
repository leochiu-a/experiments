// What happens to a word in the story when the typesetter obeys the editor's mark on it
// (bundle `Nn`'s `g`, lines 7744–7883). The pencil draws the mark in blue, the type changes to
// do what it says, then the mark is wiped away. Timings and easings are the original's.

export type ObeyKind = "italic" | "caps" | "bold" | "caret" | "stet";

/** The parts of the word the sequence works on. Rendering them is the component's job. */
export interface ObeyStage {
  /** False once the word is unmounted or motion is turned off: stop where you are. */
  alive(): boolean;
  animate(target: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): Promise<void>;
  /** Stop the animations running on these elements. */
  cancel(targets: Element[]): void;
  /** Show the SVG the pencil draws into, over the word. */
  showMark(): SVGSVGElement | null;
  hideMark(): void;
  /** Set the word as separate letters, so they can move one by one. */
  splitLetters(): HTMLElement[];
  joinLetters(): void;
  /** The handwritten "stet" over the word. */
  showNote(): HTMLElement | null;
  hideNote(): void;
  /** The type now does what the mark says. */
  obey(): void;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const DRAW_MS = 340;
const WIPE_MS = 260;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** A pencil line across the word at height `y`, with a slight sag and lift. */
function pencilLine(y: number, width: number) {
  return `M-1 ${y.toFixed(1)} C ${(width * 0.3).toFixed(1)} ${(y - 1.4).toFixed(1)}, ${(width * 0.66).toFixed(1)} ${(y + 1.4).toFixed(1)}, ${(width + 1).toFixed(1)} ${(y - 0.4).toFixed(1)}`;
}

function wavyLine(y: number, width: number) {
  let d = `M-1 ${y.toFixed(1)}`;
  for (let x = 0, up = true; x < width + 4; x += 5, up = !up)
    d += ` Q ${(x + 1.5).toFixed(1)} ${(y + (up ? -3 : 3)).toFixed(1)}, ${(x + 4).toFixed(1)} ${y.toFixed(1)}`;
  return d;
}

/** Draw a path into the mark: stroked on, or, for the dotted stet line, uncovered left to right. */
async function draw(stage: ObeyStage, svg: SVGSVGElement, d: string, duration = DRAW_MS, dotted = false) {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", d);
  svg.append(path);
  if (dotted) {
    path.setAttribute("class", "obey__dots");
    await stage.animate(
      path,
      [{ clipPath: "inset(-4px 100% -4px 0)" }, { clipPath: "inset(-4px 0 -4px 0)" }],
      {
        duration,
        easing: "linear",
      },
    );
    return;
  }
  const length = path.getTotalLength();
  path.style.strokeDasharray = `${length}`;
  await stage.animate(path, [{ strokeDashoffset: length }, { strokeDashoffset: 0 }], {
    duration,
    easing: "cubic-bezier(0.3, 0, 0.3, 1)",
    fill: "both",
  });
}

/** Rub a mark out, left to right. */
const wipe = (stage: ObeyStage, target: Element) =>
  stage.animate(target, [{ clipPath: "inset(-1em 0 -1em 0)" }, { clipPath: "inset(-1em 0 -1em 100%)" }], {
    duration: WIPE_MS,
    easing: "linear",
    fill: "forwards",
  });

export async function playObey(kind: ObeyKind, word: HTMLElement, stage: ObeyStage) {
  const { width, height } = word.getBoundingClientRect();
  const under = height * 0.9;
  const through = height * 0.56;
  const svg = stage.showMark();
  if (!svg) return;

  if (kind === "italic") {
    await draw(stage, svg, pencilLine(under, width));
  } else if (kind === "caps") {
    for (const offset of [0, 3.2, 6.4]) {
      await draw(stage, svg, pencilLine(under + offset - 1.5, width), DRAW_MS * 0.6);
      if (!stage.alive()) return;
    }
  } else if (kind === "bold") {
    await draw(stage, svg, wavyLine(under, width), DRAW_MS * 1.3);
  } else if (kind === "caret") {
    const x = Math.min(width / 2, 10);
    await draw(
      stage,
      svg,
      `M${(x - 5).toFixed(1)} ${(under + 6).toFixed(1)} L ${x.toFixed(1)} ${(under - 3).toFixed(1)} L ${(x + 5).toFixed(1)} ${(under + 6).toFixed(1)}`,
      DRAW_MS * 0.7,
    );
    if (!stage.alive()) return;
    // The missing word drops in through the caret, letter by letter.
    const letters = stage.splitLetters();
    stage.obey();
    await Promise.all(
      letters.map((letter, n) =>
        stage.animate(
          letter,
          [
            { transform: "translateY(-1.7em) rotate(-9deg)", visibility: "hidden" },
            { transform: "translateY(-1.7em) rotate(-9deg)", visibility: "visible", offset: 0.01 },
            { transform: "translateY(0.08em) rotate(1deg)", offset: 0.8 },
            { transform: "none" },
          ],
          { duration: 360, delay: n * 42, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "backwards" },
        ),
      ),
    );
    if (!stage.alive()) return;
    stage.joinLetters();
  } else if (kind === "stet") {
    // Struck out by mistake: the letters fall, then "stet" saves them and they climb back.
    await draw(stage, svg, pencilLine(through, width));
    if (!stage.alive()) return;
    const letters = stage.splitLetters();
    const flights = letters.map((_, n) => ({
      far: 2.5 + ((n * 37) % 10) / 9,
      turn: (((n * 53) % 11) - 5) * 9,
      aside: (((n * 29) % 7) - 3) * 0.09,
    }));
    const fallen = (n: number) =>
      `translate(${flights[n].aside}em, ${flights[n].far}em) rotate(${flights[n].turn}deg)`;
    await Promise.all(
      letters.map((letter, n) =>
        stage.animate(letter, [{ transform: "none" }, { transform: fallen(n) }], {
          duration: 520,
          delay: n * 55,
          easing: "cubic-bezier(0.55, 0, 1, 0.5)",
          fill: "both",
        }),
      ),
    );
    await wait(260);
    if (!stage.alive()) return;
    await draw(stage, svg, `M0 ${(under + 1).toFixed(1)} H ${width.toFixed(1)}`, DRAW_MS * 0.8, true);
    if (!stage.alive()) return;
    const note = stage.showNote();
    if (note)
      await stage.animate(note, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], {
        duration: DRAW_MS,
        easing: "linear",
        fill: "both",
      });
    await wait(200);
    if (!stage.alive()) return;
    stage.cancel(letters);
    await Promise.all(
      letters.map((letter, n) =>
        stage.animate(
          letter,
          [
            { transform: fallen(n) },
            { transform: "translateY(-0.1em)", offset: 0.85 },
            { transform: "none" },
          ],
          {
            duration: 430,
            delay: n * 45,
            easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
            fill: "backwards",
          },
        ),
      ),
    );
    if (!stage.alive()) return;
    stage.joinLetters();
    if (note) void wipe(stage, note).then(() => stage.alive() && stage.hideNote());
  }

  if (!stage.alive()) return;
  stage.obey();
  await wait(kind === "italic" || kind === "bold" || kind === "caps" ? 320 : 120);
  if (!stage.alive()) return;
  await wipe(stage, svg);
  if (stage.alive()) stage.hideMark();
}
