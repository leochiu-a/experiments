// The one motion predicate. The pre-paint script decides it (reduced motion, WebGL2) and writes it
// to <html data-motion>; the engine starts only when it is on.
export const motionOn = () => document.documentElement.dataset.motion === "on";
export function motionOff() {
  document.documentElement.dataset.motion = "off";
  document.documentElement.classList.remove("gate");
}
