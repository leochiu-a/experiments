import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Cover, shapes } from "@/components/figure";
import { Go, Mark, openQuote } from "@/components/ui";
import { face } from "@/figures/crew.ts";
import { MENUS, MORE, TO_DEPOTS } from "@/lib/copy";
import { motionOn } from "@/lib/motion";
import { patch } from "@/engine/players";

const Chevron = () => (
  <svg className="chevron" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2.5 4.5 6 8l3.5-3.5" />
  </svg>
);

/** The bear in the button follows the pointer about and is pleased when it arrives. */
function Face() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    const button = el?.closest("button");
    if (!el || !button || !motionOn()) return;
    let now = face(0, 0, 0.15);
    let glad = 0.15;
    const look = (x: number, y: number) => {
      const next = face(x, y, glad);
      patch(el.children, now, next);
      now = next;
    };
    const move = (event: PointerEvent) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      const dx = event.clientX - left - width / 2;
      const dy = event.clientY - top - height / 2;
      const far = Math.hypot(dx, dy) || 1;
      const pull = Math.min(1, far / 60);
      glad = button.contains(event.target as Node) ? 1 : 0.15;
      look((dx / far) * pull, (dy / far) * pull);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  return (
    <svg ref={ref} className="face" viewBox="0 0 40 40" aria-hidden="true">
      {shapes(face(0, 0, 0.15))}
    </svg>
  );
}

export function Header() {
  const [open, setOpen] = useState<string | null>(null);
  const bar = useRef<HTMLElement>(null);
  const page = useLocation({ select: ({ pathname }) => pathname });
  const close = () => setOpen(null);

  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      bar.current?.querySelector<HTMLElement>("[aria-expanded=true]")?.focus();
      close();
    };
    const away = (event: Event) => {
      if (!bar.current?.contains(event.target as Node)) close();
    };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    addEventListener("focusin", away);
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("pointerdown", away);
      removeEventListener("focusin", away);
    };
  }, [open]);

  const toggle = (name: string) => ({
    "aria-expanded": open === name,
    onClick: () => setOpen(open === name ? null : name),
  });
  const hover = (name: string) => ({
    onPointerEnter: (event: React.PointerEvent) => event.pointerType === "mouse" && setOpen(name),
    onPointerLeave: (event: React.PointerEvent) => event.pointerType === "mouse" && close(),
  });

  return (
    <header className="bar" ref={bar}>
      <nav className="bar__main" aria-label="Main">
        <Go link={{ label: "Lug", to: "/" }} className="bar__home" onClick={close}>
          <Mark className="mark" />
          <span>Lug</span>
        </Go>
        <ul className="bar__menus">
          {MENUS.map(({ label, cover, to, links }) => (
            <li key={label} data-open={open === label || undefined} {...hover(label)}>
              <button type="button" className="bar__item" {...toggle(label)}>
                {label}
                <Chevron />
              </button>
              <div className="panel">
                <div className="panel__sheet">
                  <Go link={to} className="tile" onClick={close}>
                    <Cover name={cover} />
                    <span className="tile__label">{to.label}</span>
                  </Go>
                  <ul className="panel__links">
                    {links.map((link) => (
                      <li key={link.label}>
                        <Go link={link} onClick={close} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
          <li>
            <Go className="bar__item" link={TO_DEPOTS} />
          </li>
          <li data-open={open === "more" || undefined} {...hover("more")}>
            <button type="button" className="burger" aria-label="More" {...toggle("more")}>
              <i />
              <i />
            </button>
            <div className="panel">
              <div className="panel__sheet">
                {MORE.map(({ label, cover, to }) => (
                  <Go key={label} link={to} className="tile" onClick={close}>
                    <Cover name={cover} />
                    <span className="tile__label">{label}</span>
                  </Go>
                ))}
              </div>
            </div>
          </li>
        </ul>
        <button type="button" className="bar__ask" onClick={openQuote}>
          What have you got?
        </button>
        <button
          type="button"
          className="burger burger--small"
          aria-label="Menu"
          aria-controls="menu"
          {...toggle("menu")}
        >
          <i />
          <i />
        </button>
      </nav>
      <button type="button" className="bar__quote" onClick={openQuote}>
        <span>What have you got?</span>
        <Face />
      </button>
      <div className="menu" id="menu" data-open={open === "menu" || undefined}>
        <ul key={page}>
          {MENUS.map(({ label, links }) => (
            <li key={label}>
              <details name="menu">
                <summary>
                  {label}
                  <Chevron />
                </summary>
                <ul>
                  {links.map((link) => (
                    <li key={link.label}>
                      <Go link={link} onClick={close} />
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
          <li>
            <Go link={TO_DEPOTS} onClick={close} />
          </li>
        </ul>
      </div>
    </header>
  );
}

export const Opening = () => (
  <div className="opening" data-cover aria-hidden="true">
    <Mark className="mark" />
  </div>
);
