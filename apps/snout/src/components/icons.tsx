const icon = (d: string) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };

export const Play = icon("M6 3.8c0-1 1-1.5 1.9-1l12 7.4c1 .7 1 1.9 0 2.6l-12 7.4c-.9.5-1.9 0-1.9-1z");
export const Lock = icon(
  "M6.5 10V8a5.5 5.5 0 0 1 11 0v2h.5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm3 0h5V8a2.5 2.5 0 0 0-5 0z",
);
export const Back = icon("M15.5 4.5 8 12l7.5 7.5 2-2L12 12l5.5-5.5z");
export const On = icon("M8.5 4.5 16 12l-7.5 7.5-2-2L12 12 6.5 6.5z");
export const Loupe = icon(
  "M10 3a7 7 0 0 1 5.6 11.2l5 5-2 2-5-5A7 7 0 1 1 10 3zm0 2.8a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4z",
);
