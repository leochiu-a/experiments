"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { startStone } from "./scene";
import type { GridGame } from "@/lib/puzzles/grid-game";

/** Where the puzzle's board is on the screen: the stone opens out from it. */
export type StoneFrom = { top: number; left: number; right: number; bottom: number };

type StoneProps = {
  game: GridGame;
  /** The puzzle's desk (`[data-puzzle-desk]`), lent to the stone while it is open. */
  desk: HTMLElement;
  /** The board's place, to open from with motion; null to be set at once. */
  from: StoneFrom | null;
  onLeave(): void;
  /** WebGL 2 could not draw the stone. */
  onFailed(): void;
};

/** The stone desk: the forme in WebGL behind a bar, the puzzle's own desk below, and the proof when it is pulled. */
export function Stone({ game, desk, from, onLeave, onFailed }: StoneProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const leaveRef = useRef<HTMLButtonElement>(null);
  const proofLeaveRef = useRef<HTMLButtonElement>(null);
  const [set, setSet] = useState(from === null);
  const [pulled, setPulled] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const [time, setTime] = useState("");

  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const holder = deskRef.current!;
    holder.append(desk);
    const stop = startStone({
      canvas: canvasRef.current!,
      stage,
      desk: holder,
      game,
      motion: from !== null,
      onSet: () => setSet(true),
      onTime: setTime,
      onPull: () => setPulled(true),
      onRead: setSaid,
      onLeave,
    });
    if (!stop) {
      onFailed();
      return;
    }
    leaveRef.current?.focus({ preventScroll: true });
    return stop;
  }, [game, desk, from, onLeave, onFailed]);

  useEffect(() => {
    if (said !== null) proofLeaveRef.current?.focus();
  }, [said]);

  const style = from
    ? ({
        "--from-top": `${from.top.toFixed(0)}px`,
        "--from-left": `${from.left.toFixed(0)}px`,
        "--from-right": `${from.right.toFixed(0)}px`,
        "--from-bottom": `${from.bottom.toFixed(0)}px`,
      } as CSSProperties)
    : undefined;

  return (
    <div
      ref={stageRef}
      className="stone"
      role="dialog"
      aria-modal="true"
      aria-label={`${game.puzzle.title}, set in metal type on the stone`}
      data-lenis-prevent=""
      style={style}
      data-opening={set ? undefined : ""}
      data-set={set ? "" : undefined}
      data-proof={pulled ? "" : undefined}
    >
      <canvas
        ref={canvasRef}
        className="stone__scene"
        role="img"
        aria-label={`The ${game.puzzle.title.toLowerCase()} as a forme of metal type. The squares and keys below play it.`}
      />
      <header className="stone__bar">
        <p className="label">{game.puzzle.title}</p>
        <p className="agate stone__time" data-stone-time="">
          {time}
        </p>
        <button ref={leaveRef} type="button" className="stone__leave" data-stone-leave="" onClick={onLeave}>
          Back to the page
        </button>
      </header>
      <div ref={deskRef} className="stone__desk" data-stone-desk="" />
      <div className="stone__proof" data-stone-proof="" hidden={said === null}>
        <p className="stone__said" aria-live="polite">
          {said}
        </p>
        <button
          ref={proofLeaveRef}
          type="button"
          className="stone__leave stone__leave--proof"
          data-stone-leave=""
          onClick={onLeave}
        >
          Back to the page
        </button>
      </div>
    </div>
  );
}
