import { isWide } from "@/lib/motion";
import { FAST, gsap, MID, SLOW } from "./gsap";
import { partsOf, show } from "./reveal";
import { hold } from "./scroll";

// The first thing of a visit: the name on a dark sheet, a line that fills, and an arch that opens in
// the sheet until the page is all there is. Later loads only see the arch.

let opened: Promise<void> | undefined;

/** Raises the curtain, once per load. Resolves when the page behind it may start. */
export function raiseCurtain(view: Element | null): Promise<void> {
  const root = document.documentElement;
  const curtain = document.querySelector<HTMLElement>("[data-curtain]");
  const intro = root.dataset.intro;
  if (opened) return opened;
  if (!curtain || !intro) {
    opened = Promise.resolve();
    return opened;
  }
  const release = hold();
  const [narrow, open, from] = isWide() ? ["24vw", "36vw", 0.75] : ["40vw", "50vw", 1.15];
  if (view) gsap.set(view, { scale: from });
  const back = curtain.querySelectorAll(".curtain__frame");
  const word = curtain.querySelectorAll(".curtain__word");

  opened = new Promise((resolve) => {
    const story = gsap.timeline({
      onComplete: () => {
        delete root.dataset.intro;
        release();
        removeEventListener("pointerdown", hurry);
        removeEventListener("keydown", hurry);
      },
    });
    // A click or a key says the reader has read it.
    const hurry = () => story.timeScale(3.5);
    addEventListener("pointerdown", hurry);
    addEventListener("keydown", hurry);

    story.set(curtain, { "--w": narrow, "--y": "104vh" });
    if (intro === "long") {
      story
        .add(() => show(partsOf(curtain, "data-part")))
        .fromTo(back, { opacity: 0 }, { opacity: 1, duration: SLOW, ease: "Out" }, FAST)
        .fromTo(word, { opacity: 0 }, { opacity: 0.05, duration: SLOW, ease: "Out" }, "<")
        .fromTo("[data-load]", { yPercent: -100 }, { yPercent: 0, duration: 2.4, ease: "InOut" }, MID);
    } else {
      story
        .fromTo(back, { opacity: 0 }, { opacity: 1, duration: SLOW, ease: "Out" })
        .fromTo(word, { opacity: 0 }, { opacity: 0.05, duration: SLOW, ease: "Out" }, "<");
    }
    story
      .to(
        curtain,
        { "--w": open, "--y": "15vh", duration: 1.25 * SLOW, ease: "InOut" },
        intro === "long" ? ">" : 0,
      )
      .to(curtain, { "--w": "125vw", "--y": "-62vw", duration: 2 * SLOW, ease: "Dive" }, "<90%")
      .addLabel("through", "<");
    if (view)
      story.to(view, { scale: 1, duration: 1.25 * SLOW, ease: "InOut", clearProps: "transform" }, "through");
    story.add(() => resolve(), "through+=0.6");
  });
  return opened;
}
