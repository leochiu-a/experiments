import { gsap } from "./gsap";

/** The opening: a short road is drawn as the fonts come in, the parcel lands on it, the cover goes up. */
export async function lift() {
  const root = document.documentElement;
  const cover = document.querySelector<HTMLElement>("[data-cover]");
  const lane = cover?.querySelector("[data-cover-lane]");
  const box = cover?.querySelector("[data-cover-box]");
  if (!cover || !lane || !box || !("loading" in root.dataset)) return;
  const draw = gsap.timeline();
  draw.to(lane, { strokeDashoffset: 0.35, duration: 0.6, ease: "power1.inOut" });
  await Promise.all([document.fonts.ready.then(() => {}), new Promise((done) => setTimeout(done, 600))]);
  draw
    .to(lane, { strokeDashoffset: 0, duration: 0.35, ease: "power2.out" }, ">")
    .fromTo(box, { y: -26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "bounce.out" }, "<0.05");
  await new Promise<void>((done) => gsap.delayedCall(0.75, done));
  delete root.dataset.loading;
}
