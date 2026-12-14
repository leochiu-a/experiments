import { SRGBColorSpace, TextureLoader, VideoTexture } from "three";
import type { Texture } from "three";
import { WORKS } from "./content";
import type { Work, WorkMedia } from "./content";

const pad2 = (e: number) => String(e).padStart(2, `0`);

/** The HTML labels for the work panels, one button per project. */
export class WorkLabels {
  root: HTMLElement;
  active: number;
  items: Array<{ el: HTMLButtonElement }>;
  seen?: boolean;

  constructor(e: Work[], t: (index: number) => void) {
    this.root = document.getElementById(`work-labels`) as HTMLElement;
    this.active = -1;
    this.items = e.map((e, n) => {
      let r = document.createElement(`button`);
      return (
        (r.type = `button`),
        (r.className = `wl`),
        r.style.setProperty(`--pc`, e.color),
        r.setAttribute(`aria-label`, `${e.name}, ${e.tag}. View work`),
        (r.innerHTML = `
        <span class="wl-row mono"><span class="wl-num">${pad2(n + 1)}</span><span class="wl-rule" aria-hidden="true"></span><span class="wl-tag">${e.tag}</span></span>
        <span class="wl-name">${e.name}</span>
        <span class="wl-cta mono">View work <i aria-hidden="true">↗</i></span>`),
        r.addEventListener(`click`, (e) => {
          e.stopPropagation();
          t(n);
        }),
        this.root.appendChild(r),
        {
          el: r,
        }
      );
    });
  }
  show(e: number, t = false) {
    e !== this.active &&
      (this.active >= 0 && this.items[this.active].el.classList.remove(`on`, `hot`),
      (this.active = e),
      e >= 0 &&
        (this.items[e].el.classList.add(`on`),
        (this.seen = true),
        dispatchEvent(
          new CustomEvent(`sfx`, {
            detail: `card`,
          }),
        )),
      document.body.classList.toggle(`work-card`, e >= 0 || !!this.seen));
    e >= 0 && this.items[e].el.classList.toggle(`hot`, t);
  }
  reset() {
    this.show(-1);
    this.seen = false;
    document.body.classList.remove(`work-card`);
  }
}
export const projects = WORKS;
const workById = (e: string) => document.getElementById(e) as HTMLElement;

/** The modal that shows one project's media, with thumbnails and prev / next. */
export class WorkModal {
  projects: Work[];
  el: HTMLElement;
  stage: HTMLElement;
  thumbs: HTMLElement;
  i: number;
  j: number;
  isOpen: boolean;

