import { useEffect, useRef } from "react";
import { CASE_SPOONS, EFFECTS, GLASS, WEATHERS } from "@/lib/copy";
import { motionOn } from "@/lib/motion";
import { CARRY, chapter, cue, DESK, LAST, STAGE } from "@/lib/story";
import { Desk } from "./desk";
import { Arrow, Glyph } from "./glyphs";

const picture = (name: string) => `${import.meta.env.BASE_URL}img/${name}.webp`;
const TOTAL = WEATHERS.reduce((sum, w) => sum + w.spoons, CASE_SPOONS);

function Recipe({ lines }: { lines: string[] }) {
  return (
    <pre className="recipe">
      {lines.map((line) => (
        <span key={line}>
          <b>{line.slice(0, 8)}</b>
          {`${line.slice(8)}\n`}
        </span>
      ))}
    </pre>
  );
}

/** The ring that winds itself up in CSS while the script and the fonts are on their way. */
function Winding() {
  return (
    <svg className="winding" viewBox="-110 -110 220 220" aria-hidden="true">
      {WEATHERS.map((w, i) => (
        <circle
          key={w.id}
          r="98"
          pathLength={800}
          stroke={w.colour}
          strokeDasharray="0 800"
          style={{ "--i": i }}
          transform={`rotate(${i * 45 - 90})`}
        />
      ))}
    </svg>
  );
}

