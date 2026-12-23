// Page 2 runs the press. While the page is near the screen it is held still (fixed) and moved with the
// scroll, and two reels curl it in at the foot of the screen and wind it off at the top: ten strips
// each, every strip a copy of the page turned a little further round the reel. Scroll fast and the
// reels smear. Ported from the original bundle (`Oi`, lines 11918–12272).
//
// `?reels=off` turns the reels off, `?reels=held` forces them on, `?reels=driven` runs the strips from
// a CSS view timeline where the browser has one. By default touch screens get none.

const CURL_DEGREES = 86;
const STRIPS = 10;
const PERSPECTIVE = 760;
const SHADE_DEPTH = { top: 0.84, bottom: 0.9 } as const;
const SHADE_RGB = "24 20 16";
const SVG_NS = "http://www.w3.org/2000/svg";
/** Frames a scroll keeps the ticker running after the page stops moving. */
const SETTLE_FRAMES = 45;
/** What slips out of register on a fast scroll, in the reels' copies of the page (pictures are stills there). */
const SLIPPING = ".banner, .hed-1, .hed-2, .hed-3, .folio__name, .bill, .halftone img";
/** Pixels a slip reaches past its element's box (text-shadow and translate, at most 5 px). */
const SLIP_REACH = 8;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** Where `element` lies in `page` (layout only, so the strips' 3D turns do not count). */
function bandIn(element: HTMLElement, page: HTMLElement): { top: number; bottom: number } {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node && node !== page) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  if (node !== page) return { top: -Infinity, bottom: Infinity };
  return { top, bottom: top + element.offsetHeight };
}

export type ReelMode = "none" | "held" | "driven";

type Side = "top" | "bottom";
type Strip = {
  facet: HTMLDivElement;
  pane: HTMLDivElement;
  shade: HTMLDivElement;
  page: HTMLDivElement;
  index: number;
  /** Pixels the pane overlaps its neighbours, so no seam shows between tilted strips. */
  over: number;
  /** What slips in this strip's copy of the page, in the order of `slipBands`. */
  slippers: HTMLElement[];
  /** The copy's y at the top of the strip's pane: the strip shows the band below it. */
  shown: number;
};
type Reel = { side: Side; frame: HTMLDivElement; strips: Strip[]; curled: number };

// Scroll-driven animations are not in TypeScript's DOM library yet.
type ViewTimelineConstructor = new (options: { subject: Element; axis: "block" }) => AnimationTimeline;
type TimelineRange = string | { rangeName?: string };
type RangedAnimation = Animation & { rangeStart?: TimelineRange };

function viewTimeline(): ViewTimelineConstructor | undefined {
  const candidate = (window as unknown as { ViewTimeline?: unknown }).ViewTimeline;
  return typeof candidate === "function" ? (candidate as ViewTimelineConstructor) : undefined;
}

/** Which reels this reader gets. */
export function reelMode(): ReelMode {
  const asked = new URLSearchParams(location.search).get("reels");
  if (asked === "off") return "none";
  if (asked === "held") return "held";
  if (asked === "driven") return viewTimeline() ? "driven" : "none";
  return matchMedia("(pointer: coarse)").matches ? "none" : "held";
}

/** Height of the large viewport (100lvh), which mobile browsers keep while their bars come and go. */
function largeViewportHeight(): number {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
  document.body.append(probe);
  const height = probe.offsetHeight;
  probe.remove();
  return Math.max(height, window.innerHeight);
}

/** Pixels a strip tilted to `angle` must overlap to cover the gap its tilt opens. */
const overlapAt = (angle: number) =>
  Math.min(6, Math.max(1, Math.ceil(0.9 / Math.max(0.05, Math.cos(angle)))));

/** Something else owns the screen: a page leaving, or the opening press run. */
const pressBusy = () => document.querySelector("[data-leaving], canvas.press") !== null;

/**
 * Run the reels on `view` (the page's `[data-taxi-view]`). `spacer` sits right after it and keeps the
 * page's place on the roll while the page is held. Returns the clean-up.
 */
