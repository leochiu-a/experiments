import { useEffect, type RefObject } from "react";
import { motionOn, PROOF_EVENT } from "@/lib/proof";

// The colophon's type is "pied": as the held page is scrolled through, its letters run out of the
// note from the last one back, funnel through the point of the V and fall into a heap on the floor
// of the stage. Scrolling back sets them again. Port of the original's `zn` (scripts/pie.ts).

/** Width of one column of the heap on the stage floor, in px. */
const COLUMN = 9;
/** A letter slides off a column standing more than this above its lower neighbour. */
const SLUMP = 8;
/** Fall acceleration, px/s². */
const GRAVITY = 2300;
/** How long a letter takes to slide from its place to the point of the V. */
const SLIDE_MS = 220;
/** How long a letter takes to fly home when it is set again. */
const HOME_MS = 380;
/** At most this many letters start to leave (or come back) in one frame… */
const PER_FRAME = 14;
/** …and each one starts this much after the one before. */
const STAGGER_MS = 9;

type LetterState = "set" | "sliding" | "falling" | "lying" | "homing";

type Letter = {
  element: HTMLElement;
  /** Centre of the letter where it is set, relative to the stage. */
  homeX: number;
  homeY: number;
  size: number;
  state: LetterState;
  x: number;
  y: number;
  turn: number;
  speedX: number;
  speedY: number;
  spin: number;
  since: number;
  fromX: number;
  fromY: number;
  fromTurn: number;
  /** The heap column it lies in, and how much it raised it. */
  column: number;
  rise: number;
};

/** Park–Miller generator, seeded as the original is, so the heap falls the same way every time. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * Size the two `.pie__side` floats so the note narrows to the point of a V: the deepest `--pie-deep`
 * at which the last word still ends above the bottom of the sides.
 */
function fitTheV(text: HTMLElement, sides: HTMLElement[]) {
  const fits = (deep: number) => {
    text.style.setProperty("--pie-deep", `${deep}px`);
    const last = (text.lastElementChild ?? text).getBoundingClientRect();
    return last.bottom <= sides[0].getBoundingClientRect().bottom + 1;
  };
  let shallow = 60;
  let deep = 1600;
  if (!fits(deep)) return;
  for (let step = 0; step < 12; step += 1) {
    const middle = (shallow + deep) / 2;
    if (fits(middle)) deep = middle;
    else shallow = middle;
  }
  fits(Math.ceil(deep));
}

function placeLetter(letter: Letter) {
  letter.element.style.transform =
    letter.state === "set"
      ? ""
      : `translate3d(${(letter.x - letter.homeX).toFixed(1)}px, ${(letter.y - letter.homeY).toFixed(1)}px, 0) rotate(${letter.turn.toFixed(3)}rad)`;
}

