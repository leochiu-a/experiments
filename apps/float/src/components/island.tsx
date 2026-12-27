import { useEffect, useRef, useState } from "react";
import { BOARD } from "@/lib/board";
import { giveUp, setMotion } from "@/lib/motion";
import { SUNRISE } from "@/lib/places";
import { type Island, set, useIsland } from "@/lib/state";
import { MapPanel } from "./map";
import { Menu } from "./menu";

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, "0")}`;

export function IslandView({ on }: { on: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [island, setIsland] = useState<Island | null>(null);

  useEffect(() => {
    // The first half is for the build: effects never run in the Worker, but without it three.js and Rapier are packed
    // into the Worker all the same, 2 MB of its 10.
    if (import.meta.env.SSR || !on) return;
    let left = false;
    let running: Island | null = null;
    document.documentElement.dataset.running = "";
    set({ loaded: 0.1 });
    import("@/engine/main")
      .then(({ start }) => start(host.current!, () => left))
      .then((made) => {
        if (left) return made?.stop();
        if (!made) return giveUp();
        running = made;
        setIsland(made);
      })
      .catch((error) => {
        console.warn("The island could not be built; showing the paper round.", error);
        if (!left) giveUp();
      });
    return () => {
      left = true;
      running?.stop();
      setIsland(null);
      delete document.documentElement.dataset.running;
    };
  }, [on]);

  return (
    <div className="island">
      <div className="stage" ref={host} />
      <Loader />
      {island && <Hud island={island} />}
    </div>
  );
}

function Loader() {
  const { loaded } = useIsland();
  const share = Math.round(loaded * 100);
  return (
    <div
      className="loader"
      role="progressbar"
      aria-label="Loading the island"
      aria-valuenow={share}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg viewBox="0 0 60 120" aria-hidden="true">
        <clipPath id="milk">
          <path d="M22 14v14c0 9-14 13-14 30v46c0 7 4 10 10 10h24c6 0 10-3 10-10V58c0-17-14-21-14-30V14Z" />
        </clipPath>
        <g clipPath="url(#milk)">
          <rect width="60" height="120" className="loader-glass" />
          <rect
            width="60"
            height="104"
            y="14"
            className="loader-milk"
            style={{ transform: `translateY(${104 - loaded * 104}px)` }}
          />
        </g>
        <path className="loader-foil" d="M20 5h20l2 10H18Z" />
      </svg>
      <p>Filling up, {share}%</p>
    </div>
  );
}

function Hud({ island }: { island: Island }) {
  const state = useIsland();
  const { phase, prompt, notice, round, touch, panel } = state;
  const press = (act: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
    act();
    // Keys go back to the float.
    e.currentTarget.blur();
  };
  if (phase === "title")
    return (
      <div className="title">
        <h1>Float</h1>
        <p>An island, a milk van, and nobody up yet.</p>
        <button type="button" className="go" onClick={island.begin}>
          {touch ? "Tap to start" : "Click or press Enter"}
        </button>
        <p className="title-aside">
          Makes sounds.{" "}
          <button type="button" className="plain" onClick={() => setMotion(false)}>
            Read it on paper instead
          </button>
        </p>
      </div>
    );
  if (phase !== "drive") return null;
  return (
    <>
      <div className="corner">
        <button type="button" className="square" aria-label="Menu" onClick={press(() => island.open("menu"))}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <button type="button" className="square" aria-label="Map" onClick={press(() => island.open("map"))}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11Z" />
            <circle cx="12" cy="10" r="2.200" />
          </svg>
        </button>
        <button
          type="button"
          className="square"
          aria-label="Sound"
          aria-pressed={state.sound}
          onClick={press(island.mute)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d={
                state.sound
                  ? "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"
                  : "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5"
              }
            />
          </svg>
        </button>
      </div>
      <div className="top">
        {round && <Score island={island} press={press} />}
        <Toast />
      </div>
      {notice === null && prompt && (
        <button type="button" className="prompt" onClick={press(island.interact)}>
          {!touch && <kbd>Enter</kbd>}
          {prompt}
        </button>
      )}
      {notice === null && !prompt && !round && <Hint touch={touch} />}
      {notice !== null && <Notice island={island} at={notice} press={press} />}
      {(panel === "menu" || panel === "book") && (
        <Menu island={island} tab={panel === "book" ? "book" : "home"} />
      )}
      {panel === "map" && <MapPanel island={island} />}
    </>
  );
}

type Press = (act: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => void;

function Score({ island, press }: { island: Island; press: Press }) {
  const round = useIsland().round!;
  const { stage, seconds, served } = round;
  return (
    <div className="card score" role="status" aria-live={stage === "out" ? "off" : "polite"}>
      {stage === "counting" && (
        <>
          <b className="big">{seconds}</b>
          <span>Six doorsteps, then home.</span>
        </>
      )}
      {stage === "out" && (
        <>
          <b className="big">{clock(seconds)}</b>
          <span>{served < 6 ? `${served} of 6 delivered` : "All delivered. Home!"}</span>
        </>
      )}
      {stage === "home" && (
        <>
          <b className="big">{clock(seconds)}</b>
          <span>
            {seconds < SUNRISE ? "Home before the sun." : "Late. They had it black."}
            {round.best !== null && ` Best ${clock(round.best)}.`}
          </span>
        </>
      )}
      {stage !== "counting" && (
        <span className="row">
          {stage === "home" && (
            <button
              type="button"
              className="small"
              onClick={press(() => (island.goTo("dairy"), island.interact()))}
            >
              Back to the dairy
            </button>
          )}
          <button type="button" className="small" onClick={press(island.endRound)}>
            {stage === "home" ? "Done" : "Give up"}
          </button>
        </span>
      )}
    </div>
  );
}

function Toast() {
  const { toast, notice } = useIsland();
  useEffect(() => {
    if (!toast || notice !== null) return;
    const timer = setTimeout(() => set({ toast: null }), 4600);
    return () => clearTimeout(timer);
  }, [toast, notice]);
  return (
    <div role="status">
      {toast && notice === null && (
        <div className="card toast" key={toast.key}>
          <b>{toast.title}</b>
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}

/** Says how to drive until one has driven. */
function Hint({ touch }: { touch: boolean }) {
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const [on, off] = [setTimeout(() => setShown(true), 2400), setTimeout(() => setDone(true), 13000)];
    return () => [on, off].forEach(clearTimeout);
  }, []);
  if (!shown || done) return null;
  return (
    <p className="hint">
      {touch ? (
        "Drag anywhere to drive. Tap the van to hop."
      ) : (
        <>
          <kbd>W</kbd>
          <kbd>A</kbd>
          <kbd>S</kbd>
          <kbd>D</kbd> to drive, <kbd>Shift</kbd> to hurry
        </>
      )}
    </p>
  );
}

function Notice({ island, at, press }: { island: Island; at: number; press: Press }) {
  const one = BOARD[at]!;
  return (
    <section className="card notice" aria-label="Noticeboard">
      <p className="count">
        {at + 1} of {BOARD.length}
      </p>
      <div aria-live="polite">
        <h2>{one.title}</h2>
        <p>{one.text}</p>
      </div>
      <div className="row">
        <button
          type="button"
          className="square"
          aria-label="Previous notice"
          onClick={press(() => island.leaf(-1))}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </button>
        <button
          type="button"
          className="square"
          aria-label="Next notice"
          onClick={press(() => island.leaf(1))}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
        <a className="small solid" href={`/${one.slug}/`}>
          Open {one.title}
        </a>
        <button type="button" className="small" onClick={press(() => island.leaf(null))}>
          Back to the van
        </button>
      </div>
    </section>
  );
}
