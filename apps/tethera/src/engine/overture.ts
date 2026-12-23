import { isWide, motionOn } from "@/lib/motion";
import { FAST, gsap, SLOW } from "./gsap";
import { hide, partsOf, show } from "./reveal";
import { hold } from "./scroll";
import { weave } from "./weave";

// The grid of cells that covers the window, twenty across and twelve down. Between pages it closes and
// opens like a blind. On the first page of a visit a sheep walks in front of it while the hill loads,
// and the name goes from the foot of the sheet to its place on the picture.

const grid = [12, 20] as [number, number];
const sheet = () => document.querySelector<HTMLElement>("[data-overture]");
const cells = () => gsap.utils.toArray<HTMLElement>("[data-cells] i");
const fold = (open: boolean) => ({
  scaleX: open ? 0 : 1,
  duration: FAST,
  ease: open ? "Out" : "In",
  stagger: { each: 0.03, from: "end" as const, grid },
});

/** Closes the sheet over the page that is left. */
export async function closeSheet() {
  const over = sheet();
  if (!over) return;
  gsap.set(over, { display: "block" });
  await gsap.fromTo(cells(), { scaleX: 0 }, fold(false));
}

let opened: Promise<void> | undefined;

/** Opens the sheet. Resolves when the page behind it may start. `ready` is what the first page waits for. */
export function openSheet(
  page: HTMLElement,
  arrived: boolean,
  ready: (tell: (part: number) => void) => Promise<unknown>,
) {
  const root = document.documentElement;
  const over = sheet();
  if (!motionOn() || !over) return Promise.resolve();
  if (opened && !arrived) return opened;
  const long = !opened && root.dataset.intro === "long" && !!page.querySelector("[data-hero]");
  opened = long ? tale(over, page, ready) : lift(over);
  return opened;
}

const sleep = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000));

const away = (over: HTMLElement) => {
  gsap.set(over, { display: "none" });
  delete document.documentElement.dataset.intro;
};

function lift(over: HTMLElement) {
  return new Promise<void>((resolve) => {
    gsap.to(cells(), { ...fold(true), delay: 0.1, onComplete: () => away(over) });
    gsap.delayedCall(FAST, resolve);
  });
}

function tale(
  over: HTMLElement,
  page: HTMLElement,
  ready: (tell: (part: number) => void) => Promise<unknown>,
) {
  const release = hold();
  const stop = weave(over, isWide());
  const words = partsOf(over, "data-part");
  const name = over.querySelector<HTMLElement>("[data-overture-name]");
  const walk = over.querySelector<HTMLElement>("[data-overture-walk]");
  const place = page.querySelector<HTMLElement>("[data-hero-name]");
  const count = over.querySelector<HTMLElement>("[data-count]");
  const view = page.querySelector<HTMLElement>("[data-view] > picture");
  const film = page.querySelector<HTMLElement>("[data-film]");
  const at = { n: 0 };
  // Returns nothing on purpose: a tween is thenable, and a promise given one that is overwritten never ends.
  const tell = (part: number) => {
    gsap.to(at, {
      n: part * 100,
      duration: 0.6,
      overwrite: true,
      onUpdate: () => {
        if (count) count.textContent = `${Math.round(at.n)}`;
      },
    });
  };
  gsap.set(place, { visibility: "hidden" });
  gsap.set([view, film], { scale: 1.5 });
  show(words, 0.2);
  gsap.fromTo(name, { yPercent: 130 }, { yPercent: 0, duration: SLOW, ease: "Out" });

  return new Promise<void>((resolve) => {
    // At least long enough to be read; a slow connection makes it longer, up to a point.
    void Promise.all([sleep(2.2), Promise.race([ready(tell), sleep(6)])]).then(() => {
      tell(1);
      const from = name?.getBoundingClientRect();
      const to = place?.getBoundingClientRect();
      const story = gsap.timeline({
        delay: 0.5,
        onComplete: () => {
          stop();
          gsap.set(place, { clearProps: "visibility" });
          gsap.set([view, film], { clearProps: "transform" });
          away(over);
          release();
          removeEventListener("pointerdown", hurry);
          removeEventListener("keydown", hurry);
        },
      });
      // A click or a key says the reader has seen the sheep.
      const hurry = () => story.timeScale(3);
      addEventListener("pointerdown", hurry);
      addEventListener("keydown", hurry);
      story
        .add(() => hide(words))
        .to(walk, { xPercent: 60, opacity: 0, duration: FAST * 1.5, ease: "In" }, 0)
        .to(cells(), fold(true), FAST);
      if (name && from && to)
        story.to(
          name,
          {
            x: to.left - from.left,
            y: to.top - from.top,
            scale: to.width / from.width,
            color: "#291e2c",
            transformOrigin: "0 0",
            duration: 1.5 * SLOW,
            ease: "InOut",
          },
          FAST,
        );
      story
        .to([view, film], { scale: 1, duration: 2 * SLOW, ease: "Out" }, FAST)
        .add(() => resolve(), FAST + 0.7);
    });
  });
}
