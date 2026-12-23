import { Fragment, type MouseEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { formatTime, type PuzzleDay } from "@/lib/puzzles/day";
import { bareWord } from "@/lib/puzzles/typo";
import { createTypoGame, type TypoGame, type TypoState } from "@/lib/puzzles/typo-game";
import { usePuzzleDay } from "./use-puzzle-day";

const flag = (on: boolean) => (on ? "" : undefined);

/** Spot the typo. Empty on the server; the day's paragraph is set on the client. */
export function TypoPuzzle() {
  const day = usePuzzleDay();
  return day ? <LiveTypoPuzzle day={day} /> : <TypoPuzzleView game={null} state={null} />;
}

function LiveTypoPuzzle({ day }: { day: PuzzleDay }) {
  const [game] = useState(() => createTypoGame(day));
  const state = useSyncExternalStore(game.subscribe, game.getState, game.getState);
  useEffect(() => () => game.stop(), [game]);
  return <TypoPuzzleView game={game} state={state} />;
}

type ViewProps = { game: TypoGame; state: TypoState } | { game: null; state: null };

function TypoPuzzleView({ game, state }: ViewProps) {
  const copy = useRef<HTMLParagraphElement>(null);
  const time = formatTime(state?.seconds ?? 0);
  const left =
    !game || !state
      ? "5 to find"
      : state.done
        ? "All found"
        : `${game.slips.length - state.found.size} to find`;

  const strike = (event: MouseEvent<HTMLButtonElement>, index: number) => {
    if (game?.strike(index) !== "miss") return;
    // Flash the word: restart its miss animation even if it is still running.
    const word = event.currentTarget;
    word.removeAttribute("data-miss");
    void word.offsetWidth;
    word.setAttribute("data-miss", "");
  };

  const startAgain = () => {
    copy.current?.querySelectorAll("[data-miss]").forEach((word) => word.removeAttribute("data-miss"));
    game?.startAgain();
  };

  return (
    <section
      className="puzzle puzzle--typo span-6 box bx"
      data-puzzle="typo"
      aria-labelledby="typo-title"
      data-live={flag(game !== null)}
      data-done={flag(state?.done ?? false)}
    >
      <p className="label bx__bar">Blue pencil, against the clock</p>
      <header className="puzzle__head">
        <h2 className="hed-1" id="typo-title">
          Spot the typo
        </h2>
        <p className="agate puzzle__time">
          <span data-typo-left="">{left}</span>
          {" · "}
          <span className="visually-hidden">{"Time taken "}</span>
          <span data-puzzle-time="">{time}</span>
        </p>
      </header>
      <p className="agate puzzle__how">
        Five slips have been set into this paragraph of the paper. Tap each word that is wrong, and the blue
        pencil puts it right. A word that was right costs five seconds.
      </p>
      <div className="markup__sheet" data-time={game ? time : undefined}>
        <p className="markup__copy typo__copy" data-typo-copy="" ref={copy}>
          {game && state
            ? game.words.map((word, i) => {
                const found = state.found.has(i);
                const right = bareWord(word.right);
                return (
                  <Fragment key={i}>
                    <button
                      type="button"
                      className="typo__word"
                      data-word={i}
                      data-found={flag(found)}
                      aria-label={found ? `${word.shown}, struck out. It should be ${right}` : undefined}
                      disabled={found}
                      onClick={(event) => strike(event, i)}
                    >
                      {found ? (
                        <>
                          <del>{word.shown}</del>
                          <ins>{right}</ins>
                        </>
                      ) : (
                        word.shown
                      )}
                    </button>
                    {i < game.words.length - 1 ? " " : null}
                  </Fragment>
                );
              })
            : null}
        </p>
      </div>
      <p className="agate puzzle__said" data-puzzle-said="" aria-live="polite">
        {state?.said}
      </p>
      <p className="puzzle__turns">
        <button
          type="button"
          className="puzzle__again"
          data-puzzle-again=""
          hidden={!state || (state.found.size === 0 && state.seconds === 0)}
          onClick={startAgain}
        >
          Start again
        </button>
      </p>
    </section>
  );
}
