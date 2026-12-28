// The one timetable, in window heights scrolled. The markup (data-cue) and the engine both read it.
export const DESK = 2;
export const FIRST = 5.1;
export const STEP = 1.15;
export const CARRY = FIRST + 8 * STEP;
export const LAST = CARRY + 4.4;
/** Height of the pinned stage. It lets go one window before its end. */
export const STAGE = LAST + 1.65;

export const chapter = (i: number) => FIRST + i * STEP;
export const cue = (from: number, to: number) => `${from.toFixed(2)} ${to.toFixed(2)}`;
