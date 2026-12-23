// One game of sudoku or crossword: the squares, the selection, the clock and the checking.
// A small store: the board on the page renders from it, and the stone can play the same game.

import { type Clue, makeCrossword, type Way } from "./crossword";
import { formatTime, type PuzzleDay } from "./day";
import { loadSaved, save, startClock } from "./saved";
import { makeSudoku, SUDOKU, SUDOKU_PEERS } from "./sudoku";

export type GridPuzzle = {
  name: "sudoku" | "crossword";
  title: string;
  size: number;
  /** What is printed in each square: a figure, `#` for a black square, or empty for the reader. */
  printed: string[];
  solution: string[];
  numbers?: number[];
  clues?: Clue[];
  /** The key rows under the board; `back` rubs out. */
  keys: string[][];
};

export type GridState = {
  /** What is in each square now: printed, entered, `#` or empty. */
  marks: string[];
  seconds: number;
  done: boolean;
  /** Crossword squares marked wrong by the last check. */
  wrong: ReadonlySet<number>;
  selected: number;
  way: Way;
  /** Whether the reader has picked a square yet; picking it again then turns the crossword way. */
  picked: boolean;
  /** The line under the board. */
  said: string;
};

/** What changed, for whoever plays along (the stone lifts a type when a square is `set`). */
export type GridChange = { set?: number; cleared?: number; solved?: boolean };

export type KeyPress = Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey">;

/** A square as the stone needs it. */
export type StoneCell = { block: boolean; glyph: string; given: boolean; wrong: boolean; company: boolean };

const solvedLine = (seconds: number) => `Solved in ${formatTime(seconds)}. Pull a proof of it on the stone.`;

const isCrossword = (puzzle: GridPuzzle) => puzzle.name === "crossword";

/** The day's sudoku or crossword, ready to play. */
export function makeGridPuzzle(name: GridPuzzle["name"], dayNumber: number): GridPuzzle {
  if (name === "sudoku") {
    const { given, solution } = makeSudoku(dayNumber);
    return {
      name,
      title: "Sudoku",
      size: SUDOKU.size,
      printed: given.map((figure) => (figure ? String(figure) : "")),
      solution: solution.map(String),
      keys: [
        ["1", "2", "3", "4", "5"],
        ["6", "7", "8", "9", "back"],
      ],
    };
  }
  const crossword = makeCrossword(dayNumber);
  return {
    name,
    title: "Crossword",
    size: crossword.size,
    printed: crossword.letters.map((letter) => (letter === "#" ? "#" : "")),
    solution: crossword.letters,
    numbers: crossword.numbers,
    clues: crossword.clues,
    keys: ["QWERTYUIOP".split(""), "ASDFGHJKL".split(""), [..."ZXCVBNM".split(""), "back"]],
  };
}

export const firstEmpty = (puzzle: GridPuzzle) =>
  Math.max(
    0,
    puzzle.printed.findIndex((p) => p === ""),
  );

export const cluesAt = (puzzle: GridPuzzle, cell: number) =>
  (puzzle.clues ?? []).filter((c) => c.cells.includes(cell));

/** The clue being answered: the one through the selected square that runs the current way. */
export function activeClue(puzzle: GridPuzzle, state: GridState): Clue | null {
  const through = cluesAt(puzzle, state.selected);
  return through.find((c) => c.way === state.way) ?? through[0] ?? null;
}

/** The squares that keep the selected one company: the word for a crossword, the row, column and box for a sudoku. */
export function companyOf(puzzle: GridPuzzle, state: GridState): readonly number[] {
  return isCrossword(puzzle) ? (activeClue(puzzle, state)?.cells ?? []) : SUDOKU_PEERS[state.selected];
}

/** Squares to mark as not fitting: the last check's for a crossword, any figure met again in its row, column or box for a sudoku. */
export function misfits(puzzle: GridPuzzle, state: GridState): ReadonlySet<number> {
  if (isCrossword(puzzle)) return state.wrong;
  const clash = new Set<number>();
  state.marks.forEach((mark, cell) => {
    if (mark && SUDOKU_PEERS[cell].some((peer) => state.marks[peer] === mark)) clash.add(cell);
  });
  return clash;
}

/** Whether the board is as printed, with nothing entered and nothing to start again. */
export const isUntouched = (puzzle: GridPuzzle, state: GridState) =>
  state.marks.every((mark, cell) => mark === puzzle.printed[cell]);

export type GridGame = ReturnType<typeof createGridGame>;

