// The copy on the blue-pencil desk, and how its marks read as HTML (bundle `yn`, `bn`, `wn`'s `f`).

export type Mark = "strike" | "italic" | "bold" | "insert";

export const MARKS: readonly Mark[] = ["strike", "italic", "bold", "insert"];

/** The tag each pencil mark stands for. */
export const MARK_TAG: Record<Mark, "del" | "em" | "strong" | "ins"> = {
  strike: "del",
  italic: "em",
  bold: "strong",
  insert: "ins",
};

/** What the desk says once the typesetter has read a mark. */
export const MARK_SAID: Record<Mark, string> = {
  strike: "Deleted",
  italic: "Set in italic",
  bold: "Set in bold",
  insert: "Inserted",
};

export type Word = {
  text: string;
  mark?: Mark;
  /** Marked a moment ago: the pencil is still drawing and the typesetter has not set it yet. */
  fresh?: boolean;
  /** Written in with a caret; not part of the original copy. */
  added?: boolean;
};

export const COPY =
  "An editor marks the copy before it it goes to the typesetter. A line through a word tells the typesetter to take it out. One line under a word asks for italic and a wavy line asks for bold. Where a word is the editor draws a caret and writes it in.";

export const cleanCopy = (): Word[] =>
  COPY.trim()
    .split(/\s+/)
    .map((text) => ({ text }));

/** A word's mark as the typesetter sees it: not until the pencil has finished. */
const setMark = (word: Word) => (word.mark && !word.fresh ? word.mark : undefined);

export type Run = { mark?: Mark; words: { word: Word; index: number }[] };

/** Neighbouring words that share a set mark go into one tag, as `<del>it it</del>`. */
export function runs(words: Word[]): Run[] {
  const out: Run[] = [];
  words.forEach((word, index) => {
    const mark = setMark(word);
    const last = out.at(-1);
    if (last && last.mark === mark) last.words.push({ word, index });
    else out.push({ mark, words: [{ word, index }] });
  });
  return out;
}

export const clearFresh = (words: Word[]): Word[] =>
  words.map((word) => (word.fresh ? { ...word, fresh: undefined } : word));
