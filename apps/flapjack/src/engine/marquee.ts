import { motionOn } from "@/lib/motion";
import { gsap, Observer, ScrollTrigger } from "./gsap";

/** The row of clients. It goes as far as the page is scrolled, and further when it is pulled. */
export function marquee(root: HTMLElement) {
  if (!motionOn()) return () => {};
  const undo: (() => void)[] = [];
  for (const band of root.querySelectorAll<HTMLElement>("[data-marquee]")) {
    const track = band.firstElementChild as HTMLElement;
    const at = { x: 0 };
    let goal = 0;
    // Two copies side by side: half of its own length is where it looks the same again.
    const wrap = gsap.utils.wrap(-50, 0);
    const pull = gsap.quickTo(at, "x", {
      duration: 0.75,
      ease: "power4.out",
      onUpdate: () => void gsap.set(track, { xPercent: wrap(at.x) }),
    });
    let last = 0;
    const trigger = ScrollTrigger.create({
      trigger: band,
      start: "top bottom",
      end: "bottom top",
      onUpdate: ({ progress }) => {
        goal -= (progress - last) * 18;
        last = progress;
        pull(goal);
      },
    });
    const hand = Observer.create({
      target: band,
      type: "touch,pointer",
      dragMinimum: 3,
      onDrag: ({ deltaX }) => pull((goal += (deltaX / track.offsetWidth) * 200)),
    });
    undo.push(() => {
      trigger.kill();
      hand.kill();
      gsap.set(track, { clearProps: "transform" });
    });
  }
  return () => undo.forEach((off) => off());
}

/** The boards of the not-found page: an endless row, moved by the wheel, a finger or the arrow keys. */
export function endless(root: HTMLElement, wake: (seconds?: number) => void) {
  const row = root.querySelector<HTMLElement>("[data-endless]");
  if (!row) return () => {};
  const track = row.firstElementChild as HTMLElement;
  const line = root.querySelector<HTMLElement>("[data-endless-line]");
  const wrap = gsap.utils.wrap(-50, 0);
  const at = { x: 0 };
  let goal = 0;
  const put = () => {
    const x = wrap(at.x);
    gsap.set(track, { xPercent: x });
    if (line) gsap.set(line, { scaleX: -x / 50 });
    wake();
  };
  const pull = gsap.quickTo(at, "x", {
    duration: motionOn() ? 0.55 : 0.001,
    ease: "expo.out",
    onUpdate: put,
  });
  const by = (amount: number) => pull((goal += amount));
  const hand = Observer.create({
    target: window,
    type: "wheel,touch,pointer",
    dragMinimum: 3,
    onWheel: ({ deltaY, deltaX }) => by(-(Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY) / 70),
    onDrag: ({ deltaX }) => by(deltaX / 20),
  });
  const key = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") by(-6);
    if (event.key === "ArrowLeft") by(6);
  };
  addEventListener("keydown", key);
  return () => {
    hand.kill();
    removeEventListener("keydown", key);
  };
}
