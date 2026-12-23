import { seededRandom, shuffle } from "./day";

export const SUDOKU = { size: 9, boxRows: 3, boxCols: 3 } as const;

/** How many figures are left printed: the generator stops taking them out at this many. */
const MIN_GIVEN = 34;

/** For each square, every other square in its row, column and box. */
export const SUDOKU_PEERS: readonly (readonly number[])[] = (() => {
  const { size, boxRows, boxCols } = SUDOKU;
  return Array.from({ length: size * size }, (_, cell) => {
    const row = Math.floor(cell / size);
    const col = cell % size;
    const peers: number[] = [];
    for (let other = 0; other < size * size; other += 1) {
      if (other === cell) continue;
      const r = Math.floor(other / size);
      const c = other % size;
      const sameBox =
        Math.floor(r / boxRows) === Math.floor(row / boxRows) &&
        Math.floor(c / boxCols) === Math.floor(col / boxCols);
      if (r === row || c === col || sameBox) peers.push(other);
    }
    return peers;
  });
})();

/** Counts the solutions of a grid (0 = empty square), stopping once it reaches `limit`. Fills `grid` in place and empties it again. */
function countSolutions(grid: number[], limit = 2): number {
  const { size } = SUDOKU;
  let best = -1;
  let fewest = size + 1;
  let options: number[] = [];
  for (let cell = 0; cell < grid.length; cell += 1) {
    if (grid[cell]) continue;
    const taken = new Set(SUDOKU_PEERS[cell].map((peer) => grid[peer]));
    const free: number[] = [];
    for (let figure = 1; figure <= size; figure += 1) if (!taken.has(figure)) free.push(figure);
    if (free.length < fewest) {
      fewest = free.length;
      best = cell;
      options = free;
      if (fewest === 0) return 0;
    }
  }
  if (best < 0) return 1;
  let found = 0;
  for (const figure of options) {
    grid[best] = figure;
    found += countSolutions(grid, limit - found);
    grid[best] = 0;
    if (found >= limit) break;
  }
  return found;
}

export type Sudoku = {
  /** The printed figures, 0 where the reader fills in. */
  given: number[];
  solution: number[];
};

/** The day's sudoku: a shuffled pattern grid, then figures taken out while the answer stays the only one. */
export function makeSudoku(dayNumber: number): Sudoku {
  const { size, boxRows, boxCols } = SUDOKU;
  const random = seededRandom(dayNumber * 2654435761 + 17);
  const bands = size / boxRows;
  const stacks = size / boxCols;
  const rows = shuffle([...Array(bands).keys()], random).flatMap((band) =>
    shuffle([...Array(boxRows).keys()], random).map((r) => band * boxRows + r),
  );
  const cols = shuffle([...Array(stacks).keys()], random).flatMap((stack) =>
    shuffle([...Array(boxCols).keys()], random).map((c) => stack * boxCols + c),
  );
  const figures = shuffle([...Array(size).keys()], random).map((n) => n + 1);
  const solution = rows.flatMap((row) =>
    cols.map((col) => figures[((row % boxRows) * boxCols + Math.floor(row / boxRows) + col) % size]),
  );
  const given = [...solution];
  let left = given.length;
  for (const cell of shuffle([...given.keys()], random)) {
    if (left <= MIN_GIVEN) break;
    const figure = given[cell];
    given[cell] = 0;
    if (countSolutions([...given]) === 1) left -= 1;
    else given[cell] = figure;
  }
  return { given, solution };
}
