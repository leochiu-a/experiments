import { useEffect, useRef, useState } from "react";
import { Icon, Logo, Show } from "@/components/ui";
import { hold, scrollTo } from "@/engine/scroll";
import { NAV } from "@/lib/copy";
import { motionOn } from "@/lib/motion";

/** Goes to a section. The pinned ones have no box of their own to go to, so they are told by window. */
export function go(event: React.MouseEvent, id: string) {
  if (!motionOn()) return;
  event.preventDefault();
  const at = NAV.find((n) => n.id === id)?.at;
  const box = document.getElementById(id);
  const pin = document.querySelector<HTMLElement>(".stage")?.clientHeight ?? innerHeight;
  scrollTo(id === "intro" ? 0 : at ? at * pin : (box?.getBoundingClientRect().top ?? 0) + scrollY);
}

export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const release = hold();
    panel.current?.querySelector("a")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const stops = [toggle.current!, ...panel.current!.querySelectorAll("a")];
      const next = stops.indexOf(document.activeElement as HTMLAnchorElement) + (e.shiftKey ? -1 : 1);
      e.preventDefault();
      stops[(next + stops.length) % stops.length].focus();
    };
    const button = toggle.current;
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      release();
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  const links = NAV.map((n) => (
    <a
      key={n.id}
      href={`#${n.id}`}
      data-nav={n.id}
      onClick={(e) => {
        setOpen(false);
        // The page is let go first, or it would not move.
        e.persist();
        const id = n.id;
        if (motionOn()) {
          e.preventDefault();
          requestAnimationFrame(() => requestAnimationFrame(() => go(e, id)));
        }
      }}
    >
      {n.name}
    </a>
  ));
  return (
    <header className="header" data-open={open ? "" : undefined}>
      <a className="skip" href="#product">
        Skip the story
      </a>
      <a className="header-logo" href="#intro" onClick={(e) => go(e, "intro")} aria-label="Orlo, to the top">
        <Logo />
        <i className="dot" />
      </a>
      <nav className="header-nav" aria-label="Sections">
        {links}
      </nav>
      <button
        ref={toggle}
        type="button"
        className="header-toggle"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <div ref={panel} id="menu" className="menu" inert={!open}>
        <nav aria-label="Menu">{links}</nav>
      </div>
    </header>
  );
}

/** The tab at the edge: how far down the page is, and the way to the model. */
export function Tag() {
  return (
    <a className="tag" href="#model" onClick={(e) => go(e, "model")}>
      <i className="dot" />
      <span>Orlo-1 model</span>
    </a>
  );
}

export function Hint() {
  return (
    <Show at="0 0.35|8.8 20.9|28.5 44.2|social" className="hint" aria-hidden="true">
      <span>
        <Icon of="down" />
      </span>
      Scroll to continue
    </Show>
  );
}

export function Wait() {
  return (
    <div className="wait" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100}>
      <i className="dot" />
    </div>
  );
}
