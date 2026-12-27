import { useEffect, useRef, useState } from "react";
import { CHAPTERS, chapterName } from "@/lib/story";
import { motionOn } from "@/lib/motion";
import type { Shelf as Engine } from "@/engine/shelf";
import { Go, useGo } from "./go";
import { Back, Lock, On, Play } from "./icons";
import { Label } from "./sheets";
import { useScene } from "./use-scene";

/** The colour the last page left behind: the first screen's yellow, or this page's own curtain. */
const leftBehind = () => ("curtain" in document.documentElement.dataset ? "#58c7a2" : "#ffcf4a");

export function Shelf() {
  const stage = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const [live, setLive] = useState<"yes" | "no" | undefined>();
  const [at, setAt] = useState(0);
  const [shake, setShake] = useState(0);
  const go = useGo();
  const open = (index: number) => {
    if (CHAPTERS[index].ready) void go("/chapters/1/");
    else setShake((n) => n + 1);
  };
  const latest = useRef(open);
  useEffect(() => {
    latest.current = open;
  });

  useScene(async () => {
    if (import.meta.env.SSR) return;
    const { arrive } = await import("@/engine/passage");
    if (!motionOn()) return;
    const { startShelf } = await import("@/engine/shelf");
    engine.current = startShelf(stage.current!, {
      from: leftBehind(),
      onTurn: setAt,
      onOpen: (i) => latest.current(i),
    });
    // Without WebGL2 the list below is the page.
    setLive(engine.current ? "yes" : "no");
    if (!engine.current) return arrive({});
    return () => {
      engine.current?.stop();
      engine.current = null;
      setLive(undefined);
    };
  });

  const { title, minutes, ready } = CHAPTERS[at];
  return (
    <main className="shelf" data-live={live}>
      <h1 className="sr">Five boxes of matches, one chapter each</h1>
      <div ref={stage} className="fill stage" />
      {live === "yes" ? (
        <section className="pill pill--shelf" aria-label="Choose a box">
          <button
            key={shake}
            type="button"
            className="pill__main"
            data-shake={shake > 0 || undefined}
            onClick={() => open(at)}
          >
            <span className="pill__icon">{ready ? <Play /> : <Lock />}</span>
            <span className="pill__text" aria-live="polite">
              <b>
                {at + 1}. {title}
              </b>
              <small>{ready ? `${minutes} · strike to read` : "Not lit yet · still in pencil"}</small>
            </span>
          </button>
          <button
            type="button"
            className="pill__step"
            aria-label="Previous box"
            disabled={at === 0}
            onClick={() => engine.current?.turn(-1)}
          >
            <Back />
          </button>
          <button
            type="button"
            className="pill__step"
            aria-label="Next box"
            disabled={at === CHAPTERS.length - 1}
            onClick={() => engine.current?.turn(1)}
          >
            <On />
          </button>
        </section>
      ) : (
        <ol className="boxes">
          {CHAPTERS.map((chapter, i) => (
            <li key={chapter.title}>
              <Label index={i} />
              <h2>{chapterName(i)}</h2>
              {chapter.ready ? (
                <Go to="/chapters/1/" className="button">
                  Read it
                </Go>
              ) : (
                <p>Not lit yet</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
