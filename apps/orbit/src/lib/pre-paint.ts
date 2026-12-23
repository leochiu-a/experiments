// What runs in <head> before the first paint. Server-safe: no "use client" here.
//
// 1. Motion: on unless the reader asked for reduced motion or the browser has no WebGL. Written to
//    <html data-motion>, which the still styles (styles/still.css) read; the page modules only start
//    when it says "on" (lib/motion.ts). A change of the system setting reloads the page, so nothing
//    is left half-animated.
// 2. The original's own pre-paint: skip the preloader when arriving from another page of the site
//    (or by back/forward), and its page transition (veil in, veil out), ported from transition.js.

function prePaint(home: boolean) {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let gl = false;
  try {
    const canvas = document.createElement("canvas");
    gl = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {}
  root.dataset.motion = gl && !reduce.matches ? "on" : "off";
  reduce.addEventListener("change", () => location.reload());

  try {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const fromSite =
      document.referrer &&
      new URL(document.referrer).origin === location.origin &&
      new URL(document.referrer).pathname !== location.pathname;
    if (nav && nav.type !== "reload" && (nav.type === "back_forward" || fromSite))
      root.classList.add("is-preloaded");
  } catch {}
  // The work page's preloader is about to play: the site bar waits for it (routes/__root.tsx).
  if (home && root.dataset.motion === "on" && !root.classList.contains("is-preloaded"))
    root.dataset.loading = "";

  // transition.js, as on the original.
  const DEFAULTS = { out: 0.4, in: 1 };
  const KEY_VEIL = "veil";
  const KEY_BACK = "back";
  if (!root.hasAttribute("data-not-found")) {
    try {
      sessionStorage.setItem(KEY_BACK, location.href);
    } catch {}
  }
  const params = { ...DEFAULTS };
  const page = (href: string) => new URL(href, location.href).pathname;
  let nav: PerformanceNavigationTiming | null = null;
  try {
    nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
  } catch {}
  const isNavigate = !nav || nav.type === "navigate";
  let veilIn = false;
  try {
    veilIn = sessionStorage.getItem(KEY_VEIL) === location.pathname && isNavigate;
    sessionStorage.removeItem(KEY_VEIL);
  } catch {}
  // With motion off there is no veil to lift.
  if (root.dataset.motion !== "on") veilIn = false;
  if (veilIn) root.classList.add("veil-in", "veil-on");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gsapOf = () => (window as any).gsap;
  let entered = false;
  let leaving: { timer: number } | null = null;

  function swapIn() {
    const gsap = gsapOf();
    document.querySelectorAll("[data-swap]").forEach((el) => {
      let inner = el.querySelector(":scope > .ui-in");
      if (!inner) {
        inner = document.createElement("span");
        inner.className = "ui-in";
        while (el.firstChild) inner.appendChild(el.firstChild);
        el.appendChild(inner);
      }
      el.classList.add("ui-mask");
      gsap.set(inner, { yPercent: 110 });
      gsap.fromTo(
        inner,
        { yPercent: 110 },
        { yPercent: 0, duration: 1.5, ease: "expo.out", onComplete: () => el.classList.remove("ui-mask") },
      );
    });
  }

  function enter() {
    if (entered) return;
    entered = true;
    if (veilIn) {
      swapIn();
      gsapOf().fromTo(
        document.querySelector("[data-veil]"),
        { opacity: 1 },
        {
          opacity: 0,
          duration: params.in,
          ease: "power2.out",
          onComplete: () => root.classList.remove("veil-on"),
        },
      );
      root.classList.remove("veil-in");
    }
  }

  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    if (leaving) {
      clearTimeout(leaving.timer);
      gsapOf()?.set(document.querySelector("[data-veil]"), { opacity: 0 });
      root.classList.remove("veil-on");
      leaving = null;
    }
    enter();
  });

  function go(link: HTMLAnchorElement, key: string, value: string) {
    try {
      sessionStorage.setItem(key, value);
    } catch {}
    location.href = link.href;
  }

  const path = (href: string) => new URL(href, location.href).pathname.replace(/index\.html$/, "");

  document.addEventListener("click", (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>(
      ".menu a[href], a[data-home], a[data-back]",
    );
    if (!link || link.hasAttribute("data-stub") || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const url = new URL(link.href, location.href);
    const home = link.hasAttribute("data-home") || link.hasAttribute("data-back");
    if (home && path(link.href) === path(location.href)) {
      e.preventDefault();
      return;
    }
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    const gsap = gsapOf();
    // Motion off: a plain link.
    if (!gsap || root.dataset.motion !== "on") return;
    e.preventDefault();
    if (leaving) return;
    const pills = [...document.querySelectorAll<HTMLAnchorElement>(".menu .pill")];
    pills.forEach((p) =>
      p.classList.toggle("is-active", p === link || (home && path(p.href) === path(link.href))),
    );
    root.classList.add("veil-on");
    gsap.fromTo(
      document.querySelector("[data-veil]"),
      { opacity: 0 },
      {
        opacity: 1,
        duration: params.out,
        ease: "none",
        onComplete: () => go(link, KEY_VEIL, page(link.href)),
      },
    );
    leaving = { timer: 0 };
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).pageTransition = {
    params,
    enter,
    get arrivingByVeil() {
      return veilIn;
    },
  };
}

/** The pre-paint script for the given page: its <html> class and attributes are set here too. */
export function prePaintScript(htmlClass: string, notFound: boolean, home: boolean) {
  return `(() => { const r = document.documentElement; ${htmlClass ? `r.classList.add(${JSON.stringify(htmlClass)});` : ""}${
    notFound ? "r.setAttribute('data-not-found', '');" : ""
  } })(); (${prePaint.toString()})(${home});`;
}
