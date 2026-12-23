import { useEffect, useRef } from "react";
import { Photo, Show, Split, still } from "@/components/ui";
import { CARDS, GREETINGS, REVIEWS } from "@/lib/copy";

export function Dirt() {
  return (
    <section className="dirt">
      <div className="dirt-hero" data-box="dirt-hero">
        <div className="dirt-pin">
          <Show at="41.7 99" className="dirt-top sub2">
            100% mud-based
          </Show>
          <Show at="41.9 99" className="dirt-pre h4">
            What it is made of:
          </Show>
          <h2 className="dirt-word" data-box="dirt">
            it’s just dirt
          </h2>
          <Show at="41.7 99" className="dirt-copy body3">
            <Split
              text={
                "Dug up, turned round, baked once.\nIt was ground before it was a saucer and it\nwill be ground again. The worms were consulted."
              }
            />
          </Show>
        </div>
      </div>
      <ul className="facts">
        <li>
          <h3 className="h4">
            <Split text={"Degrees at\nthe hottest part\nof its life"} />
          </h3>
          <p className="body3">
            Red clay is fired at around 950 °C. After that a warm radiator is not something it brings up.
          </p>
          <span className="facts-num" aria-hidden="true">
            950
          </span>
        </li>
        <li>
          <h3 className="h4">
            <Split text={"Warranty\nif dropped"} />
          </h3>
          <Shards />
          <p className="body3">
            None. But the pieces go at the bottom of the next pot, so nothing is lost except face.
          </p>
        </li>
        <li>
          <h3 className="h4">
            <Split text={"Kind words\nit has heard"} />
          </h3>
          <Greetings />
          <p className="body3">They were meant for the plant. It was underneath the whole time, listening.</p>
        </li>
      </ul>
    </section>
  );
}

/** A pot that comes apart and thinks better of it. */
function Shards() {
  const [crack, left, right] = [
    "M74 62l10 22l-14 18l16 22l-8 30",
    "M36 62h38l10 22l-14 18l16 22l-8 30H52z",
    "M74 62h50l-16 92H78l8-30l-16-22l14-18z",
  ];
  return (
    <svg className="shards" viewBox="0 0 160 200" aria-hidden="true">
      <circle cx="80" cy="104" r="68" />
      <g className="shards-left">
        <path d={left} />
        <path d="M30 46h48l-6 16H30z" />
      </g>
      <g className="shards-right">
        <path d={right} />
        <path d="M78 46h52v16H72z" />
      </g>
      <path className="shards-crack" d={crack} />
      <g className="shards-leaf">
        <path d="M80 46c-2-18 0-26 4-34M82 28c-14 0-20-8-20-18c12 0 20 6 20 18zM83 22c2-12 10-16 20-16c0 12-8 18-20 16z" />
      </g>
    </svg>
  );
}

function Greetings() {
  const pills = [...GREETINGS, ...GREETINGS];
  return (
    <div className="greet" aria-hidden="true">
      <ul>
        {pills.map((g, i) => (
          <li key={i} style={{ "--x": Math.sin(i * 1.7) } as React.CSSProperties}>
            {g}
          </li>
        ))}
      </ul>
    </div>
  );
}

const Stars = ({ of }: { of: number }) => (
  <span
    className="stars"
    role="img"
    aria-label={`${of} out of 5`}
    style={{ "--of": of } as React.CSSProperties}
  >
    ★★★★★
  </span>
);

export function Reviews() {
  return (
    <section className="reviews" data-box="reviews" {...still("reviews")}>
      <div className="reviews-head">
        <h2 className="h2" data-in>
          <Split text={"Loved by plants\non every sill\nwe made up"} />
        </h2>
        <p className="body2" data-in>
          <Split text="Five voices from the windowsill. We did all five." />
        </p>
      </div>
      <div className="reviews-bar sub2">
        <span>Ratings & reviews</span>
        <span>
          Invented reviews [5] <Stars of={5} /> [4.9/5]
        </span>
        <span>Orlo in use</span>
      </div>
      <ul>
        {REVIEWS.map((r) => (
          <li key={r.picture} data-review>
            <blockquote>
              <p className="sub2">
                <Stars of={r.stars} /> [{r.stars}/5]
              </p>
              <p className="h4">
                <Split text={r.quote} />
              </p>
              <footer className="sub2">
                <span>{r.who}</span>
                <span>{r.what}</span>
              </footer>
            </blockquote>
            <div className="reviews-photo">
              <Photo whole name={r.picture} alt={r.alt} width={800} height={600} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Social() {
  return (
    <section className="social" data-box="social" aria-label="Orlo, from every side">
      <div className="social-pin">
        <ul className="social-row">
          {CARDS.map((c) => (
            <li
              key={c.id}
              className={`card card-${c.id}`}
              data-card
              style={{ "--seen": c.seen, "--wide": c.wide } as React.CSSProperties}
            >
              <div className="card-view">
                <Photo name={c.id} alt={c.alt} width={c.wide} height={1080} />
              </div>
              {c.title && (
                <h3>
                  {c.title.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </h3>
              )}
              {c.front && (
                <div className="card-view card-front" aria-hidden="true">
                  <Photo whole name={`${c.id}-front`} alt="" width={c.wide} height={1080} />
                </div>
              )}
              {c.notes && (
                <p>
                  {c.notes.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </p>
              )}
              {c.id === "legacy" && (
                <p className="card-tags">
                  <span>Greece, c. 500 BCE</span>
                  <span>Rome, 1st century</span>
                  <span>Egypt, c. 1350 BCE</span>
                  <span>China, c. 1100 BCE</span>
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="social-ticks" aria-hidden="true">
          {CARDS.map((c) => (
            <i key={c.id} data-tick />
          ))}
        </p>
      </div>
    </section>
  );
}

/** Lets things marked `data-in` come in when they are first seen. */
export function useArrivals(root: React.RefObject<HTMLElement | null>) {
  const seen = useRef<IntersectionObserver>(null);
  useEffect(() => {
    seen.current = new IntersectionObserver(
      (all) => {
        for (const one of all)
          if (one.isIntersecting) {
            one.target.classList.add("on");
            seen.current?.unobserve(one.target);
          }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const el of root.current!.querySelectorAll("[data-in]")) seen.current.observe(el);
    return () => seen.current?.disconnect();
  }, [root]);
}
