// The pages on the roll, in the order they come off the press.
export type RollPath =
  | "/"
  | "/web/"
  | "/markup/"
  | "/leading/"
  | "/cut-and-paste/"
  | "/puzzles/"
  | "/colophon/";

export type RollPage = {
  path: RollPath;
  title: string;
  description: string;
};

export const ROLL: RollPage[] = [
  {
    path: "/",
    title: "The Fold. Every story true. None of it new.",
    description: "A newspaper about the words the web took from print. Every story true. None of it new.",
  },
  {
    path: "/web/",
    title: "Paper now arrives on the web. The Fold",
    description: "Presses are fed from one continuous roll. Printers call it a web",
  },
  {
    path: "/markup/",
    title: "Editor takes blue pencil to manuscript. The Fold",
    description: "Marks in the margin tell the typesetter what each line should be",
  },
  {
    path: "/leading/",
    title: "Printers put lead between the lines. The Fold",
    description: "Thin metal strips open up the page. Readers report relief",
  },
  {
    path: "/cut-and-paste/",
    title: "Editors’ scissors reach the screen. The Fold",
    description: "Xerox borrows two words from publishing. The glue stays behind",
  },
  {
    path: "/puzzles/",
    title: "Puzzles. The Fold",
    description:
      "The day’s sudoku, crossword and Spot the typo, made new at midnight. Play them on the page, or set in metal type.",
  },
  {
    path: "/colophon/",
    title: "Colophon. The Fold",
    description: "The last page of the paper: a printer's closing note.",
  },
];

export const PRESS_PAGES = [
  { path: "/", name: "Fold", page: 1 },
  { path: "/web/", name: "Web", page: 2 },
  { path: "/markup/", name: "Markup", page: 3 },
  { path: "/leading/", name: "Leading", page: 4 },
  { path: "/cut-and-paste/", name: "Cut and paste", page: 5 },
];

export function rollPage(path: RollPath): RollPage {
  const page = ROLL.find((p) => p.path === path);
  if (!page) throw new Error(`Not on the roll: ${path}`);
  return page;
}
