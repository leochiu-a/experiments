// The one loop. Reads the scroll, asks the tide table where the water stands, and gives the sea a frame to draw. The DOM
// text lies unseen over its picture, in the same place, so it can be selected and read aloud.
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { href } from "@/lib/base-path";
import { giveUp } from "@/lib/motion";
import { ENDING, OPENING, STRETCHES, taken } from "@/lib/story";
import { boxOf, cutFont, cutRows, inkSheet, staffSheet, yearAt, type Row } from "./layout";
import { startMarks } from "./marks";
import { startSound } from "./sound";
import { createSea, reach, type Box, type Frame, type Letter, type Placed } from "./sea";
import { tideAt } from "./tide";

const DISPLAY = "Rammetto One";
const TEXT = "Atkinson Hyperlegible Next Variable";
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function start(root: HTMLElement) {
  const html = document.documentElement;
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const host = find("[data-sea]");
  const ground = find("[data-ground]");
  const level = find("[data-level]");
  const year = find("[data-year]");
  const state = find("[data-state]");
  const ledger = find("[data-ledger]");
  const again = find("[data-again]");
  const sections = [...ground.querySelectorAll<HTMLElement>("[data-section]")];
  const opening = sections[0]!;
  const ending = sections.at(-1)!;
  const stop = new AbortController();
  const { signal } = stop;

  let width = 0;
  let height = 0;
  let stretch = 0;
  let rest = 0.86;
  let stays: Letter[] = [];
  let swaps: { from: Letter; to: Letter; delay: number; lean: number; reach: number }[] = [];
  let calm: { box: Box; end: boolean | null }[] = [];
  let things: { box: Box; rise: number; id: string }[] = [];
  let sheets: (WebGLTexture | null)[] = [];
  const pictures = new Map<string, { colour: WebGLTexture; shape: WebGLTexture }>();
  let glyphs: ReturnType<typeof cutFont>["glyphs"];
  let cam = 0;
  let shown = { turned: false, metres: -1 };
  let raf = 0;
  /** Scroll, in windows. While a resize is pending the browser moves the page about, and the tide holds still. */
  let v = 0;
  let wait = 0;
  let last = 0;
  let clock = 0;
  let alive = true;

  const sea = createSea(host, innerWidth, host.clientHeight, () => {
    end();
    giveUp();
  });
  if (!sea) {
    giveUp();
    return () => {};
  }
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
  const marks = startMarks(root, signal, { cam: () => cam, line: () => clockLine });
  let clockLine = 0;
  const sound = startSound(find<HTMLButtonElement>("[data-sound]"), signal);

  const ink = (n: number) => {
    sea.drop(sheets[n] ?? null);
    sheets[n] = sea.upload(inkSheet(sections[n]!, width, stretch, sea.ratio), 1);
  };

  const measure = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    stretch = opening.offsetHeight;
    sea.layout(width, height, stretch * (STRETCHES.length + 1));

    const rows = (section: Element): Row[] => cutRows(section.querySelector("[data-cut]")!, ground, glyphs);
    const first = rows(opening);
    const lastRows = rows(ending);
    stays = sections.slice(1, -1).flatMap((section) => rows(section).flatMap((row) => row.letters));
    let count = 0;
    swaps = first.flatMap((row) => {
      const goal = lastRows.find((other) => other.text.toLowerCase() === row.text.toLowerCase())!;
      return row.letters.map((from, n) => {
        const seed = Math.sin(++count * 12.9898) * 43758.5453;
        const chance = seed - Math.floor(seed);
        return {
          from,
          to: goal.letters[n]!,
          delay: chance * 0.34,
          lean: (count % 2 ? 1 : -1) * (0.35 + chance * 0.5),
          reach: (chance - 0.5) * 2,
        };
      });
    });
    const foot = lastRows.at(-1)!.letters.reduce((low, { y, h }) => Math.max(low, y + h / 2), 0);
    // The waves should reach the last word and never drown it.
    rest = (foot + reach(height) * 0.5) / stretch;

    calm = [...ground.querySelectorAll("[data-ink]")].map((element) => ({
      box: boxOf(element, ground, 30),
      end: opening.contains(element) ? false : ending.contains(element) ? true : null,
    }));
    things = STRETCHES.flatMap(({ thing }) => {
      const element = thing && ground.querySelector(`[data-thing="${thing.id}"]`);
      if (!thing || !element) return [];
      const box = boxOf(element, ground);
      return [{ box, id: thing.id, rise: thing.rise * Math.min(1, Math.max(0.55, box.w / 560)) }];
    });
    for (let n = 0; n < sections.length; n++) ink(n);
    shown.metres = -1;

    const board = ground.querySelector("[data-staff]")!.getBoundingClientRect();
    const style = getComputedStyle(html);
    sea.setStaff(
      sea.upload(
        staffSheet(board.width, stretch * (STRETCHES.length + 1), {
          board: style.getPropertyValue("--yellow").trim(),
          ink: style.getPropertyValue("--ink").trim(),
        }),
        4,
      ),
      board.left,
      board.width,
    );
  };

  const letters = (swap: number): Letter[] => {
    if (swap <= 0) return [...swaps.map(({ from }) => from), ...stays];
    if (swap >= 1) return [...swaps.map(({ to }) => to), ...stays];
    const moving = swaps.map(({ from, to, delay, lean, reach }) => {
      const t = ease(clamp((swap - delay) / 0.66));
      const lift = Math.sin(Math.PI * t);
      return {
        ...from,
        x:
          from.x + (to.x - from.x) * t + lift * (reach * width * 0.16 + Math.sin(clock * 0.9 + lean * 9) * 8),
        y:
          from.y +
          (to.y - from.y) * t +
          lift * (lean * stretch * 0.09 + Math.cos(clock * 0.8 + reach * 9) * 8),
        turn: lift * lean,
        depth: from.depth * (1 - 0.25 * lift),
      };
    });
    return [...moving, ...stays];
  };

  const placed = (away: number): Placed[] =>
    things.flatMap(({ box, id, rise }) => {
      const picture = pictures.get(id);
      if (!picture || (id === "chair" && away >= 1)) return [];
      const out = id === "chair" ? away * away : 0;
      return [
        {
          ...picture,
          rise: rise * (1 - 0.6 * out),
          turn: out * 1.5,
          box: { ...box, x: box.x - out * width * 0.2, y: box.y + out * stretch * 0.95 },
        },
      ];
    });

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    lenis.raf(now);
    if (document.hidden) return;
    // The first frame can carry a time before the call that asked for it; water running backwards leaves marks.
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    clock += dt;

    if (!wait) v = scrollY / height;
    const at = tideAt(v, rest);
    const px = at.line * stretch;
    clockLine = px;
    // A stretch can be taller than a low window: then the ground moves on while the water falls.
    const over = Math.max(0, stretch - height);
    const n = Math.min(STRETCHES.length, Math.floor(at.cam + 0.001));
    const pan = at.cam % 1 < 0.001 ? clamp(at.line - n) * over : over * (1 - (at.cam % 1));
    cam = Math.round((at.cam * stretch + pan) * sea.ratio) / sea.ratio;

    const turned = at.swap > 0.5;
    if (turned !== shown.turned) {
      shown.turned = turned;
      html.toggleAttribute("data-turned", turned);
    }
    const metres = marks.metres();
    if ((at.turn === "rising" || at.turn === "end") && metres !== shown.metres) {
      shown.metres = metres;
      ledger.textContent = taken(metres);
      ink(sections.length - 1);
    }

    ground.style.transform = `translate3d(0, ${-cam}px, 0)`;
    html.dataset.turn = at.turn;
    // Tab must not carry anybody to the end of the story before they have been there.
    again.tabIndex = at.turn === "end" ? 0 : -1;
    const y = Math.min(height - 64, Math.max(28, px - cam));
    level.style.transform = `translate3d(0, ${y}px, 0)`;
    const shownYear = at.turn === "end" ? "2026" : String(Math.round(yearAt(at.line)));
    if (year.textContent !== shownYear) year.textContent = shownYear;
    const word = {
      high: "High water. Scroll to let it out",
      falling: "falling",
      low: "low water",
      rising: "rising",
      end: "",
    }[at.turn];
    if (state.textContent !== word) state.textContent = word;

    const top = Math.min(STRETCHES.length, Math.max(0, Math.floor(cam / stretch)));
    const fade = clamp(at.swap * 5);
    const sheet = (index: number) => {
      const end = index === 0 && turned;
      const strength = index ? 1 : turned ? clamp((at.swap - 0.8) * 5) : 1 - fade;
      return {
        texture: (index <= STRETCHES.length ? sheets[end ? sections.length - 1 : index] : null) ?? null,
        top: index * stretch,
        strength,
      };
    };
    const scene: Frame = {
      time: clock,
      dt,
      cam,
      line: px,
      silt: at.silt,
      letters: letters(at.swap),
      calm: calm.filter(({ end }) => end === null || end === turned).map(({ box }) => box),
      things: placed(at.taken),
      strokes: marks.take(),
      rings: marks.rings(dt),
      ink: [sheet(top), sheet(top + 1)],
      sheetHeight: stretch,
    };
    sea.draw(scene);
    sound.hear({ time: clock, over: (cam - px) / height, near: (px - cam) / height, writing: scene.strokes });
  };

  const picture = async (id: string) => {
    const load = async (name: string, premultiplyAlpha: PremultiplyAlpha) =>
      createImageBitmap(await (await fetch(href(`/things/${name}`), { signal })).blob(), {
        premultiplyAlpha,
      });
    const [colour, shape] = await Promise.all([
      load(`${id}.webp`, "premultiply"),
      load(`${id}-shape.webp`, "none"),
    ]);
    if (alive) pictures.set(id, { colour: sea.upload(colour, 4), shape: sea.upload(shape, 4) });
  };

  const open = async () => {
    await Promise.all([
      document.fonts.load(`${200}px "${DISPLAY}"`),
      document.fonts.load(`20px "${TEXT}"`),
      document.fonts.load(`700 20px "${TEXT}"`),
    ]);
    if (!alive) return;
    const every = [OPENING, ...STRETCHES, ENDING].flatMap(({ cut }) => cut).join("");
    const font = cutFont(`"${DISPLAY}"`, every.toUpperCase());
    glyphs = font.glyphs;
    sea.setLetters(sea.upload(font.sheet, 1, false));
    measure();
    last = performance.now();
    raf = requestAnimationFrame((now) => {
      frame(now);
      delete html.dataset.loading;
    });
    for (const { thing } of STRETCHES)
      if (thing) picture(thing.id).catch(() => alive && console.warn(`No picture of the ${thing.id}`));
  };
  open();

  // Phones change the height of the window while scrolling; the sea only follows a change of width or a real one of height.
  addEventListener(
    "resize",
    () => {
      if (!glyphs || (host.clientWidth === width && host.clientHeight === height)) return;
      clearTimeout(wait);
      wait = window.setTimeout(() => {
        measure();
        lenis.resize();
        lenis.scrollTo(v * height, { immediate: true, force: true });
        wait = 0;
      }, 120);
    },
    { signal },
  );

  root.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element).closest("[data-again]"))
        lenis.scrollTo(0, { duration: 3.2, force: true });
    },
    { signal },
  );

  const end = () => {
    if (!alive) return;
    alive = false;
    stop.abort();
    clearTimeout(wait);
    cancelAnimationFrame(raf);
    lenis.destroy();
    sea.destroy();
    ground.style.transform = level.style.transform = "";
    delete html.dataset.turn;
    html.removeAttribute("data-turned");
  };
  return end;
}
