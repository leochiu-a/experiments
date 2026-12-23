// The one motion predicate. The pre-paint script decides it and writes it to <html data-motion>.
export const motionOn = () => document.documentElement.dataset.motion === "on";
// From this width the page has its columns and the header its row of links (styles/base.css).
export const WIDE = 1024;
