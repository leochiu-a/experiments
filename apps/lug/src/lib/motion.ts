// The one motion predicate. The pre-paint script decides it and writes it to <html data-motion>.
export const motionOn = () => document.documentElement.dataset.motion === "on";
