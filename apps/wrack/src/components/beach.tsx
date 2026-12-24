import { useEffect, useRef, type CSSProperties } from "react";
import { start } from "@/engine/main";
import { LENGTH } from "@/engine/tide";
import { href } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";
import { ENDING, OPENING, STRETCHES, taken, type Stretch } from "@/lib/story";

function Cut({ rows, level: Tag }: { rows: string[]; level: "h1" | "h2" }) {
  return (
    <Tag className="cut" data-cut="">
      {rows.map((row, n) => (
        <span key={row}>
          {n > 0 && " "}
          <span className="row" data-row="">
            {row}
          </span>
        </span>
      ))}
    </Tag>
  );
}

function Section({ stretch, children }: { stretch: Stretch; children?: React.ReactNode }) {
  const { id, cut, year, text, thing } = stretch;
  return (
    <section className={`stretch ${id}`} data-section="" id={id}>
      <Cut rows={cut} level={id === "high" ? "h1" : "h2"} />
      {thing && (
        <figure
          className="thing"
          data-thing={thing.id}
          style={{ "--aspect": thing.aspect } as CSSProperties}
          role="img"
          aria-label={thing.alt}
        >
          <img src={href(`/stills/${thing.id}.webp`)} alt="" loading="lazy" className="still" />
        </figure>
      )}
      <div className="words">
        {text.map((paragraph, n) => (
          <p key={paragraph} data-ink="">
            {n === 0 && year && <b>{year}</b>}
            {n === 0 && year ? ` ${paragraph}` : paragraph}
          </p>
        ))}
        {children}
      </div>
    </section>
  );
}

export function Beach() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (motionOn() && root.current) return start(root.current);
  }, []);

  return (
    <main className="beach" ref={root} style={{ "--length": LENGTH } as CSSProperties}>
      <div className="sea" data-sea="" aria-hidden="true" />
      <div className="ground" data-ground="">
        <div className="staff" data-staff="" aria-hidden="true" />
        <Section stretch={OPENING} />
        {STRETCHES.map((stretch) => (
          <Section key={stretch.id} stretch={stretch} />
        ))}
        <Section stretch={ENDING}>
          <p data-ink="" data-ledger="" suppressHydrationWarning>
            {taken(0)}
          </p>
          <p className="next">
            <span data-ink="">Next low water is in 12 hours 25 minutes. </span>
            <button type="button" className="plate" data-again="">
              Or now
            </button>
          </p>
        </Section>
      </div>
      <div className="level" data-level="" aria-hidden="true">
        <span className="plate">
          <b data-year="">2026</b>
          <span data-state="">High water. Scroll to let it out</span>
        </span>
      </div>
      <div className="tools">
        <button type="button" className="plate" data-sound="" aria-pressed="false">
          Sound
        </button>
        <button type="button" className="plate" data-stick="" aria-pressed="false">
          Write with the arrow keys
        </button>
      </div>
      <div className="point" data-point="" hidden />
      <p className="unseen" data-said="" role="status" />
      <div className="tide" aria-hidden="true" />
    </main>
  );
}
