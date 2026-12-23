import { Fragment, type ReactNode } from "react";
import { href } from "@/lib/base-path";
import { LOGO, LOGO_PATH } from "@/lib/logo";

/** The word. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${LOGO.width} ${LOGO.height}`} role="img" aria-label="Orlo">
      <path d={LOGO_PATH} fillRule="evenodd" fill="currentColor" />
    </svg>
  );
}

type SplitProps = { text: string; by?: "char" | "word" | "line"; from?: number };
/** The words of each line, numbered through, and whether they stand between asterisks (set in orange). */
function cut(text: string, from: number) {
  let i = from;
  let hot = false;
  return text.split("\n").map((line) =>
    line.split(" ").map((word) => {
      const opens = word.startsWith("*") || word.startsWith("“*");
      hot ||= opens;
      const bit = { word: word.replaceAll("*", ""), hot, at: i };
      if (/\*[^*\w]*$/.test(word) && (word.match(/\*/g)?.length ?? 0) > (opens ? 1 : 0)) hot = false;
      i += 1;
      return bit;
    }),
  );
}

/** Text that comes in bit by bit (styles/base.css, .bit). It is read out whole. Lines are cut at "\n", and what
    stands between asterisks is set in orange. */
export function Split({ text, by = "word", from = 0 }: SplitProps) {
  return (
    <>
      <span className="sr">{text.replace(/\*(?!$)/g, "").replaceAll("\n", " ")}</span>
      <span aria-hidden="true">
        {cut(text, from).map((line, l) => (
          <Fragment key={l}>
            {l > 0 && " "}
            <span className="line">
              {line.map(({ word, hot, at }, w) => (
                <span key={w}>
                  {w > 0 && " "}
                  {by === "char" ? (
                    <span className="word">
                      {[...word].map((c, k) => (
                        <span className="bit" key={k} style={{ "--i": at + k } as React.CSSProperties}>
                          {c}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span
                      className={`bit${hot ? " hot" : ""}`}
                      style={{ "--i": by === "line" ? l : at } as React.CSSProperties}
                    >
                      {word}
                    </span>
                  )}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}

const ICONS = {
  lift: "M12 4l5 6h-3.500v10h-3v-10H7z",
  heat: "M10 4a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM11.300 7v7.200a2.500 2.500 0 1 0 1.400 0V7z",
  round: "M12 3v3M12 18v3M3 12h3M18 12h3M12 7.500a4.500 4.500 0 1 0 0 9a4.500 4.500 0 1 0 0-9z",
  down: "M7 10l5 5 5-5",
  arrow: "M4 12h15M13 6l6 6-6 6",
  close: "M6 6l12 12M18 6L6 18",
  play: "M8 5l11 7-11 7z",
  pause: "M7 5h3.500v14H7zM13.500 5H17v14h-3.500z",
  warn: "M12 3L2.500 20h19zM12 10v5M12 17v1",
  hand: "M8 12V6.500a1.300 1.300 0 0 1 2.600 0V11V4.800a1.300 1.300 0 0 1 2.600 0V11V6a1.300 1.300 0 0 1 2.600 0v6V8.500a1.300 1.300 0 0 1 2.600 0V15a6 6 0 0 1-6 6h-1c-2 0-3.300-.8-4.500-2.500L4.400 15a1.400 1.400 0 0 1 2.200-1.700L8 15z",
  leaf: "M5 19C4 10 9 5 20 4c0 11-5 16-13 14M5 20c2-5 5-8 9-10",
};
const SOLID = new Set(["lift", "heat", "play", "pause"]);
export function Icon({ of }: { of: keyof typeof ICONS }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={ICONS[of]}
        fill={SOLID.has(of) ? "currentColor" : "none"}
        fillRule="evenodd"
        stroke={SOLID.has(of) ? "none" : "currentColor"}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type PictureProps = {
  name: string;
  alt: string;
  width: number;
  height: number;
  whole?: boolean;
  eager?: boolean;
};
/** A photograph from public/pictures, with a smaller one for phones. */
export function Photo({ name, alt, width, height, whole = false, eager = false }: PictureProps) {
  return (
    <picture>
      {!whole && <source media="(max-width: 767.98px)" srcSet={href(`/pictures/${name}-small.webp`)} />}
      <img
        src={href(`/pictures/${name}.webp`)}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}

/** Shown from one window to another, counted in windows from the top; more than one stretch is split by "|".
    With motion off it is always there. */
export function Show({
  at,
  className = "",
  children,
  ...rest
}: { at: string; className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`show ${className}`} data-show={at} {...rest}>
      {children}
    </div>
  );
}

/** The picture of the scene that lies behind a part when motion is off (styles/still.css). */
export const still = (name: string) => ({
  "data-still": name,
  style: { "--still": `url(${href(`/stills/${name}.webp`)})` } as React.CSSProperties,
});
