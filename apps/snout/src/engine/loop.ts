// One animation loop with the clean-up every scene needs. `frame` gets seconds since the start and since the last frame.
export function loop(frame: (t: number, dt: number) => void) {
  let request = 0;
  let last = performance.now();
  let t = 0;
  const tick = (now: number) => {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    t += dt;
    frame(t, dt);
    request = requestAnimationFrame(tick);
  };
  const wake = () => {
    cancelAnimationFrame(request);
    last = performance.now();
    if (!document.hidden) request = requestAnimationFrame(tick);
  };
  document.addEventListener("visibilitychange", wake);
  wake();
  return () => {
    cancelAnimationFrame(request);
    document.removeEventListener("visibilitychange", wake);
  };
}

/** Moves `from` towards `to`, the same at any frame rate. */
export const ease = (from: number, to: number, rate: number, dt: number) =>
  to + (from - to) * Math.exp(-rate * dt);

/** The drawing of the boil at a time: eight a second, three of them. */
export const beatAt = (t: number) => Math.floor(t * 8) % 3;
