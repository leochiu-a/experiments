import type { Vector2, Vector3 } from "three";

/** A tag to pin to a point in the scene: `side` < 0 hangs it to the left. */
export interface FrameTagSpec {
  label: string;
  at: Vector3;
  side: number;
}

type Side = "l" | "r";

interface FrameTag {
  el: HTMLDivElement;
  at: Vector3;
  on: boolean;
  side: Side;
  span: HTMLSpanElement;
  w: number;
  cur: Side;
  nudge: number;
}

/** Projects a scene point to screen px in `out`; false when it is off screen. */
export type ProjectTag = (at: Vector3, out: Vector2) => boolean;

/** Labels around the canvas frame, each on a leader line to a point in the scene. */
export class FrameTags {
  root: HTMLElement;
  items: FrameTag[];

  constructor(e: FrameTagSpec[]) {
    this.root = document.getElementById(`frame-tags`) as HTMLElement;
    this.items = e.map(({ label: e, at: t, side: n }, r): FrameTag => {
      let i = document.createElement(`div`);
      return (
        (i.className = `ft-tag ${n < 0 ? `l` : `r`}`),
        i.style.setProperty(`--i`, String(r)),
        (i.innerHTML = `<i class="ft-dot"></i><i class="ft-lead"></i><span class="mono">${e}</span>`),
        this.root.appendChild(i),
        {
          el: i,
          at: t,
          on: false,
          side: n < 0 ? `l` : `r`,
          span: i.querySelector(`span`) as HTMLSpanElement,
          w: 0,
          cur: n < 0 ? `l` : `r`,
          nudge: 0,
        }
      );
    });
  }
  update(e: ProjectTag, t: number, n: Vector2) {
    let r = this.items.length;
    document.body.classList.toggle(`frame-tags-on`, t > 0.5 / (r + 0.5));
    this.items.forEach((i, a) => {
      let o = e(i.at, n) && t > (a + 0.5) / (r + 0.5);
      o && (i.el.style.transform = `translate3d(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px, 0)`);
      o && this.fit(i, n.x, n.y);
      o !== i.on &&
        ((i.on = o),
        i.el.classList.toggle(`on`, o),
        o &&
          dispatchEvent(
            new CustomEvent(`sfx`, {
              detail: {
                name: `tag`,
                arg: a,
              },
            }),
          ));
    });
  }
  fit(e: FrameTag, t: number, n: number) {
    let r = innerWidth,
      i: Side = e.side,
      a = 0;
    if (r <= 720) {
      e.w ||= e.span.offsetWidth;
      let o = 24 + e.w + 8,
        s: Record<Side, number> = {
          r: r - t - (Math.abs(n - innerHeight / 2) < 96 ? 48 : 0),
          l: t,
        };
      if (s[i] < o) {
        let e: Side = i === `r` ? `l` : `r`;
        s[e] >= o ? (i = e) : (a = Math.ceil(o - s[i]));
      }
    }
    i !== e.cur &&
      ((e.cur = i), e.el.classList.toggle(`l`, i === `l`), e.el.classList.toggle(`r`, i === `r`));
    a !== e.nudge &&
      ((e.nudge = a),
      (e.span.style[i === `r` ? `marginLeft` : `marginRight`] = a ? `${-a}px` : ``),
      (e.span.style[i === `r` ? `marginRight` : `marginLeft`] = ``));
  }
  hide() {
    document.body.classList.remove(`frame-tags-on`);
    this.items.forEach((e) => {
      e.on = false;
      e.el.classList.remove(`on`);
    });
  }
}
