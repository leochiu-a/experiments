import { useCallback, useEffect, useRef, useState } from "react";
import { Dock, type Open } from "@/components/dock";
import { Star } from "@/components/marks";
import { Still } from "@/components/still";
import { TownMap } from "@/components/town-map";
import { HOURS, WORTH } from "@/engine/content";
import type { Engine, View } from "@/engine/main";
import { motionOff, motionOn } from "@/lib/motion";

export function Story() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const pins = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const [left, setLeft] = useState(60);
  const [ready, setReady] = useState(false);
  const [inside, setInside] = useState(false);
  const [view, setView] = useState<View>({ act: 0, hold: false, dark: false });
  const [sound, setSound] = useState(false);
  const [held, setHeld] = useState(false);
  const [open, setOpen] = useState<Open>(null);

  useEffect(() => {
    if (!motionOn()) return;
    let gone = false;
    void import("@/engine/main").then(async ({ start }) => {
      if (gone) return;
      const e = await start(canvas.current!, {
        progress: (k) => setLeft(Math.round(60 * (1 - Math.min(1, k)))),
        view: (v) => (setView(v), setHeld(false)),
        opened: () => {
          setInside(true);
          document.documentElement.classList.remove("gate");
        },
        frame: (at, hold, spots) => {
          const s = hud.current?.style;
          s?.setProperty("--at", at.toFixed(4));
          s?.setProperty("--hold", hold.toFixed(3));
          if (!spots) return;
          for (const spot of spots) {
            const pin = pins.current?.querySelector<HTMLElement>(`[data-pin="${spot.id}"]`);
            if (!pin) continue;
            pin.style.translate = `${spot.x.toFixed(1)}px ${spot.y.toFixed(1)}px`;
            pin.toggleAttribute("data-away", !spot.on);
          }
        },
      });
      if (gone) return e?.stop();
      if (!e) return motionOff();
      engine.current = e;
      setReady(true);
    });
    return () => {
      gone = true;
      engine.current?.stop();
      engine.current = null;
    };
  }, []);

  // The bar of the experiments shares the menu's place at the foot of the window.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-menu", open === "menu");
  }, [open]);

  const listen = (on: boolean) => {
    setSound(on);
    engine.current?.sound(on);
  };
  const hold = (on: boolean) => {
    setHeld(on);
    engine.current?.hold(on);
  };
  const home = useCallback(() => engine.current?.go(0), []);
  const minutes = useCount(inside ? (view.act + 1) * WORTH : 0);

  return (
    <>
      <canvas
        ref={canvas}
        className="stage"
        aria-hidden="true"
        data-map={(inside && view.act === 4) || undefined}
        onPointerDown={() => {
          if (!inside && ready) listen(true);
        }}
      />
      <div className="live" data-dark={view.dark || undefined} ref={hud}>
        <div
          className="gate-screen"
          data-ready={ready || undefined}
          data-gone={inside || undefined}
          inert={inside}
        >
          <p className="gate-screen__count" role="status" aria-label={ready ? "Ready" : "Loading"}>
            <span aria-hidden="true">{ready ? "" : String(left).padStart(2, "0")}</span>
          </p>
          <p className="gate-screen__name" aria-hidden="true">
            spare
          </p>
          <p className="gate-screen__hint" aria-hidden="true">
            Draw <br />a circle
          </p>
          <button
            type="button"
            className="gate-screen__auto"
            disabled={!ready}
            onClick={() => {
              listen(true);
              engine.current?.draw();
            }}
          >
            Draw it for me
          </button>
        </div>

        {inside && (
          <div className="hud">
            <button
              type="button"
              className="ear"
              aria-pressed={sound}
              aria-label="Sound"
              onClick={() => listen(!sound)}
            >
              <svg viewBox="0 0 24 12" aria-hidden="true">
                <path d="M2 6q2.500-7 5 0t5 0 5 0 5 0" />
              </svg>
            </button>
            <nav className="ruler" aria-label="Hours">
              <div className="ruler__tape" aria-hidden="true">
                <div>
                  {HOURS.map((h) => (
                    <span key={h}>{h}</span>
                  ))}
                </div>
              </div>
              <ol>
                {HOURS.map((h, i) => (
                  <li key={h}>
                    <button
                      type="button"
                      aria-current={view.act === i ? "step" : undefined}
                      style={{ "--i": i } as React.CSSProperties}
                      onClick={() => engine.current?.go(i)}
                    >
                      <span>{h}</span>
                      <i />
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            <p className="worth" key={view.act}>
              <Star />
              <b>{minutes}</b> MIN
            </p>
            {view.hold && (
              <button
                type="button"
                className="hold"
                aria-pressed={held}
                onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), hold(true))}
                onPointerUp={() => hold(false)}
                onPointerCancel={() => hold(false)}
                // From the keyboard, or a screen reader: press once to start, again to stop.
                onClick={(e) => e.detail === 0 && hold(!held)}
                onContextMenu={(e) => e.preventDefault()}
              >
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="35" />
                  <circle cx="40" cy="40" r="35" pathLength="1" />
                </svg>
                <span>
                  Tap
                  <br />
                  Hold
                </span>
              </button>
            )}
            {view.act === 0 && (
              <p className="nudge" aria-hidden="true">
                Scroll
              </p>
            )}
            {view.act === 4 && <TownMap engine={engine} pins={pins} />}
            <Dock open={open} setOpen={setOpen} home={home} />
          </div>
        )}
      </div>
      <Still />
    </>
  );
}

/** A number that runs up to its new value. */
function useCount(to: number) {
  const [n, setN] = useState(to);
  const now = useRef(to);
  useEffect(() => {
    if (now.current === to) return;
    const id = setInterval(() => {
      now.current += Math.sign(to - now.current);
      setN(now.current);
      if (now.current === to) clearInterval(id);
    }, 70);
    return () => clearInterval(id);
  }, [to]);
  return n;
}
