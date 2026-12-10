// Stub: the stone desk ("set it in metal") is built separately and replaces this file.

export type StoneOptions = {
  kind: "sudoku" | "crossword";
  /** Each square as it stands: a figure or letter, `#` for a black square, empty when not filled. */
  cells: string[];
  size: number;
  title: string;
};

export function openStone(options: StoneOptions): void {
  void options;
}
