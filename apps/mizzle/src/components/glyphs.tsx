// One small drawing per weather, in the order of lib/copy.ts, for the wall of cards at the end.
const DRAWN = [
  "M24 16a8 8 0 1 1 0 16 8 8 0 0 1 0-16ZM24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5",
  "M10 8v7M20 12v7M30 6v7M40 13v7M14 24v7M25 28v7M36 25v7M9 36v7M20 38v7M31 37v7",
  "M4 17h24a6 6 0 1 0-6-6M4 25h34a6 6 0 1 1-6 6M4 33h16a5 5 0 1 1-5 5",
  "M13 36a8 8 0 0 1 0-16 12 12 0 0 1 23-2 9 9 0 0 1 0 18Z",
  "M6 12h10M20 12h22M6 20h22M32 20h10M6 28h6M16 28h26M6 36h16M26 36h9",
  "M24 20a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM24 13c9 0 14 4 13 11s-6 11-13 11-12-4-12-11 4-11 12-11ZM22 5c14 0 22 7 21 19S35 44 23 43 5 35 5 23 12 5 22 5Z",
  "M24 5l10 6v11l-10 6-10-6V11ZM14 11l10 6 10-6M24 17v11M13 29l7 4v7l-7 4-7-4v-7ZM35 29l7 4v7l-7 4-7-4v-7Z",
  "M4 38a20 20 0 0 1 40 0M11 38a13 13 0 0 1 26 0M18 38a6 6 0 0 1 12 0",
];

export const Glyph = ({ i }: { i: number }) => (
  <svg className="glyph" viewBox="0 0 48 48" aria-hidden="true">
    <path d={DRAWN[i % DRAWN.length]} />
  </svg>
);
export const Arrow = ({ down }: { down?: boolean }) => (
  <svg className="arrow" viewBox="0 0 16 16" aria-hidden="true">
    <path d={down ? "M3 6l5 5 5-5" : "M2 8h11M9 4l4 4-4 4"} />
  </svg>
);
export const Mark = () => (
  <svg viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="11.5" />
    <path d="M8.5 15a5.5 5.5 0 0 1 11 0ZM14 15v4.5" />
  </svg>
);
