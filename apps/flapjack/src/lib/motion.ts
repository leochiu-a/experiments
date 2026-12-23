// The one motion predicate. The pre-paint script decides it and writes it to <html data-motion>.
export const motionOn = () => document.documentElement.dataset.motion === "on";
// From this width the page is set on twelve columns and a case opens in place (styles/base.css).
export const WIDE = 1000;
export const isWide = () => window.innerWidth >= WIDE;
/** A mouse, not a finger: only then does the page answer to where the pointer is. */
export const hasMouse = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
