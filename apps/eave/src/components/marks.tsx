import { useId } from "react";

// Four swallow tails around a middle: the mark of the house.
const TAIL =
  "M24 22.5C20.6 17.6 16.4 13 16.2 4.6C19.6 6.6 22.3 9.6 24 13.4C25.7 9.6 28.4 6.6 31.8 4.6C31.6 13 27.4 17.6 24 22.5Z";

export function Mark({ className = "mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
      {[0, 90, 180, 270].map((turn) => (
        <path
          key={turn}
          d={TAIL}
          strokeWidth="1.7"
          strokeLinejoin="round"
          transform={`rotate(${turn} 24 24)`}
        />
      ))}
      {[45, 135, 225, 315].map((turn) => (
        <path
          key={turn}
          d="M24 17.5V10"
          strokeWidth="1.7"
          strokeLinecap="round"
          transform={`rotate(${turn} 24 24)`}
        />
      ))}
    </svg>
  );
}

/** The name set around the mark. engine/chrome.ts turns it. */
export function Ring() {
  const id = useId();
  return (
    <svg className="ring" viewBox="0 0 136 136" aria-hidden="true" data-ring="">
      <path id={id} d="M68 68m0 -57a57 57 0 1 1 -.01 0" fill="none" />
      <text className="ring__text">
        <textPath href={`#${id}`} textLength="346">
          {"Eave\u2003\u2003House of\u2003\u2003swallows\u2003\u2003"}
        </textPath>
      </text>
    </svg>
  );
}

type IconName = "plus" | "left" | "right" | "down" | "dots";
const ICONS: Record<IconName, string> = {
  plus: "M8 2.5V13.5M2.5 8H13.5",
  left: "M9.5 4.5L6 8L9.5 11.5",
  right: "M6.5 4.5L10 8L6.5 11.5",
  down: "M4.5 6.5L8 10L11.5 6.5",
  dots: "M8 3V3.01M8 8V8.01M8 13V13.01",
};

export function Icon({ name, className = "icon" }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} strokeWidth={name === "dots" ? 2 : undefined} />
    </svg>
  );
}

export function Quote() {
  return (
    <svg className="quote-mark" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
      <path d="M21 10C11 13 5 20 5 29c0 6 4 10 9 10s8-3 8-8-3-7-7-7c-1 0-2 0-3 .5C13 19 16 15 22 12zM43 10C33 13 27 20 27 29c0 6 4 10 9 10s8-3 8-8-3-7-7-7c-1 0-2 0-3 .5C35 19 38 15 44 12z" />
    </svg>
  );
}

export function LongArrow() {
  return (
    <svg className="long-arrow" viewBox="0 0 48 12" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M48 6H1M5 2L1 6L5 10" strokeWidth="1" />
    </svg>
  );
}
