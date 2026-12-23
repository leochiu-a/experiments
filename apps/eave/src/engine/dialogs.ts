import { motionOn } from "@/lib/motion";
import { FAST, gsap, MID, SLOW } from "./gsap";
import { hide, partsOf, show } from "./reveal";
import { hold } from "./scroll";

// The menu, the letter and the pictures of a nest: native modal dialogs, which keep the focus and
// close on Escape. The letter's card is thrown in from above and drops out below.

export function dialogs(root: Element) {
  const undo: (() => void)[] = [];
  const all = new Map(
    [...root.querySelectorAll<HTMLDialogElement>("[data-dialog]")].map((el) => [el.dataset.dialog, el]),
  );
  for (const [name, dialog] of all) {
    const card = dialog.querySelector("[data-card]");
    let release = () => {};
    let leaving = false;

    const open = () => {
      if (dialog.open) return;
      release = hold();
      document.documentElement.dataset.dialogOpen = name;
      dialog.showModal();
      if (!motionOn()) return;
      gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: FAST, overwrite: true });
      show(partsOf(dialog, "data-part"), 0.1);
      if (card)
        gsap.fromTo(
          card,
          { scale: 0, rotateX: -90, yPercent: -100, rotate: -25 },
          {
            scale: 1,
            rotateX: 0,
            yPercent: 0,
            rotate: 0,
            duration: SLOW,
            ease: "Out",
            clearProps: "transform",
          },
        );
    };
    const close = () => {
      if (leaving || !dialog.open) return;
      if (!motionOn()) return dialog.close();
      leaving = true;
      hide(partsOf(dialog, "data-part"));
      if (card) gsap.to(card, { rotateX: 90, yPercent: 200, rotate: 25, duration: MID, ease: "In" });
      gsap.to(dialog, {
        opacity: 0,
        duration: FAST,
        delay: FAST,
        onComplete: () => dialog.close(),
      });
    };
    const closed = () => {
      leaving = false;
      if (card) gsap.set(card, { clearProps: "transform" });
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
      // The letter is reached from inside the menu too.
      const other = target.closest<HTMLElement>("[data-open]")?.dataset.open;
      if (other && other !== name) dialog.close();
    };
    dialog.addEventListener("cancel", cancel);
    dialog.addEventListener("close", closed);
    dialog.addEventListener("click", click);
    dialog.addEventListener("open-dialog", open);
    undo.push(() => {
      if (dialog.open) dialog.close();
      closed();
      dialog.removeEventListener("cancel", cancel);
      dialog.removeEventListener("close", closed);
      dialog.removeEventListener("click", click);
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
