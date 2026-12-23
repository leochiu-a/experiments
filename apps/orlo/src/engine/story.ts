import type Lenis from "lenis";
import { NAV } from "@/lib/copy";
import { type Boxes, Director, gallery } from "./director";
import { endScroll, startScroll } from "./scroll";

// Turns the page: one loop that moves the scroll, draws the scene and puts the page's own things where the scene
// has room for them.

const clamp = (x: number) => Math.min(1, Math.max(0, x));
type Span = { el: HTMLElement; at: [number, number][]; social: boolean; on: boolean };

/** Parts that have to come before the first picture, for the pie. */
const PARTS = 5;
/** The circle takes at least this long to fill, in ms. */
const LEAST = 700;

export class Story {
  private director: Director;
  private lenis?: Lenis;
  private spans: Span[];
  private request = 0;
  private before = 0;
  private done = 0;
  private shown = 0;
  private started = performance.now();
  private live = false;
  private away = new AbortController();
  private watch: ResizeObserver;
  private gone = false;
  private $: <E extends HTMLElement>(s: string) => E;
  private rows: HTMLElement[];
  private cards: HTMLElement[];
  private ticks: HTMLElement[];
  private nav: HTMLElement[];
  private stage: HTMLElement;
  private hero: Record<string, HTMLElement>;
  private last = "";
  private grew = false;

  constructor(private page: HTMLElement) {
    const all = (s: string) => [...page.querySelectorAll<HTMLElement>(s)];
    this.$ = <E extends HTMLElement>(s: string) => page.querySelector<E>(s)!;
    this.spans = all("[data-show]").map((el) => ({
      el,
      on: false,
      social: el.dataset.show!.includes("social"),
      at: el.dataset
        .show!.split("|")
        .filter((s) => s !== "social")
        .map((s) => s.split(" ").map(Number) as [number, number]),
    }));
    this.rows = all("[data-review]");
    this.cards = all("[data-card]");
    this.ticks = all("[data-tick]");
    this.nav = all("[data-nav]");
    this.stage = this.$(".stage");
    this.hero = {
      frame: this.$(".frame"),
      reel: this.$(".reel ul"),
      caption: this.$(".worn-caption"),
      left: this.$(".thumbs-before ul"),
      right: this.$(".thumbs-after ul"),
      row: this.$(".social-row"),
      social: this.$(".social"),
      tag: this.$(".tag"),
      wait: this.$(".wait"),
    };
    const box = (name: string) => this.$(`[data-box="${name}"]`);
    const boxes = Object.fromEntries(
      ["dirt", "reviews", "social", "product", "open", "footer"].map((n) => [n, box(n)]),
    ) as Boxes;
    this.director = new Director(this.stage as HTMLCanvasElement, this.$<HTMLCanvasElement>(".curve"), boxes);
    this.director.curve.size(this.stage.clientWidth, this.stage.clientHeight);
    this.lenis = startScroll();
    this.lenis?.stop();
    this.watch = new ResizeObserver(() => {
      if (this.live) this.director.size();
      this.lay();
    });
    this.watch.observe(this.stage);
    const { signal } = this.away;
    addEventListener(
      "pointermove",
      (e) => e.pointerType === "mouse" && this.director.pointer.set(e.clientX, e.clientY),
      { passive: true, signal },
    );
    for (const name of ["pointerdown", "touchmove"] as const)
      addEventListener(
        name,
        (e) => {
          const p = "touches" in e ? e.touches[0] : e;
          this.director.pointer.set(p.clientX, p.clientY);
        },
        { passive: true, signal },
      );
    addEventListener("touchend", () => this.director.pointer.set(-999, -999), { passive: true, signal });
    this.begin();
    this.request = requestAnimationFrame(this.turnPage);
  }

  /** What is written on the foot of the saucer. */
  write(text: string) {
    this.director.stamp.word(text);
  }
  turn(over: boolean) {
    this.director.flipped = over;
  }
  pile(count: number) {
    this.director.stack = count;
  }

  private async begin() {
    await this.director.load(() => this.done++);
    if (this.gone) return;
    // The first picture is drawn behind the green before it is taken away.
    this.director.draw(0, 0, 0.016);
    this.live = true;
    this.director.later().catch(() => {});
  }

  /** The row is as long as its cards; the section is as tall as it takes to pass them. */
  private lay() {
    const { row, social } = this.hero;
    const phone = innerWidth < 768;
    const h = this.stage.clientHeight;
    social.style.height = phone
      ? `${h * (1 + (this.cards.length - 1) * 0.62)}px`
      : `${h + row.scrollWidth - innerWidth}px`;
  }

  private wait(now: number) {
    const html = document.documentElement;
    if (!("loading" in html.dataset)) return;
    const want = Math.min(this.done / PARTS, (now - this.started) / LEAST);
    this.shown += (want - this.shown) * 0.2;
    if (want >= 1 && this.shown > 0.985) this.shown = 1;
    this.hero.wait.ariaValueNow = String(Math.round(this.shown * 100));
    const { clientWidth: w, clientHeight: h } = this.stage;
    const r = Math.min(w * 0.3, h * 0.209);
    const { curve } = this.director;
    curve.clear();
    curve.ring({ x: w / 2, y: h / 2, outer: r, inner: r * (0.46 + 0.33 * this.shown), fill: this.shown });
    if (this.shown < 1 || !this.live) return;
    delete html.dataset.loading;
    // What is pinned is always at the top as far as a link knows; the story knows how far down it is told.
    const link = NAV.find((n) => location.hash === `#${n.id}`);
    if (link?.at && !scrollY) scrollTo(0, link.at * h);
    this.lenis?.start();
    const fade = this.$(".curve").animate({ opacity: [1, 0] }, { duration: 900, fill: "forwards" });
    fade.finished.then(
      () => {
        curve.clear();
        fade.cancel();
      },
      () => {},
    );
  }

