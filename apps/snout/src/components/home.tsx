import { useRef } from "react";
import { Go } from "./go";
import { Star } from "./chrome";
import { useScene } from "./use-scene";

const COIN = "A comic you dig through · Turn it by hand · ";

export function Home() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(async () => {
    if (import.meta.env.SSR) return;
    return (await import("@/engine/home")).startHome(canvas.current!);
  });
  return (
    <main className="home">
      <canvas
        ref={canvas}
        className="fill"
        role="img"
        aria-label="A blue night under a very large moon. Dot, a mole with a star for a nose, leans out of her hill with a net. Morris the worm rises beside her in a bowler hat; Mrs Klopp, a stag beetle, holds up a lantern."
      />
      <p className="sr">A mole with a star for a nose digs in the wrong direction.</p>
      <Go to="/about/" className="coin">
        <svg viewBox="-60 -60 120 120" role="img" aria-label="A comic you dig through. Who digs?">
          <circle className="coin__edge" r="58" />
          <g className="coin__turn">
            <path id="coin" d="M0 43A43 43 0 1 1 .1 43" fill="none" />
            <text>
              <textPath href="#coin" textLength="266">
                {COIN}
              </textPath>
            </text>
          </g>
        </svg>
        <Star className="coin__star" />
      </Go>
      <Go to="/chapters/" className="button home__dig">
        Start digging
      </Go>
    </main>
  );
}
