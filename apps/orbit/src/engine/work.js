import { dragScroll } from "./drag-scroll.js";
import { EASE_HIDE, EASE_SHOW } from "./gallery.js";
import { splitLines } from "./lines.js";
import { isMobile } from "./mobile.js";
import { ProjectOpen } from "./project-open.js";
import { SmoothScroll } from "./smooth-scroll.js";

const { gsap } = window;

export const OPEN = {
  move: { duration: 1.7, ease: "power2.inOut" },
  fit: { duration: 1.35, ease: "power1.inOut" },
  zoom: { duration: 1.95, delay: 0.2, ease: "power1.inOut" },
  wipe: { duration: 1.95, delay: 0.36, ease: "power1.inOut" },
  wave: { duration: 4.25, ease: "power2.out", from: { a1: 0, a2: 0.8 }, to: { a1: 3, a2: -1 } },
  lift: { duration: 0.5, ease: "power1.inOut" },
  show: 1.5,
};
const REVERSE_FROM = OPEN.wipe.delay + OPEN.wipe.duration;
const SCROLL_BACK_LEFT = 0.03;
const CLOSE_SPEED = REVERSE_FROM / 2;
const SETTLE_LEAD = 0.5;

const REVEAL = {
  from: 120,
  duration: 1.2,
  ease: "expo.out",
  stagger: 0.05,
  titleStagger: 0.04,
  titleDelay: 0.1,
};

const PANE = { from: 102, duration: 1.4, ease: EASE_SHOW, step: 0.1 };

const HIDE = { to: -110, duration: 0.7, ease: EASE_HIDE };

const SCROLL = { touch: 1, lerp: 0.1 };

const LAYOUT = {
  side: { top: 400, stick: 42 },
};

export const CURSOR = { offset: 16, duration: 0.35, ease: "power3" };

const unit = () => Math.min(Math.max(window.innerWidth, 1440), 2560) / 1440;
const mix = (a, b, t) => a + (b - a) * t;
const mixRect = (a, b, t) => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  w: mix(a.w, b.w, t),
  h: mix(a.h, b.h, t),
});
const screenRect = () => ({ x: 0, y: 0, w: window.innerWidth, h: window.innerHeight });

function el(tag, className, parent, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  if (parent) parent.appendChild(node);
  return node;
}

const ARROW =
  '<svg class="work-row-arrow" viewBox="0 0 10 10" aria-hidden="true"><path transform="translate(1 1.29)" d="M6.3876 6.3876L6.2739 2.96641L1.24031 8L0 6.75969L5.03359 1.7261L1.6124 1.6124L1.59173 0L7.76227 0.237726L8 6.40827L6.3876 6.3876Z" /></svg>';

function maskLine(parent, text) {
  const outer = el("span", "line", parent);
  return el("span", "line-inner", outer, text);
}

function rule(parent, className = "") {
  const outer = el("div", `work-rule ${className}`.trim(), parent);
  return el("div", "work-rule-in", outer);
}

function image(parent, className, m) {
  const item = el("div", className, parent);
  item.style.setProperty("--ar", `${m.width} / ${m.height}`);
  const frame = el("div", "work-frame", item);
  const img = el("img", "", frame);
  img.alt = "";
  img.decoding = "async";
  img.src = m.src;
  return {
    item,
    frame,
    img,
    media: { el: img, width: m.width, height: m.height, uploaded: false },
  };
}

export class Work {
  constructor({ root, renderer, overlay, header }) {
    this.root = root;
    this.renderer = renderer;
    this.header = header;
    this.overlay = overlay;
    this.projectOpen = new ProjectOpen(renderer, overlay);
    this.slide = null;
    this.state = "closed";
    this.waiting = false;
    this.scroll = { target: 0, current: 0, max: 0, touchY: null };
    this.smooth = new SmoothScroll({
      wheelMultiplier: 1.25,
      limit: () => this.scroll.max,
      enabled: () => this.state === "open",
    });
    dragScroll(this.smooth);
    this.transition = null;

    this.bindEvents();
  }

  get isOpen() {
    return this.state !== "closed";
  }

  // Mirrored on <html data-case> so the site bar can keep out of the case page's way.
  get state() {
    return this._state;
  }

  set state(value) {
    this._state = value;
    document.documentElement.toggleAttribute("data-case", value !== "closed");
  }