export function createGridGame(puzzle: GridPuzzle, day: PuzzleDay) {
  const crossword = isCrossword(puzzle);
  const { printed, solution, size } = puzzle;
  const saved = loadSaved(puzzle.name, day.key);
  const savedMarks = saved && saved.marks.length === printed.length ? [...saved.marks] : null;
  const seconds = saved?.seconds ?? 0;
  const done = saved?.done ?? false;

  let state: GridState = {
    marks: savedMarks ?? [...printed],
    seconds,
    done,
    wrong: new Set(),
    selected: firstEmpty(puzzle),
    way: "across",
    picked: false,
    said: done ? solvedLine(seconds) : "",
  };
  const listeners = new Set<(change: GridChange) => void>();
  let stopClock: (() => void) | null = null;

  const set = (patch: Partial<GridState>, change: GridChange = {}) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener(change));
  };
  const keep = () =>
    save(puzzle.name, day.key, { marks: state.marks, seconds: state.seconds, done: state.done });

  const runClock = () => {
    if (stopClock || state.done) return;
    stopClock = startClock(() => {
      set({ seconds: state.seconds + 1 });
      if (state.seconds % 5 === 0) keep();
    });
  };
  const haltClock = () => {
    stopClock?.();
    stopClock = null;
  };

  /** Once every square is filled: mark what is wrong, or finish. */
  const check = () => {
    if (!state.marks.every((mark) => mark !== "")) return;
    const wrong = state.marks
      .map((mark, cell) => (mark === solution[cell] ? -1 : cell))
      .filter((cell) => cell >= 0);
    if (wrong.length === 0) {
      haltClock();
      state = { ...state, done: true, said: solvedLine(state.seconds) };
      keep();
      set({}, { solved: true });
    } else if (crossword) {
      set({
        wrong: new Set(wrong),
        said:
          wrong.length === 1
            ? "One letter is not right. It is marked."
            : `${wrong.length} letters are not right. They are marked.`,
      });
    } else {
      set({ said: "Some figures clash. They are marked." });
    }
  };

  const pick = (cell: number) => {
    if (printed[cell] === "#" || cell < 0 || cell >= printed.length) return;
    let way = state.way;
    const through = cluesAt(puzzle, cell);
    if (crossword && state.picked && cell === state.selected && through.length > 1)
      way = way === "across" ? "down" : "across";
    else if (crossword && !through.some((c) => c.way === way)) way = through[0]?.way ?? way;
    set({ selected: cell, way, picked: true });
  };

  const rubOut = () => {
    if (printed[state.selected] !== "") return;
    let selected = state.selected;
    if (crossword && !state.marks[selected]) {
      const word = companyOf(puzzle, state);
      const at = word.indexOf(selected);
      if (at > 0) selected = word[at - 1];
    }
    const marks = [...state.marks];
    const wrong = new Set(state.wrong);
    let change: GridChange = {};
    if (printed[selected] === "") {
      if (marks[selected] !== "") change = { cleared: selected };
      marks[selected] = "";
      wrong.delete(selected);
    }
    state = { ...state, selected, marks, wrong, said: "" };
    keep();
    set({}, change);
  };

  /** A key from the keys under the board, or typed: a figure or letter, or `back`. */
  const press = (key: string) => {
    if (state.done) return;
    if (key === "back") return rubOut();
    const cell = state.selected;
    if (printed[cell] !== "") return;
    runClock();
    const marks = [...state.marks];
    marks[cell] = !crossword && marks[cell] === key ? "" : key;
    const wrong = new Set(state.wrong);
    wrong.delete(cell);
    let selected = cell;
    if (crossword) {
      const word = companyOf(puzzle, state);
      const at = word.indexOf(cell);
      if (at >= 0 && at < word.length - 1) selected = word[at + 1];
    }
    state = { ...state, marks, wrong, selected, said: "" };
    keep();
    set({}, marks[cell] ? { set: cell } : { cleared: cell });
    check();
  };

  /** Arrow keys: step to the next open square, wrapping round the edge. */
  const step = (dx: number, dy: number) => {
    let row = Math.floor(state.selected / size);
    let col = state.selected % size;
    for (let i = 0; i < size; i += 1) {
      row = (row + dy + size) % size;
      col = (col + dx + size) % size;
      if (printed[row * size + col] !== "#") break;
    }
    const cell = row * size + col;
    if (printed[cell] === "#") return;
    let way: Way = crossword ? (dx ? "across" : "down") : state.way;
    if (crossword && !cluesAt(puzzle, cell).some((c) => c.way === way))
      way = cluesAt(puzzle, cell)[0]?.way ?? way;
    set({ selected: cell, way });
  };

  /** A key typed on the keyboard. True when the game used it. */
  const typed = (event: KeyPress): boolean => {
    if (event.metaKey || event.ctrlKey || event.altKey) return false;
    const { key } = event;
    if (key === "ArrowLeft") step(-1, 0);
    else if (key === "ArrowRight") step(1, 0);
    else if (key === "ArrowUp") step(0, -1);
    else if (key === "ArrowDown") step(0, 1);
    else if (key === "Backspace" || key === "Delete") press("back");
    else if (crossword && /^[a-zA-Z]$/.test(key)) press(key.toUpperCase());
    else if (!crossword && /^[1-9]$/.test(key) && Number(key) <= size) press(key);
    else return false;
    return true;
  };

  /** A clue in the list: answer it from its first empty square. */
  const chooseClue = (clue: Clue) => {
    state = {
      ...state,
      way: clue.way,
      selected: clue.cells.find((cell) => !state.marks[cell]) ?? clue.cells[0],
    };
    listeners.forEach((listener) => listener({}));
  };

  const startAgain = () => {
    haltClock();
    state = {
      ...state,
      marks: [...printed],
      wrong: new Set(),
      seconds: 0,
      done: false,
      selected: firstEmpty(puzzle),
      said: "",
    };
    keep();
    set({});
  };

  return {
    puzzle,
    day,
    getState: () => state,
    subscribe(listener: (change: GridChange) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    pick,
    press,
    typed,
    chooseClue,
    startAgain,
    /** Stop the clock and keep the progress (the board is leaving the page). */
    stop() {
      haltClock();
      keep();
    },
    time: () => formatTime(state.seconds),
    /** The selected square, or -1 once solved. */
    selected: () => (state.done ? -1 : state.selected),
    solved: () => state.done,
    cells(): StoneCell[] {
      const off = misfits(puzzle, state);
      const company = new Set(companyOf(puzzle, state));
      return state.marks.map((mark, cell) => ({
        block: mark === "#",
        glyph: mark === "#" ? "" : mark,
        given: printed[cell] !== "" && printed[cell] !== "#",
        wrong: off.has(cell) && printed[cell] === "",
        company: company.has(cell),
      }));
    },
  };
}
