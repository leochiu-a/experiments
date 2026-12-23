import type { MarkName } from "@/lib/glyph";
import { motionOn } from "@/lib/motion";
import { gsap, ScrollTrigger } from "./gsap";
import { markOn } from "./marks";
import { scramble } from "./reveal";
import { scrollTo } from "./scroll";

// The bar at the top. It is there for the whole visit: its mark and its line change with the section
// under them, and it grows downwards into the menu, and the menu into the letter.

export function header(bar: HTMLElement) {
  const find = <T extends HTMLElement>(name: string) => bar.querySelector<T>(`[data-${name}]`)!;
  const mark = markOn(find<HTMLCanvasElement>("mark"));
  const line = find("message");
  const toggle = find("menu-toggle");
  const drawer = find("drawer");
  const letter = find<HTMLFormElement>("letter");
  const nav = find("nav");
  const [top, middle, bottom] = bar.querySelectorAll("[data-burger] i");
  let open = false;
  let writing = false;
  let step = 0;
  const steps = [...letter.querySelectorAll<HTMLElement>("[data-step]")];
  const last = steps.length - 1;
  mark.show("flap", true);

  const glide = (el: Element, to: gsap.TweenVars) =>
    gsap.to(el, { duration: motionOn() ? 0.45 : 0, ease: "expo.out", overwrite: "auto", ...to });

  const burger = () => {
    glide(top, { y: open ? 5 : 0 });
    glide(bottom, { y: open ? -5 : 0 });
    glide(middle, { opacity: open ? 0 : 1 });
  };
  const rise = (items: Element[]) => {
    if (!motionOn()) return;
    gsap.fromTo(
      items,
      { yPercent: 60, opacity: 0, clipPath: "inset(0 0 100% 0)" },
      {
        yPercent: 0,
        opacity: 1,
        clipPath: "inset(0 0 -20% 0)",
        duration: 0.75,
        stagger: 0.05,
        ease: "expo.out",
        clearProps: "all",
      },
    );
  };

  const show = (next: boolean) => {
    if (next === open) return;
    open = next;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close the menu" : "Open the menu");
    drawer.inert = !open;
    burger();
    glide(drawer, { height: open ? "auto" : 0 });
    if (open) rise([...(writing ? letter : nav).querySelectorAll("[data-rise]")]);
    else if (writing) setTimeout(() => !open && write(false), motionOn() ? 450 : 0);
    opened = scrollY;
  };
  let opened = 0;

  const go = (next: number, focus = true) => {
    step = Math.max(0, Math.min(last, next));
    steps.forEach((el, i) => (el.hidden = i !== step));
    const back = find("back");
    back.querySelector("[data-flip]")!.textContent = step && step < last ? "Back" : step ? "Close" : "Cancel";
    const on = find("next");
    on.hidden = step === last;
    on.querySelector("[data-flip]")!.textContent = step === last - 1 ? "Read it back" : "Next";
    glide(find("progress"), { scaleX: step / last });
    rise([...steps[step].querySelectorAll("[data-rise]")]);
    if (step === last) readBack();
    if (focus)
      steps[step].querySelector<HTMLElement>("input, textarea, [tabindex]")?.focus({ preventScroll: true });
  };
  /** The letter is not sent: this is an experiment, so it only shows what was written. */
  const readBack = () => {
    const said = new FormData(letter);
    const kinds = said
      .getAll("kind")
      .map((kind) => `a ${String(kind).toLowerCase()} board`)
      .join(" and ");
    find("read").textContent =
      `Dear Flapjack, I am ${said.get("name") || "nobody in particular"} and I would like ${kinds || "a board"}. ${said.get("words") || ""}`.trim();
  };
  const write = (next: boolean) => {
    if (next === writing) return;
    const from = drawer.offsetHeight;
    writing = next;
    nav.hidden = writing;
    letter.hidden = !writing;
    if (open)
      gsap.fromTo(
        drawer,
        { height: from },
        { height: "auto", duration: motionOn() ? 0.55 : 0, ease: "power4.out", overwrite: true },
      );
    if (writing) go(0, open);
    else if (open) rise([...nav.querySelectorAll("[data-rise]")]);
  };
  const next = () => {
    const field = steps[step].querySelector<HTMLInputElement>("input:not([type=checkbox]), textarea");
    if (field && !field.reportValidity()) return;
    go(step + 1);
  };

  const click = (event: MouseEvent) => {
    const target = event.target as Element;
    const on = (name: string) => target.closest(`[data-${name}]`);
    if (on("menu-toggle")) show(!open);
    else if (on("write")) {
      event.preventDefault();
      write(true);
      if (!open) show(true);
      else go(0);
    } else if (on("next")) next();
    else if (on("back")) {
      if (step && step < last) go(step - 1);
      else {
        write(false);
        nav.querySelector<HTMLElement>("[data-write]")?.focus({ preventScroll: true });
      }
    } else if (on("fold")) {
      const button = on("fold") as HTMLElement;
      const list = nav.querySelector<HTMLElement>("[data-folded]")!;
      const out = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(out));
      list.inert = !out;
      glide(list, { height: out ? "auto" : 0 });
      if (out) rise([...list.querySelectorAll("a")]);
    } else if (open && (!bar.contains(target) || target.closest("a[href], [data-open]"))) show(false);
  };
  const key = (event: KeyboardEvent) => {
    if (event.key === "Escape" && open) {
      show(false);
      toggle.focus();
    }
    if (event.key === "Enter" && writing && (event.target as Element).matches("input")) {
      event.preventDefault();
      next();
    }
  };
  const submit = (event: Event) => event.preventDefault();
  // A page that is scrolled is being read: the menu gets out of the way. A letter stays.
  const scroll = () => {
    if (open && !writing && Math.abs(scrollY - opened) > 20) show(false);
  };
  document.addEventListener("click", click);
  document.addEventListener("keydown", key);
  letter.addEventListener("submit", submit);
  addEventListener("scroll", scroll, { passive: true });

  let said = "";
  const say = (text: string) => {
    if (text === said) return;
    said = text;
    if (text) scramble(line, { next: text });
    else line.textContent = "";
  };

  return {
    /** Ties the mark and the line to the sections of a page. */
    follow(page: HTMLElement) {
      mark.repaint();
      const triggers = [...page.querySelectorAll<HTMLElement>("[data-say]")].map((section) => {
        const lines = section.dataset.say!.split("|");
        const enter = () => {
          say(lines[Math.floor(Math.random() * lines.length)]);
          mark.show(section.dataset.mark as MarkName);
        };
        return ScrollTrigger.create({
          trigger: section,
          start: "top 50%",
          end: "bottom 50%",
          onEnter: enter,
          onEnterBack: enter,
        });
      });
      return () => triggers.forEach((trigger) => trigger.kill());
    },
    close: () => show(false),
    top: () => scrollTo(0),
  };
}
export type Header = ReturnType<typeof header>;