  build(slide) {
    const { work } = slide;
    const mobile = isMobile();
    this.builtMobile = mobile;
    this.root.textContent = "";

    const page = el("div", "work-page", this.root);

    const content = el("div", "work-content", page);
    const title = el("h2", "work-title", content);
    const titleLines = slide.title.map((t) => maskLine(title, t));
    const column = el("div", "work-media", content);
    const cover = image(column, "work-item work-item--cover", work.cover);
    const side = el("div", "work-side", mobile ? content : page);
    const rest = mobile ? el("div", "work-media work-media--rest", content) : column;
    work.media.forEach((m) => image(rest, "work-item", m));

    const about = el("div", "work-about", side);
    const aboutRule = rule(about);
    const overviewLabel = maskLine(el("p", "mono work-about-label", about), "Overview");
    const overview = el("p", "work-overview", about, work.overview);
    const info = el("div", "work-info", side);
    const rows = work.info.map((row) => {
      const wraps = row.value.length > 24;
      const r = el("div", `work-row${wraps ? " work-row--top" : ""}`, info);
      const line = rule(r);
      const text = el("div", "work-row-in", el("div", "work-row-mask", r));
      const key = el("div", "work-row-key", text);
      el("p", "mono", key, row.key);
      el("p", "work-row-label", key, row.label);
      const valueClass = `work-row-value${wraps ? " work-row-value--wrap" : ""}`;
      if (row.arrow) {
        const cell = el("a", "work-row-cell", text);
        cell.href = row.href || "#";
        if (row.href) {
          cell.target = "_blank";
          cell.rel = "noopener noreferrer";
        } else cell.addEventListener("click", (e) => e.preventDefault());
        el("p", valueClass, cell, row.value);
        cell.insertAdjacentHTML("beforeend", ARROW);
      } else el("p", valueClass, text, row.value);
      return { line, text };
    });
    const infoRule = rule(info, "work-rule--bottom");

    const progress = el("div", "work-progress", page);
    const progressLabel = el("p", "h3 work-progress-label", progress);
    const progressText = el("span", "line-inner", progressLabel, "0%");
    const track = el("div", "work-progress-track", progress);
    const progressLine = el("div", "work-progress-line", track);
    const fill = el("div", "work-progress-fill", progressLine);

    const close = el("a", "blend h3 work-close", this.root);
    close.href = "#";
    const closeParts = [maskLine(close, "(X)"), maskLine(close, "Close")];
    close.addEventListener("click", (e) => {
      e.preventDefault();
      this.close();
    });

    this.dom = {
      page,
      content,
      titleLines,
      cover,
      side,
      aboutRule,
      overviewLabel,
      overview,
      overviewLines: [],
      rows,
      infoRule,
      progress,
      progressLabel,
      progressText,
      progressLine,
      fill,
      close,
      closeParts,
    };
  }

  splitOverview() {
    const d = this.dom;
    if (!d.overviewLines.length) d.overviewLines = splitLines(d.overview);
  }

  async open(slide, old, source = { kind: "zoom" }) {
    if (this.isOpen || this.waiting) return;
    this.waiting = true;
    const mobile = isMobile();
    if (this.slide !== slide || this.builtMobile !== mobile) {
      this.slide = slide;
      this.build(slide);
    }
    const d = this.dom;
    const cover = d.cover;
    await cover.img.decode().catch(() => {});
    this.waiting = false;
    this.state = "opening";
    this.mobile = mobile;
    this.old = old;
    this.source = source;
    if (mobile) {
      this.openMobile();
      return;
    }
    if (!cover.media.uploaded) this.renderer.upload(cover.media);

    this.prepare();
    cover.frame.style.visibility = "hidden";

    this.timeline = this.transitionTimeline();

    this.showCall = gsap.delayedCall(OPEN.show, () => {
      if (this.state !== "opening") return;
      this.revealPage();
    });
  }

  veil(to, onComplete) {
    const { params } = window.pageTransition;
    const veil = document.querySelector("[data-veil]");
    const tween = to ? { duration: params.out, ease: "none" } : { duration: params.in, ease: "power2.out" };
    gsap.fromTo(veil, { opacity: 1 - to }, { opacity: to, ...tween, overwrite: true, onComplete });
  }

  openMobile() {
    this.veil(1, () => {
      this.prepare();
      this.dom.page.scrollTop = 0;
      this.veil(0);
      this.revealPage();
    });
  }

  closeMobile() {
    this.veil(1, () => {
      if (this.onCloseStart) this.onCloseStart(this.old);
      this.root.classList.remove("is-open");
      this.state = "closed";
      if (this.onClosed) this.onClosed(this.source);
      this.veil(0);
    });
  }