export function runReels(view: HTMLElement, spacer: HTMLElement, mode: "held" | "driven"): () => void {
  const root = document.documentElement;
  const ViewTimeline = viewTimeline();
  let driven = mode === "driven";
  let animations: Animation[] = [];
  let held = false;
  let alive = true;

  const reels: Reel[] = (["top", "bottom"] as const).map((side) => {
    const frame = document.createElement("div");
    frame.className = `reel reel--${side}`;
    frame.setAttribute("aria-hidden", "true");
    frame.inert = true;
    document.body.append(frame);
    return { side, frame, strips: [], curled: 0 };
  });

  const smear = document.createElementNS(SVG_NS, "svg");
  smear.setAttribute("class", "reel-smear");
  smear.setAttribute("aria-hidden", "true");
  smear.innerHTML =
    '<filter id="reel-smear" x="0" y="-30%" width="100%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0.001"/></filter>';
  document.body.append(smear);
  const blur = smear.querySelector("feGaussianBlur")!;

  let pageTop = 0;
  let pageHeight = 0;
  let stripHeight = 0;
  let reelHeight = 0;
  let built = false;
  let frameId = 0;
  let buildTimer = 0;
  let lastScroll = window.scrollY;
  const slug = document.querySelector<HTMLElement>(".slug");
  let speed = 0;
  let smearAmount = 0;
  /**
   * The slip in the reels. Each strip shows a narrow band of its copy of the page, so only what lies
   * in a band of a curled reel is slipped (and anything that comes into a band catches up there):
   * restyling every headline of twenty copies each frame was most of a frame.
   */
  let slip: string | null = null;
  /** Where each slipping element lies in a copy of the page (every copy is the same). */
  let slipBands: { top: number; bottom: number }[] = [];
  const slipped = new Map<HTMLElement, string>();
  const slipOne = (element: HTMLElement, value: string | null) => {
    if ((slipped.get(element) ?? null) === value) return;
    if (value === null) {
      slipped.delete(element);
      element.removeAttribute("data-slipping");
      element.style.removeProperty("--slip");
      return;
    }
    if (!slipped.has(element)) element.setAttribute("data-slipping", "");
    slipped.set(element, value);
    element.style.setProperty("--slip", value);
  };
  const applySlip = () => {
    if (slip === null) {
      for (const element of slipped.keys()) slipOne(element, null);
      return;
    }
    for (const reel of reels) {
      if (reel.curled === 0) continue;
      for (const strip of reel.strips) {
        const from = strip.shown - SLIP_REACH;
        const to = strip.shown + stripHeight + strip.over * 2 + SLIP_REACH;
        strip.slippers.forEach((element, n) => {
          const band = slipBands[n];
          if (!driven && band && (band.bottom < from || band.top > to)) return;
          slipOne(element, slip);
        });
      }
    }
  };
  const slipTo = (value: number | null) => {
    const next = value === null ? null : value.toFixed(2);
    if (next === slip) return;
    slip = next;
    applySlip();
  };
  let framesLeft = 0;

  /** Where the page sits on the roll: its own place, or the spacer's while it is held. */
  const measure = () => {
    pageHeight = view.offsetHeight;
    spacer.style.height = `${pageHeight}px`;
    pageTop =
      held && !driven
        ? spacer.getBoundingClientRect().top + window.scrollY
        : view.getBoundingClientRect().top + window.scrollY;
  };

  const setHeld = (on: boolean) => {
    if (on === held) return;
    if (on) measure();
    held = on;
    spacer.hidden = !on || driven;
    view.classList.toggle("held", on && !driven);
    if (on) {
      measure();
      scheduleBuild(0);
      return;
    }
    view.style.removeProperty("transform");
    clearTimeout(buildTimer);
    built = false;
    animations.forEach((animation) => animation.cancel());
    animations = [];
    for (const reel of reels) {
      reel.frame.replaceChildren();
      reel.frame.removeAttribute("data-on");
      reel.frame.removeAttribute("data-fast");
      reel.strips = [];
      reel.curled = 0;
    }
    slipped.clear();
  };

  /** A plate of the page as it is now: a copy with live canvases swapped for still pictures. */
  const plate = (): HTMLDivElement => {
    const page = document.createElement("div");
    page.className = "reel__page";
    page.style.width = `${view.offsetWidth}px`;
    const body = view.cloneNode(true) as HTMLElement;
    body.removeAttribute("data-taxi-view");
    body.removeAttribute("style");
    body.classList.remove("held");
    body.classList.add("reel__body");
    const cutline = view.querySelector(":scope > .cutline");
    if (cutline && getComputedStyle(cutline).display === "none") {
      body.querySelector(":scope > .cutline")?.remove();
    }
    page.append(body);
    page.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    page.querySelectorAll<HTMLElement>("[data-rule], [data-apart], [data-slipping]").forEach((el) => {
      el.removeAttribute("data-rule");
      el.removeAttribute("data-apart");
      el.style.removeProperty("--off");
      el.removeAttribute("data-slipping");
      el.style.removeProperty("--slip");
    });
    // Let the halftones finish their current frame before they are copied.
    root.dispatchEvent(new CustomEvent("fold:plating", { detail: view }));
    const liveCanvases = [...view.querySelectorAll("canvas")];
    page.querySelectorAll("canvas").forEach((copy, i) => {
      const picture = document.createElement("img");
      picture.alt = "";
      picture.className = "reel__picture";
      try {
        const live = liveCanvases[i];
        const half = document.createElement("canvas");
        half.width = Math.max(1, Math.round(live.width / 2));
        half.height = Math.max(1, Math.round(live.height / 2));
        half.getContext("2d")!.drawImage(live, 0, 0, half.width, half.height);
        picture.src = half.toDataURL();
        half.width = 0;
        half.height = 0;
      } catch {
        // A canvas that cannot be read stays blank on the reel.
      }
      copy.replaceWith(picture);
    });
    return page;
  };

  /** Build both reels from a fresh plate of the page. */
  const build = () => {
    if (!alive || !held || pressBusy()) return;
    const height = view.offsetHeight;
    const width = view.offsetWidth;
    if (!height || !width) return;
    measure();

    const radius = clamp((driven ? largeViewportHeight() : window.innerHeight) * 0.135, 84, 124);
    const step = (CURL_DEGREES / STRIPS) * (Math.PI / 180);
    stripHeight = Math.max(8, Math.round(radius * step));
    let rise = 0;
    let depth = 0;
    for (let i = 0; i < STRIPS; i += 1) {
      rise += stripHeight * Math.cos((i + 0.5) * step);
      depth += stripHeight * Math.sin((i + 0.5) * step);
    }
    reelHeight = Math.floor((rise * PERSPECTIVE) / (PERSPECTIVE + depth));

    const page = plate();
    animations.forEach((animation) => animation.cancel());
    animations = [];
    const timeline = driven && ViewTimeline ? new ViewTimeline({ subject: view, axis: "block" }) : null;
    const viewHeight = view.getBoundingClientRect().height;

    for (const reel of reels) {
      const top = reel.side === "top";
      reel.frame.replaceChildren();
      reel.frame.style.height = `${reelHeight}px`;
      reel.strips = [];
      for (let index = 0; index < STRIPS; index += 1) {
        const facet = document.createElement("div");
        facet.className = "reel__strip";
        facet.style.height = `${stripHeight}px`;
        const pane = document.createElement("div");
        pane.className = "reel__pane";
        const copy = page.cloneNode(true) as HTMLDivElement;
        pane.append(copy);
        const shade = document.createElement("div");
        shade.className = "reel__shade";
        const darkness = (angle: number) =>
          (SHADE_DEPTH[reel.side] * (1 - Math.cos(angle)) ** 0.62).toFixed(3);
        shade.style.background = `linear-gradient(to ${top ? "top" : "bottom"}, rgb(${SHADE_RGB} / ${darkness(index * step)}), rgb(${SHADE_RGB} / ${darkness((index + 1) * step)}))`;
        pane.append(shade);
        facet.append(pane);
        reel.frame.append(facet);

        const slippers = [...copy.querySelectorAll<HTMLElement>(SLIPPING)];
        const strip: Strip = { facet, pane, over: 1, shade, page: copy, index, slippers, shown: Number.NaN };
        pane.style.inset = "-1px 0";
        reel.strips.push(strip);
        if (!timeline) continue;

        strip.over = overlapAt((index + 0.5) * step);
        pane.style.inset = `${-strip.over}px 0`;
        const frameBottom = top ? 0 : parseFloat(getComputedStyle(reel.frame).bottom) || 0;
        const from = top
          ? (index + 1) * stripHeight - reelHeight + strip.over
          : frameBottom + reelHeight - index * stripHeight + strip.over;
        const range = top ? "exit-crossing" : "entry-crossing";
        const animation = copy.animate(
          [
            { transform: `translate3d(0, ${from.toFixed(2)}px, 0)` },
            { transform: `translate3d(0, ${(from - viewHeight).toFixed(2)}px, 0)` },
          ],
          {
            timeline,
            fill: "both",
            easing: "linear",
            rangeStart: `${range} 0%`,
            rangeEnd: `${range} 100%`,
          } as KeyframeAnimationOptions,
        );
        animations.push(animation);
      }
    }

    const rangeStart = (animations[0] as RangedAnimation | undefined)?.rangeStart;
    if (driven && (!timeline || !rangeStart || typeof rangeStart === "string" || !rangeStart.rangeName)) {
      // The browser has view timelines but not their ranges: no reels at all.
      driven = false;
      setHeld(false);
      alive = false;
      return;
    }
    built = true;
    lastScroll = window.scrollY;
    slipped.clear();
    const sample = reels[0].strips[0];
    slipBands = sample ? sample.slippers.map((element) => bandIn(element, sample.page)) : [];
    reels.forEach((reel) => curl(reel, reel.curled));
    place();
  };

  /** Turn a reel's strips round it: 0 lies flat, 1 is the full curl. */
  const curl = (reel: Reel, amount: number) => {
    reel.curled = amount;
    const step = (CURL_DEGREES / STRIPS) * (Math.PI / 180) * amount;
    const direction = reel.side === "top" ? 1 : -1;
    let rise = 0;
    let depth = 0;
    for (const strip of reel.strips) {
      const angle = (strip.index + 0.5) * step;
      const over = overlapAt(angle);
      if (!driven && over !== strip.over) {
        strip.over = over;
        strip.pane.style.inset = `${-over}px 0`;
      }
      strip.facet.style.transform = `perspective(${PERSPECTIVE}px) translate3d(0, ${(-direction * rise).toFixed(3)}px, ${(-depth).toFixed(3)}px) rotateX(${(direction * angle).toFixed(5)}rad)`;
      strip.shade.style.opacity = amount.toFixed(3);
      rise += stripHeight * Math.cos(angle);
      depth += stripHeight * Math.sin(angle);
    }
    reel.frame.toggleAttribute("data-on", amount > 0);
  };

  const scheduleBuild = (delay = 180) => {
    clearTimeout(buildTimer);
    buildTimer = window.setTimeout(build, delay);
  };

  /** Hold the page in place for this scroll position, and curl each reel as the page meets it. */
  const place = () => {
    if (!alive) return;
    const scroll = clamp(window.scrollY, 0, Math.max(0, root.scrollHeight - window.innerHeight));
    if (!held) measure();
    const margin = window.innerHeight * 1.5;
    setHeld(pageTop - scroll < window.innerHeight + margin && pageTop + pageHeight - scroll > -margin);
    if (!held) return;
    if (!driven) view.style.transform = `translate3d(0, ${pageTop - scroll}px, 0)`;
    if (!built) return;

    const reelLength = STRIPS * stripHeight - reelHeight + 24;
    const visible = window.innerHeight - (slug?.offsetHeight ?? 0);
    for (const reel of reels) {
      const top = reel.side === "top";
      const past = top ? scroll - pageTop : pageTop + pageHeight - scroll - visible;
      const left = top
        ? pageTop + pageHeight - scroll - reelHeight
        : visible - reelHeight - (pageTop - scroll);
      const t = Math.min(clamp((past - reelLength) / 220), clamp((left - 24) / 220));
      const amount = t * t * (3 - 2 * t);
      if (amount !== reel.curled && (amount === 0 || amount === 1 || Math.abs(amount - reel.curled) > 5e-4)) {
        curl(reel, amount);
      }
      if (amount === 0 || driven) continue;
      const frameTop = top ? reelHeight : reel.frame.getBoundingClientRect().top;
      for (const strip of reel.strips) {
        const stripTop = top
          ? frameTop - (strip.index + 1) * stripHeight
          : frameTop + strip.index * stripHeight;
        const shift = pageTop - scroll - stripTop + strip.over;
        strip.page.style.transform = `translate3d(0, ${shift}px, 0)`;
        strip.shown = -shift;
      }
    }
    applySlip();
  };

  /** One frame of the press: follow the scroll, and smear the reels when it runs fast. */
  const tick = () => {
    frameId = 0;
    const scroll = window.scrollY;
    speed += (scroll - lastScroll - speed) * 0.5;
    lastScroll = scroll;
    place();
    if (driven) {
      framesLeft -= 1;
      if (framesLeft > 0) requestTick();
      return;
    }
    const target = Math.abs(speed) > 5 ? Math.min(7, (Math.abs(speed) - 5) * 0.22) : 0;
    if (Math.abs(target - smearAmount) > 0.2 || (target === 0 && smearAmount !== 0)) {
      smearAmount = target;
      blur.setAttribute("stdDeviation", `0 ${Math.max(0.001, smearAmount).toFixed(2)}`);
      reels.forEach((reel) => reel.frame.toggleAttribute("data-fast", smearAmount > 0));
    }
    if (Math.abs(speed) > 0.3) framesLeft = SETTLE_FRAMES;
    else framesLeft -= 1;
    if (framesLeft > 0) requestTick();
  };

  const requestTick = () => {
    frameId ||= requestAnimationFrame(tick);
  };

  const onScroll = () => {
    place();
    framesLeft = SETTLE_FRAMES;
    requestTick();
  };

  let lastSize = "";
  const resizeObserver = new ResizeObserver(() => {
    const size = `${view.offsetWidth}x${view.offsetHeight}`;
    if (size === lastSize) return;
    const first = lastSize === "";
    lastSize = size;
    requestAnimationFrame(() => {
      if (!alive) return;
      measure();
      place();
    });
    if (!first) scheduleBuild();
  });
  resizeObserver.observe(view);

  let wasBusy = pressBusy();
  const mutationObserver = new MutationObserver(() => {
    measure();
    place();
    const busy = pressBusy();
    if (wasBusy && !busy) scheduleBuild(0);
    wasBusy = busy;
  });
  if (view.parentElement) mutationObserver.observe(view.parentElement, { childList: true });
  mutationObserver.observe(document.body, { childList: true });

  const onProof = () => scheduleBuild(320);
  let lastWidth = window.innerWidth;
  const onResize = () => {
    place();
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      scheduleBuild(200);
    }
  };
  /** The roll moved the page under the reader (a page was added above): move with it. */
  const onShift = (event: Event) => {
    lastScroll += (event as CustomEvent<number>).detail;
    measure();
    place();
  };
  /**
   * The inks slip out of register on a fast scroll: the reels slip with the page. Set on each
   * headline and picture in the copies, not on the reel: `--slip` inherits, and on the reel it
   * restyled every element of twenty copies of the page each frame.
   */
  const onSlip = (event: Event) => slipTo((event as CustomEvent<number | null>).detail);

  root.addEventListener("fold:slip", onSlip);
  root.addEventListener("fold:shift", onShift);
  root.addEventListener("fold:proof", onProof);
  document.fonts.ready.then(() => scheduleBuild(140));
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  window.visualViewport?.addEventListener("resize", onScroll);
  window.visualViewport?.addEventListener("scroll", onScroll);
  measure();
  place();

  return () => {
    alive = false;
    clearTimeout(buildTimer);
    cancelAnimationFrame(frameId);
    animations.forEach((animation) => animation.cancel());
    resizeObserver.disconnect();
    mutationObserver.disconnect();
    root.removeEventListener("fold:proof", onProof);
    root.removeEventListener("fold:shift", onShift);
    root.removeEventListener("fold:slip", onSlip);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    window.visualViewport?.removeEventListener("resize", onScroll);
    window.visualViewport?.removeEventListener("scroll", onScroll);
    reels.forEach((reel) => reel.frame.remove());
    smear.remove();
    view.classList.remove("held");
    view.style.removeProperty("transform");
    spacer.hidden = true;
    spacer.style.removeProperty("height");
  };
}
