import { useEffect, useRef, useState } from "react";
import type { Reader as Engine, Reading } from "@/engine/reader";
import { motionOn } from "@/lib/motion";
import { chapterName, PAGES } from "@/lib/story";
import { Go, useGo } from "./go";
import { Back, Loupe, On } from "./icons";
import { Label, Sheet } from "./sheets";
import { useScene } from "./use-scene";

const say = ({ alt, words }: (typeof PAGES)[number][number]) => (words ? `${alt} “${words.join(" ")}”` : alt);

function announce({ page, panel, zoomed }: Reading) {
  if (page >= PAGES.length) return "End of the chapter. Next box: The Borrowed Lamp, not lit yet.";
  if (zoomed) return `Panel ${panel + 1} of ${PAGES[page].length}. ${say(PAGES[page][panel])}`;
  return `Page ${page + 1} of ${PAGES.length}. ${PAGES[page].map(say).join(" ")}`;
}

export function Reader() {
  const stage = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLElement>(null);
  const engine = useRef<Engine | null>(null);
  const [live, setLive] = useState<"yes" | "no" | undefined>();
  const [reading, setReading] = useState<Reading>({ page: 0, panel: 0, zoomed: false });
  const go = useGo();
  const latest = useRef(go);
  useEffect(() => {
    latest.current = go;
  });

  useScene(async () => {
    if (import.meta.env.SSR) return;
    const { arrive } = await import("@/engine/passage");
    if (!motionOn()) return;
    const { startReader } = await import("@/engine/reader");
    engine.current = startReader(stage.current!, {
      chapter: 0,
      onRead: setReading,
      onNext: () => void latest.current("/chapters/"),
      onMove: (part) => pill.current?.style.setProperty("--burnt", part.toFixed(4)),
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

  const { page, panel, zoomed } = reading;
  const end = page >= PAGES.length;
  return (
    <main className="reader" data-live={live}>
      <h1 className="sr">{chapterName(0)}</h1>
      <div ref={stage} className="fill stage" />
      {live === "yes" ? (
        <>
          <p className="sr" aria-live="polite">
            {announce(reading)}
          </p>
          <section ref={pill} className="pill pill--reader" aria-label="Turn the pages">
            <button
              type="button"
              className="pill__step"
              aria-label={zoomed ? "Previous panel" : "Previous page"}
              disabled={page === 0 && !(zoomed && panel)}
              onClick={() => engine.current?.step(-1)}
            >
              <Back />
            </button>
            {end ? (
              <button type="button" className="pill__text" onClick={() => void go("/chapters/")}>
                <b>2. The Borrowed Lamp</b>
                <small>Next, but not lit yet</small>
              </button>
            ) : (
              <span className="pill__text">
                <span className="pill__row">
                  <b>{chapterName(0)}</b>
                  <small>
                    {zoomed ? `Panel ${panel + 1}/${PAGES[page].length}` : `${page + 1}/${PAGES.length}`}
                  </small>
                </span>
                <span className="match" aria-hidden="true" />
              </span>
            )}
            {!end && (
              <button
                type="button"
                className="pill__step"
                aria-label="Look closer"
                aria-pressed={zoomed}
                onClick={() => engine.current?.toggle()}
              >
                <Loupe />
              </button>
            )}
            <button
              type="button"
              className="pill__step"
              aria-label={zoomed ? "Next panel" : "Next page"}
              disabled={end}
              onClick={() => engine.current?.step(1)}
            >
              <On />
            </button>
          </section>
        </>
      ) : (
        <ol className="sheets">
          {PAGES.map((panels, i) => (
            <li key={i}>
              <Sheet index={i} />
              <p className="sr">{panels.map(say).join(" ")}</p>
            </li>
          ))}
          <li className="sheets__next">
            <Label index={1} />
            <Go to="/chapters/" className="button">
              Back to the boxes
            </Go>
          </li>
        </ol>
      )}
    </main>
  );
}
