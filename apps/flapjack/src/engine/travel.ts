import type { AnyRouter } from "@tanstack/react-router";
import { BASE_PATH } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";
import { cover } from "./wipe";
import { scrollTo } from "./scroll";

// From page to page: a wall of glyphs goes up, the page behind it is changed, and the wall comes down
// again (engine/use-page.ts). Links stay links, so a new tab, a copied address and no script all work.

let leaving = false;

export function travel(root: HTMLElement, router: AnyRouter) {
  const click = async (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target || link.origin !== location.origin || !link.pathname.startsWith(`${BASE_PATH}/`))
      return;
    if (link.hash && link.pathname === location.pathname) return;
    event.preventDefault();
    if (leaving) return;
    if (link.pathname === location.pathname) return scrollTo(0);
    leaving = true;
    const path = link.pathname.slice(BASE_PATH.length);
    const ready = router.preloadRoute({ to: path }).catch(() => undefined);
    if (motionOn()) await cover();
    await ready;
    scrollTo(0, true);
    await router.navigate({ to: path, resetScroll: false });
    leaving = false;
    document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  };
  root.addEventListener("click", click);
  return () => root.removeEventListener("click", click);
}
