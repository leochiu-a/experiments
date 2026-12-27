import { gsap, UNDRAWN } from "./gsap";

const root = () => document.documentElement;
const parts = () => {
  const cover = document.querySelector<HTMLElement>("[data-cover]")!;
  return {
    cover,
    coil: cover.querySelector("[data-coil]"),
    mark: cover.querySelector("[data-mark]"),
    count: cover.querySelector<HTMLElement>("[data-count]")!,
  };
};
const wait = (seconds: number) =>
  new Promise<void>((done) => {
    gsap.delayedCall(seconds, done);
  });

/** Runs a timeline to its end. A timeline is itself thenable, so it must not be returned from an async function. */
const played = (timeline: gsap.core.Timeline) =>
  new Promise<void>((done) => {
    timeline.eventCallback("onComplete", done);
  });

/** The coil unwinds from the middle and the page is behind it. The length grows with the square of the
    radius, so `power1.in` moves the edge outwards at an even speed. */
function unwind() {
  const { cover, coil, mark } = parts();
  return played(
    gsap
      .timeline({ onStart: () => void (cover.dataset.cover = "coil") })
      .to(mark, { strokeDashoffset: -1050, duration: 0.3, ease: "power2.in" })
      .fromTo(
        coil,
        { strokeDashoffset: 0 },
        { strokeDashoffset: -1050, duration: 0.85, ease: "power1.in" },
        0.2,
      ),
  );
}

/** The first load: the mark is drawn as far as the page has come in, and the count goes with it. */
export async function lift(needs: Promise<unknown>[]) {
  if (!("loading" in root().dataset)) return;
  const { mark, count } = parts();
  const seen = { done: 0.08 };
  let ready = 0;
  const show = () => {
    gsap.set(mark, { strokeDashoffset: 1000 * (1 - seen.done) });
    count.textContent = `${(seen.done * 2).toFixed(2)} m of 2.00 m`;
  };
  const towards = (done: number) =>
    gsap.to(seen, { done, duration: 0.45, ease: "power2.out", overwrite: true, onUpdate: show });
  await Promise.race([
    Promise.all(
      needs.map((need) =>
        need
          .catch(() => {})
          .then(() => {
            towards(0.08 + (0.92 * ++ready) / needs.length);
          }),
      ),
    ),
    wait(3),
  ]);
  towards(1);
  await wait(0.5);
  count.textContent = "";
  root().dataset.covered = "";
  delete root().dataset.loading;
  const open = unwind();
  await wait(0.35);
  root().dispatchEvent(new Event("whorl:open"));
  await open;
  delete root().dataset.covered;
}

let busy = false;

/** From one page to the next: the coil winds up over the old one, `go` changes it, and the coil unwinds. */
export async function through(go: () => Promise<void>) {
  if (busy) return;
  busy = true;
  const { cover, coil, mark } = parts();
  cover.dataset.cover = "coil";
  root().dataset.covered = "";
  gsap.set(mark, UNDRAWN);
  await played(
    gsap
      .timeline()
      .fromTo(coil, UNDRAWN, { strokeDashoffset: 0, duration: 0.75, ease: "power1.in" })
      .to(mark, { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" }, 0.45),
  );
  try {
    await go();
  } finally {
    root().dispatchEvent(new Event("whorl:open"));
    await unwind();
    delete root().dataset.covered;
    busy = false;
  }
}