export function Home() {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The engine never runs on the server; this line keeps it out of its bundle.
    if (import.meta.env.SSR) return;
    if (!stage.current || !motionOn()) return;
    const box = stage.current;
    let stop: (() => void) | null = null;
    let gone = false;
    void import("@/engine/main").then(({ start }) => {
      if (gone) return;
      stop = start(box);
      if (stop) return;
      // No WebGL after all: the plain page.
      document.documentElement.dataset.motion = "off";
      delete document.documentElement.dataset.loading;
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return (
    <main>
      <div className="stage" ref={stage} style={{ "--stage": STAGE }}>
        <div className="screen" data-screen="">
          <Winding />
          <div className="canvas" data-canvas="" />
          <Desk />

          <section className="hero" id="top" data-cue={cue(-1, 0.06)}>
            <div className="hero__words">
              <h1>Indoor weather, made to order.</h1>
              <p>It rains in the back bedroom, or shines there, or does both before lunch.</p>
            </div>
            <div className="hero__foot">
              <button type="button" className="button button--soft moving" data-glass-next="">
                <span>
                  Glass: <b data-glass-name="">{GLASS[0]}</b>
                </span>
                <Arrow />
              </button>
              <a className="button" href="#weathers">
                <span>See it work</span>
                <Arrow down />
              </a>
            </div>
            <p className="hero__note">
              There is no such machine.
              <br />
              Do keep the umbrella.
            </p>
            <img
              className="still"
              src={picture("hero")}
              alt="A short black cylinder with a round glass in front, ringed in eight colours; on the glass a red cloud"
              width="1000"
              height="1000"
            />{" "}
            {/* prettier-ignore */}
          </section>

          <section className="plan" id="desk" data-at={DESK + 0.1} data-cue={cue(DESK - 0.08, 3.45)}>
            <h2>A whole Saturday, planned.</h2>
            <p>Lay out the day on the weather desk. The machine reads it from breakfast to supper.</p>
          </section>
          <div className="dock moving" data-cue={cue(DESK, 3.4)}>
            <a className="button button--soft" href="#weathers">
              <span>The weathers</span>
              <Arrow down />
            </a>
            <a className="button button--loud" href="#weight">
              <span>What it weighs</span>
              <Arrow down />
            </a>
          </div>

          <div className="weathers" id="weathers" data-at={chapter(0)}>
            {WEATHERS.map((w, i) => (
              <section key={w.id} className="weather" style={{ "--c": w.colour }}>
                <div className="weather__words" data-cue={cue(chapter(i) - 0.22, chapter(i) + 0.3)}>
                  <h2>
                    <span>{w.title[0]}</span> <span>{w.title[1]}</span>
                  </h2>
                  <p>{w.text}</p>
                  <ul>
                    {w.notes.map((note) => (
                      <li key={note}>
                        <Arrow />
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="weather__card" data-cue={cue(chapter(i) - 0.22, chapter(i) + 0.3)}>
                  <p className="card__name">
                    Card {i + 1} <span>{w.name}</span>
                  </p>
                  <Recipe lines={w.recipe} />
                </div>
                <img className="still" src={picture(w.id)} alt="" width="640" height="640" loading="lazy" />
              </section>
            ))}
          </div>

          <section className="weight" id="weight" data-at={CARRY + 1.5}>
            <div className="weight__words" data-calm="" data-cue={cue(CARRY + 0.82, CARRY + 3.45)}>
              <h2>Lighter without the hail.</h2>
              <p>Undo the shell and lift out whatever today can do without. Sandwiches go in the gap.</p>
            </div>
            <div className="scales" data-calm="" data-cue={cue(CARRY + 0.5, CARRY + 3.75)}>
              <p className="scales__sum">
                Weight{" "}
                <b>
                  <span data-spoons="">{TOTAL}</span> teaspoons
                </b>{" "}
                {/* prettier-ignore */}
              </p>
              <div className="scales__bar" aria-hidden="true">
                {WEATHERS.map((w) => (
                  <i key={w.id} data-bar="" style={{ background: w.colour, flexGrow: w.spoons }} />
                ))}
                <i style={{ background: "#8b8580", flexGrow: CASE_SPOONS }} />
              </div>
              <ul>
                {WEATHERS.map((w) => (
                  <li key={w.id} data-spoon="" style={{ "--c": w.colour }}>
                    {w.part}
                  </li>
                ))}
                <li style={{ "--c": "#8b8580" }}>Case</li>
              </ul>
            </div>
            <img
              className="still"
              src={picture("weight")}
              alt="The machine drawn in thin lines on paper, its parts taken out and laid beside it"
              width="1200"
              height="750"
              loading="lazy"
            />{" "}
            {/* prettier-ignore */}
          </section>
          <div className="tags moving" aria-hidden="true">
            {WEATHERS.map((w) => (
              <span key={w.id} data-tag="" style={{ "--c": w.colour }}>
                {w.part} · {w.spoons} tsp
              </span>
            ))}
          </div>

          <section className="after" data-cue={cue(LAST + 0.05, STAGE + 1)}>
            <h2>Side effects.</h2>
            <p>We tried it in one house for one winter. These are the complaints we could read.</p>
          </section>

          <div className="ruler moving" aria-hidden="true">
            <i data-needle="" />
          </div>
        </div>
      </div>

      <section className="effects" id="effects" aria-label="Side effects, one by one">
        <ul>
          {EFFECTS.map((effect) => (
            <li key={effect.on}>
              <h3>{effect.on}</h3>
              <p>{effect.what}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="end">
        <div className="wall" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <div key={i} className="tile" style={{ "--c": WEATHERS[(i * 5) % 8].colour }}>
              <span>{WEATHERS[(i * 5) % 8].name}</span>
              <Glyph i={(i * 5) % 8} />
            </div>
          ))}
        </div>
        <div className="offer">
          <div className="offer__top">
            <h2>
              Stay in.
              <br />
              Get wet.
            </h2>
            <img src={picture("drawing")} alt="" width="800" height="560" loading="lazy" />
            <div className="offer__stripe" aria-hidden="true">
              {WEATHERS.map((w) => (
                <i key={w.id} style={{ background: w.colour }} />
              ))}
            </div>
          </div>
          <div className="offer__more">
            <h3>Getting hold of one</h3>
            <p>
              You can&rsquo;t. Mizzle was made up for this page, down to the last teaspoon, and nobody sells
              it.
            </p>
            <p>Until somebody does, the weather outside is free and comes to every window.</p>
            <div className="offer__buttons">
              <a className="button" href="#top">
                <span>Wind it up again</span>
                <Arrow />
              </a>
              <a className="button button--loud" href="/">
                <span>Other experiments</span>
                <Arrow />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