function pieTheType(section: HTMLElement, stage: HTMLElement, text: HTMLElement): () => void {
  const sides = [...text.querySelectorAll<HTMLElement>(".pie__side")];
  const letterElements = [...text.querySelectorAll<HTMLElement>(".pie__letter")];
  const slug = document.querySelector<HTMLElement>(".slug");
  const random = seededRandom(20261116);

  let alive = true;
  let letters: Letter[] = [];
  /** Heights of the heap, one per column. */
  let heap: number[] = [];
  /** How many letters, from the last, have left the note. */
  let spilled = 0;
  /** The stage floor, relative to the stage. */
  let floor = 0;
  /** The point of the V the letters run out through, relative to the stage. */
  let spout = { x: 0, y: 0 };
  let frame = 0;
  let lastTime = 0;
  let relayTimer = 0;

  const layOut = () => {
    if (!alive) return;
    // Every letter goes back to its place before anything is measured.
    for (const element of letterElements) element.style.transform = "";
    letters = [];
    spilled = 0;
    text.style.removeProperty("--pie-size");
    if (sides.length === 2) {
      fitTheV(text, sides);
      let size = 1;
      for (
        let step = 0;
        step < 8 && text.getBoundingClientRect().height > stage.offsetHeight * 0.56;
        step += 1
      ) {
        size *= 0.93;
        text.style.setProperty("--pie-size", size.toFixed(3));
        fitTheV(text, sides);
      }
    }
    if (!motionOn()) return;

    const stageBox = stage.getBoundingClientRect();
    const fontSize = parseFloat(getComputedStyle(text).fontSize) || 20;
    letters = letterElements.map((element) => {
      const box = element.getBoundingClientRect();
      const homeX = box.left + box.width / 2 - stageBox.left;
      const homeY = box.top + box.height / 2 - stageBox.top;
      return {
        element,
        homeX,
        homeY,
        size: fontSize,
        state: "set",
        x: homeX,
        y: homeY,
        turn: 0,
        speedX: 0,
        speedY: 0,
        spin: 0,
        since: 0,
        fromX: homeX,
        fromY: homeY,
        fromTurn: 0,
        column: 0,
        rise: 0,
      };
    });
    heap = Array<number>(Math.ceil(stageBox.width / COLUMN) + 2).fill(0);
    floor = stage.offsetHeight - (slug?.offsetHeight ?? 0) - 2;
    const textBox = text.getBoundingClientRect();
    const sidesBottom = sides[0]?.getBoundingClientRect().bottom ?? textBox.bottom;
    spout = {
      x: textBox.left + textBox.width / 2 - stageBox.left,
      y: Math.min(sidesBottom, textBox.bottom) + fontSize * 0.5 - stageBox.top,
    };
    wake();
  };

  /** How many letters should be out, from how far the held page has been scrolled through. */
  const lettersOut = () => {
    const scrolled = -section.getBoundingClientRect().top;
    const travel = section.offsetHeight - stage.offsetHeight;
    if (travel <= 0) return 0;
    const progress = Math.min(1, Math.max(0, (scrolled - travel * 0.08) / (travel * 0.8)));
    return Math.round(progress * letters.length);
  };

  const columnAt = (x: number) => Math.min(heap.length - 2, Math.max(1, Math.floor(x / COLUMN)));

  /** Lay a fallen letter on the heap, letting it slide downhill off a column that stands too tall. */
  const landOnHeap = (letter: Letter) => {
    let column = columnAt(letter.x);
    for (let step = 0; step < 30; step += 1) {
      const left = heap[column - 1];
      const right = heap[column + 1];
      if (heap[column] - Math.min(left, right) <= SLUMP) break;
      const direction = left === right ? (random() < 0.5 ? -1 : 1) : left < right ? -1 : 1;
      if (column + direction < 1 || column + direction > heap.length - 2) break;
      column += direction;
    }
    letter.column = column;
    letter.rise = letter.size * 0.36;
    letter.x = (column + 0.2 + random() * 0.6) * COLUMN;
    letter.y = floor - heap[column] - letter.size * 0.28;
    heap[column] += letter.rise;
    letter.turn = (random() - 0.5) * Math.PI * 1.6;
    letter.state = "lying";
  };

  const tick = (time: number) => {
    frame = 0;
    if (!alive || letters.length === 0) return;
    const dt = Math.min(0.04, lastTime ? (time - lastTime) / 1000 : 1 / 60);
    lastTime = time;

    const wanted = lettersOut();
    let budget = PER_FRAME;
    while (spilled < wanted && budget > 0) {
      const letter = letters[letters.length - 1 - spilled];
      letter.state = "sliding";
      letter.since = time + (PER_FRAME - budget) * STAGGER_MS;
      letter.fromX = letter.homeX;
      letter.fromY = letter.homeY;
      spilled += 1;
      budget -= 1;
    }
    while (spilled > wanted && budget > 0) {
      spilled -= 1;
      const letter = letters[letters.length - 1 - spilled];
      if (letter.state === "lying") heap[letter.column] = Math.max(0, heap[letter.column] - letter.rise);
      letter.state = "homing";
      letter.since = time;
      letter.fromX = letter.x;
      letter.fromY = letter.y;
      letter.fromTurn = letter.turn;
      budget -= 1;
    }

    let moving = spilled !== wanted;
    for (const letter of letters) {
      if (letter.state === "set" || letter.state === "lying") continue;
      moving = true;
      if (letter.state === "sliding") {
        const t = (time - letter.since) / SLIDE_MS;
        if (t < 0) continue;
        const eased = Math.min(1, t) ** 2;
        letter.x = letter.fromX + (spout.x - letter.fromX) * eased;
        letter.y = letter.fromY + (spout.y - letter.fromY) * eased;
        letter.turn = eased * 0.5 * (letter.homeX < spout.x ? 1 : -1);
        if (t >= 1) {
          letter.state = "falling";
          letter.speedX = (random() - 0.5) * 150;
          letter.speedY = 90 + random() * 80;
          letter.spin = (random() - 0.5) * 14;
        }
      } else if (letter.state === "falling") {
        letter.speedY += GRAVITY * dt;
        letter.x += letter.speedX * dt;
        letter.y += letter.speedY * dt;
        letter.turn += letter.spin * dt;
        if (letter.y >= floor - heap[columnAt(letter.x)] - letter.size * 0.28) landOnHeap(letter);
      } else if (letter.state === "homing") {
        const t = Math.min(1, (time - letter.since) / HOME_MS);
        const eased = 1 - (1 - t) ** 3;
        letter.x = letter.fromX + (letter.homeX - letter.fromX) * eased;
        letter.y = letter.fromY + (letter.homeY - letter.fromY) * eased;
        letter.turn = letter.fromTurn * (1 - eased);
        if (t >= 1) letter.state = "set";
      }
      placeLetter(letter);
    }
    if (moving) frame = requestAnimationFrame(tick);
    else lastTime = 0;
  };

  function wake() {
    if (!frame && alive && letters.length > 0) frame = requestAnimationFrame(tick);
  }

  const relayOut = (delay = 180) => {
    clearTimeout(relayTimer);
    relayTimer = window.setTimeout(layOut, delay);
  };

  // Lay the note out again when the stage changes width (not on the first report), when a proof
  // setting changes, and once the fonts are in.
  let stageWidth = 0;
  const resizes = new ResizeObserver(() => {
    const width = Math.round(stage.getBoundingClientRect().width);
    if (width === stageWidth) return;
    const first = stageWidth === 0;
    stageWidth = width;
    if (!first) relayOut();
  });
  resizes.observe(stage);
  const onProof = () => relayOut(320);
  const root = document.documentElement;
  root.addEventListener(PROOF_EVENT, onProof);
  layOut();
  document.fonts.ready.then(() => relayOut(60));
  window.addEventListener("scroll", wake, { passive: true });

  return () => {
    alive = false;
    clearTimeout(relayTimer);
    cancelAnimationFrame(frame);
    resizes.disconnect();
    root.removeEventListener(PROOF_EVENT, onProof);
    window.removeEventListener("scroll", wake);
  };
}

/** Pie the colophon's type as its held section is scrolled through. */
export function usePie(
  section: RefObject<HTMLElement | null>,
  stage: RefObject<HTMLElement | null>,
  text: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!section.current || !stage.current || !text.current) return;
    return pieTheType(section.current, stage.current, text.current);
  }, [section, stage, text]);
}
