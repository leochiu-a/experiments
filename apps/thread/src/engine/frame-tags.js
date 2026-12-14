export const FrameTags = class {
  constructor(e) {
    this.root = document.getElementById(`frame-tags`);
    this.items = e.map(({ label: e, at: t, side: n }, r) => {
      let i = document.createElement(`div`);
      return (
        (i.className = `ft-tag ${n < 0 ? `l` : `r`}`),
        i.style.setProperty(`--i`, r),
        (i.innerHTML = `<i class="ft-dot"></i><i class="ft-lead"></i><span class="mono">${e}</span>`),
        this.root.appendChild(i),
        {
          el: i,
          at: t,
          on: false,
          side: n < 0 ? `l` : `r`,
          span: i.querySelector(`span`),
          w: 0,
          cur: n < 0 ? `l` : `r`,
          nudge: 0,
        }
      );
    });
  }
  update(e, t, n) {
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
  fit(e, t, n) {
    let r = innerWidth,
      i = e.side,
      a = 0;
    if (r <= 720) {
      e.w ||= e.span.offsetWidth;
      let o = 24 + e.w + 8,
        s = {
          r: r - t - (Math.abs(n - innerHeight / 2) < 96 ? 48 : 0),
          l: t,
        };
      if (s[i] < o) {
        let e = i === `r` ? `l` : `r`;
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
};