  prepare() {
    const d = this.dom;
    this.scroll.target = this.scroll.current = 0;
    this.smooth.reset(0);
    this.progressShown = false;
    this.reversing = false;
    this.root.classList.add("is-open");
    gsap.set([d.page, d.close, ...this.header], { autoAlpha: 1 });
    d.close.classList.add("is-off");
    gsap.set(d.progress, { autoAlpha: 0 });
    this.layout();
    this.splitOverview();
    const title = d.titleLines;
    const lines = d.closeParts;
    gsap.set([...title, ...lines], { yPercent: REVEAL.from });
    const last = d.rows.length - 1;
    const steps = [
      [d.aboutRule, d.overviewLabel],
      ...d.overviewLines.map((line) => [null, line]),
      ...d.rows.map((row, i) => [i === last ? [row.line, d.infoRule] : [row.line], row.text]),
    ].map(([rules, text]) => ({ rules: rules ? [].concat(rules) : [], text }));
    this.steps = steps;
    steps.forEach(({ rules, text }) => {
      gsap.set(rules, { xPercent: PANE.from });
      gsap.set(text, { yPercent: PANE.from });
    });
  }

  revealPage() {
    const d = this.dom;
    gsap.to(d.closeParts, {
      yPercent: 0,
      duration: REVEAL.duration,
      ease: REVEAL.ease,
      stagger: REVEAL.stagger,
    });
    this.steps.forEach(({ rules, text }, i) => {
      const tween = { duration: PANE.duration, ease: PANE.ease, delay: i * PANE.step };
      if (rules.length) gsap.to(rules, { xPercent: 0, ...tween });
      gsap.to(text, { yPercent: 0, ...tween });
    });
    gsap.to(d.titleLines, {
      yPercent: 0,
      duration: REVEAL.duration,
      ease: REVEAL.ease,
      stagger: REVEAL.titleStagger,
      delay: REVEAL.titleDelay,
    });
    this.state = "open";
    d.close.classList.remove("is-off");
  }

  transitionTimeline() {
    const fromSlide = Boolean(this.source.start);
    const start = fromSlide ? this.source.start : screenRect();
    const s = {
      old: this.old,
      move: 0,
      fitT: 0,
      start,
      from: this.source.fit || start,
      rect: start,
      fit: start,
      a1: OPEN.wave.from.a1,
      a2: OPEN.wave.from.a2,
      p1: 0,
      z: 0,
      lift: 0,
      liftScale: 1,
      overlay: fromSlide ? this.source.overlay || 0 : this.overlay.opacity,
      oldScale: fromSlide ? 1 : this.old.zoom || 1,
      spread: 0,
    };
    this.transition = s;
    this.dom.cover.frame.style.visibility = "hidden";
    const tl = gsap.timeline({
      onComplete: () => this.handOver(),
      onReverseComplete: () => this.finishClose(),
    });
    tl.to(s, { move: 1, duration: OPEN.move.duration, ease: OPEN.move.ease }, 0);
    tl.to(s, { fitT: 1, duration: OPEN.fit.duration, ease: OPEN.fit.ease }, 0);
    tl.to(s, { z: 1, duration: OPEN.zoom.duration, ease: OPEN.zoom.ease }, OPEN.zoom.delay);
    tl.to(s, { p1: 1, duration: OPEN.wipe.duration, ease: OPEN.wipe.ease }, OPEN.wipe.delay);
    tl.to(s, { ...OPEN.wave.to, duration: OPEN.wave.duration, ease: OPEN.wave.ease }, 0);
    tl.to(s, { lift: 1, duration: OPEN.lift.duration, ease: OPEN.lift.ease }, 0);
    tl.to(
      s,
      { lift: 0, duration: OPEN.lift.duration, ease: OPEN.lift.ease },
      OPEN.wave.duration - OPEN.lift.duration,
    );
    if (fromSlide)
      tl.to(s, { spread: 1, duration: this.source.spread.duration, ease: this.source.spread.ease }, 0);
    return tl;
  }

  updateTransition() {
    const s = this.transition;
    const slot = this.slotRect(this.dom.cover);
    s.rect = mixRect(s.start, slot, s.move);
    s.fit = mixRect(s.start, slot, s.fitT);
  }

  handOver() {
    if (!this.transition) return;
    this.transition = null;
    this.dom.cover.frame.style.visibility = "";
  }

  get oldMedia() {
    return this.transition ? this.transition.old : null;
  }

  renderCanvas() {
    const s = this.transition;
    if (!s) return;
    this.updateTransition();
    this.projectOpen.render(s, s.old, this.dom.cover.media);
  }

  close() {
    if (this.state !== "open") return;
    this.state = "closing";
    this.dom.close.classList.add("is-off");
    if (this.mobile) {
      this.closeMobile();
      return;
    }
    if (this.showCall) this.showCall.kill();
    this.scroll.target = 0;
    this.scrollBackFrom = this.scroll.current;
    this.reversing = false;
  }

