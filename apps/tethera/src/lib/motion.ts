// The one motion predicate. The pre-paint script decides it and writes it to <html data-motion>.
export const motionOn = () => document.documentElement.dataset.motion === "on";
// From this width the page is set on twelve columns and its scenes are pinned (styles/base.css).
export const WIDE = 992;
export const isWide = () => window.innerWidth >= WIDE;
