import { Link, useNavigate } from "@tanstack/react-router";
import type { MouseEvent, ReactNode } from "react";

export type Page = "/" | "/chapters/" | "/chapters/1/" | "/about/";

/** What the curtain looks like on the way to a page; it takes the colour of the ground that waits there. */
const WAYS: Record<Page, { ground: string; title?: string }> = {
  "/": { ground: "#ffcf4a" },
  "/chapters/": { ground: "#58c7a2" },
  "/chapters/1/": { ground: "#1b1130", title: "1. Wrong Way Up" },
  "/about/": { ground: "#ff8b97" },
};

export function useGo() {
  const navigate = useNavigate();
  return async (to: Page) => {
    if (import.meta.env.SSR) return;
    const { go } = await import("@/engine/passage");
    await go({ to, ...WAYS[to] }, () => navigate({ to }));
  };
}

export function Go({ to, className, children }: { to: Page; className?: string; children: ReactNode }) {
  const go = useGo();
  const click = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    if (location.pathname.endsWith(to) && to !== "/") return;
    void go(to);
  };
  return (
    <Link to={to} className={className} onClick={click}>
      {children}
    </Link>
  );
}
