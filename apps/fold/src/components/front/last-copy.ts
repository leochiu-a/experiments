// The last copy, thrown away at the end of the roll (colophon: "Throw it away"), lands in the basket
// on the spiked page. The end roll hands its print over here before it goes to /the-last-copy/, and
// the spiked page takes it on arrival (bundle `di`, and the `ui` it sets). It only survives a
// client-side navigation; after a full load the basket has no last copy in it.

export type LastCopy = {
  /** The top half of the folded copy, as printed. */
  print: HTMLCanvasElement;
  /** Where it was on the screen when it was thrown, in viewport pixels. */
  box: { left: number; top: number; width: number; height: number };
};

/** Where the end roll sends the reader after throwing the last copy away (bundle `vi`). */
export const LAST_COPY_PATH = "/the-last-copy/";

let thrown: LastCopy | null = null;

/** Hand the thrown copy to the spiked page (bundle `di`). Call before navigating to LAST_COPY_PATH. */
export function handToSpike(copy: LastCopy): void {
  thrown = copy;
}

/** The thrown copy, once: whoever takes it empties the hand. */
export function takeLastCopy(): LastCopy | null {
  const copy = thrown;
  thrown = null;
  return copy;
}
