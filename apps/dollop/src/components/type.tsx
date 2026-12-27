import { useId, useState } from "react";

/** A headline whose letters light up one after the other as it rises (engine/tour.ts sets --p). */
export function Lit({
  text,
  as: Tag = "h2",
  className = "",
}: {
  text: string;
  as?: "h2" | "p";
  className?: string;
}) {
  const words = text.split(" ");
  return (
    <Tag
      className={`lit ${className}`}
      data-lit=""
      data-read=""
      style={{ "--n": text.length } as React.CSSProperties}
    >
      <span className="unseen">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => {
          const from = words.slice(0, w).join(" ").length;
          return (
            // The words of a fixed line never change places.
            // oxlint-disable-next-line react/no-array-index-key
            <span key={w}>
              <span className="lit__word">
                {[...word].map((letter, i) => (
                  // oxlint-disable-next-line react/no-array-index-key
                  <i key={i} style={{ "--i": from + i } as React.CSSProperties}>
                    {letter}
                  </i>
                ))}
              </span>{" "}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}

/** A paragraph with a second part behind a round button. */
export function More({ text, more }: { text: string; more: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="more" data-read="">
      <p className="lead">{text}</p>
      <div className="more__rest" id={id} data-open={open ? "" : undefined} inert={!open}>
        <p className="lead">{more}</p>
      </div>
      <button
        type="button"
        className="round"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <span className="unseen">{open ? "Show less" : "Read on"}</span>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5l3 3 3-3" />
        </svg>
      </button>
    </div>
  );
}

export const Diamond = ({ n }: { n: number }) => (
  <span className="diamond" aria-hidden="true">
    <span>{n}</span>
  </span>
);

export const Mark = () => (
  <svg className="mark" viewBox="0 0 64 56" aria-hidden="true">
    <path d="M2 50c9-1 13-8 17-18C23 22 25.5 9 32 9s9 13 13 23c4 10 8 17 17 18" />
    <path d="M14 50c6-1 9-6 12-13 2-5 3.5-10 6-10s4 5 6 10c3 7 6 12 12 13" />
    <path className="mark__pat" d="M24.5 10.500l13-4.5 3 7-13 4.5z" />
  </svg>
);
