// The scissors in the reader's hand over the clippings: a WebGL pair that follows the pointer in place
// of the cursor, opens and closes as it is drawn along a line, and cuts every word it passes over.
// Ported from the pointer half of the original desk (`Ye`, bundle 4089–4513).

import { motionOn } from "@/lib/proof";
import { createScissorsPair, type ScissorsPair } from "./scissors-pair";

const SVG_NS = "http://www.w3.org/2000/svg";
/** The pair at rest leans a little down to the left. */
const REST_TURN = -0.08;
/** How far open the pair is while it is only held. */
const REST_OPEN = 0.42;

export type ScissorsHand = {
  /** Whether the pair is out over the sheet, in place of the cursor. */
  readonly shown: boolean;
  /** True once after a stroke, so the click that ends it does not also cut. */
  takeStrokeClick(): boolean;
  /** Close the pair with a snip, as when a word is tapped. */
  snip(): void;
  /** Run the scissors across a word that is cut without them in hand (keyboard, touch). */
  swipe(word: DOMRect): void;
  destroy(): void;
};

/**
 * Put the scissors in the reader's hand over `sheet`. Every word a stroke passes over is reported
 * through `onStrokeWord` with its `data-cut-word` index.
 */
export function createScissorsHand(sheet: HTMLElement, onStrokeWord: (id: number) => void): ScissorsHand {
  let pair: ScissorsPair | null = null;
  let pairFailed = false;
  /** Bumped to stop a swipe that is under way. */
  let swipeRun = 0;
  /** The hand does not draw the pair until a swipe has finished with it. */
  let swipeUntil = 0;
  /** Set when a stroke was drawn, so the click that follows it is ignored. */
  let stroked = false;
  const hand = {
    x: 0,
    y: 0,
    shown: false,
    down: false,
    drawn: false,
    run: 0,
    turn: REST_TURN,
    want: REST_TURN,
    open: REST_OPEN,
    fromX: 0,
    fromY: 0,
    pointer: -1,
    frame: 0,
  };

  const getPair = () => {
    if (!pair && !pairFailed) {
      pair = createScissorsPair(window.innerWidth < 600 ? 116 : 156);
      if (pair) pair.canvas.className = "cut__pair";
      else pairFailed = true;
    }
    return pair;
  };

  const draw = () => {
    hand.frame = 0;
    const scissors = pair;
    if (!scissors || !hand.shown) return;
    if (performance.now() < swipeUntil) {
      schedule();
      return;
    }
    hand.turn += (hand.want - hand.turn) * 0.25;
    // Drawn along a line the blades open and close once for every half length they travel.
    const target = hand.down
      ? hand.drawn
        ? 0.06 + 0.4 * (0.5 + 0.5 * Math.cos((hand.run / (scissors.long * 0.5)) * Math.PI * 2))
        : 0.07
      : REST_OPEN;
    hand.open += (target - hand.open) * 0.45;
    scissors.draw(hand.open, hand.turn);
    // The blades meet a little ahead of the screw: put that point under the pointer.
    const reach = scissors.long * 0.2;
    const left = hand.x - Math.cos(hand.turn) * reach - scissors.screw.x;
    const top = hand.y + Math.sin(hand.turn) * reach - scissors.screw.y;
    scissors.canvas.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    if (Math.abs(target - hand.open) > 0.004 || Math.abs(hand.want - hand.turn) > 0.004) schedule();
  };

  const schedule = () => {
    hand.frame ||= requestAnimationFrame(draw);
  };

  const show = (shown: boolean) => {
    if (shown === hand.shown || (shown && !getPair())) return;
    hand.shown = shown;
    sheet.toggleAttribute("data-held", shown);
    if (!pair) return;
    if (shown) {
      document.body.append(pair.canvas);
      hand.open = REST_OPEN;
      schedule();
    } else if (performance.now() >= swipeUntil) pair.canvas.remove();
  };

  const cutAt = (x: number, y: number) => {
    const word = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-cut-word]");
    if (word && sheet.contains(word)) onStrokeWord(Number(word.dataset.cutWord));
  };

  /** Cut along the segment from one point to another, every 10 px. Returns its length. */
  const cutAlong = (fromX: number, fromY: number, toX: number, toY: number) => {
    const length = Math.hypot(toX - fromX, toY - fromY);
    const steps = Math.max(1, Math.ceil(length / 10));
    for (let step = 1; step <= steps; step += 1)
      cutAt(fromX + ((toX - fromX) * step) / steps, fromY + ((toY - fromY) * step) / steps);
    return length;
  };

  const overSheet = (x: number, y: number) => {
    const box = sheet.getBoundingClientRect();
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!motionOn()) return;
    const touch = event.pointerType === "touch";
    if (hand.down && event.pointerId !== hand.pointer) return;
    const lastX = hand.x;
    const lastY = hand.y;
    hand.x = event.clientX;
    hand.y = event.clientY;
    if (!hand.down) {
      if (!touch) {
        hand.want = REST_TURN;
        show(true);
        schedule();
      }
      return;
    }
    if (!hand.drawn) {
      const dx = Math.abs(hand.x - hand.fromX);
      const dy = Math.abs(hand.y - hand.fromY);
      // A touch that sets off up or down is the page being scrolled.
      if (Math.hypot(dx, dy) < 6 || (touch && dy > dx)) return;
      hand.drawn = true;
      stroked = true;
      try {
        sheet.setPointerCapture(event.pointerId);
      } catch {}
      show(true);
      cutAt(hand.fromX, hand.fromY);
    }
    const travelled = cutAlong(lastX, lastY, hand.x, hand.y);
    hand.run += travelled;
    if (travelled > 1.5)
      hand.want = Math.max(
        -0.6,
        Math.min(
          0.6,
          -Math.atan2((hand.y - lastY) * Math.sign(hand.x - lastX || 1), Math.abs(hand.x - lastX)),
        ),
      );
    schedule();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !motionOn()) return;
    hand.down = true;
    hand.drawn = false;
    hand.run = 0;
    hand.pointer = event.pointerId;
    hand.x = hand.fromX = event.clientX;
    hand.y = hand.fromY = event.clientY;
    stroked = false;
    if (event.pointerType !== "touch") event.preventDefault();
    schedule();
  };

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== hand.pointer) return;
    if (hand.drawn && event.type === "pointerup") cutAlong(hand.x, hand.y, event.clientX, event.clientY);
    hand.down = false;
    hand.pointer = -1;
    hand.want = REST_TURN;
    show(
      event.pointerType !== "touch" &&
        event.type !== "pointercancel" &&
        overSheet(event.clientX, event.clientY),
    );
    schedule();
  };

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "touch" && !hand.down && !overSheet(event.clientX, event.clientY)) show(false);
  };

  sheet.addEventListener("pointermove", onPointerMove);
  sheet.addEventListener("pointerdown", onPointerDown);
  sheet.addEventListener("pointerup", onPointerUp);
  sheet.addEventListener("pointercancel", onPointerUp);
  sheet.addEventListener("pointerleave", onPointerLeave);

  const swipeWithPair = (scissors: ScissorsPair, word: DOMRect) => {
    document.body.append(scissors.canvas);
    const run = (swipeRun += 1);
    const start = performance.now();
    swipeUntil = start + 320;
    const travel = word.width + scissors.long * 0.3;
    const step = (now: number) => {
      if (run !== swipeRun) return;
      const t = Math.min(1, (now - start) / 300);
      scissors.draw(0.5 * (1 - t * t) + 0.05, -0.04);
      const left = word.left - scissors.screw.x - scissors.long * 0.5 + travel * t;
      const top = word.top - scissors.screw.y;
      scissors.canvas.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
      if (t < 1) requestAnimationFrame(step);
      else if (hand.shown) schedule();
      else scissors.canvas.remove();
    };
    requestAnimationFrame(step);
  };

  /** Without WebGL: a drawn pair of scissors slides along the word. */
  const swipeWithIcon = (word: DOMRect) => {
    const icon = document.createElementNS(SVG_NS, "svg");
    icon.setAttribute("class", "cut__scissors");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = `<circle cx="5" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><path d="M7.5 7.6 L22 17 M7.5 16.4 L22 7"/>`;
    icon.style.left = `${word.left + window.scrollX}px`;
    icon.style.top = `${word.top + window.scrollY - 8}px`;
    document.body.append(icon);
    icon
      .animate([{ transform: "translateX(-22px)" }, { transform: `translateX(${word.width - 6}px)` }], {
        duration: 200,
        easing: "linear",
      })
      .finished.catch(() => {})
      .then(() => icon.remove());
  };

  return {
    get shown() {
      return hand.shown;
    },
    takeStrokeClick() {
      const was = stroked;
      stroked = false;
      return was;
    },
    snip() {
      hand.open = 0.04;
      schedule();
    },
    swipe(word) {
      const scissors = getPair();
      if (scissors) swipeWithPair(scissors, word);
      else {
        pairFailed = true;
        swipeWithIcon(word);
      }
    },
    destroy() {
      swipeRun += 1;
      cancelAnimationFrame(hand.frame);
      sheet.removeEventListener("pointermove", onPointerMove);
      sheet.removeEventListener("pointerdown", onPointerDown);
      sheet.removeEventListener("pointerup", onPointerUp);
      sheet.removeEventListener("pointercancel", onPointerUp);
      sheet.removeEventListener("pointerleave", onPointerLeave);
      sheet.removeAttribute("data-held");
      pair?.destroy();
      document.querySelectorAll(".cut__scissors").forEach((icon) => icon.remove());
    },
  };
}
