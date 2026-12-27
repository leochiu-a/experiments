import type { ReactNode } from "react";
import { STOPS } from "@/lib/copy";

// A little sign for every stop, on a 48 px square.
const SIGNS: ReactNode[] = [
  <path key="0" d="M6 40h36M6 34h36M6 30c6 0 6-20 6-20h30" />,
  <path key="1" d="M8 12h32v20H8zM11 32v7M17 32v7M24 32v7M31 32v7M37 32v7" />,
  <path key="2" d="M6 34c0-8 8-6 14-8 5-2 6-14 14-14 7 0 9 8 8 16-1 6-4 8-10 8H8zM22 24c3 4 8 6 14 4" />,
  <path key="3" d="M16 6h14v18l10 10c4 5-2 10-8 7L16 30zM16 12h14" />,
  <path key="4" d="M10 10h28v28H10zM19 20v5M29 20v5M21 32h6" />,
  <path key="5" d="M8 12v24M16 10v28M24 10v28M32 10v28M40 12v24M8 16h32M8 32h32" />,
  <path key="6" d="M24 6a9 9 0 1 1 0 18 9 9 0 0 1 0-18M20 12c2-3 6-2 6 1M14 32l10 8 10-8" />,
  <path
    key="7"
    d="M24 7a17 17 0 1 1 0 34 17 17 0 0 1 0-34M20 18h.1M28 18h.1M20 28h.1M28 28h.1M24 13a11 11 0 1 1 0 22 11 11 0 0 1 0-22"
  />,
  <path key="8" d="m6 40 34-32-6 14 8 2zM14 36l14-10" />,
  <path key="9" d="M24 24c-9-9-16 2-7 6s14-6 6-12-18 6-8 14 24 0 18-10-14-6-10 2 12 8 10 2" />,
  <path key="10" d="M10 40V20c0-9 6-12 14-12s16 5 16 14v18M10 40h30M18 40V28M31 40V28" />,
  <path key="11" d="M24 6v36M8 15l32 18M40 15 8 33M19 9l5 5 5-5M19 39l5-5 5 5" />,
  <path key="12" d="M10 8h8v32h-8zM18 14h7v26h-7zM26 15l7-2 7 25-7 2zM6 40h36" />,
  <path key="13" d="M14 10h20l-4 6H18zM21 16v18l3 7 3-7V16" />,
  <path key="14" d="M12 8h24v6H12zM12 34h24v6H12zM16 14v20M32 14v20M16 19l16-3M16 25l16-3M16 31l16-3" />,
  <path key="15" d="M6 38c14 0 8-14 18-14s4 12 14 8 0-16-6-18M27 8h9v8h-9zM29 8V4M34 8V4" />,
  <path key="16" d="M18 6h12v8l-3 4 4 8-4 8 3 8H18l3-8-4-8 4-8-3-4z" />,
  <path key="17" d="M14 6h20l-4 14 3 6-5 16h-8l-5-16 3-6z" />,
  <path key="18" d="M24 8a16 16 0 1 1 0 32 16 16 0 0 1 0-32M21 33V16h5a5 5 0 0 1 0 10h-5" />,
  <path key="19" d="M6 12h36v24H6zM6 20h36M20 28h8" />,
];

/** Where a station sign would hang a customer's logo there is a place on the floor. */
export const Stops = () => (
  <ul className="cells" aria-label="Stops">
    {STOPS.map((name, i) => (
      <li key={name} data-rise="">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          {SIGNS[i]}
        </svg>
        <span>{name}</span>
      </li>
    ))}
  </ul>
);

const TOOLS: Record<string, string> = {
  Torch: "M6 18h20v12H6zM26 18l8-5v22l-8-5M39 16l5-3M40 24h5M39 32l5 3M13 18v-3h5v3",
  Chalk: "m8 36 20-24 8 6-20 24zM28 12l4-5 8 7-4 4M6 44h12",
  Ruler: "M4 17h40v14H4zM10 17v6M16 17v4M22 17v6M28 17v4M34 17v6M39 17v4",
  Whistle: "M20 16h24v8H32a12 12 0 1 1-12-8M20 23a5 5 0 1 1 0 10 5 5 0 0 1 0-10M24 10V5M31 11l3-5",
  String:
    "M24 10a14 14 0 1 1 0 28 14 14 0 0 1 0-28M12 18c10 0 20 6 24 13M11 26c8-1 16 4 19 11M18 12c9 2 17 8 20 14M34 34c4 5 8 2 10 8",
};
export const Tools = ({ names }: { names: string[] }) => (
  <ul className="cells cells--tools">
    {names.map((name) => (
      <li key={name} data-rise="">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d={TOOLS[name]} />
        </svg>
        <span>{name}</span>
      </li>
    ))}
  </ul>
);
