import { isWide, motionOn } from "@/lib/motion";
import { FAST, gsap, MID, SLOW } from "./gsap";
import { hide, partsOf, show } from "./reveal";
import { hold } from "./scroll";
import { layersOf, weave } from "./weave";

// The menu, the dream and the letter: native modal dialogs, which keep the focus and close on Escape.
// The first two come up behind an edge of needles (a mask that rises); the letter is thrown in from
// above, and turns over when it has been filled in.

export function dialogs(root: Element) {
  const undo: (() => void)[] = [];
  const all = new Map(
    [...root.querySelectorAll<HTMLDialogElement>("[data-dialog]")].map((el) => [el.dataset.dialog, el]),
  );
  for (const [name, dialog] of all) {
    const card = dialog.querySelector<HTMLElement>("[data-card]");
    let release = () => {};
    let still = () => {};
    let leaving = false;

    const open = () => {
      if (dialog.open) return;
      release = hold();
      document.documentElement.dataset.dialogOpen = name;
      dialog.showModal();
      still = weave(dialog, isWide());
      const plants = [...dialog.querySelectorAll("canvas")]
        .flatMap((c) => layersOf(c))
        .filter((l) => l.at === 0);
      if (!motionOn()) return;
      gsap.to(plants, { at: 1, duration: 2.6, ease: "Out", delay: 0.4 });
      show(partsOf(dialog, "data-part"), card ? 0.1 : 0.6);
      if (card) {
        gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: FAST, overwrite: true });
        gsap.fromTo(
          card,
          { scale: 0, rotateX: -90, rotateY: 0, yPercent: -100, rotate: -25 },
          { scale: 1, rotateX: 0, yPercent: 0, rotate: 0, duration: SLOW, ease: "Out", overwrite: true },
        );
      } else
        gsap.fromTo(
          dialog,
          { "--rise": 0 },
          { "--rise": 1, duration: 1.25 * SLOW, ease: "Out", overwrite: true },
        );
    };
    const close = () => {
      if (leaving || !dialog.open) return;
      if (!motionOn()) return dialog.close();
      leaving = true;
      hide(partsOf(dialog, "data-part"));
      if (card) {
        gsap.to(card, { rotateX: 90, yPercent: 200, rotate: 25, duration: MID, ease: "In", overwrite: true });
        gsap.to(dialog, { opacity: 0, duration: FAST, delay: FAST, onComplete: () => dialog.close() });
      } else
        gsap.to(dialog, {
          "--rise": 0,
          duration: MID,
          ease: "InOut",
          overwrite: true,
          onComplete: () => dialog.close(),
        });
    };
    const closed = () => {
      leaving = false;
      still();
      if (card) turn(card, false);
      delete document.documentElement.dataset.dialogOpen;
      release();
    };
    const cancel = (event: Event) => {
      event.preventDefault();
      close();
    };
    const click = (event: Event) => {
      const target = event.target as Element;
      if (target === dialog || target.closest("[data-close]")) close();
    };
    const submit = (event: SubmitEvent) => {
      event.preventDefault();
      const form = event.target as HTMLFormElement;
      const called = `${new FormData(form).get("called")}`.trim();
      const place = dialog.querySelector("[data-called]");
      if (place) place.textContent = called || "you";
      form.reset();
      if (card) turn(card, true);
    };
    dialog.addEventListener("cancel", cancel);
    dialog.addEventListener("close", closed);
    dialog.addEventListener("click", click);
    dialog.addEventListener("submit", submit);
    dialog.addEventListener("open-dialog", open);
    undo.push(() => {
      if (dialog.open) dialog.close();
      closed();
      dialog.removeEventListener("cancel", cancel);
      dialog.removeEventListener("close", closed);
      dialog.removeEventListener("click", click);
      dialog.removeEventListener("submit", submit);
      dialog.removeEventListener("open-dialog", open);
    });
  }
  const press = (event: Event) => {
    const name = (event.target as Element).closest<HTMLElement>("[data-open]")?.dataset.open;
    if (name) all.get(name)?.dispatchEvent(new Event("open-dialog"));
  };
  root.addEventListener("click", press);
  undo.push(() => root.removeEventListener("click", press));
  return () => undo.forEach((fn) => fn());
}

/** Which side of the letter is up. The other one is out of reach of the keyboard too. */
function turn(card: HTMLElement, back: boolean) {
  for (const side of card.querySelectorAll<HTMLElement>("[data-side]"))
    side.inert = (side.dataset.side === "back") !== back;
  card.toggleAttribute("data-turned", back);
  if (back) card.querySelector<HTMLElement>("[data-side=back] button")?.focus({ preventScroll: true });
  gsap.to(card, { rotateY: back ? 180 : 0, duration: back && motionOn() ? SLOW : 0, ease: "InOut" });
}
