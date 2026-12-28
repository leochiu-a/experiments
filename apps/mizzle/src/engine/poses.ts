import { createTimeline, stagger } from "animejs";
import { CARRY, chapter, DESK, FIRST, LAST, STEP } from "@/lib/story";

// Everything the story moves, as plain numbers on one anime.js timeline. A thousandth of a window is a millisecond of
// it, so the scroll position is the time and any moment can be opened directly.

export const createPoses = () => {
  const pose = {
    /** Turns in radians: across the window, up and down, sideways, about its own axis. */
    roll: 0,
    pitch: 0.34,
    yaw: 0,
    spin: 0,
    /** Which point of the axis stands in the middle: 0 the glass, 2.2 half way back. */
    mid: 0,
    /** Size against the dial at rest, and how far below the middle, in window heights. */
    size: 0.84,
    drop: 0.045,
    /** 0 in the dark, 1 drawn on paper. */
    paper: 0,
    /** The light in the glass, and the first and last picture in it. */
    glow: 1,
    glass: 1,
    umbrella: 0,
    /** 0 the machine fills the window, 1 it stands in the desk. */
    desk: 0,
    lines: 0,
  };
  const staves = Array.from({ length: 6 }, () => ({ off: 0 }));
  const parts = Array.from({ length: 8 }, () => ({ out: 0 }));

  const line = createTimeline({ autoplay: false, defaults: { ease: "inOut(2)", duration: 600 } });
  const at = (v: number) => Math.round(v * 1000);
  const move = (from: number, to: number, values: Partial<typeof pose>, ease = "inOut(2)") =>
    line.add(pose, { ...values, duration: at(to - from), ease }, at(from));

  // Off the first screen, over on its side, out of its shell.
  move(0.05, 0.75, { pitch: 1.0, roll: -0.35, mid: 1.9, size: 0.62, drop: 0 });
  move(0, 1.9, { spin: 1.6 }, "linear");
  move(0.75, 1.45, { pitch: 0.5, yaw: -0.95, roll: -0.75, mid: 2.2, size: 0.52 });
  move(0.62, 0.95, { glow: 0, glass: 0 });
  line.add(
    staves,
    { off: 1, duration: 620, ease: "in(2)" },
    stagger(45, { start: 700, from: "random", seed: 4 }),
  );

  // Into the desk, on paper.
  move(1.1, DESK, { desk: 1 }, "inOut(3)");
  move(1.62, 1.74, { paper: 1 }, "linear");
  move(1.45, 2.1, { pitch: 0.62, yaw: -0.9, roll: -0.55, size: 0.6 });
  move(DESK, 2.6, { lines: 1 }, "out(2)");
  move(1.9, 3.5, { spin: 3.6 }, "linear");
  move(2.6, 3.5, { yaw: -1.35, pitch: 0.4, roll: -0.3 });
  move(3.2, 3.5, { lines: 0 }, "in(2)");
  move(3.62, 3.74, { paper: 0 }, "linear");
  move(3.55, 4.35, { desk: 0 }, "inOut(3)");

  // Round to the front, and close: the glass is all there is for eight chapters.
  move(3.5, 4.85, { pitch: 0, yaw: 0, roll: 0, mid: 0, size: 1, spin: Math.PI * 2 });
  move(4.4, 4.9, { glow: 1 });

  // What it weighs: up on its end, on paper, and one part after another leaves.
  const c = CARRY;
  move(c - 0.05, c + 0.2, { glow: 0 });
  move(c, c + 0.75, { pitch: 0.72, mid: 1.9, size: 0.55, spin: "+=0.6" as unknown as number });
  move(c + 0.62, c + 0.72, { paper: 1 }, "linear");
  move(c + 0.75, c + 2.7, { spin: "+=2.2" as unknown as number }, "linear");
  line.add(parts, { out: 1, duration: 1050, ease: "linear" }, stagger(175, { start: at(c + 0.62) }));
  move(c + 2.6, c + 3.2, { pitch: 0.1, yaw: -1.1, size: 0.56 });
  // They come home while nobody looks at the scales, and the shell shuts over them.
  line.add(parts, { out: 0, duration: 420, ease: "inOut(3)" }, stagger(30, { start: at(c + 2.95) }));
  line.add(staves, { off: 0, duration: 480, ease: "out(2)" }, stagger(45, { start: at(c + 3.25) }));
  move(c + 3.72, c + 3.82, { paper: 0 }, "linear");
  move(c + 3.4, c + 4.1, { pitch: 0, yaw: 0, mid: 0, size: 1, spin: Math.PI * 4 });
  move(c + 3.85, c + 4.15, { glow: 1 });
  move(c + 4, LAST + 0.2, { umbrella: 1 });
  move(LAST + 0.35, LAST + 1.3, { pitch: 0.34, size: 0.84 });

  return {
    pose,
    staves,
    parts,
    seek: (v: number) => line.seek(at(v), true),
  };
};

/** Which weather is on the glass at v and how far it is open. */
export function onGlass(v: number) {
  const i = Math.floor((v - FIRST) / STEP + 0.5);
  if (i < 0 || i > 7) return { i: -1, open: 0 };
  const d = Math.abs(v - chapter(i));
  return { i, open: Math.min(1, Math.max(0, (0.52 - d) / 0.24)) };
}
/** The chapters passed, for the ring: 0 before the first, 8 after the last. */
export const passed = (v: number) => Math.min(8, Math.max(0, (v - FIRST) / STEP + 0.5));
