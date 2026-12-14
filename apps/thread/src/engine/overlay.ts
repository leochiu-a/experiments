import type { Vector3 } from "three";
import { CHAPTERS } from "./content";

const chapterMeta = CHAPTERS;
const byId = (e: string) => document.getElementById(e) as HTMLElement;
const padNumber = (e: number, t = 2) => String(e).padStart(t, `0`);

export interface OverlayOptions {
  /** Scroll to chapter `n` (1-based; 0 is the top). */
  onJump: (n: number) => void;
}

/** What the overlay reads from the scene each frame. */
export interface OverlayFrame {
  /** The story position in worlds: 0 at the first, count - 1 at the last. */
  sceneF: number;
  /** Scroll progress through the story, 0–1. */
  progress: number;
  /** Progress through the current chapter, 0–1. */
  chapterLocal: number;
  cam: Vector3;
  focus: number;
  fov: number;
  energy: number;
  light: boolean;
  introAmt: number;
  finaleAmt: number;
  footerAmt?: number;
  dt: number;
}

/** The DOM over the canvas: chapter titles, the counter, the rail, the index and the cursor. */
export class Overlay {
  onJump: (n: number) => void;
  chapterEl: HTMLElement;
  titleEl: HTMLElement;
  lineEl: HTMLElement;
  statsEl: HTMLElement;
  numEl: HTMLElement;
  countEl: HTMLElement;
  intro: HTMLElement;
  finale: HTMLElement;
  cue: HTMLElement;
  rail: HTMLElement;
  indexEl: HTMLElement;
  cursor: HTMLElement;
  dot: HTMLElement;
  ring: HTMLElement;
  current: number;
  light: boolean;
  t0: number;
  railFill: HTMLElement;
  railLinks: HTMLAnchorElement[];
  indexLinks: HTMLAnchorElement[];
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  cnt?: number;
  foot?: boolean;
  _swap?: ReturnType<typeof setTimeout>;

