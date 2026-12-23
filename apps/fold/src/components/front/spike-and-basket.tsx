import { withBase } from "@/lib/base-path";
import { useEffect, useRef, useState } from "react";
import { Halftone } from "@/components/halftone";
import { pose, unpose } from "@/lib/halftone/plate";
import { useMotion } from "@/lib/proof";
import { buildBasket, type BasketScene, type SpikedEntry } from "@/components/spike/basket";
import { takeLastCopy, type LastCopy } from "./last-copy";

// The spiked page's stage and basket (bundle `fi`, `pi`). With motion on, the first screen is the
// basket under the lamp, a WebGL scene; balls thrown or tapped are smoothed out and read in the
// panel. Where that scene can't be built, the basket below comes alive instead: its balls are
// halftones of screwed-up pages that a tap smooths out. With motion off it is a list of the pages.

export type SpikedPageLink = { page: string; hed: string; href: string };

type Reading = SpikedEntry & { label: string };

type Ball = { flat: number; to: number; frame: number; isFlat: boolean };

const SMOOTH_OUT_MS = 820;
const SCREW_UP_MS = 420;
const FLAT_FROM = 0.86;

export function SpikeAndBasket({ pages }: { pages: SpikedPageLink[] }) {
  const motion = useMotion();
  const stageRef = useRef<HTMLElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const sceneRef = useRef<BasketScene | null>(null);
  const lastCopy = useRef<LastCopy | null | undefined>(undefined);
  const basketRef = useRef<HTMLDivElement>(null);
  const balls = useRef<Ball[]>([]);

  // "scene": the WebGL basket is up. "basket": the halftone balls are live. "still": neither.
  const [mode, setMode] = useState<"still" | "scene" | "basket">("still");
  const [reading, setReading] = useState<Reading | null>(null);
  const [opened, setOpened] = useState<boolean[]>(() => pages.map(() => false));
  const [flat, setFlat] = useState<boolean[]>(() => pages.map(() => false));

  useEffect(() => {
    const stage = stageRef.current;
    if (!motion || !stage) return;

    // The copy thrown from the end roll is taken once, on arrival.
    if (lastCopy.current === undefined) lastCopy.current = takeLastCopy();
    const arriving = lastCopy.current;

    const entries: SpikedEntry[] = [
      ...pages,
      {
        hed: arriving ? "Read it again from the top" : "Go to the front page",
        page: "",
        href: "/",
        lost: true,
      },
    ];

    // Lay the stage out first: the scene takes its size from it.
    stage.style.setProperty(
      "--stage-top",
      `${Math.round(stage.getBoundingClientRect().top + window.scrollY)}px`,
    );
    stage.setAttribute("data-live", "");
    const box = stage.getBoundingClientRect();

    const scene = buildBasket({
      stage,
      pages: entries,
      arriving: arriving
        ? {
            print: arriving.print,
            box: { ...arriving.box, left: arriving.box.left - box.left, top: arriving.box.top - box.top },
          }
        : undefined,
      onRead(entry) {
        if (!entry) return setReading(null);
        const label = entry.lost
          ? arriving
            ? "The last copy"
            : "Not in this edition"
          : `Page ${entry.page}`;
        setReading({ ...entry, label });
      },
      onFollow: () => linkRef.current?.click(),
    });

    const unstage = () => {
      stage.removeAttribute("data-live");
      stage.style.removeProperty("--stage-top");
    };

    if (!scene) {
      unstage();
      setMode("basket");
      return () => setMode("still");
    }

    sceneRef.current = scene;
    setMode("scene");
    return () => {
      scene.destroy();
      sceneRef.current = null;
      unstage();
      setReading(null);
      setMode("still");
    };
  }, [motion, pages]);

  // The live basket: every ball starts screwed up.
  useEffect(() => {
    if (mode !== "basket") return;
    const plates = ballCanvases(basketRef.current);
    const live = pages.map((page, i) => {
      if (plates[i]) pose(plates[i], { turn: 0, open: 0, tilt: 0, seed: seedOf(page) });
      return { flat: 0, to: 0, frame: 0, isFlat: false } satisfies Ball;
    });
    balls.current = live;
    return () => {
      live.forEach((ball) => cancelAnimationFrame(ball.frame));
      balls.current = [];
      // Still, the pages lie flat.
      plates.forEach(unpose);
      setOpened(pages.map(() => false));
      setFlat(pages.map(() => false));
    };
  }, [mode, pages]);

  const smooth = (i: number) => {
    const ball = balls.current[i];
    const canvas = ballCanvases(basketRef.current)[i];
    if (!ball) return;
    moveBall(
      ball,
      (open) => {
        if (canvas) pose(canvas, { turn: 0, open, tilt: 0, seed: seedOf(pages[i]) });
      },
      (isFlat) => setFlat((all) => all.map((was, j) => (j === i ? isFlat : was))),
    );
  };

  const toggle = (i: number) => {
    const ball = balls.current[i];
    if (mode !== "basket" || !ball) return;
    ball.to = ball.to > 0.5 ? 0 : 1;
    const open = ball.to > 0.5;
    setOpened((all) => all.map((was, j) => (j === i ? open : was)));
    smooth(i);
  };

  const basketLive = mode === "basket";

  return (
    <>
      {/* The stage. With the script running it is the first screen: the basket, drawn under the
          press room's lamp, with this headline over it. Without, it is a headline. */}
      <section className="spike" data-spike="" ref={stageRef} data-reading={reading ? "" : undefined}>
        <header className="spike__head page__head">
          <h1 className="banner" data-fit="2">
            This page was spiked
          </h1>
          <p className="dek">
            No page of that name is in this edition. The ones that are have ended up in the basket
          </p>
        </header>
        <p className="agate spike__how">Pick up a ball of paper and throw it. Tap one to smooth it out.</p>
        <div className="spike__read" data-spike-read="" aria-live="polite" hidden={!reading}>
          <p className="agate" data-spike-page="">
            {reading?.label}
          </p>
          <a className="spike__hed" data-spike-link="" href={withBase(reading?.href ?? "/")} ref={linkRef}>
            {reading?.hed}
          </a>
          <p className="spike__keys">
            <button
              type="button"
              className="spike__key"
              data-spike-go=""
              onClick={() => linkRef.current?.click()}
            >
              {"Read it "}
              <span className="manicule" aria-hidden="true">
                ☞
              </span>
            </button>
            <button
              type="button"
              className="spike__key"
              data-spike-back=""
              onClick={() => sceneRef.current?.putBack()}
            >
              Screw it up again
            </button>
          </p>
        </div>
      </section>
      <section className="band">
        <div
          className="span-6 box basket"
          ref={basketRef}
          data-basket=""
          data-live={basketLive ? "" : undefined}
          data-scene={mode === "scene" ? "" : undefined}
        >
          <div className="box__head">
            <hr className="rule-section" />
            <h2 className="label">The basket</h2>
          </div>
          <p className="agate basket__how">
            Tap a ball of paper to smooth it out, and read what it was. Tap it again to throw it back.
          </p>
          <ul className="basket__pages">
            {pages.map((page, i) => (
              <li
                key={page.page}
                className="basket__page"
                data-spiked=""
                data-page={page.page}
                data-flat={basketLive && flat[i] ? "" : undefined}
              >
                <button
                  type="button"
                  className="basket__ball"
                  aria-expanded={basketLive ? opened[i] : true}
                  aria-label={`Page ${page.page}, thrown away. Smooth it out, or screw it up again`}
                  onClick={() => toggle(i)}
                >
                  <figure className="halftone" style={{ "--deep": "2" }}>
                    <div className="halftone__plate">
                      <Halftone scene="spiked" label="" />
                    </div>
                  </figure>
                </button>
                <p className="basket__hed">
                  <span className="basket__line">
                    <a href={withBase(page.href)}>{page.hed}</a>
                    <span className="agate">
                      {`Page ${page.page} `}
                      <span className="manicule" aria-hidden="true">
                        ☞
                      </span>
                    </span>
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

// Smooth a ball out, or screw it up again, a frame at a time towards `ball.to`.
function moveBall(ball: Ball, draw: (open: number) => void, onFlat: (isFlat: boolean) => void): void {
  if (ball.frame) return;
  let last = performance.now();
  const tick = (now: number) => {
    ball.frame = 0;
    const dt = Math.min(50, now - last);
    last = now;
    ball.flat =
      ball.to > ball.flat
        ? Math.min(ball.to, ball.flat + dt / SMOOTH_OUT_MS)
        : Math.max(ball.to, ball.flat - dt / SCREW_UP_MS);
    draw(ball.flat);
    const isFlat = ball.flat > FLAT_FROM;
    if (isFlat !== ball.isFlat) {
      ball.isFlat = isFlat;
      onFlat(isFlat);
    }
    if (ball.flat !== ball.to) ball.frame = requestAnimationFrame(tick);
  };
  ball.frame = requestAnimationFrame(tick);
}

function ballCanvases(basket: HTMLElement | null): HTMLCanvasElement[] {
  return [...(basket?.querySelectorAll<HTMLCanvasElement>('canvas[data-halftone="spiked"]') ?? [])];
}

function seedOf(page: SpikedPageLink): number {
  return Number(page.page) || 1;
}
