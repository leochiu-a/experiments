import type { AnyRouter } from "@tanstack/react-router";
import { BASE_PATH } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";
import { gsap } from "./gsap";
import { scroller, scrollTo } from "./scroll";

// From page to page: a yellow bar runs along the top, the old page slides down out of the window and the new
// one comes in by its own means. Links stay links, so a new tab, a copied address and no script all work.

const bar = () => document.querySelector("[data-bar]");

/** The bar runs most of the way and waits for `ready`. */
export async function progress(ready: Promise<unknown>) {
  const el = bar();
  if (!motionOn()) return void (await ready);
  gsap.killTweensOf(el);
  gsap.set(el, { scaleX: 0, opacity: 1 });
  gsap.to(el, { scaleX: 0.6, duration: 1.2, ease: "power1.inOut" });
  await ready;
  gsap.killTweensOf(el);
  gsap.to(el, { scaleX: 1, duration: 0.6, ease: "power2.out" });
  gsap.to(el, { opacity: 0, duration: 0.4, delay: 0.5 });
}

/** Where a link to a place on the page goes: the place, under the header. */
export function toHash(hash: string, jump = false) {
  const target = hash.length > 1 && document.querySelector<HTMLElement>(hash);
  if (!target) return false;
  const y = target.getBoundingClientRect().top + scrollY - (Number(target.dataset.above) || 0);
  if (jump) scroller()?.resize();
  scrollTo(y, jump);
  return true;
}

export function travel(router: AnyRouter) {
  let leaving = false;
  const click = async (event: MouseEvent) => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey) return;
    if (event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target || link.origin !== location.origin) return;
    if (!link.pathname.startsWith(`${BASE_PATH}/`)) return;
    event.preventDefault();
    link.closest("dialog")?.close();
    if (leaving) return;
    const { hash } = link;
    const to = link.pathname.slice(BASE_PATH.length);
    if (link.pathname === location.pathname) {
      if (hash !== location.hash) await router.navigate({ to, hash: hash.slice(1), resetScroll: false });
      if (!toHash(hash)) scrollTo(0);
      return;
    }
    leaving = true;
    const ready = router.preloadRoute({ to }).catch(() => undefined);
    void progress(ready);
    if (motionOn()) {
      scroller()?.stop();
      await gsap.to("[data-page]", { y: innerHeight, duration: 0.75, ease: "power3.in" }).then();
    }
    await ready;
    scrollTo(0, true);
    await router.navigate({ to, hash: hash.slice(1) || undefined, resetScroll: false });
    scroller()?.start();
    leaving = false;
    document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  };
  document.addEventListener("click", click);
  return () => document.removeEventListener("click", click);
}