  constructor({ onJump: e }: OverlayOptions) {
    this.onJump = e;
    this.chapterEl = byId(`chapter`);
    this.titleEl = byId(`ch-title`);
    this.lineEl = byId(`ch-line`);
    this.statsEl = byId(`ch-stats`);
    this.numEl = byId(`ch-num`);
    this.countEl = byId(`count-now`);
    this.intro = byId(`intro`);
    this.finale = byId(`finale`);
    this.cue = byId(`cue`);
    this.rail = byId(`rail`);
    this.indexEl = byId(`index`);
    this.cursor = byId(`cursor`);
    this.dot = this.cursor.querySelector(`.c-dot`) as HTMLElement;
    this.ring = this.cursor.querySelector(`.c-ring`) as HTMLElement;
    document.addEventListener(`pointerleave`, () => this.cursor.classList.add(`away`));
    document.addEventListener(`pointerenter`, () => this.cursor.classList.remove(`away`));
    this.current = -2;
    this.light = false;
    this.t0 = performance.now();
    let t = document.createElement(`i`);
    t.className = `rail-fill`;
    this.rail.appendChild(t);
    this.railFill = t;
    this.railLinks = chapterMeta.map((e, t) => {
      let n = document.createElement(`a`);
      return (
        (n.href = `#`),
        (n.dataset.jump = String(t + 1)),
        (n.innerHTML = `<span>${padNumber(t + 1)} ${e.title}</span>`),
        n.setAttribute(`aria-label`, `Chapter ${t + 1}: ${e.title}`),
        this.rail.appendChild(n),
        n
      );
    });
    let n = byId(`index-list`);
    this.indexLinks = chapterMeta.map((e, t) => {
      let r = document.createElement(`li`);
      return (
        (r.innerHTML = `<a href="#" data-jump="${t + 1}"><small>${padNumber(t + 1)}</small>${e.title}</a>`),
        n.appendChild(r),
        r.firstChild as HTMLAnchorElement
      );
    });
    document.addEventListener(`click`, (e) => {
      let t = (e.target as Element).closest<HTMLElement>(`[data-jump]`);
      t && (e.preventDefault(), this.toggleIndex(false), this.onJump(Number(t.dataset.jump)));
    });
    byId(`index-btn`).addEventListener(`click`, (e) => {
      e.stopPropagation();
      this.toggleIndex();
    });
    document.addEventListener(`pointerover`, (e) =>
      document.body.classList.toggle(`hovering`, !!(e.target as Element).closest(`a,button,.wm-thumb`)),
    );
    this.cx = innerWidth / 2;
    this.cy = innerHeight / 2;
    this.tx = this.cx;
    this.ty = this.cy;
    addEventListener(
      `pointermove`,
      (e) => {
        this.tx = e.clientX;
        this.ty = e.clientY;
        this.cursor.classList.remove(`away`);
      },
      {
        passive: true,
      },
    );
  }
  toggleIndex(_open?: boolean) {
    this.indexEl.classList.toggle(`open`, true);
    this.indexEl.setAttribute(`aria-hidden`, `false`);
    byId(`index-btn`).setAttribute(`aria-expanded`, `true`);
  }
  layoutRail(e: number[]) {
    e.forEach((e, t) => {
      this.railLinks[t] && (this.railLinks[t].style.top = `${e * 100}%`);
    });
  }
  setChapter(e: number) {
    if (e === this.current) return;
    this.current = e;
    let t = e >= 0 && e < chapterMeta.length && !chapterMeta[e].quiet;
    if ((clearTimeout(this._swap), this.chapterEl.classList.remove(`on`), t)) {
      let t = chapterMeta[e];
      this._swap = setTimeout(() => {
        let n = 0;
        this.titleEl.innerHTML = t.title
          .split(` `)
          .map(
            (e) =>
              `<span class="ch-word">${[...e].map((e) => `<span class="ch-char" style="--i:${n++}">${e}</span>`).join(``)}</span>`,
          )
          .join(` `);
        this.titleEl.setAttribute(`aria-label`, t.title);
        this.lineEl.textContent = t.line;
        this.lineEl.hidden = !t.line;
        let r = (t.stats || []).filter(([e]) => e);
        this.statsEl.innerHTML = r
          .map(([e, t], n) => `<div style="--j:${n}"><dt>${e}</dt><dd class="mono">${t}</dd></div>`)
          .join(``);
        this.statsEl.hidden = !r.length;
        this.numEl.textContent = padNumber(e + 1);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            this.current === e &&
              (this.chapterEl.classList.add(`on`),
              dispatchEvent(
                new CustomEvent(`sfx`, {
                  detail: `title`,
                }),
              ));
          }),
        );
      }, 380);
    }
    this.railLinks.forEach((t, n) => t.classList.toggle(`on`, n === e));
    this.indexLinks.forEach((t, n) => t.classList.toggle(`on`, n === e));
  }
  update({
    sceneF: e,
    progress: t,
    chapterLocal: n,
    cam: r,
    focus: i,
    fov: a,
    energy: o,
    light: s,
    introAmt: c,
    finaleAmt: l,
    footerAmt: u = 0,
    dt: d,
  }: OverlayFrame) {
    let f = Math.round(e),
      p = c > 0.5 ? 0 : Math.min(chapterMeta.length, Math.max(1, f + 1));
    p !== this.cnt && ((this.cnt = p), (this.countEl.textContent = padNumber(p)));
    let m = Math.abs(e - f) < 0.34 && f < chapterMeta.length && c < 0.5 && l < 0.3;
    this.setChapter(m ? f : -1);
    this.chapterEl.style.setProperty(`--p`, n.toFixed(3));
    this.intro.style.opacity = String(c);
    this.intro.style.filter = `blur(${((1 - c) * 10).toFixed(1)}px)`;
    this.cue.style.opacity = String(Math.max(0, c * 1.4 - 0.4));
    this.finale.classList.toggle(`on`, l > 0.5);
    let h = u > 0.12;
    h !== this.foot && ((this.foot = h), document.body.classList.toggle(`footer-on`, h));
    this.railFill.style.transform = `scaleY(${t.toFixed(4)})`;
    s !== this.light && ((this.light = s), document.body.classList.toggle(`light`, s));
    this.cx += (this.tx - this.cx) * Math.min(1, d * 16);
    this.cy += (this.ty - this.cy) * Math.min(1, d * 16);
    this.dot.style.transform = `translate3d(${this.tx}px, ${this.ty}px, 0)`;
    this.ring.style.transform = `translate3d(${this.cx}px, ${this.cy}px, 0)`;
  }
}
