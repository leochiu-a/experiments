// The one motion predicate. The pre-paint script decides it and writes it to <html data-motion>.
export const motionOn = () => document.documentElement.dataset.motion === "on";
// Below this width the page is one column and its type is measured in phone widths (styles/base.css).
export const PHONE = 768;
