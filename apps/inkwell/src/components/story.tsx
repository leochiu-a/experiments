import { useEffect, useRef, useState } from "react";
import { Caption } from "@/components/caption";
import { Collection } from "@/components/collection";
import { Gate, type Phase } from "@/components/gate";
import { InkBox } from "@/components/ink-box";
import { Keys } from "@/components/keys";
import { Arrow, Flourish, Logo } from "@/components/marks";
import { CAPTIONS, HEIGHTS, SECTIONS } from "@/engine/content";
import type { Engine, Zone } from "@/engine/main";
import { motionOff, motionOn } from "@/lib/motion";

const ORIGINAL = "https://santionispirits.com/";
const LABEL: Record<string, string> = { move: "Hold & move", pour: "Hold & pour", hold: "Hold" };
const COLLECTION = new Set(["taste", "poster", "shelf", "retail", "footer"]);

export function Story() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [loaded, setLoaded] = useState(0);
  const [ink, setInk] = useState(0);
  const [zone, setZone] = useState<Zone>(null);
  // The hold started from the keyboard, if any.
  const [held, setHeld] = useState<Zone>(null);
  const [place, setPlace] = useState("wander");
  // Where the header sits on something dark, its logo is white.
  const [dark, setDark] = useState(true);
  const [sound, setSound] = useState(false);
  const [veil, setVeil] = useState(false);
  const [right, setRight] = useState(true);

  useEffect(() => {
    if (!motionOn()) return;
    let gone = false;
    void import("@/engine/main").then(async ({ start }) => {
      if (gone) return;
      const e = await start(canvas.current!, {
        progress: setLoaded,
        picked: setInk,
        zone: (z) => (setZone(z), setHeld((h) => (h === z ? h : null))),
        place: (name, on) => (setPlace(name), setDark(on)),
        failed: motionOff,
      });
      if (gone) return e?.stop();
      engine.current = e;
      if (e) setPhase("ask");
    });
    return () => {
      gone = true;
      engine.current?.stop();
      engine.current = null;
    };
  }, []);

  const answer = (yes: boolean) => {
    if (!yes) return setPhase("no");
    setPhase("in");
    setSound(true);
    engine.current?.sound(true);
    engine.current?.enter();
    document.documentElement.classList.remove("gate");
  };
  const choose = (i: number) => {
    setInk(i);
    engine.current?.choose(i);
  };
  const hold = (z: Zone) => {
    setHeld(z);
    engine.current?.hold(z);
  };
  // The way between the two halves is long: cut to black instead of flying over it.
  const go = (e: React.MouseEvent, selector: string) => {
    if (!engine.current) return;
    e.preventDefault();
    setVeil(true);
    setTimeout(() => {
      engine.current?.go(selector);
      setTimeout(() => setVeil(false), 120);
    }, 320);
  };
  const half = COLLECTION.has(place) ? "collection" : "experience";

  return (
    <>
      <Gate phase={phase} loaded={loaded} answer={answer} />
      <header className="head" data-logo={dark ? "light" : "dark"} data-in={phase === "in" || undefined}>
        <a className="head__logo" href="#top" aria-label="Inkwell, to the top" onClick={(e) => go(e, "#top")}>
          <Logo />
        </a>
        <nav className="head__nav" aria-label="Page">
          <InkBox seed={11}>
            <a
              href="#top"
              aria-current={half === "experience" ? "true" : undefined}
              onClick={(e) => go(e, "#top")}
            >
              Story
            </a>
            <Flourish />
            <a
              href="#collection"
              aria-current={half === "collection" ? "true" : undefined}
              onClick={(e) => go(e, "#collection")}
            >
              Collection
            </a>
          </InkBox>
        </nav>
      </header>

      <canvas ref={canvas} className="stage" aria-hidden="true" />

      <main id="top">
        <h1 className="sr-only">The Colourless Pilgrimage</h1>
        {SECTIONS.map((name, i) => (
          <section
            key={name}
            className="scene"
            data-scene={name}
            data-place={name}
            style={{ "--tall": HEIGHTS[name][0], "--tall-narrow": HEIGHTS[name][1] } as React.CSSProperties}
          >
            <img
              className="scene__still"
              src={`${import.meta.env.BASE_URL}stills/${name}.webp`}
              alt=""
              loading="lazy"
              width={1200}
              height={750}
            />
            {CAPTIONS[name]?.map((c, k) => (
              <Caption key={k} words={c} seed={i * 5 + k * 2 + 20} />
            ))}
            {phase === "in" && <Keys scene={name} engine={engine} held={held} hold={hold} ink={ink} />}
          </section>
        ))}
        <Collection ink={ink} choose={choose} />
      </main>

      <footer className="foot" data-place="footer">
        <Logo />
        <div className="foot__links">
          <a
            className="foot__strong"
            href="https://github.com/leochiu-a/experiments/tree/main/apps/inkwell"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <p>A study, not a shop. No ink was sold.</p>
          <p className="foot__made">
            After{" "}
            <a href={ORIGINAL} target="_blank" rel="noreferrer">
              Santioni Spirits
            </a>{" "}
            by{" "}
            <a href="https://activetheory.net/" target="_blank" rel="noreferrer">
              Active Theory
            </a>
          </p>
        </div>
      </footer>

      <span
        className="read"
        data-tone={["crack", "ruin", "taste", "poster", "shelf", "retail"].includes(place) ? "ink" : "red"}
        aria-hidden="true"
      />
      <button
        type="button"
        className="sound"
        data-on={sound || undefined}
        data-logo={dark ? "light" : "dark"}
        aria-pressed={sound}
        aria-label="Sound"
        onClick={() => {
          engine.current?.sound(!sound);
          setSound(!sound);
        }}
      >
        <i /> <i /> <i /> <i /> <i />
      </button>
      <div
        className="disc"
        data-disc
        data-zone={zone ?? undefined}
        data-right={right || undefined}
        aria-hidden="true"
      >
        <span>{zone === "turn" ? <Arrow /> : LABEL[zone ?? ""]}</span>
      </div>
      <Follow side={setRight} />
      <div className="veil" data-on={veil || undefined} aria-hidden="true" />
    </>
  );
}

/** Which half of the window the pointer is in: the arrow in the disc turns to match. */
function Follow({ side }: { side: (right: boolean) => void }) {
  useEffect(() => {
    const move = (e: PointerEvent) => side(e.clientX > innerWidth / 2);
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [side]);
  return null;
}
