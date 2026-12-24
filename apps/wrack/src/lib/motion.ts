// The one motion predicate. The pre-paint script decides it and writes it to <html data-motion>.
export const motionOn = () => document.documentElement.dataset.motion === "on";
/** The sea could not be drawn after all: the still page takes over. */
export function giveUp() {
  const root = document.documentElement;
  root.dataset.motion = "off";
  delete root.dataset.loading;
}
