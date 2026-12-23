import { type KeyboardEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { openStone } from "@/components/stone/open-stone";
import type { Clue, Way } from "@/lib/puzzles/crossword";
import { formatTime, type PuzzleDay } from "@/lib/puzzles/day";
import {
  activeClue,
  companyOf,
  createGridGame,
  type GridGame,
  type GridPuzzle as GridPuzzleData,
  type GridState,
  isUntouched,
  makeGridPuzzle,
  misfits,
} from "@/lib/puzzles/grid-game";
import { SUDOKU } from "@/lib/puzzles/sudoku";
import { motionOn } from "@/lib/proof";
import { usePuzzleDay } from "./use-puzzle-day";

type Name = GridPuzzleData["name"];

const COPY: Record<Name, { bar: string; title: string; how: string }> = {
  sudoku: {
    bar: "Nine by nine",
    title: "Sudoku",
    how: "Every row, every column and every box of nine takes each figure from 1 to 9 once. Tap a square, then a figure.",
  },
  crossword: {
    bar: "Five by five",
    title: "Crossword",
    how: "Tap a square, then a letter. Tap the square again to turn from across to down.",
  },
};

const WAY_WORD: Record<Way, string> = { across: "Across", down: "Down" };

const NO_STONE = "The stone cannot be drawn on this device. The puzzle is the same here on the page.";

/** Present (`""`) or absent, for the data attributes the stylesheet selects on. */
const flag = (on: boolean) => (on ? "" : undefined);

/** The sudoku or the crossword. Empty on the server; made from the reader's date once on the client. */
export function GridPuzzle({ name }: { name: Name }) {
  const day = usePuzzleDay();
  return day ? (
    <LiveGridPuzzle name={name} day={day} />
  ) : (
    <GridPuzzleView name={name} game={null} state={null} />
  );
}

function LiveGridPuzzle({ name, day }: { name: Name; day: PuzzleDay }) {
  const [game] = useState(() => createGridGame(makeGridPuzzle(name, day.number), day));
  const state = useSyncExternalStore(game.subscribe, game.getState, game.getState);
  useEffect(() => () => game.stop(), [game]);
  return <GridPuzzleView name={name} game={game} state={state} />;
}

type ViewProps = { name: Name; game: GridGame; state: GridState } | { name: Name; game: null; state: null };

function GridPuzzleView({ name, game, state }: ViewProps) {
  const board = useRef<HTMLDivElement>(null);
  const copy = COPY[name];
  const crossword = name === "crossword";
  const puzzle = game?.puzzle;
  const done = state?.done ?? false;
  const time = formatTime(state?.seconds ?? 0);
  const clue = puzzle && state ? activeClue(puzzle, state) : null;
  const clues = puzzle?.clues ?? [];

  const desk = useRef<HTMLDivElement>(null);
  /** Closes the stone while the puzzle is open on it. */
  const stone = useRef<(() => void) | null>(null);
  /** The state when the stone could not be drawn: the line under the board says so until the game moves on. */
  const [noStone, setNoStone] = useState<GridState | null>(null);
  const said =
    noStone && state && noStone.marks === state.marks && noStone.said === state.said ? NO_STONE : state?.said;

  useEffect(() => () => stone.current?.(), []);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!game || stone.current) return;
    if ((event.target as Element).closest("[data-puzzle-stone], [data-puzzle-again], a")) return;
    if (game.typed(event)) event.preventDefault();
  };

  const chooseClue = (chosen: Clue) => {
    game?.chooseClue(chosen);
    board.current?.scrollIntoView({ block: "nearest", behavior: motionOn() ? "smooth" : "auto" });
  };

  const setInMetal = () => {
    if (!game || !state || !desk.current || stone.current) return;
    stone.current = openStone(game, desk.current, () => {
      stone.current = null;
    });
    if (!stone.current) setNoStone(state);
  };

  return (
    <section
      className="puzzle span-3 box bx"
      data-puzzle={name}
      aria-labelledby={`${name}-title`}
      data-live={flag(game !== null)}
      data-done={flag(done)}
      onKeyDown={onKeyDown}
    >
      <p className="label bx__bar">{copy.bar}</p>
      <header className="puzzle__head">
        <h2 className="hed-1" id={`${name}-title`}>
          {copy.title}
        </h2>
        <p className="agate puzzle__time">
          <span className="visually-hidden">{"Time taken "}</span>
          <span data-puzzle-time="">{time}</span>
        </p>
      </header>
      <p className="agate puzzle__how">{copy.how}</p>
      <div
        ref={board}
        className="pgrid"
        data-puzzle-board=""
        role="group"
        aria-label={`${copy.title} grid`}
        data-time={game ? time : undefined}
        style={puzzle ? { "--n": String(puzzle.size) } : undefined}
      >
        {puzzle && state ? (
          <Squares puzzle={puzzle} state={state} onPick={game.pick} />
        ) : (
          <noscript>
            <p className="agate">The puzzles are made by a script from today’s date, and need it to run.</p>
          </noscript>
        )}
      </div>
      <div ref={desk} className="puzzle__desk" data-puzzle-desk="">
        {crossword ? (
          <p className="puzzle__clue" data-puzzle-clue="" aria-live="polite">
            {clue ? (
              <>
                <b>
                  {clue.number} {WAY_WORD[clue.way]}
                </b>{" "}
                {clue.text} ({clue.cells.length})
              </>
            ) : null}
          </p>
        ) : null}
        <div className="pkeys" data-puzzle-keys="">
          {puzzle?.keys.map((row, r) => (
            <div className="pkeys__row" key={r}>
              {row.map((key) =>
                key === "back" ? (
                  <button
                    type="button"
                    className="pkey pkey--wide"
                    data-key={key}
                    aria-label="Rub out"
                    key={key}
                    onClick={() => game?.press(key)}
                  >
                    {crossword ? "⌫" : "Rub out"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="pkey"
                    data-key={key}
                    key={key}
                    onClick={() => game?.press(key)}
                  >
                    {key}
                  </button>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <p className="agate puzzle__said" data-puzzle-said="" aria-live="polite">
        {said}
      </p>
      <p className="puzzle__turns">
        <button type="button" className="puzzle__stone" data-puzzle-stone="" onClick={setInMetal}>
          {done ? "Pull a proof " : "Set it in metal "}
          <span className="manicule" aria-hidden="true">
            ☞
          </span>
        </button>
        <button
          type="button"
          className="puzzle__again"
          data-puzzle-again=""
          hidden={!puzzle || !state || isUntouched(puzzle, state)}
          onClick={() => game?.startAgain()}
        >
          Start again
        </button>
      </p>
      {crossword ? (
        <div className="puzzle__clues agate">
          {(["across", "down"] as const).map((way) => (
            <div key={way}>
              <h3 className="label">{WAY_WORD[way]}</h3>
              <ol data-puzzle-clues={way}>
                {clues
                  .filter((c) => c.way === way)
                  .map((c) => (
                    <li key={`${c.number}-${c.way}`}>
                      <button
                        type="button"
                        className="pclue"
                        data-clue={`${c.number}-${c.way}`}
                        data-on={flag(clue !== null && clue.number === c.number && clue.way === c.way)}
                        onClick={() => chooseClue(c)}
                      >
                        <b>{c.number}</b> {c.text} ({c.cells.length})
                      </button>
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function Squares({
  puzzle,
  state,
  onPick,
}: {
  puzzle: GridPuzzleData;
  state: GridState;
  onPick: (cell: number) => void;
}) {
  const { size, printed, numbers } = puzzle;
  const crossword = puzzle.name === "crossword";
  const off = misfits(puzzle, state);
  const company = new Set(companyOf(puzzle, state));
  const same = !crossword && state.marks[state.selected] ? state.marks[state.selected] : "";
  const live = !state.done;

  return printed.map((print, cell) => {
    if (print === "#") return <div className="pcell pcell--block" key={cell} />;
    const mark = state.marks[cell];
    const row = Math.floor(cell / size);
    const col = cell % size;
    const number = numbers?.[cell];
    return (
      <button
        type="button"
        className="pcell"
        key={cell}
        data-cell={cell}
        data-given={flag(print !== "")}
        data-edge={!crossword && col % SUDOKU.boxCols === 0 && col > 0 ? "left" : undefined}
        data-top={flag(!crossword && row % SUDOKU.boxRows === 0 && row > 0)}
        data-selected={flag(cell === state.selected && live)}
        data-company={flag(company.has(cell) && live)}
        data-same={flag(same !== "" && mark === same && cell !== state.selected && live)}
        data-wrong={flag(off.has(cell) && print === "")}
        aria-label={`Row ${row + 1}, column ${col + 1}: ${mark || "empty"}${print ? ", printed" : ""}${off.has(cell) ? ", does not fit" : ""}`}
        onClick={() => onPick(cell)}
      >
        {number ? <span className="pcell__n">{number}</span> : null}
        <span className="pcell__mark">{mark}</span>
      </button>
    );
  });
}
