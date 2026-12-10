// The clippings on the desk, cut up into words. Every word has an index across the whole sheet;
// a note is a list of those indexes, and so is the `?note=` link that sends it.

/** The face a line is set in. It is the line's class, and the class of a slip cut from it. */
export type Face = "hed-3" | "cut__text" | "agate";

export type Clipping = { label: string; face: Face; lines: string[] };

export const CLIPPINGS: Clipping[] = [
  {
    label: "Headlines",
    face: "hed-3",
    lines: [
      "Best stories move to the top half",
      "Paper now arrives on the web",
      "Editor takes blue pencil to manuscript",
      "Printers put lead between the lines",
      "Editors’ scissors reach the screen",
      "Capitals move upstairs",
      "One letter, two readers",
      "Printers coin new word, everyone repeats it",
    ],
  },
  {
    label: "From page 5",
    face: "cut__text",
    lines: [
      "Two researchers at Xerox have finished an editor in which text is moved in two steps, called cut and paste. The words come from publishing, where the work is done with blades and glue.",
    ],
  },
  {
    label: "Under the masthead",
    face: "agate",
    lines: ["Every story true. None of it new."],
  },
];

export type Word = { id: number; text: string; face: Face };

/** Each line of each clipping as its words, numbered in reading order across the sheet. */
export const SHEET: { label: string; lines: { face: Face; words: Word[] }[] }[] = (() => {
  let next = 0;
  return CLIPPINGS.map(({ label, face, lines }) => ({
    label,
    lines: lines.map((line) => ({
      face,
      words: line
        .trim()
        .split(/\s+/)
        .map((text) => ({ id: next++, text, face })),
    })),
  }));
})();

export const WORDS: Word[] = SHEET.flatMap((clipping) => clipping.lines.flatMap((line) => line.words));

/** The note holds no more than this many words. */
export const NOTE_LIMIT = 24;

/** Each slip is pasted at its own slight angle, in degrees. */
export const tiltOf = (id: number) => (((id * 37) % 9) - 4) * 0.55;

export const noteText = (note: number[]) => note.map((id) => WORDS[id].text).join(" ");

/** Read a note from a `?note=` value: word indexes joined by dots. */
export function parseNote(value: string): number[] {
  return value
    .split(".")
    .map(Number)
    .filter((id, at, all) => Number.isInteger(id) && id >= 0 && id < WORDS.length && all.indexOf(id) === at)
    .slice(0, NOTE_LIMIT);
}
