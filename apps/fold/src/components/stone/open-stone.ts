// "Set it in metal": opens a puzzle on the stone, over the whole page (bundle `ni`, 10473–11017).

import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { GridGame } from "@/lib/puzzles/grid-game";
import { motionOn } from "@/lib/proof";
import { Stone, type StoneFrom } from "./stone";

/**
 * Opens `game` on the stone. `desk` (the puzzle's `[data-puzzle-desk]`: its keys, and the clue line
 * of the crossword) moves into the stone while it is open and goes back to its place after. The
 * stone closes on "Back to the page" or Escape; focus then goes back to what opened it, and
 * `onClose` is called.
 *
 * Returns a function that closes the stone, or null when this device cannot draw it (no WebGL 2).
 */
export function openStone(game: GridGame, desk: HTMLElement, onClose: () => void): (() => void) | null {
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const board = desk.closest("[data-puzzle]")?.querySelector("[data-puzzle-board]")?.getBoundingClientRect();
  // With motion, the stone opens out of the board and the type drops in. Without, it is set at once.
  const from: StoneFrom | null =
    motionOn() && board && board.width > 0
      ? {
          top: Math.max(0, board.top),
          left: Math.max(0, board.left),
          right: Math.max(0, window.innerWidth - board.right),
          bottom: Math.max(0, window.innerHeight - board.bottom),
        }
      : null;

  const home = document.createComment("desk");
  desk.before(home);
  const host = document.createElement("div");
  document.body.append(host);
  document.documentElement.setAttribute("data-stone", "");
  const root = createRoot(host);

  let open = true;
  let failed = false;
  const close = () => {
    if (!open) return;
    open = false;
    root.unmount();
    host.remove();
    home.replaceWith(desk);
    document.documentElement.removeAttribute("data-stone");
    if (failed) return;
    opener?.focus({ preventScroll: true });
    onClose();
  };
  const fail = () => {
    failed = true;
  };

  // Rendered at once, so whether WebGL 2 could draw it is known before this returns.
  flushSync(() => {
    root.render(createElement(Stone, { game, desk, from, onLeave: close, onFailed: fail }));
  });
  if (failed) {
    close();
    return null;
  }
  return close;
}
