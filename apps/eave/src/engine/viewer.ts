import { motionOn } from "@/lib/motion";
import { gsap, MID } from "./gsap";

const CLOSER = 2.4;

/** The pictures of a nest, large: arrows turn, a click comes closer, a drag looks around. */
export function viewer(root: Element) {
  const dialog = root.querySelector<HTMLElement>('[data-dialog="viewer"]');
  const stage = dialog?.querySelector<HTMLElement>("[data-stage]");
  const zoom = dialog?.querySelector<HTMLElement>("[data-zoom]");
  if (!dialog || !stage || !zoom) return () => {};
  const views = [...dialog.querySelectorAll<HTMLElement>("[data-view]")];
  const now = dialog.querySelector("[data-view-now]");
  let at = 0;
  let close = false;
  let shift = { x: 0, y: 0 };

  const picture = () => views[at].firstElementChild as HTMLElement;
  const place = (seconds = MID) =>
    gsap.to(picture(), {
      scale: close ? CLOSER : 1,
      x: shift.x,
      y: shift.y,
      duration: motionOn() ? seconds : 0,
      ease: "Out",
      overwrite: true,
    });
  const look = (closer: boolean, x = 0, y = 0) => {
    close = closer;
    shift = { x, y };
    dialog.toggleAttribute("data-close-up", closer);
    zoom.setAttribute("aria-pressed", `${closer}`);
    zoom.textContent = closer ? "Back" : "Closer";
    place();
  };
  const go = (to: number) => {
    look(false);
    at = (to + views.length) % views.length;
    views.forEach((view, i) => {
      view.hidden = i !== at;
    });
    if (now) now.textContent = `${at + 1}`;
    if (motionOn())
      gsap.fromTo(
        views[at],
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: MID, ease: "Out" },
      );
  };

  let drag: { x: number; y: number; from: { x: number; y: number }; moved: boolean } | undefined;
  const down = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    drag = { x: event.clientX, y: event.clientY, from: { ...shift }, moved: false };
    stage.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (!drag) return;
    const [x, y] = [event.clientX - drag.x, event.clientY - drag.y];
    if (Math.hypot(x, y) > 6) drag.moved = true;
    if (!close || !drag.moved) return;
    const limit = (size: number) => (size * (CLOSER - 1)) / 2;
    const clamp = (value: number, most: number) => Math.min(most, Math.max(-most, value));
    shift = {
      x: clamp(drag.from.x + x, limit(stage.clientWidth)),
      y: clamp(drag.from.y + y, limit(stage.clientHeight)),
    };
    place(0.2);
  };
  const up = (event: PointerEvent) => {
    if (!drag) return;
    const [x, moved] = [event.clientX - drag.x, drag.moved];
    drag = undefined;
    if (moved) {
      if (!close && Math.abs(x) > 60) go(at + (x < 0 ? 1 : -1));
      return;
    }
    if (close) return look(false);
    // The place that was clicked stays under the pointer.
    const { left, top, width, height } = stage.getBoundingClientRect();
    look(
      true,
      (left + width / 2 - event.clientX) * (CLOSER - 1),
      (top + height / 2 - event.clientY) * (CLOSER - 1),
    );
  };
  const click = (event: Event) => {
    const target = event.target as Element;
    const turn = target.closest<HTMLElement>("[data-turn]");
    if (turn) go(at + Number(turn.dataset.turn));
    if (target.closest("[data-zoom]")) look(!close);
  };
  const key = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step) go(at + step);
  };
  const open = (event: Event) => {
    const shot = (event.target as Element).closest<HTMLElement>("[data-shot]");
    if (!shot) return;
    go(Number(shot.dataset.shot));
    dialog.dispatchEvent(new Event("open-dialog"));
  };
  stage.addEventListener("pointerdown", down);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerup", up);
  dialog.addEventListener("click", click);
  dialog.addEventListener("keydown", key);
  root.addEventListener("click", open);
  return () => {
    stage.removeEventListener("pointerdown", down);
    stage.removeEventListener("pointermove", move);
    stage.removeEventListener("pointerup", up);
    dialog.removeEventListener("click", click);
    dialog.removeEventListener("keydown", key);
    root.removeEventListener("click", open);
  };
}
