import type { RollPath } from "@/lib/pages";

// The contents of the edition, as listed in the panel that rises from the slug bar. Each page has
// its plate colour (the patch), its number, its word and its headline.
export type ContentsEntry = {
  path: RollPath;
  plate: "k" | "c" | "m" | "y" | "cm" | "cy" | "my";
  no: string;
  word: string;
  hed: string;
};

export const CONTENTS: ContentsEntry[] = [
  { path: "/", plate: "k", no: "Page 1", word: "Fold", hed: "Best stories move to the top half" },
  { path: "/web/", plate: "c", no: "Page 2", word: "Web", hed: "Paper now arrives on the web" },
  {
    path: "/markup/",
    plate: "m",
    no: "Page 3",
    word: "Markup",
    hed: "Editor takes blue pencil to manuscript",
  },
  {
    path: "/leading/",
    plate: "y",
    no: "Page 4",
    word: "Leading",
    hed: "Printers put lead between the lines",
  },
  {
    path: "/cut-and-paste/",
    plate: "cm",
    no: "Page 5",
    word: "Cut and paste",
    hed: "Editors’ scissors reach the screen",
  },
  {
    path: "/puzzles/",
    plate: "cy",
    no: "Back page",
    word: "Puzzles",
    hed: "Sudoku, crossword and Spot the typo",
  },
  { path: "/colophon/", plate: "my", no: "Last page", word: "Colophon", hed: "A printer’s closing note" },
];

export function contentsEntry(path: RollPath): ContentsEntry {
  return CONTENTS.find((entry) => entry.path === path) ?? CONTENTS[0];
}