  startReverse() {
    this.reversing = true;
    const d = this.dom;
    const texts = [...d.titleLines, ...d.closeParts, ...this.steps.map((step) => step.text)];
    gsap.to(texts, { yPercent: HIDE.to, duration: HIDE.duration, ease: HIDE.ease, overwrite: true });
    gsap.to(
      this.steps.flatMap((step) => step.rules),
      {
        xPercent: PANE.from,
        duration: HIDE.duration,
        ease: HIDE.ease,
        overwrite: true,
      },
    );
    if (this.onCloseStart) this.onCloseStart(this.old);
    if (!this.transition) {
      this.timeline = this.transitionTimeline();
      this.timeline.progress(1, true);
    } else if (this.source.kind === "slide") {
      this.transition.start = this.source.start;
    }
    const tl = this.timeline;
    if (tl.time() > REVERSE_FROM) {
      tl.time(REVERSE_FROM, true);
      const s = this.transition;
      s.liftScale = 0;
      gsap.to(s, { liftScale: 1, duration: OPEN.lift.duration / CLOSE_SPEED, ease: OPEN.lift.ease });
    }
    tl.timeScale(CLOSE_SPEED).reverse();
    gsap.delayedCall(Math.max(0, tl.time() / CLOSE_SPEED - SETTLE_LEAD), () => {
      if (this.state === "closing" && this.onCloseSettle) this.onCloseSettle(this.source);
    });
  }

  finishClose() {
    if (this.state !== "closing") return;
    this.transition = null;
    this.dom.cover.frame.style.visibility = "";
    this.root.classList.remove("is-open");
    this.state = "closed";
    if (this.onClosed) this.onClosed(this.source);
  }

  layout() {
    if (!this.dom || this.mobile) return;
    this.scroll.max = Math.max(this.dom.content.offsetHeight - window.innerHeight, 0);
    if (this.smooth.targetScroll > this.scroll.max) this.smooth.reset(this.scroll.max);
  }

  addScroll(dy) {
    if (!this.smooth.active) return;
    this.smooth.scrollTo(this.smooth.targetScroll + dy, { programmatic: false });
  }

  drawScroll() {
    const d = this.dom;
    const s = this.scroll;
    if (this.mobile) {
      s.current = d.page.scrollTop;
      return;
    }
    if (this.state === "closing") {
      s.current = mix(s.current, s.target, SCROLL.lerp);
      if (Math.abs(s.target - s.current) < 0.01) s.current = s.target;
    } else s.current = this.smooth.animatedScroll;
    const y = s.current;
    d.content.style.transform = `translate3d(0, ${-y}px, 0)`;

    const u = unit();
    const sideTop = Math.max(LAYOUT.side.top * u - y, LAYOUT.side.stick * u);
    d.side.style.transform = `translate3d(0, ${sideTop}px, 0)`;

    const shown =
      this.state !== "opening" && !this.reversing && sideTop + d.side.offsetHeight <= d.progress.offsetTop;
    if (shown !== this.progressShown) {
      this.progressShown = shown;
      gsap.set(d.progress, { autoAlpha: shown ? 1 : 0 });
      if (shown) {
        const tween = { duration: PANE.duration, ease: PANE.ease, overwrite: true };
        gsap.fromTo(d.progressLine, { xPercent: PANE.from }, { xPercent: 0, ...tween });
        gsap.fromTo(d.progressText, { yPercent: PANE.from }, { yPercent: 0, ...tween });
      }
    }

    const p = s.max > 0 ? y / s.max : 0;
    d.fill.style.transform = `scaleX(${p})`;
    const text = `${Math.round(p * 100)}%`;
    if (d.progressText.textContent !== text) d.progressText.textContent = text;
    const x = Math.max(p * d.progress.offsetWidth - d.progressLabel.offsetWidth, 0);
    d.progressLabel.style.transform = `translate3d(${x}px, 0, 0)`;
  }

  slotRect(entry) {
    const r = entry.frame.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }

  bindEvents() {
    window.addEventListener("touchstart", (e) => (this.scroll.touchY = e.touches[0].clientY), {
      passive: true,
    });
    window.addEventListener(
      "touchmove",
      (e) => {
        if (!this.isOpen || this.mobile || this.scroll.touchY === null) return;
        const y = e.touches[0].clientY;
        this.addScroll((this.scroll.touchY - y) * SCROLL.touch);
        this.scroll.touchY = y;
      },
      { passive: true },
    );
    window.addEventListener("touchend", () => (this.scroll.touchY = null));

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.state === "open") this.dom.close.click();
    });
  }

  update() {
    if (!this.isOpen || !this.dom) return;
    this.smooth.raf(performance.now());
    this.drawScroll();
    if (this.state === "closing" && !this.reversing && !this.mobile) {
      if (this.scroll.current <= Math.max(this.scrollBackFrom * SCROLL_BACK_LEFT, 0.5)) this.startReverse();
    }
  }
}
