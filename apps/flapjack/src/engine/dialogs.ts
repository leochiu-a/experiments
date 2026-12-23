import { motionOn } from "@/lib/motion";
import { gsap } from "./gsap";
import { hold } from "./scroll";

// The film and the deck: native modal dialogs, which keep the focus and close on Escape.

export function dialogs(root: HTMLElement) {
  const undo = [...document.querySelectorAll<HTMLDialogElement>("[data-dialog]")].map((dialog) => {
    let release = () => {};
    let leaving = false;
    const play = dialog.dataset.dialog === "reel" ? reel(dialog) : deck(dialog);
    const open = () => {
      release = hold();
      document.documentElement.dataset.dialogOpen = dialog.dataset.dialog;
      dialog.showModal();
      play.start();
      if (motionOn())
        gsap.fromTo(
          dialog,
          { opacity: 0 },
          { opacity: 1, duration: 0.65, ease: "power4.out", overwrite: true },
        );
    };
    const close = () => {
      if (leaving || !dialog.open) return;
      if (!motionOn()) return dialog.close();
      leaving = true;
      gsap.to(dialog, {
        opacity: 0,
        duration: 0.4,
        ease: "power2.out",
        overwrite: true,
        onComplete: () => dialog.close(),
      });
    };
    const closed = () => {
      leaving = false;
      play.stop();
      delete document.documentElement.dataset.dialogOpen;
      release();
    };
    const cancel = (event: Event) => {
      event.preventDefault();
      close();
    };
    const click = (event: Event) => {
      if (event.target === dialog || (event.target as Element).closest("[data-close]")) close();
    };
    const ask = (event: Event) => {
      const button = (event.target as Element).closest<HTMLElement>("[data-open]");
      if (button?.dataset.open === dialog.dataset.dialog && !dialog.open) open();
    };
    dialog.addEventListener("cancel", cancel);
    dialog.addEventListener("close", closed);
    dialog.addEventListener("click", click);
    root.addEventListener("click", ask);
    return () => {
      if (dialog.open) dialog.close();
      dialog.removeEventListener("cancel", cancel);
      dialog.removeEventListener("close", closed);
      dialog.removeEventListener("click", click);
      root.removeEventListener("click", ask);
      play.off();
    };
  });
  return () => undo.forEach((off) => off());
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** The workshop's film: its photographs, cut together. There is no sound to it. */
function reel(dialog: HTMLElement) {
  const SHOT = 1.7;
  const find = (name: string) => dialog.querySelector<HTMLElement>(`[data-reel-${name}]`)!;
  const shots = [...dialog.querySelectorAll<HTMLImageElement>("[data-reel-shot]")];
  const button = find("play");
  const line = find("line") as HTMLInputElement;
  const total = shots.length * SHOT;
  let time = 0;
  let playing = false;
  let idle = 0;
  const show = () => {
    const at = Math.floor(time / SHOT) % shots.length;
    shots.forEach((shot, i) => {
      shot.style.visibility = i === at ? "visible" : "hidden";
      if (i === at && motionOn()) shot.style.transform = `scale(${1.02 + (time % SHOT) * 0.03})`;
    });
    find("time").textContent = clock(time);
    line.value = String(time);
    line.style.setProperty("--done", String(time / total));
  };
  const tick = (_: number, delta: number) => {
    time = (time + delta / 1000) % total;
    show();
  };
  const run = (on: boolean) => {
    if (on === playing) return;
    playing = on;
    button.textContent = on ? "Pause" : "Play";
    if (on) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  };
  // The controls get out of the way of the film.
  const stir = () => {
    dialog.removeAttribute("data-idle");
    clearTimeout(idle);
    idle = window.setTimeout(
      () =>
        playing &&
        !dialog.contains(document.activeElement?.matches(":focus-visible") ? document.activeElement : null) &&
        dialog.setAttribute("data-idle", ""),
      2000,
    );
  };
  const press = () => run(!playing);
  const seek = () => {
    time = Number(line.value);
    show();
  };
  line.max = String(total);
  find("total").textContent = clock(total);
  button.addEventListener("click", press);
  line.addEventListener("input", seek);
  dialog.addEventListener("pointermove", stir);
  dialog.addEventListener("keydown", stir);
  return {
    start() {
      shots.forEach((shot) => (shot.loading = "eager"));
      time = 0;
      show();
      // With motion off the film waits to be started.
      run(motionOn());
      stir();
    },
    stop() {
      run(false);
      clearTimeout(idle);
    },
    off() {
      run(false);
      button.removeEventListener("click", press);
      line.removeEventListener("input", seek);
      dialog.removeEventListener("pointermove", stir);
      dialog.removeEventListener("keydown", stir);
    },
  };
}

/** The deck: whole-window sheets, one after the other. The browser's own snapping turns them. */
function deck(dialog: HTMLElement) {
  const track = dialog.querySelector<HTMLElement>("[data-sheets]")!;
  const sheets = [...track.children] as HTMLElement[];
  const count = dialog.querySelector<HTMLElement>("[data-sheet-count]")!;
  const side = () => (track.scrollHeight > track.clientHeight + 4 ? "y" : "x");
  const now = () =>
    Math.round(
      side() === "y" ? track.scrollTop / sheets[0].offsetHeight : track.scrollLeft / sheets[0].offsetWidth,
    );
  const say = () =>
    (count.textContent = `${String(now() + 1).padStart(2, "0")} / ${String(sheets.length).padStart(2, "0")}`);
  const key = (event: KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, " ": 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[
      event.key
    ];
    if (!by || (event.target as Element).closest("button")) return;
    event.preventDefault();
    sheets[Math.max(0, Math.min(sheets.length - 1, now() + by))].scrollIntoView({
      behavior: motionOn() ? "smooth" : "instant",
    });
  };
  track.addEventListener("scroll", say, { passive: true });
  dialog.addEventListener("keydown", key);
  return {
    start() {
      track.scrollTo(0, 0);
      track.focus();
      say();
    },
    stop() {},
    off() {
      track.removeEventListener("scroll", say);
      dialog.removeEventListener("keydown", key);
    },
  };
}
