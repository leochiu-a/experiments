import { useEffect, useRef, type CSSProperties } from "react";
import { Arrow, Flourish, Quill, Torn } from "@/components/marks";
import { INK_LIST } from "@/engine/content";

const Tick = () => (
  <svg className="tick" viewBox="0 0 160 10" preserveAspectRatio="none" aria-hidden="true">
    <path
      d="M10 5h150M10 5c-4-5-10-1-7 1s6 2 7-1"
      fill="none"
      stroke="currentColor"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);

export function Collection({ ink, choose }: { ink: number; choose: (i: number) => void }) {
  const taste = useRef<HTMLElement>(null);
  // The four words close in on the paragraph as the section passes.
  useEffect(() => {
    const el = taste.current!;
    const slide = () => {
      const r = el.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight * 0.9 - r.top) / (r.height * 0.95)));
      el.style.setProperty("--slide", (1 - k).toFixed(4));
    };
    slide();
    addEventListener("scroll", slide, { passive: true });
    return () => removeEventListener("scroll", slide);
  }, []);
  const n = INK_LIST.length;
  const [before, now, after] = [INK_LIST[(ink + n - 1) % n], INK_LIST[ink], INK_LIST[(ink + 1) % n]];
  const step = (d: number) => choose((ink + d + n) % n);
  let letter = 0;
  return (
    <>
      <section id="collection" ref={taste} className="taste" data-place="taste">
        <Torn />
        <h2 className="taste__title h2">
          <span>Spill first</span>
          <span>Erase never</span>
          <Flourish /> <Flourish />
        </h2>
        <div className="taste__row">
          <p>
            Three inks,
            <br />
            made for one drawing
          </p>
          <p>
            A stain
            <br />
            worth keeping
          </p>
          <p>
            Mixed by the last light
            <br />
            of the drafting room
          </p>
        </div>
        <div className="taste__body">
          <p className="taste__copy">
            A clean page asks for nothing and gets it. Inkwell is for the other kind: the page with a
            thumbprint on it, the line that slipped and turned out better. Every bottle here is imaginary, and
            so is the hand that pours it. The mess is real.
          </p>
          <span className="taste__word">Ink</span>
          <span className="taste__word">Well</span>
          <span className="taste__word">Three</span>
          <span className="taste__word">Colours</span>
        </div>
      </section>

      <section className="poster" data-scene="poster" data-place="poster">
        <p className="poster__side">
          The line starts
          <br />
          after the margin
          <Tick />
        </p>
        <p className="sr-only">
          Draw one line. Let the dark dry before dawn. Blot what runs. Keep the one that goes on. Turn the
          page. Nothing here is finished.
        </p>
        <p className="poster__side">
          Where it stops
          <br />
          is up to you
          <Tick />
        </p>
      </section>

      <section
        className="shelf"
        data-scene="shelf"
        data-place="shelf"
        aria-label="The three inks"
        onClick={(e) => {
          if (!(e.target as Element).closest("button") && matchMedia("(hover: hover)").matches)
            step(e.clientX < innerWidth / 2 ? -1 : 1);
        }}
      >
        <img
          className="shelf__still"
          src={`${import.meta.env.BASE_URL}stills/ink-${now.no}.webp`}
          alt=""
          loading="lazy"
        />
        <h2 className="shelf__name" key={ink} aria-live="polite" aria-label={now.name.join(" ")}>
          {now.name.map((line) => (
            <span key={line} aria-hidden="true">
              {[...line].map((c, i) => (
                <b key={i} style={{ "--i": letter++ } as CSSProperties}>
                  {c === " " ? "\u00a0" : c}
                </b>
              ))}
            </span>
          ))}
        </h2>
        <p className="shelf__side" data-side="before" aria-hidden="true">
          {before.name.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </p>
        <p className="shelf__side" data-side="after" aria-hidden="true">
          {after.name.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </p>
        <p className="shelf__facts">
          <span>
            Inkwell
            <br />
            No.{now.no}
          </span>
          <Quill />
          <span>
            0% real
            <br />
            100 ml
          </span>
        </p>
        <div className="shelf__turn">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={`Previous ink: ${before.name.join(" ")}`}
          >
            <Arrow />
          </button>
          <button type="button" onClick={() => step(1)} aria-label={`Next ink: ${after.name.join(" ")}`}>
            <Arrow />
          </button>
        </div>
      </section>

      <section className="retail" data-place="retail">
        <p>
          Inkwell
          <br />
          Studio
        </p>
        <div>
          <Quill />
          <h2 className="h3">
            <span>Three colours</span>
            <span>Nothing for sale</span>
          </h2>
        </div>
        <p>
          Imaginary
          <br />
          Collection
        </p>
      </section>
    </>
  );
}