  private turnPage = (now: number) => {
    this.request = requestAnimationFrame(this.turnPage);
    const dt = Math.min(0.05, (now - this.before) / 1000);
    this.before = now;
    this.lenis?.raf(now);
    this.wait(now);
    if (!this.live) return;
    const h = this.stage.clientHeight;
    const v = scrollY / h;
    const at = this.director.draw(v, now / 1000, dt);
    const { frame, w, phone } = at;
    const { hero } = this;

    // ---------------------------------------------- the frame, and the row of things in it
    const g = gallery(v);
    if (v > 8 && v < 23) {
      const f = hero.frame.style;
      const key = `${frame.w.toFixed(1)} ${frame.h.toFixed(1)}`;
      if (this.last !== key) {
        this.last = key;
        f.width = `${frame.w}px`;
        f.height = `${frame.h}px`;
        f.setProperty("--px", `${Math.min(frame.w, phone ? 0.8 * w : 0.62 * h) / 850}px`);
      }
      f.translate = `${frame.x}px ${frame.y}px`;
      hero.reel.style.translate = `${-g * 100}% 0`;
      const one = 0.35 * frame.w + 0.012 * w;
      hero.left.style.translate = `${(7 - g) * one}px 0`;
      hero.right.style.translate = `${-g * one}px 0`;
      hero.caption.style.translate = phone
        ? `${frame.x}px ${frame.y - hero.caption.clientHeight - 14}px`
        : `0 ${at.word.top}px`;
      hero.caption.classList.toggle("landed", v > 11.2);
      if (g > 3.02 && !this.grew) {
        this.grew = true;
        const send = this.$("[data-grow]");
        if (send.ariaPressed === "false") send.click();
      }
    }

    // ---------------------------------------------- the reviews
    const mid = h * 0.52;
    for (const row of this.rows) {
      const r = row.getBoundingClientRect();
      if (r.top > h * 1.2 || r.bottom < -h * 0.2) continue;
      const come = clamp((h * 0.98 - r.top) / (h * 0.38));
      const near = clamp(1.7 - Math.abs(r.top + r.height / 2 - mid) / (h * 0.26));
      row.style.opacity = String(0.2 + 0.8 * near);
      row.classList.toggle("on", come > 0.15);
      (row.lastElementChild as HTMLElement).style.scale = phone ? "" : String(0.72 + 0.28 * come);
    }

    // ---------------------------------------------- the cards that pass sideways
    const s = hero.social.getBoundingClientRect();
    const passing = s.top < h && s.bottom > 0;
    if (passing) {
      const way = clamp(-s.top / (s.height - h));
      if (phone) {
        const x = way * (this.cards.length - 1);
        this.cards.forEach((card, i) => {
          const out = clamp((x - i - 0.25) / 0.75);
          card.style.clipPath = `inset(0 ${out * 100}% 0 0)`;
          card.style.visibility = i > Math.ceil(x) + 1 || out >= 1 ? "hidden" : "visible";
          (card.firstElementChild as HTMLElement).style.translate = `${-out * 12}% 0`;
        });
        this.ticks.forEach((t, i) => t.toggleAttribute("data-on", i === Math.round(x)));
      } else {
        hero.row.style.translate = `${-way * (s.height - h)}px 0`;
        // Every picture is wider than the window it is seen through, and slides behind it.
        for (const card of this.cards) {
          const c = card.getBoundingClientRect();
          if (c.right < 0 || c.left > w) continue;
          const k = clamp(c.right / (w + c.width));
          for (const view of card.querySelectorAll<HTMLElement>(".card-view img"))
            view.style.translate = `${-(1 - k) * 200 * (c.height / 1080)}px 0`;
        }
      }
    }

    // ---------------------------------------------- what is said when
    const still = s.top < h * 0.1 && s.bottom > h * 0.98;
    for (const x of this.spans) {
      const on = x.at.some(([a, b]) => v >= a && v < b) || (x.social && still);
      if (on === x.on) continue;
      x.on = on;
      x.el.classList.toggle("on", on);
    }

    // ---------------------------------------------- the frame round the page
    const html = document.documentElement.dataset;
    const reviews = this.$('[data-box="reviews"]').getBoundingClientRect().top;
    const tone = v > 43.05 && reviews > 24 ? "ink" : "cream";
    if (html.tone !== tone) html.tone = tone;
    const top = v < 0.55 ? "" : "off";
    if (html.top !== top) html.top = top;
    const footer = this.$('[data-box="footer"]').getBoundingClientRect().top;
    const here =
      footer < h * 0.5 ? "contact" : reviews < h * 0.3 ? "product" : v >= NAV[1].from ? "features" : "intro";
    if (html.here !== here) {
      html.here = here;
      for (const a of this.nav)
        if (a.dataset.nav === here) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
    }
    const far = scrollY / Math.max(1, this.page.scrollHeight - innerHeight);
    hero.tag.style.translate = `0 ${far * (h - hero.tag.clientHeight)}px`;
  };

  destroy() {
    this.gone = true;
    this.away.abort();
    this.watch.disconnect();
    cancelAnimationFrame(this.request);
    this.director.destroy();
    endScroll();
  }
}
