import { Vector2 } from "three";
import { clamp, damp } from "./math";

export interface PointerOptions {
  /** The scroll distance, in px, that maps to the whole story. Defaults to the document's. */
  storyMax?: () => number;
}

/** Pointer and scroll state, smoothed each frame. */
export class Pointer {
  storyMax: () => number;
  footer: number;
  footerS: number;
  target: Vector2;
  ndc: Vector2;
  fast: Vector2;
  px: Vector2;
  energy: number;
  energyS: number;
  lastMove: number;
  moved: boolean;
  down: boolean;
  clickPulse: number;
  coarse: boolean;
  scrollTarget: number;
  scroll: number;
  scrollVel: number;
  footerEl?: HTMLElement | null;

  constructor({ storyMax: e }: PointerOptions = {}) {
    this.storyMax = e || (() => document.documentElement.scrollHeight - innerHeight);
    this.footer = 0;
    this.footerS = 0;
    this.target = new Vector2(0, 0);
    this.ndc = new Vector2(0, 0);
    this.fast = new Vector2(0, 0);
    this.px = new Vector2(innerWidth / 2, innerHeight / 2);
    this.energy = 0;
    this.energyS = 0;
    this.lastMove = 0;
    this.moved = false;
    this.down = false;
    this.clickPulse = 0;
    this.coarse = matchMedia(`(pointer: coarse)`).matches;
    this.scrollTarget = 0;
    this.scroll = 0;
    this.scrollVel = 0;
    let t = (e: number, t: number) => {
      let n = (e / innerWidth) * 2 - 1,
        r = -((t / innerHeight) * 2 - 1),
        i = Math.hypot(n - this.target.x, r - this.target.y);
      this.energy = Math.min(1, this.energy + i * 2.2);
      this.target.set(n, r);
      this.px.set(e, t);
      this.lastMove = performance.now();
      this.moved = true;
    };
    addEventListener(`pointermove`, (e) => t(e.clientX, e.clientY), {
      passive: true,
    });
    addEventListener(
      `pointerdown`,
      (e) => {
        this.down = true;
        this.clickPulse = 1;
        t(e.clientX, e.clientY);
      },
      {
        passive: true,
      },
    );
    addEventListener(
      `pointerup`,
      () => {
        this.down = false;
      },
      {
        passive: true,
      },
    );
    addEventListener(
      `touchmove`,
      (e) => {
        let n = e.touches[0];
        n && t(n.clientX, n.clientY);
      },
      {
        passive: true,
      },
    );
    addEventListener(`scroll`, () => this.readScroll(), {
      passive: true,
    });
    addEventListener(`resize`, () => this.readScroll());
    this.readScroll();
    this.scroll = this.scrollTarget;
  }
  readScroll() {
    let e = Math.max(1, this.storyMax());
    this.scrollTarget = clamp(scrollY / e, 0, 1);
    let t = (this.footerEl ||= document.getElementById(`footer`))?.offsetHeight || innerHeight;
    this.footer = clamp((scrollY - e) / Math.max(1, t), 0, 1);
  }
  update(e: number, _t?: number) {
    this.coarse &&
      (performance.now() - this.lastMove) / 1e3 > 2.5 &&
      this.target.multiplyScalar(Math.max(0, 1 - e * 1.5));
    this.ndc.x = damp(this.ndc.x, this.target.x, 3.2, e);
    this.ndc.y = damp(this.ndc.y, this.target.y, 3.2, e);
    this.fast.x = damp(this.fast.x, this.target.x, 14, e);
    this.fast.y = damp(this.fast.y, this.target.y, 14, e);
    this.energy = damp(this.energy, 0, 1.6, e);
    this.energyS = damp(this.energyS, this.energy, 5, e);
    this.clickPulse = damp(this.clickPulse, 0, 3.5, e);
    let n = this.scroll;
    this.scroll = damp(this.scroll, this.scrollTarget, 2.6, e);
    Math.abs(this.scroll - this.scrollTarget) < 1e-6 && (this.scroll = this.scrollTarget);
    this.scrollVel = (this.scroll - n) / Math.max(e, 1e-4);
    this.footerS = damp(this.footerS, this.footer, 2.6, e);
  }
}
