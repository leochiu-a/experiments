import type { AnyRouter } from "@tanstack/react-router";
import { BASE_PATH } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";
import { closeSheet } from "./overture";
import { scrollTo } from "./scroll";

// From page to page: the sheet of cells closes over the old one and opens on the new. Links stay links,
// so a new tab, a copied address and no script all work.

let leaving = false;

/** True when the page now starting was reached by a link on another one. */
export let arrived = false;

export function travel(root: HTMLElement, router: AnyRouter) {
  leaving = false;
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
    const here = link.pathname === location.pathname;
    if (here && link.hash) {
      // The browser goes there by itself; a menu in between has to close first.
      root.querySelector<HTMLDialogElement>("dialog[open]")?.close();
      return;
    }
    event.preventDefault();
    if (leaving) return;
    if (here) {
      root.querySelector<HTMLDialogElement>("dialog[open]")?.close();
      return scrollTo(0);
    }
    leaving = true;
    const path = link.pathname.slice(BASE_PATH.length);
    const ready = router.preloadRoute({ to: path }).catch(() => undefined);
    // The sheet lies under an open dialog, which is in the top layer.
    root.querySelector<HTMLDialogElement>("dialog[open]")?.close();
    if (motionOn()) await closeSheet();
    await ready;
    arrived = true;
    scrollTo(0, true);
    await router.navigate({ to: path, hash: link.hash.slice(1) || undefined, resetScroll: false });
    document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  };
  root.addEventListener("click", click);
  return () => root.removeEventListener("click", click);
}