  constructor(e: Work[]) {
    this.projects = e;
    this.el = workById(`work-modal`);
    this.stage = workById(`wm-stage`);
    this.thumbs = workById(`wm-thumbs`);
    this.i = 0;
    this.j = 0;
    this.isOpen = false;
    this.el.addEventListener(`click`, (e) => {
      (e.target as Element).closest(`[data-close]`) && this.close();
    });
    workById(`wm-prev`).addEventListener(`click`, () => this.step(-1));
    workById(`wm-next`).addEventListener(`click`, () => this.step(1));
    addEventListener(`keydown`, (e) => {
      this.isOpen &&
        (e.key === `Escape` && this.close(),
        e.key === `ArrowRight` && this.step(1),
        e.key === `ArrowLeft` && this.step(-1));
    });
  }
  open(e: number) {
    dispatchEvent(
      new CustomEvent(`sfx`, {
        detail: `open`,
      }),
    );
    let t = this.projects[e];
    t &&
      ((this.i = e),
      this.el.style.setProperty(`--pc`, t.color),
      (workById(`wm-title`).textContent = t.name),
      (workById(`wm-desc`).textContent = t.desc),
      (this.thumbs.innerHTML = ``),
      t.media.forEach((e, n) => {
        let r = document.createElement(`button`);
        if (
          ((r.className = `wm-thumb`),
          r.setAttribute(`aria-label`, e.label || `${t.name} — ${n + 1}`),
          e.type === `image`)
        )
          r.style.backgroundImage = `url("${e.src}")`;
        else {
          let t = document.createElement(`video`);
          t.src = e.thumb || e.src;
          t.muted = true;
          t.playsInline = true;
          t.preload = `metadata`;
          t.addEventListener(`loadedmetadata`, () => {
            t.currentTime = Math.min(1.2, (t.duration || 2) / 3);
          });
          r.appendChild(t);
          let n = document.createElement(`span`);
          n.className = `mono`;
          n.textContent = e.label || `Film`;
          r.appendChild(n);
        }
        r.addEventListener(`click`, () => this.show(n));
        this.thumbs.appendChild(r);
      }),
      (this.isOpen = true),
      this.el.classList.add(`open`),
      this.el.setAttribute(`aria-hidden`, `false`),
      document.documentElement.classList.add(`modal-open`),
      this.show(0));
  }
  show(e: number) {
    let t = this.projects[this.i],
      n = t.media[e];
    if (!n) return;
    this.j = e;
    this.stage.querySelectorAll(`video`).forEach((e) => e.pause());
    this.stage.innerHTML = ``;
    let r: HTMLVideoElement | HTMLImageElement;
    if (
      (n.type === `video`
        ? ((r = document.createElement(`video`)),
          (r.src = n.src),
          (r.playsInline = true),
          (r.loop = !n.sound),
          (r.controls = !!n.sound),
          (r.muted = !n.sound),
          (r.autoplay = true),
          r.play().catch(() => {
            let v = r as HTMLVideoElement;
            v.muted = true;
            v.play().catch(() => {});
          }))
        : ((r = document.createElement(`img`)),
          (r.src = n.src),
          (r.alt = `${t.name} — work sample ${e + 1}`),
          (r.decoding = `async`)),
      this.stage.appendChild(r),
      n.label)
    ) {
      let e = document.createElement(`p`);
      e.className = n.sound ? `wm-cap wm-cap-hi mono` : `wm-cap mono`;
      e.textContent = n.label;
      this.stage.appendChild(e);
    }
    [...this.thumbs.children].forEach((t, n) => t.classList.toggle(`on`, n === e));
  }
  step(e: number) {
    let t = this.projects[this.i].media.length;
    this.show((this.j + e + t) % t);
  }
  close() {
    this.isOpen &&
      (dispatchEvent(
        new CustomEvent(`sfx`, {
          detail: `close`,
        }),
      ),
      (this.isOpen = false),
      this.stage.querySelectorAll(`video`).forEach((e) => e.pause()),
      this.el.classList.remove(`open`),
      this.el.setAttribute(`aria-hidden`, `true`),
      document.documentElement.classList.remove(`modal-open`),
      setTimeout(() => {
        this.isOpen || (this.stage.innerHTML = ``);
      }, 500));
  }
}

/** A work picture or film as a texture; `video` is the element behind a film. */
export interface LoadedMedia {
  tex: Texture;
  video: HTMLVideoElement | null;
}

/** Loads `e` as a texture, reporting its aspect ratio to `t` and calling `n` once it can be drawn. */
export function loadWorkMedia(e: WorkMedia, t: (aspect: number) => void, n: () => void): LoadedMedia {
  if (e.type === `video`) {
    let r = document.createElement(`video`);
    r.crossOrigin = `anonymous`;
    r.muted = true;
    r.loop = true;
    r.playsInline = true;
    r.preload = `auto`;
    r.src = e.src;
    let i = new VideoTexture(r);
    i.colorSpace = SRGBColorSpace;
    let a = () => {
      r.readyState >= 2 && (i.needsUpdate = true);
    };
    return (
      r.addEventListener(`loadedmetadata`, () => t(r.videoWidth / Math.max(1, r.videoHeight))),
      r.addEventListener(`loadeddata`, () => {
        a();
        n();
      }),
      r.addEventListener(`seeked`, a),
      {
        tex: i,
        video: r,
      }
    );
  }
  let r = new TextureLoader().setCrossOrigin(`anonymous`).load(e.src, (e) => {
    t(e.image.width / Math.max(1, e.image.height));
    n();
  });
  return (
    (r.colorSpace = SRGBColorSpace),
    (r.anisotropy = 4),
    {
      tex: r,
      video: null,
    }
  );
}
