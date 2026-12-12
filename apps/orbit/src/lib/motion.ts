// The one motion predicate. The pre-paint script decides it (reduced motion, WebGL) and writes it
// to <html data-motion>; page modules start only when it is on.
export const motionOn = () => document.documentElement.dataset.motion === "on";
