import { useRouterState } from "@tanstack/react-router";
import { Go } from "./go";
import { useScene } from "./use-scene";

/** The star of a star-nosed mole: eleven fingers round two nostrils. */
export function Star({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-50 -50 100 100" aria-hidden="true">
      {Array.from({ length: 11 }, (_, i) => (
        <rect
          key={i}
          x="-7.5"
          y="-46"
          width="15"
          height="40"
          rx="7.5"
          transform={`rotate(${(i * 360) / 11})`}
        />
      ))}
      <circle r="21" />
      <circle className="star__hole" cx="-7" r="3.6" />
      <circle className="star__hole" cx="7" r="3.6" />
    </svg>
  );
}

export function Header() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const home = path === "/";
  const Mark = home ? "h1" : "p";
  return (
    <header className="header" data-home={home || undefined}>
      <nav aria-label="Snout">
        <Go to="/chapters/" className="header__link">
          Boxes
        </Go>
        <Mark className="header__mark">
          <Go to="/">
            <span className="mark" role="img" aria-label="Snout">
              {[..."snout"].map((letter, i) => (
                <span key={i} aria-hidden="true">
                  {letter === "o" ? <Star /> : letter}
                </span>
              ))}
            </span>
          </Go>
        </Mark>
        <Go to="/about/" className="header__link">
          Who digs
        </Go>
      </nav>
    </header>
  );
}

/** The cover of a first visit: a mole's face in a hole, and a line that fills. */
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader__hole">
        <Star />
        <i />
        <i />
      </div>
      <svg className="loader__line" viewBox="0 0 320 16" fill="none">
        <path d="M4 8H128l14-6 16 12 14-6h144" />
        <path
          data-loader-line=""
          pathLength="1000"
          strokeDasharray="1000 1200"
          strokeDashoffset="1000"
          d="M4 8H128l14-6 16 12 14-6h144"
        />
      </svg>
    </div>
  );
}

/** What comes between two pages (engine/passage.ts). */
export function Curtain() {
  return (
    <div className="curtain" data-curtain="" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path />
      </svg>
      <div className="curtain__words" data-curtain-words="">
        <Star className="curtain__star" />
        <p>Striking a match</p>
        <p className="curtain__title" data-curtain-title="" />
        <span className="match" data-curtain-match="" />
      </div>
    </div>
  );
}

export function Lost() {
  // Nothing to wait for: only lifts the loader or the curtain.
  useScene(async () => {
    if (import.meta.env.SSR) return;
    return (await import("@/engine/passage")).arrive({});
  });
  return (
    <main className="lost">
      <h1>Nothing down here</h1>
      <p>Only soil, and a spoon that is not yours.</p>
      <Go to="/" className="button">
        Back up
      </Go>
    </main>
  );
}
