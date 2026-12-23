import type { AnyRouter } from "@tanstack/react-router";
import { BASE_PATH } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";
import { FAST, gsap } from "./gsap";
import { hideVisible } from "./reveal";
import { scrollTo } from "./scroll";

// From page to page: what the reader sees leaves the way it came, the page fades, and the next one
// starts at its top. Links stay links, so a new tab, a copied address and no script all work.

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
    if (link.hash && link.pathname === location.pathname) return;
    event.preventDefault();
    if (leaving) return;
    const path = `${link.pathname.slice(BASE_PATH.length)}${link.search}`;
    if (link.pathname === location.pathname && link.search === location.search) return scrollTo(0);
    leaving = true;
    const ready = router.preloadRoute({ to: path }).catch(() => undefined);
    if (motionOn()) {
      hideVisible(root);
      await gsap.to(root, { opacity: 0, duration: FAST, delay: FAST });
    }
    await ready;
    document.querySelector<HTMLDialogElement>("dialog[open]")?.close();
    arrived = true;
    scrollTo(0, true);
    await router.navigate({ to: path, resetScroll: false });
    document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  };
  root.addEventListener("click", click);
  return () => root.removeEventListener("click", click);
}
