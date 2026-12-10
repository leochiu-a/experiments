var e = `1.3.27`;
function t(e, t, n) {
  return Math.max(e, Math.min(t, n));
}
function n(e, t, n) {
  return (1 - n) * e + n * t;
}
function r(e, t, r, i) {
  return n(e, t, 1 - Math.exp(-r * i));
}
function i(e, t) {
  return ((e % t) + t) % t;
}
var a = class {
  isRunning = !1;
  value = 0;
  from = 0;
  to = 0;
  currentTime = 0;
  lerp;
  duration;
  easing;
  onUpdate;
  advance(e) {
    if (!this.isRunning) return;
    let n = !1;
    if (this.duration && this.easing) {
      this.currentTime += e;
      let r = t(0, this.currentTime / this.duration, 1);
      n = r >= 1;
      let i = n ? 1 : this.easing(r);
      this.value = this.from + (this.to - this.from) * i;
    } else
      this.lerp
        ? ((this.value = r(this.value, this.to, this.lerp * 60, e)),
          Math.round(this.value) === Math.round(this.to) &&
            ((this.value = this.to), (n = !0)))
        : ((this.value = this.to), (n = !0));
    (n && this.stop(), this.onUpdate?.(this.value, n));
  }
  stop() {
    this.isRunning = !1;
  }
  fromTo(e, t, { lerp: n, duration: r, easing: i, onStart: a, onUpdate: o }) {
    ((this.from = this.value = e),
      (this.to = t),
      (this.lerp = n),
      (this.duration = r),
      (this.easing = i),
      (this.currentTime = 0),
      (this.isRunning = !0),
      a?.(),
      (this.onUpdate = o));
  }
};
function o(e, t) {
  let n;
  return function (...r) {
    (clearTimeout(n),
      (n = setTimeout(() => {
        ((n = void 0), e.apply(this, r));
      }, t)));
  };
}
var s = class {
    width = 0;
    height = 0;
    scrollHeight = 0;
    scrollWidth = 0;
    debouncedResize;
    wrapperResizeObserver;
    contentResizeObserver;
    constructor(e, t, { autoResize: n = !0, debounce: r = 250 } = {}) {
      ((this.wrapper = e),
        (this.content = t),
        n &&
          ((this.debouncedResize = o(this.resize, r)),
          this.wrapper instanceof Window
            ? window.addEventListener(`resize`, this.debouncedResize)
            : ((this.wrapperResizeObserver = new ResizeObserver(
                this.debouncedResize,
              )),
              this.wrapperResizeObserver.observe(this.wrapper)),
          (this.contentResizeObserver = new ResizeObserver(
            this.debouncedResize,
          )),
          this.contentResizeObserver.observe(this.content)),
        this.resize());
    }
    destroy() {
      (this.wrapperResizeObserver?.disconnect(),
        this.contentResizeObserver?.disconnect(),
        this.wrapper === window &&
          this.debouncedResize &&
          window.removeEventListener(`resize`, this.debouncedResize));
    }
    resize = () => {
      (this.onWrapperResize(), this.onContentResize());
    };
    onWrapperResize = () => {
      this.wrapper instanceof Window
        ? ((this.width = window.innerWidth), (this.height = window.innerHeight))
        : ((this.width = this.wrapper.clientWidth),
          (this.height = this.wrapper.clientHeight));
    };
    onContentResize = () => {
      this.wrapper instanceof Window
        ? ((this.scrollHeight = this.content.scrollHeight),
          (this.scrollWidth = this.content.scrollWidth))
        : ((this.scrollHeight = this.wrapper.scrollHeight),
          (this.scrollWidth = this.wrapper.scrollWidth));
    };
    get limit() {
      return {
        x: this.scrollWidth - this.width,
        y: this.scrollHeight - this.height,
      };
    }
  },
  c = class {
    events = {};
    emit(e, ...t) {
      let n = this.events[e] || [];
      for (let e = 0, r = n.length; e < r; e++) n[e]?.(...t);
    }
    on(e, t) {
      return (
        this.events[e] ? this.events[e].push(t) : (this.events[e] = [t]),
        () => {
          this.events[e] = this.events[e]?.filter((e) => t !== e);
        }
      );
    }
    off(e, t) {
      this.events[e] = this.events[e]?.filter((e) => t !== e);
    }
    destroy() {
      this.events = {};
    }
  },
  l = 100 / 6,
  u = { passive: !1 };
function d(e, t) {
  return e === 1 ? l : e === 2 ? t : 1;
}
var f = class {
    touchStart = { x: 0, y: 0 };
    lastDelta = { x: 0, y: 0 };
    window = { width: 0, height: 0 };
    emitter = new c();
    constructor(e, t = { wheelMultiplier: 1, touchMultiplier: 1 }) {
      ((this.element = e),
        (this.options = t),
        window.addEventListener(`resize`, this.onWindowResize),
        this.onWindowResize(),
        this.element.addEventListener(`wheel`, this.onWheel, u),
        this.element.addEventListener(`touchstart`, this.onTouchStart, u),
        this.element.addEventListener(`touchmove`, this.onTouchMove, u),
        this.element.addEventListener(`touchend`, this.onTouchEnd, u));
    }
    on(e, t) {
      return this.emitter.on(e, t);
    }
    destroy() {
      (this.emitter.destroy(),
        window.removeEventListener(`resize`, this.onWindowResize),
        this.element.removeEventListener(`wheel`, this.onWheel, u),
        this.element.removeEventListener(`touchstart`, this.onTouchStart, u),
        this.element.removeEventListener(`touchmove`, this.onTouchMove, u),
        this.element.removeEventListener(`touchend`, this.onTouchEnd, u));
    }
    onTouchStart = (e) => {
      let { clientX: t, clientY: n } = e.targetTouches ? e.targetTouches[0] : e;
      ((this.touchStart.x = t),
        (this.touchStart.y = n),
        (this.lastDelta = { x: 0, y: 0 }),
        this.emitter.emit(`scroll`, { deltaX: 0, deltaY: 0, event: e }));
    };
    onTouchMove = (e) => {
      let { clientX: t, clientY: n } = e.targetTouches ? e.targetTouches[0] : e,
        r = -(t - this.touchStart.x) * this.options.touchMultiplier,
        i = -(n - this.touchStart.y) * this.options.touchMultiplier;
      ((this.touchStart.x = t),
        (this.touchStart.y = n),
        (this.lastDelta = { x: r, y: i }),
        this.emitter.emit(`scroll`, { deltaX: r, deltaY: i, event: e }));
    };
    onTouchEnd = (e) => {
      this.emitter.emit(`scroll`, {
        deltaX: this.lastDelta.x,
        deltaY: this.lastDelta.y,
        event: e,
      });
    };
    onWheel = (e) => {
      let { deltaX: t, deltaY: n, deltaMode: r } = e,
        i = d(r, this.window.width),
        a = d(r, this.window.height);
      ((t *= i),
        (n *= a),
        (t *= this.options.wheelMultiplier),
        (n *= this.options.wheelMultiplier),
        this.emitter.emit(`scroll`, { deltaX: t, deltaY: n, event: e }));
    };
    onWindowResize = () => {
      this.window = { width: window.innerWidth, height: window.innerHeight };
    };
  },
  p = (e) => Math.min(1, 1.001 - 2 ** (-10 * e)),
  m = class {
    _isScrolling = !1;
    _isStopped = !1;
    _isLocked = !1;
    _preventNextNativeScrollEvent = !1;
    _resetVelocityTimeout = null;
    _rafId = null;
    _isDraggingSelection = !1;
    reducedMotionMediaQuery = window.matchMedia(
      `(prefers-reduced-motion: reduce)`,
    );
    isTouching;
    isIos;
    time = 0;
    userData = {};
    lastVelocity = 0;
    velocity = 0;
    direction = 0;
    options;
    targetScroll;
    animatedScroll;
    animate = new a();
    emitter = new c();
    dimensions;
    virtualScroll;
    constructor({
      wrapper: t = window,
      content: n = document.documentElement,
      eventsTarget: r = t,
      smoothWheel: i = !0,
      syncTouch: a = !1,
      syncTouchLerp: o = 0.075,
      touchInertiaExponent: c = 1.7,
      duration: l,
      easing: u,
      lerp: d = 0.1,
      infinite: m = !1,
      orientation: h = `vertical`,
      gestureOrientation: g = h === `horizontal` ? `both` : `vertical`,
      touchMultiplier: _ = 1,
      wheelMultiplier: v = 1,
      autoResize: y = !0,
      prevent: b,
      virtualScroll: x,
      overscroll: S = !0,
      autoRaf: C = !1,
      anchors: w = !1,
      autoToggle: T = !1,
      allowNestedScroll: E = !1,
      __experimental__naiveDimensions: D = !1,
      naiveDimensions: O = D,
      stopInertiaOnNavigate: k = !1,
      respectReducedMotion: A = !0,
    } = {}) {
      ((window.lenisVersion = e),
        window.lenis || (window.lenis = {}),
        (window.lenis.version = e),
        h === `horizontal` && (window.lenis.horizontal = !0),
        a === !0 && (window.lenis.touch = !0),
        (this.isIos = /(iPad|iPhone|iPod)/g.test(navigator.userAgent)),
        (t && t !== document.documentElement) || (t = window),
        typeof l == `number` && typeof u != `function`
          ? (u = p)
          : typeof u == `function` && typeof l != `number` && (l = 1),
        (this.options = {
          wrapper: t,
          content: n,
          eventsTarget: r,
          smoothWheel: i,
          syncTouch: a,
          syncTouchLerp: o,
          touchInertiaExponent: c,
          duration: l,
          easing: u,
          lerp: d,
          infinite: m,
          gestureOrientation: g,
          orientation: h,
          touchMultiplier: _,
          wheelMultiplier: v,
          autoResize: y,
          prevent: b,
          virtualScroll: x,
          overscroll: S,
          autoRaf: C,
          anchors: w,
          autoToggle: T,
          allowNestedScroll: E,
          naiveDimensions: O,
          stopInertiaOnNavigate: k,
          respectReducedMotion: A,
        }),
        (this.dimensions = new s(t, n, { autoResize: y })),
        this.updateClassName(),
        (this.targetScroll = this.animatedScroll = this.actualScroll),
        this.options.wrapper.addEventListener(`scroll`, this.onNativeScroll),
        this.options.wrapper.addEventListener(`scrollend`, this.onScrollEnd, {
          capture: !0,
        }),
        (this.options.anchors || this.options.stopInertiaOnNavigate) &&
          this.options.wrapper.addEventListener(`click`, this.onClick),
        this.options.wrapper.addEventListener(
          `pointerdown`,
          this.onPointerDown,
        ),
        (this.virtualScroll = new f(r, {
          touchMultiplier: _,
          wheelMultiplier: v,
        })),
        this.virtualScroll.on(`scroll`, this.onVirtualScroll),
        this.options.autoToggle &&
          (this.checkOverflow(),
          this.rootElement.addEventListener(
            `transitionend`,
            this.onTransitionEnd,
          )),
        this.options.autoRaf &&
          (this._rafId = requestAnimationFrame(this.raf)));
    }
    destroy() {
      (this.emitter.destroy(),
        this._resetVelocityTimeout !== null &&
          (clearTimeout(this._resetVelocityTimeout),
          (this._resetVelocityTimeout = null)),
        this.options.wrapper.removeEventListener(`scroll`, this.onNativeScroll),
        this.options.wrapper.removeEventListener(
          `scrollend`,
          this.onScrollEnd,
          { capture: !0 },
        ),
        this.options.wrapper.removeEventListener(
          `pointerdown`,
          this.onPointerDown,
        ),
        (this.options.anchors || this.options.stopInertiaOnNavigate) &&
          this.options.wrapper.removeEventListener(`click`, this.onClick),
        this.virtualScroll.destroy(),
        this.dimensions.destroy(),
        this.cleanUpClassName(),
        this._rafId && cancelAnimationFrame(this._rafId));
    }
    on(e, t) {
      return this.emitter.on(e, t);
    }
    off(e, t) {
      return this.emitter.off(e, t);
    }
    onScrollEnd = (e) => {
      e instanceof CustomEvent ||
        ((this.isScrolling === `smooth` || this.isScrolling === !1) &&
          e.stopPropagation());
    };
    dispatchScrollendEvent = () => {
      this.options.wrapper.dispatchEvent(
        new CustomEvent(`scrollend`, {
          bubbles: this.options.wrapper === window,
          detail: { lenisScrollEnd: !0 },
        }),
      );
    };
    get overflow() {
      let e = this.isHorizontal ? `overflow-x` : `overflow-y`;
      return getComputedStyle(this.rootElement)[e];
    }
    checkOverflow() {
      [`hidden`, `clip`].includes(this.overflow)
        ? this.internalStop()
        : this.internalStart();
    }
    onTransitionEnd = (e) => {
      e.propertyName?.includes(`overflow`) &&
        e.target === this.rootElement &&
        this.checkOverflow();
    };
    setScroll(e) {
      this.isHorizontal
        ? this.options.wrapper.scrollTo({ left: e, behavior: `instant` })
        : this.options.wrapper.scrollTo({ top: e, behavior: `instant` });
    }
    onClick = (e) => {
      let t = e
          .composedPath()
          .filter((e) => e instanceof HTMLAnchorElement && e.href)
          .map((e) => new URL(e.href)),
        n = new URL(window.location.href);
      if (this.options.anchors) {
        let e = t.find(
          (e) => n.host === e.host && n.pathname === e.pathname && e.hash,
        );
        if (e) {
          let t =
              typeof this.options.anchors == `object` && this.options.anchors
                ? this.options.anchors
                : void 0,
            n = decodeURIComponent(e.hash);
          this.scrollTo(n, t);
          return;
        }
      }
      this.options.stopInertiaOnNavigate &&
        t.some((e) => n.host === e.host && n.pathname !== e.pathname) &&
        this.reset();
    };
    onPointerDown = (e) => {
      e.button === 1 && this.reset();
    };
    isTouchOnSelectionHandle(e) {
      let t = window.getSelection();
      if (!t || t.isCollapsed || t.rangeCount === 0) return !1;
      let n = e.targetTouches[0] ?? e.changedTouches[0];
      if (!n) return !1;
      let r = t.getRangeAt(0).getClientRects();
      if (r.length === 0) return !1;
      let i = r[0],
        a = r[r.length - 1],
        o = Math.hypot(n.clientX - i.left, n.clientY - i.top) <= 40,
        s = Math.hypot(n.clientX - a.right, n.clientY - a.bottom) <= 40;
      return o || s;
    }
    onVirtualScroll = (e) => {
      if (
        typeof this.options.virtualScroll == `function` &&
        this.options.virtualScroll(e) === !1
      )
        return;
      let { deltaX: t, deltaY: n, event: r } = e;
      if (
        (this.emitter.emit(`virtual-scroll`, {
          deltaX: t,
          deltaY: n,
          event: r,
        }),
        r.ctrlKey || r.lenisStopPropagation)
      )
        return;
      let i = r.type.includes(`touch`),
        a = r.type.includes(`wheel`);
      if (
        i &&
        this.isIos &&
        (r.type === `touchstart` &&
          (this._isDraggingSelection = this.isTouchOnSelectionHandle(r)),
        this._isDraggingSelection)
      ) {
        r.type === `touchend` && (this._isDraggingSelection = !1);
        return;
      }
      this.isTouching = r.type === `touchstart` || r.type === `touchmove`;
      let o = t === 0 && n === 0;
      if (
        this.options.syncTouch &&
        i &&
        r.type === `touchstart` &&
        o &&
        !this.isStopped &&
        !this.isLocked
      ) {
        this.reset();
        return;
      }
      let s =
        (this.options.gestureOrientation === `vertical` && n === 0) ||
        (this.options.gestureOrientation === `horizontal` && t === 0);
      if (o || s) return;
      let c = r.composedPath();
      c = c.slice(0, c.indexOf(this.rootElement));
      let l = this.options.prevent,
        u = Math.abs(t) >= Math.abs(n) ? `horizontal` : `vertical`;
      if (
        c.find(
          (e) =>
            e instanceof HTMLElement &&
            ((typeof l == `function` && l?.(e)) ||
              e.hasAttribute?.(`data-lenis-prevent`) ||
              (u === `vertical` &&
                e.hasAttribute?.(`data-lenis-prevent-vertical`)) ||
              (u === `horizontal` &&
                e.hasAttribute?.(`data-lenis-prevent-horizontal`)) ||
              (i && e.hasAttribute?.(`data-lenis-prevent-touch`)) ||
              (a && e.hasAttribute?.(`data-lenis-prevent-wheel`)) ||
              (this.options.allowNestedScroll &&
                this.hasNestedScroll(e, { deltaX: t, deltaY: n }))),
        )
      )
        return;
      if (this.isStopped || this.isLocked) {
        r.cancelable && r.preventDefault();
        return;
      }
      if (!((this.options.syncTouch && i) || (this.options.smoothWheel && a))) {
        ((this.isScrolling = `native`),
          this.animate.stop(),
          (r.lenisStopPropagation = !0));
        return;
      }
      let d = n;
      (this.options.gestureOrientation === `both`
        ? (d = Math.abs(n) > Math.abs(t) ? n : t)
        : this.options.gestureOrientation === `horizontal` && (d = t),
        (!this.options.overscroll ||
          this.options.infinite ||
          (this.options.wrapper !== window &&
            this.limit > 0 &&
            ((this.animatedScroll > 0 && this.animatedScroll < this.limit) ||
              (this.animatedScroll === 0 && n > 0) ||
              (this.animatedScroll === this.limit && n < 0)))) &&
          (r.lenisStopPropagation = !0),
        r.cancelable && r.preventDefault());
      let f = i && this.options.syncTouch,
        p = i && r.type === `touchend`;
      (p &&
        (d =
          Math.sign(d) *
          Math.abs(this.velocity) ** this.options.touchInertiaExponent),
        this.scrollTo(this.targetScroll + d, {
          programmatic: !1,
          ...(f
            ? { lerp: p ? this.options.syncTouchLerp : 1 }
            : {
                lerp: this.options.lerp,
                duration: this.options.duration,
                easing: this.options.easing,
              }),
        }));
    };
    resize() {
      (this.dimensions.resize(),
        (this.animatedScroll = this.targetScroll = this.actualScroll),
        this.emit());
    }
    emit() {
      this.emitter.emit(`scroll`, this);
    }
    onNativeScroll = () => {
      if (
        (this._resetVelocityTimeout !== null &&
          (clearTimeout(this._resetVelocityTimeout),
          (this._resetVelocityTimeout = null)),
        this._preventNextNativeScrollEvent)
      )
        this._preventNextNativeScrollEvent = !1;
      else if (this.isScrolling === !1 || this.isScrolling === `native`) {
        let e = this.animatedScroll;
        ((this.animatedScroll = this.targetScroll = this.actualScroll),
          (this.lastVelocity = this.velocity),
          (this.velocity = this.animatedScroll - e),
          (this.direction = Math.sign(this.animatedScroll - e)),
          this.isStopped || (this.isScrolling = `native`),
          this.emit(),
          this.velocity !== 0 &&
            (this._resetVelocityTimeout = setTimeout(() => {
              ((this.lastVelocity = this.velocity),
                (this.velocity = 0),
                (this.isScrolling = !1),
                this.emit());
            }, 400)));
      }
    };
    reset() {
      ((this.isLocked = !1),
        (this.isScrolling = !1),
        (this.animatedScroll = this.targetScroll = this.actualScroll),
        (this.lastVelocity = this.velocity = 0),
        this.animate.stop());
    }
    start() {
      this.isStopped &&
        (this.options.autoToggle
          ? this.rootElement.style.removeProperty(`overflow`)
          : this.internalStart());
    }
    internalStart() {
      this.isStopped && (this.reset(), (this.isStopped = !1), this.emit());
    }
    stop() {
      this.isStopped ||
        (this.options.autoToggle
          ? this.rootElement.style.setProperty(`overflow`, `clip`)
          : this.internalStop());
    }
    internalStop() {
      this.isStopped || (this.reset(), (this.isStopped = !0), this.emit());
    }
    raf = (e) => {
      let t = e - (this.time || e);
      ((this.time = e),
        this.animate.advance(t * 0.001),
        this.options.autoRaf &&
          (this._rafId = requestAnimationFrame(this.raf)));
    };
    scrollTo(
      e,
      {
        offset: n = 0,
        immediate: r = !1,
        lock: i = !1,
        programmatic: a = !0,
        lerp: o = a ? this.options.lerp : void 0,
        duration: s = a ? this.options.duration : void 0,
        easing: c = a ? this.options.easing : void 0,
        onStart: l,
        onComplete: u,
        force: d = !1,
        userData: f,
      } = {},
    ) {
      if (
        (this.prefersReducedMotion &&
          (a ? (r = !0) : ((o = 1), (s = void 0), (c = void 0))),
        (this.isStopped || this.isLocked) && !d)
      )
        return;
      let m = e,
        h = n;
      if (typeof m == `string` && [`top`, `left`, `start`, `#`].includes(m))
        m = 0;
      else if (typeof m == `string` && [`bottom`, `right`, `end`].includes(m))
        m = this.limit;
      else {
        let e = null;
        if (
          (typeof m == `string`
            ? ((e = m.startsWith(`#`)
                ? document.getElementById(m.slice(1))
                : document.querySelector(m)),
              e ||
                (m === `#top`
                  ? (m = 0)
                  : console.warn(`Lenis: Target not found`, m)))
            : m instanceof Element && (e = m),
          e)
        ) {
          if (this.options.wrapper !== window) {
            let e = this.rootElement.getBoundingClientRect();
            h -= this.isHorizontal ? e.left : e.top;
          }
          let t = e.getBoundingClientRect(),
            n = getComputedStyle(e),
            r = this.isHorizontal
              ? Number.parseFloat(n.scrollMarginLeft)
              : Number.parseFloat(n.scrollMarginTop),
            i = getComputedStyle(this.rootElement),
            a = this.isHorizontal
              ? Number.parseFloat(i.scrollPaddingLeft)
              : Number.parseFloat(i.scrollPaddingTop);
          m =
            (this.isHorizontal ? t.left : t.top) +
            this.animatedScroll -
            (Number.isNaN(r) ? 0 : r) -
            (Number.isNaN(a) ? 0 : a);
        }
      }
      if (typeof m == `number`) {
        if (((m += h), this.options.infinite)) {
          if (a) {
            this.targetScroll = this.animatedScroll = this.scroll;
            let e = m - this.animatedScroll;
            e > this.limit / 2
              ? (m -= this.limit)
              : e < -this.limit / 2 && (m += this.limit);
          }
        } else m = t(0, m, this.limit);
        m === this.targetScroll
          ? (l?.(this), u?.(this))
          : ((this.userData = f ?? {}),
            r
              ? ((this.animatedScroll = this.targetScroll = m),
                this.setScroll(this.scroll),
                this.reset(),
                this.preventNextNativeScrollEvent(),
                this.emit(),
                u?.(this),
                (this.userData = {}),
                requestAnimationFrame(() => {
                  this.dispatchScrollendEvent();
                }))
              : (a || (this.targetScroll = m),
                typeof s == `number` && typeof c != `function`
                  ? (c = p)
                  : typeof c == `function` && typeof s != `number` && (s = 1),
                this.animate.fromTo(this.animatedScroll, m, {
                  duration: s,
                  easing: c,
                  lerp: o,
                  onStart: () => {
                    (i && (this.isLocked = !0),
                      (this.isScrolling = `smooth`),
                      l?.(this));
                  },
                  onUpdate: (e, t) => {
                    ((this.isScrolling = `smooth`),
                      (this.lastVelocity = this.velocity),
                      (this.velocity = e - this.animatedScroll),
                      (this.direction = Math.sign(this.velocity)),
                      (this.animatedScroll = e),
                      this.setScroll(this.scroll),
                      a && (this.targetScroll = e),
                      t || this.emit(),
                      t &&
                        (this.reset(),
                        this.emit(),
                        u?.(this),
                        (this.userData = {}),
                        requestAnimationFrame(() => {
                          this.dispatchScrollendEvent();
                        }),
                        this.preventNextNativeScrollEvent()));
                  },
                })));
      }
    }
    preventNextNativeScrollEvent() {
      ((this._preventNextNativeScrollEvent = !0),
        requestAnimationFrame(() => {
          this._preventNextNativeScrollEvent = !1;
        }));
    }
    hasNestedScroll(e, { deltaX: t, deltaY: n }) {
      let r = Date.now();
      e._lenis ||= {};
      let i = e._lenis,
        a,
        o,
        s,
        c,
        l,
        u,
        d,
        f,
        p,
        m;
      if (r - (i.time ?? 0) > 2e3) {
        i.time = Date.now();
        let t = window.getComputedStyle(e);
        if (
          ((i.computedStyle = t),
          (a = [`auto`, `overlay`, `scroll`].includes(t.overflowX)),
          (o = [`auto`, `overlay`, `scroll`].includes(t.overflowY)),
          (l = [`auto`].includes(t.overscrollBehaviorX)),
          (u = [`auto`].includes(t.overscrollBehaviorY)),
          (i.hasOverflowX = a),
          (i.hasOverflowY = o),
          !(a || o))
        )
          return !1;
        ((d = e.scrollWidth),
          (f = e.scrollHeight),
          (p = e.clientWidth),
          (m = e.clientHeight),
          (s = d > p),
          (c = f > m),
          (i.isScrollableX = s),
          (i.isScrollableY = c),
          (i.scrollWidth = d),
          (i.scrollHeight = f),
          (i.clientWidth = p),
          (i.clientHeight = m),
          (i.hasOverscrollBehaviorX = l),
          (i.hasOverscrollBehaviorY = u));
      } else
        ((s = i.isScrollableX),
          (c = i.isScrollableY),
          (a = i.hasOverflowX),
          (o = i.hasOverflowY),
          (d = i.scrollWidth),
          (f = i.scrollHeight),
          (p = i.clientWidth),
          (m = i.clientHeight),
          (l = i.hasOverscrollBehaviorX),
          (u = i.hasOverscrollBehaviorY));
      if (!((a && s) || (o && c))) return !1;
      let h = Math.abs(t) >= Math.abs(n) ? `horizontal` : `vertical`,
        g,
        _,
        v,
        y,
        b,
        x;
      if (h === `horizontal`)
        ((g = Math.round(e.scrollLeft)),
          (_ = d - p),
          (v = t),
          (y = a),
          (b = s),
          (x = l));
      else if (h === `vertical`)
        ((g = Math.round(e.scrollTop)),
          (_ = f - m),
          (v = n),
          (y = o),
          (b = c),
          (x = u));
      else return !1;
      return (!x && (g >= _ || g <= 0)) || ((v > 0 ? g < _ : g > 0) && y && b);
    }
    get rootElement() {
      return this.options.wrapper === window
        ? document.documentElement
        : this.options.wrapper;
    }
    get limit() {
      return this.options.naiveDimensions
        ? this.isHorizontal
          ? this.rootElement.scrollWidth - this.rootElement.clientWidth
          : this.rootElement.scrollHeight - this.rootElement.clientHeight
        : this.dimensions.limit[this.isHorizontal ? `x` : `y`];
    }
    get isHorizontal() {
      return this.options.orientation === `horizontal`;
    }
    get actualScroll() {
      let e = this.options.wrapper;
      return this.isHorizontal
        ? (e.scrollX ?? e.scrollLeft)
        : (e.scrollY ?? e.scrollTop);
    }
    get scroll() {
      return this.options.infinite
        ? i(this.animatedScroll, this.limit)
        : this.animatedScroll;
    }
    get progress() {
      return this.limit === 0 ? 1 : this.scroll / this.limit;
    }
    get isScrolling() {
      return this._isScrolling;
    }
    set isScrolling(e) {
      this._isScrolling !== e &&
        ((this._isScrolling = e), this.updateClassName());
    }
    get isStopped() {
      return this._isStopped;
    }
    set isStopped(e) {
      this._isStopped !== e && ((this._isStopped = e), this.updateClassName());
    }
    get isLocked() {
      return this._isLocked;
    }
    set isLocked(e) {
      this._isLocked !== e && ((this._isLocked = e), this.updateClassName());
    }
    get isSmooth() {
      return this.isScrolling === `smooth`;
    }
    get prefersReducedMotion() {
      return (
        this.options.respectReducedMotion &&
        this.reducedMotionMediaQuery.matches
      );
    }
    get className() {
      let e = `lenis`;
      return (
        this.options.autoToggle && (e += ` lenis-autoToggle`),
        this.isStopped && (e += ` lenis-stopped`),
        this.isLocked && (e += ` lenis-locked`),
        this.isScrolling && (e += ` lenis-scrolling`),
        this.isScrolling === `smooth` && (e += ` lenis-smooth`),
        e
      );
    }
    updateClassName() {
      (this.cleanUpClassName(),
        this.className.split(` `).forEach((e) => {
          this.rootElement.classList.add(e);
        }));
    }
    cleanUpClassName() {
      for (let e of Array.from(this.rootElement.classList))
        (e === `lenis` || e.startsWith(`lenis-`)) &&
          this.rootElement.classList.remove(e);
    }
  },
  h = (e) =>
    e !== `transparent` &&
    e !== `none` &&
    !/,\s*0\)$/.test(e) &&
    !/\/\s*0\)$/.test(e);
function g(...e) {
  for (let t of e) t && ((t.width = 0), (t.height = 0));
}
var _ = (e) => {
    let t = [],
      n = 0,
      r = 0;
    for (let i = 0; i < e.length; i += 1) {
      let a = e[i];
      a === `(`
        ? (n += 1)
        : a === `)`
          ? --n
          : a === `,` && n === 0 && (t.push(e.slice(r, i).trim()), (r = i + 1));
    }
    return (t.push(e.slice(r).trim()), t.filter(Boolean));
  },
  v = (e, t, n = 0) => {
    if (!e || e === `auto`) return n;
    let r = parseFloat(e);
    return Number.isFinite(r)
      ? e.trim().endsWith(`%`)
        ? (r / 100) * t
        : r
      : n;
  },
  y = Math.PI * 2,
  b = (e) => {
    let t = (e ?? `repeat`).trim().split(/\s+/);
    if (t[0] === `repeat-x`) return [!0, !1];
    if (t[0] === `repeat-y`) return [!1, !0];
    let [n = `repeat`, r = n] = t;
    return [n !== `no-repeat`, r !== `no-repeat`];
  },
  x = (e) => {
    let t = (t) => parseFloat(e.getAttribute(t) ?? `0`) || 0,
      n = new Path2D();
    switch (e.localName) {
      case `path`:
        return new Path2D(e.getAttribute(`d`) ?? ``);
      case `circle`:
        return (n.arc(t(`cx`), t(`cy`), t(`r`), 0, y), n);
      case `ellipse`:
        return (n.ellipse(t(`cx`), t(`cy`), t(`rx`), t(`ry`), 0, 0, y), n);
      case `rect`:
        return (n.rect(t(`x`), t(`y`), t(`width`), t(`height`)), n);
      case `line`:
        return (n.moveTo(t(`x1`), t(`y1`)), n.lineTo(t(`x2`), t(`y2`)), n);
      case `polyline`:
      case `polygon`: {
        let t = (e.getAttribute(`points`) ?? ``)
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        for (let e = 0; e + 1 < t.length; e += 2)
          e === 0 ? n.moveTo(t[0], t[1]) : n.lineTo(t[e], t[e + 1]);
        return (e.localName === `polygon` && n.closePath(), n);
      }
      default:
        return null;
    }
  },
  S = (e, t, n, r, i = `xMidYMid meet`) => {
    if (!(t.width > 0 && t.height > 0)) return;
    let [a = `xMidYMid`, o = `meet`] = i.trim().split(/\s+/),
      s = n / t.width,
      c = r / t.height,
      l = 0,
      u = 0;
    if (a !== `none`) {
      let e = o === `slice` ? Math.max(s, c) : Math.min(s, c);
      s = c = e;
      let i = n - t.width * e,
        d = r - t.height * e;
      ((l = a.includes(`xMid`) ? i / 2 : a.includes(`xMax`) ? i : 0),
        (u = a.includes(`YMid`) ? d / 2 : a.includes(`YMax`) ? d : 0));
    }
    (e.translate(l, u), e.scale(s, c), e.translate(-t.x, -t.y));
  },
  C = new Set([
    `defs`,
    `symbol`,
    `clipPath`,
    `mask`,
    `linearGradient`,
    `radialGradient`,
    `pattern`,
    `marker`,
    `title`,
    `desc`,
    `style`,
    `script`,
    `metadata`,
    `filter`,
    `text`,
  ]),
  w = new Map(),
  T = (e) => {
    let t = /url\("?(data:image\/svg\+xml[^")]*)"?\)/.exec(e)?.[1];
    if (!t) return null;
    if (w.has(t)) return w.get(t);
    let n = null;
    try {
      let e = t.indexOf(`,`),
        r = t.slice(0, e),
        i = t.slice(e + 1),
        a = r.includes(`;base64`) ? atob(i) : decodeURIComponent(i),
        o = new DOMParser().parseFromString(a, `image/svg+xml`).documentElement,
        [s, c, l, u] = (o.getAttribute(`viewBox`) ?? ``)
          .trim()
          .split(/[\s,]+/)
          .map(Number);
      o.localName === `svg` &&
        l > 0 &&
        u > 0 &&
        (n = {
          box: { x: s, y: c, width: l, height: u },
          shapes: [
            ...o.querySelectorAll(
              `path, circle, ellipse, rect, line, polyline, polygon`,
            ),
          ],
        });
    } catch {
      n = null;
    }
    return (w.set(t, n), n);
  };
function E(e, t, n, r, i, a = 0) {
  let o = document.createElement(`canvas`);
  ((o.width = Math.round(t * i)), (o.height = Math.round((n + r) * i)));
  let s = o.getContext(`2d`);
  s.scale(i, i);
  let c = getComputedStyle(document.documentElement),
    l = c.getPropertyValue(`--paper`).trim() || `#eeeae3`,
    u = c.getPropertyValue(`--ink`).trim() || `#2d2926`;
  ((s.fillStyle = l), s.fillRect(0, 0, t, n + r));
  let d = document.createRange(),
    f = `letterSpacing` in s,
    p = (e, t) => t >= a && e <= a + n,
    m = (e, t, n, r, i) => {
      if (((s.fillStyle = t), n <= 0)) {
        (s.translate(r, i), s.fill(e, `evenodd`), s.translate(-r, -i));
        return;
      }
      let a = 1e5,
        o = s.getTransform();
      ((s.shadowColor = t),
        (s.shadowBlur = n * Math.sqrt(Math.abs(o.a * o.d - o.b * o.c))),
        (s.shadowOffsetX = o.a * (a + r) + o.c * i),
        (s.shadowOffsetY = o.b * (a + r) + o.d * i),
        s.translate(-1e5, 0),
        s.fill(e, `evenodd`),
        s.translate(a, 0),
        (s.shadowColor = `transparent`),
        (s.shadowBlur = 0),
        (s.shadowOffsetX = 0),
        (s.shadowOffsetY = 0));
    },
    w = (e, t, n) => {
      if (
        e.boxShadow === `none` ||
        (!n && /^(.+?) 0px 0px 0px ([\d.]+)px$/.test(e.boxShadow))
      )
        return;
      let r = _(e.boxShadow).reverse();
      for (let i of r) {
        let r = /\binset\b/.test(i);
        if (r !== n) continue;
        let a =
          /(rgba?\([^)]*\)|color\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|#[0-9a-f]{3,8})/i.exec(
            i,
          )?.[1];
        if (!a || !h(a)) continue;
        let [o = 0, c = 0, l = 0, u = 0] = (
          i.replace(a, ``).match(/-?[\d.]+px/g) ?? []
        ).map(parseFloat);
        if (
          (s.save(), new Path2D().rect(t.left, t.top, t.width, t.height), r)
        ) {
          let n = parseFloat(e.borderLeftWidth) || 0,
            r = parseFloat(e.borderTopWidth) || 0,
            i = parseFloat(e.borderRightWidth) || 0,
            d = parseFloat(e.borderBottomWidth) || 0,
            f = t.left + n,
            p = t.top + r,
            h = t.width - n - i,
            g = t.height - r - d,
            _ = new Path2D();
          (_.rect(f, p, h, g), s.clip(_));
          let v = Math.abs(o) + Math.abs(c) + l * 2 + Math.abs(u) + 10,
            y = new Path2D();
          (y.rect(f - v, p - v, h + v * 2, g + v * 2),
            y.rect(
              f + u,
              p + u,
              Math.max(0, h - u * 2),
              Math.max(0, g - u * 2),
            ),
            m(y, a, l, o, c));
        } else {
          let e = new Path2D();
          (e.rect(t.left - 1e4, t.top - 1e4, t.width + 2e4, t.height + 2e4),
            e.rect(t.left, t.top, t.width, t.height),
            s.clip(e, `evenodd`));
          let n = new Path2D();
          (n.rect(t.left - u, t.top - u, t.width + u * 2, t.height + u * 2),
            m(n, a, l, o, c));
        }
        s.restore();
      }
    },
    E = (e, t, n, r, i) => {
      let a = /^(repeating-)?linear-gradient\((.*)\)$/s.exec(e.trim());
      if (!a || r <= 0 || i <= 0) return;
      let o = _(a[2]),
        c = 180,
        l = o[0];
      if (/^to\s/.test(l)) {
        let e = l.slice(3);
        ((c = e.includes(`top`)
          ? e.includes(`left`)
            ? 315
            : e.includes(`right`)
              ? 45
              : 0
          : e.includes(`bottom`)
            ? e.includes(`left`)
              ? 225
              : e.includes(`right`)
                ? 135
                : 180
            : e.includes(`left`)
              ? 270
              : 90),
          o.shift());
      } else if (/^-?[\d.]+(deg|turn|rad|grad)$/.test(l)) {
        let e = parseFloat(l);
        ((c = l.endsWith(`turn`)
          ? e * 360
          : l.endsWith(`grad`)
            ? e * 0.9
            : l.endsWith(`rad`)
              ? (e * 180) / Math.PI
              : e),
          o.shift());
      }
      let u = (c * Math.PI) / 180,
        d = Math.abs(r * Math.sin(u)) + Math.abs(i * Math.cos(u)),
        f = Math.abs(r * Math.cos(u)) + Math.abs(i * Math.sin(u));
      if (d <= 0) return;
      let p = [];
      for (let e of o) {
        let t =
          /^(.*?)(?:\s+(-?[\d.]+(?:px|%)))?(?:\s+(-?[\d.]+(?:px|%)))?$/s.exec(
            e,
          );
        if (!t) continue;
        let n = (e) => (e === void 0 ? null : v(e, d) / d);
        (p.push({ colour: t[1].trim(), at: n(t[2]) }),
          t[3] !== void 0 && p.push({ colour: t[1].trim(), at: n(t[3]) }));
      }
      if (p.length === 0) return;
      (p[0].at === null && (p[0].at = 0),
        p[p.length - 1].at === null && (p[p.length - 1].at = 1));
      for (let e = 1; e < p.length; e += 1) {
        if (p[e].at !== null) continue;
        let t = e;
        for (; p[t].at === null;) t += 1;
        let n = p[e - 1].at,
          r = p[t].at;
        for (let i = e; i < t; i += 1)
          p[i].at = n + ((r - n) * (i - e + 1)) / (t - e + 1);
      }
      for (let e = 1; e < p.length; e += 1)
        p[e].at = Math.max(p[e].at, p[e - 1].at);
      let m = p[0].at,
        h = p[p.length - 1].at - m;
      s.save();
      let g = new Path2D();
      (g.rect(t, n, r, i),
        s.clip(g),
        s.translate(t + r / 2, n + i / 2),
        s.rotate(u - Math.PI / 2));
      try {
        let e = (e, t, n) => {
          let r = s.createLinearGradient(
            -d / 2 + e * d,
            0,
            -d / 2 + (e + t) * d,
            0,
          );
          for (let e of p)
            r.addColorStop(Math.min(1, Math.max(0, n(e.at))), e.colour);
          s.fillStyle = r;
        };
        if (a[1] && h > 0.001)
          for (
            let t = m - Math.ceil(m / h) * h, n = 0;
            t < 1 && n < 400;
            t += h, n += 1
          )
            (e(t, h, (e) => (e - m) / h),
              s.fillRect(-d / 2 + t * d, -f / 2, h * d, f));
        else (e(0, 1, (e) => e), s.fillRect(-d / 2, -f / 2, d, f));
      } catch {}
      s.restore();
    },
    D = (e, t) => {
      if (
        !e.backgroundImage.includes(`linear-gradient`) ||
        e.backgroundClip === `text` ||
        e.webkitBackgroundClip === `text`
      )
        return;
      let n = _(e.backgroundImage),
        r = _(e.backgroundSize),
        i = _(e.backgroundPosition),
        a = _(e.backgroundRepeat);
      for (let e = n.length - 1; e >= 0; --e) {
        let o = n[e];
        if (!/^(repeating-)?linear-gradient\(/.test(o)) continue;
        let [c, l] = (r[e % r.length] ?? `auto`).split(/\s+/),
          u =
            c === `cover` || c === `contain` ? t.width : v(c, t.width, t.width),
          d =
            c === `cover` || c === `contain`
              ? t.height
              : v(l ?? c, t.height, t.height);
        if (u <= 0 || d <= 0) continue;
        let [f = `0px`, p = `0px`] = (i[e % i.length] ?? `0px 0px`).split(
            /\s+/,
          ),
          m = t.left + v(f, t.width - u),
          h = t.top + v(p, t.height - d),
          [g, _] = b(a[e % a.length]);
        s.save();
        let y = new Path2D();
        (y.rect(t.left, t.top, t.width, t.height), s.clip(y));
        let x = g ? Math.ceil((m - t.left) / u) : 0,
          S = _ ? Math.ceil((h - t.top) / d) : 0,
          C = 0;
        for (let e = h - S * d; e < t.bottom && C < 400; e += d) {
          for (
            let n = m - x * u;
            n < t.right && C < 400 && (E(o, n, e, u, d), g);
            n += u, C += 1
          );
          if (!_) break;
        }
        s.restore();
      }
    },
    O = (e, t, n, r, i) => {
      let a = parseFloat(e.borderTopLeftRadius) || 0,
        o = parseFloat(e.borderTopWidth) || 0;
      if (a > 0 && o > 0 && e.borderTopStyle !== `none` && `roundRect` in s) {
        ((s.strokeStyle = e.borderTopColor),
          (s.lineWidth = o),
          s.beginPath(),
          s.roundRect(t + o / 2, n + o / 2, r - o, i - o, Math.min(a, i / 2)),
          s.stroke());
        return;
      }
      let c = [
        [`top`, t, n, r, 0],
        [`bottom`, t, n + i, r, 0],
        [`left`, t, n, 0, i],
        [`right`, t + r, n, 0, i],
      ];
      for (let [t, n, r, i, a] of c) {
        let o = parseFloat(e.getPropertyValue(`border-${t}-width`)) || 0,
          c = e.getPropertyValue(`border-${t}-style`);
        if (o <= 0 || c === `none` || c === `hidden`) continue;
        ((s.strokeStyle = e.getPropertyValue(`border-${t}-color`)),
          (s.lineWidth = o),
          s.setLineDash(
            c === `dashed` ? [o * 3, o * 3] : c === `dotted` ? [o, o * 2] : [],
          ));
        let l = (t === `bottom` || t === `right` ? -o : o) / 2;
        (s.beginPath(),
          i > 0
            ? (s.moveTo(n, r + l), s.lineTo(n + i, r + l))
            : (s.moveTo(n + l, r), s.lineTo(n + l, r + a)),
          s.stroke(),
          s.setLineDash([]));
      }
    },
    k = 0,
    A = (e, t, n, r, i, a) => {
      let o = n + (r - (i + a)) / 2 + i;
      if (!k) {
        s.fillText(e, t, o);
        return;
      }
      let c = t;
      for (let t of e) (s.fillText(t, c, o), (c += s.measureText(t).width + k));
    },
    j = new Map(),
    M = (e, t) => {
      let n = j.get(e);
      if (n) return n;
      let r = [],
        i = e,
        a = 0;
      for (; i && i !== document.documentElement;) {
        let n = i === e ? t : getComputedStyle(i);
        if (n.textDecorationLine && n.textDecorationLine !== `none`)
          for (let e of n.textDecorationLine.split(/\s+/))
            (e === `underline` || e === `line-through` || e === `overline`) &&
              r.push({
                kind: e,
                style: n.textDecorationStyle,
                colour: n.textDecorationColor,
                thick: n.textDecorationThickness,
                offset: n.textUnderlineOffset,
                size: parseFloat(n.fontSize) || 16,
                lift: a,
              });
        if (n.display !== `inline` && n.display !== `contents`) break;
        (n.verticalAlign.endsWith(`px`) &&
          (a += parseFloat(n.verticalAlign) || 0),
          (i = i.parentElement));
      }
      return (j.set(e, r), r);
    },
    N = (e, t, r, i, o) => {
      d.selectNodeContents(e);
      for (let e of d.getClientRects()) {
        if (e.width <= 0.5 || e.bottom < a || e.top > a + n) continue;
        let c = e.top + (e.height - (r + i)) / 2 + r;
        for (let n of t) {
          let t = n.size,
            i = c + n.lift,
            a = n.thick.endsWith(`px`)
              ? parseFloat(n.thick)
              : Math.max(1, Math.round(t / 16)),
            l =
              n.kind === `line-through`
                ? i - o / 2
                : n.kind === `overline`
                  ? i - r + a / 2
                  : i +
                    (n.offset.endsWith(`px`)
                      ? parseFloat(n.offset)
                      : Math.max(1, t * 0.09)) +
                    a / 2;
          if (
            ((s.strokeStyle = n.colour),
            (s.lineWidth = a),
            (s.lineCap = `butt`),
            s.beginPath(),
            n.style === `wavy`)
          ) {
            let t = a * 1.5,
              n = Math.max(2.5, a * 2.2),
              r = l + t;
            s.moveTo(e.left, r);
            let i = !0;
            for (let a = e.left; a < e.right; a += n)
              (s.quadraticCurveTo(
                a + n / 2,
                r + (i ? -t * 2 : t * 2),
                a + n,
                r,
              ),
                (i = !i));
            s.save();
            let o = new Path2D();
            (o.rect(e.left, r - t * 3, e.width, t * 6),
              s.clip(o),
              s.stroke(),
              s.restore());
          } else
            (s.setLineDash(
              n.style === `dashed`
                ? [a * 3, a * 3]
                : n.style === `dotted`
                  ? [a, a]
                  : [],
            ),
              s.moveTo(e.left, l),
              s.lineTo(e.right, l),
              s.stroke(),
              n.style === `double` &&
                (s.beginPath(),
                s.moveTo(e.left, l + a * 2),
                s.lineTo(e.right, l + a * 2),
                s.stroke()),
              s.setLineDash([]));
        }
      }
    },
    P = (e) => `${e.fontStyle} ${e.fontWeight} ${e.fontSize} ${e.fontFamily}`,
    F = (e, t, r) => {
      let i = e.data,
        o = M(r, t);
      if (!i.trim() && o.length === 0) return;
      ((s.font = P(t)),
        f &&
          (s.letterSpacing =
            t.letterSpacing === `normal` ? `0px` : t.letterSpacing),
        (k = f ? 0 : parseFloat(t.letterSpacing) || 0),
        (s.fillStyle = t.color),
        (s.textBaseline = `alphabetic`));
      let c = s.measureText(`Hg`),
        l = c.fontBoundingBoxAscent ?? c.actualBoundingBoxAscent,
        u = c.fontBoundingBoxDescent ?? c.actualBoundingBoxDescent;
      if (
        (o.length &&
          N(
            e,
            o,
            l,
            u,
            s.measureText(`x`).actualBoundingBoxAscent ||
              (parseFloat(t.fontSize) || 16) * 0.5,
          ),
        !i.trim())
      )
        return;
      s.fillStyle = t.color;
      let p = t.textTransform === `uppercase`,
        m = (e) => (p ? e.toUpperCase() : e),
        h = t.fontVariantNumeric !== `normal`,
        g = parseFloat(t.letterSpacing) || 0;
      for (let t of i.matchAll(/\S+/g)) {
        let r = t.index,
          o = r + t[0].length;
        if (h && /\d/.test(t[0])) {
          let t = s,
            c = f ? t.letterSpacing : ``;
          f && (t.letterSpacing = `0px`);
          for (let t = r; t < o; t += 1) {
            (d.setStart(e, t), d.setEnd(e, t + 1));
            let r = d.getClientRects()[0];
            if (!r || r.width <= 0 || r.bottom < a || r.top > a + n) continue;
            let o = m(i[t]),
              c = /\d/.test(o) ? (r.width - g - s.measureText(o).width) / 2 : 0;
            s.fillText(o, r.left + c, r.top + (r.height - (l + u)) / 2 + l);
          }
          f && (t.letterSpacing = c);
          continue;
        }
        (d.setStart(e, r), d.setEnd(e, o));
        let c = [...d.getClientRects()].filter((e) => e.width > 0);
        if (c.length === 0 || c[c.length - 1].bottom < a || c[0].top > a + n)
          continue;
        if (c.every((e) => Math.abs(e.top - c[0].top) < 2)) {
          A(m(t[0]), c[0].left, c[0].top, c[0].height, l, u);
          continue;
        }
        let p = r,
          _;
        for (let t = r; t <= o; t += 1) {
          let n;
          (t < o &&
            (d.setStart(e, t), d.setEnd(e, t + 1), (n = d.getClientRects()[0])),
            _ &&
              (!n || Math.abs(n.top - _.top) > 2) &&
              (A(
                m(i.slice(p, t)) + (n ? `-` : ``),
                _.left,
                _.top,
                _.height,
                l,
                u,
              ),
              (p = t),
              (_ = void 0)),
            n && !_ && (_ = n));
        }
      }
    },
    I = (e, t, n) => {
      let r = getComputedStyle(e),
        i = n ? getComputedStyle(n) : null,
        a = (t) => {
          for (
            let n = e;
            n && n.localName !== `symbol` && n.localName !== `svg`;
            n = n.parentElement
          ) {
            let e = n.getAttribute(t);
            if (e !== null) return e;
          }
          return null;
        },
        o = (e, t, n) => {
          if (!i) return t;
          let r = a(e);
          return r === `currentColor` ? i.color : r === null ? (n ?? t) : t;
        },
        c = o(`fill`, r.fill, i?.fill),
        l = o(`stroke`, r.stroke, i?.stroke),
        u = parseFloat(o(`stroke-width`, r.strokeWidth, i?.strokeWidth)) || 0,
        d = parseFloat(r.opacity) || 0;
      if (d <= 0) return;
      (s.save(), (s.globalAlpha *= Math.min(1, d)));
      let f = r.mixBlendMode;
      if (
        ((f === `multiply` || f === `screen`) &&
          (s.globalCompositeOperation = f),
        h(c) &&
          !c.startsWith(`url(`) &&
          ((s.fillStyle = c),
          s.fill(t, r.fillRule === `evenodd` ? `evenodd` : `nonzero`)),
        h(l) && !l.startsWith(`url(`) && u > 0)
      ) {
        ((s.strokeStyle = l),
          (s.lineWidth = u),
          (s.lineCap =
            o(`stroke-linecap`, r.strokeLinecap, i?.strokeLinecap) || `butt`),
          (s.lineJoin =
            o(`stroke-linejoin`, r.strokeLinejoin, i?.strokeLinejoin) ||
            `miter`));
        let n = parseFloat(e.getAttribute(`pathLength`) ?? ``),
          a = n > 0 && `getTotalLength` in e ? e.getTotalLength() / n : 1,
          c =
            r.strokeDasharray === `none`
              ? []
              : _(r.strokeDasharray.replace(/\s+(?=[\d.])/g, `,`)).map(
                  (e) => (parseFloat(e) || 0) * a,
                );
        (c.length &&
          c.some((e) => e > 0) &&
          (s.setLineDash(c),
          (s.lineDashOffset = (parseFloat(r.strokeDashoffset) || 0) * a)),
          s.stroke(t),
          s.setLineDash([]));
      }
      s.restore();
    },
    L = (e, t, n) => {
      for (let r of e.children) {
        let e = r.localName;
        if (C.has(e)) continue;
        let i = getComputedStyle(r);
        if (i.display === `none` || i.visibility === `hidden`) continue;
        s.save();
        let a = r.transform?.baseVal?.consolidate?.();
        if (a) {
          let e = a.matrix;
          s.transform(e.a, e.b, e.c, e.d, e.e, e.f);
        }
        if (e === `g`) L(r, t, n);
        else if (e === `use`) {
          let e = r,
            i =
              e.href?.baseVal ||
              e.getAttribute(`href`) ||
              e.getAttribute(`xlink:href`) ||
              ``,
            a = i.startsWith(`#`) ? document.getElementById(i.slice(1)) : null;
          if (a) {
            s.translate(e.x.baseVal.value, e.y.baseVal.value);
            let r = n ?? e;
            if (a.localName === `symbol`) {
              let n = a,
                i = e.hasAttribute(`width`) ? e.width.baseVal.value : t.w,
                o = e.hasAttribute(`height`) ? e.height.baseVal.value : t.h,
                c = n.viewBox?.baseVal;
              (c &&
                c.width > 0 &&
                c.height > 0 &&
                S(s, c, i, o, n.getAttribute(`preserveAspectRatio`) ?? void 0),
                L(n, { w: i, h: o }, r));
            } else {
              let e = x(a);
              e ? I(a, e, r) : L(a, t, r);
            }
          }
        } else if (e === `svg`) {
          let e = r,
            i = e.width.baseVal.value || t.w,
            a = e.height.baseVal.value || t.h;
          s.translate(e.x.baseVal.value, e.y.baseVal.value);
          let o = e.viewBox.baseVal;
          (o &&
            o.width > 0 &&
            o.height > 0 &&
            S(s, o, i, a, e.getAttribute(`preserveAspectRatio`) ?? void 0),
            L(e, { w: i, h: a }, n));
        } else {
          let e = x(r);
          e && I(r, e, n);
        }
        s.restore();
      }
    },
    R = (e, t, n) => {
      if ((s.save(), s.translate(n.left, n.top), t.overflow !== `visible`)) {
        let e = new Path2D();
        (e.rect(0, 0, n.width, n.height), s.clip(e));
      }
      let r = e.viewBox?.baseVal;
      (r &&
        r.width > 0 &&
        r.height > 0 &&
        S(
          s,
          r,
          n.width,
          n.height,
          e.getAttribute(`preserveAspectRatio`) ?? void 0,
        ),
        L(e, { w: n.width, h: n.height }, null),
        s.restore());
    },
    z = (e, t) => {
      let n = T(
        e.maskImage && e.maskImage !== `none`
          ? e.maskImage
          : (e.webkitMaskImage ?? ``),
      );
      if (!n) return !1;
      let r = e.backgroundColor;
      if (!h(r)) return !0;
      let i = (e.maskSize || e.webkitMaskSize || `auto`).split(/\s+/),
        a = (e.maskPosition || e.webkitMaskPosition || `0px 0px`).split(/\s+/),
        [o, c] = b(e.maskRepeat || e.webkitMaskRepeat),
        l = n.box.width / n.box.height,
        u = i[1] && i[1] !== `auto` ? v(i[1], t.height) : 0,
        d = i[0] && i[0] !== `auto` ? v(i[0], t.width) : 0;
      if (
        (!d && !u && (u = t.height),
        (d ||= u * l),
        (u ||= d / l),
        d <= 0 || u <= 0)
      )
        return !0;
      let f = t.left + v(a[0], t.width - d),
        p = t.top + v(a[1] ?? a[0], t.height - u);
      s.save();
      let m = new Path2D();
      (m.rect(t.left, t.top, t.width, t.height), s.clip(m));
      let g = 0;
      for (
        let e = c ? p - Math.ceil((p - t.top) / u) * u : p;
        e < t.bottom && g < 400;
        e += u
      ) {
        for (
          let i = o ? f - Math.ceil((f - t.left) / d) * d : f;
          i < t.right && g < 400;
          i += d, g += 1
        ) {
          (s.save(), s.translate(i, e), S(s, n.box, d, u, `none`));
          for (let e of n.shapes) {
            let t = x(e);
            if (!t) continue;
            let n = e.getAttribute(`fill`),
              i = e.getAttribute(`stroke`);
            (n !== `none` && ((s.fillStyle = r), s.fill(t)),
              i &&
                i !== `none` &&
                ((s.strokeStyle = r),
                (s.lineWidth =
                  parseFloat(e.getAttribute(`stroke-width`) ?? `1`) || 1),
                (s.lineCap = e.getAttribute(`stroke-linecap`) || `butt`),
                (s.lineJoin = e.getAttribute(`stroke-linejoin`) || `miter`),
                s.stroke(t)));
          }
          if ((s.restore(), !o)) break;
        }
        if (!c) break;
      }
      return (s.restore(), !0);
    },
    B = (e) => {
      let t =
        e.transform === `none` ||
        /^matrix\(1, 0, 0, 1, [^,]+, [^)]+\)$/.test(e.transform);
      if (e.rotate === `none` && e.scale === `none` && t) return null;
      let n = new DOMMatrix();
      if (e.translate && e.translate !== `none`) {
        let [t = `0`, r = `0`] = e.translate.split(/\s+/);
        n.translateSelf(parseFloat(t) || 0, parseFloat(r) || 0);
      }
      if (e.rotate && e.rotate !== `none`) {
        let t = /(-?[\d.]+)(deg|turn|rad)$/.exec(e.rotate);
        if (t && !/^[xy]\s/.test(e.rotate)) {
          let e = parseFloat(t[1]);
          n.rotateSelf(
            t[2] === `turn`
              ? e * 360
              : t[2] === `rad`
                ? (e * 180) / Math.PI
                : e,
          );
        }
      }
      if (e.scale && e.scale !== `none`) {
        let [t = `1`, r = t] = e.scale.split(/\s+/);
        n.scaleSelf(parseFloat(t) || 1, parseFloat(r) || 1);
      }
      if (e.transform !== `none`)
        try {
          n.multiplySelf(new DOMMatrix(e.transform));
        } catch {
          return null;
        }
      if (n.isIdentity) return null;
      let [r = `0`, i = `0`] = e.transformOrigin.split(/\s+/);
      return { matrix: n, ox: parseFloat(r) || 0, oy: parseFloat(i) || 0 };
    },
    V = (e) => {
      if (
        e.classList.contains(`visually-hidden`) ||
        e.classList.contains(`leads`) ||
        (e instanceof SVGElement && !(e instanceof SVGSVGElement))
      )
        return;
      let t = getComputedStyle(e);
      if (
        t.display === `none` ||
        (t.visibility === `hidden` && !e.closest(`[data-unprinted]`))
      )
        return;
      let n =
        e instanceof HTMLElement || e instanceof SVGSVGElement ? B(t) : null;
      if (!n) {
        H(e, t);
        return;
      }
      if (e instanceof SVGSVGElement) {
        let r = e.getBoundingClientRect(),
          i = parseFloat(t.width),
          a = parseFloat(t.height);
        if (!(i > 0 && a > 0) || !p(r.top - a, r.bottom + a)) return;
        let o = n.matrix,
          c = i / 2 - n.ox,
          l = a / 2 - n.oy,
          u = (r.left + r.right) / 2 - n.ox - (o.a * c + o.c * l + o.e),
          d = (r.top + r.bottom) / 2 - n.oy - (o.b * c + o.d * l + o.f);
        (s.save(),
          s.translate(u + n.ox, d + n.oy),
          s.transform(o.a, o.b, o.c, o.d, o.e, o.f),
          s.translate(-(u + n.ox), -(d + n.oy)),
          R(e, t, new DOMRect(u, d, i, a)),
          s.restore());
        return;
      }
      let r = e.getAttribute(`style`);
      e.setAttribute(
        `style`,
        (r ?? ``) +
          `;transition:none!important;transform:none!important;rotate:none!important;scale:none!important;translate:none!important`,
      );
      let i =
        t.rotate === `none` && t.scale === `none` && t.transform === `none`;
      if (i) {
        let t = e.getBoundingClientRect(),
          r = t.left + n.ox,
          i = t.top + n.oy;
        (s.save(),
          s.translate(r, i),
          s.transform(
            n.matrix.a,
            n.matrix.b,
            n.matrix.c,
            n.matrix.d,
            n.matrix.e,
            n.matrix.f,
          ),
          s.translate(-r, -i));
      }
      try {
        i && H(e, t);
      } finally {
        (i && s.restore(),
          e.setAttribute(`style`, (r ?? ``) + `;transition:none!important`),
          getComputedStyle(e).transform,
          r === null ? e.removeAttribute(`style`) : e.setAttribute(`style`, r));
      }
      i || H(e, t);
    },
    H = (e, r) => {
      let i = e.getBoundingClientRect();
      if (e instanceof SVGSVGElement) {
        i.width > 0 && i.height > 0 && p(i.top, i.bottom) && R(e, r, i);
        return;
      }
      let o = e.parentElement;
      if (o?.classList.contains(`lead__bar`)) {
        let e = o.getBoundingClientRect(),
          t =
            (parseFloat(/([\d.]+)%\)$/.exec(r.clipPath)?.[1] ?? `0`) || 0) /
            100,
          n = Math.max(e.left, i.left + i.width * t),
          a = Math.min(e.right, i.right);
        a > n &&
          i.height > 0 &&
          ((s.fillStyle = r.backgroundColor),
          s.fillRect(n, i.top, a - n, i.height));
        return;
      }
      if (
        r.clipPath === `inset(50%)` ||
        (r.overflow === `hidden` && i.width <= 1 && i.height <= 1) ||
        (i.top > a + n && r.display !== `contents`)
      )
        return;
      if (i.width > 0 && i.height > 0) {
        (w(r, i, !1),
          (((r.maskImage && r.maskImage !== `none`) ||
            (r.webkitMaskImage ?? `none`) !== `none`) &&
            z(r, i)) ||
            (h(r.backgroundColor) &&
              ((s.fillStyle = r.backgroundColor),
              s.fillRect(i.left, i.top, i.width, i.height)),
            e.classList.contains(`patch`) ? te(r, i) : D(r, i)),
          w(r, i, !0));
        let t = /^(.+?) 0px 0px 0px ([\d.]+)px$/.exec(r.boxShadow);
        t &&
          `roundRect` in s &&
          ((s.strokeStyle = t[1]),
          (s.lineWidth = parseFloat(t[2])),
          s.beginPath(),
          s.roundRect(
            i.left - s.lineWidth / 2,
            i.top - s.lineWidth / 2,
            i.width + s.lineWidth,
            i.height + s.lineWidth,
            Math.min(
              parseFloat(r.borderTopLeftRadius) || 0,
              i.height / 2 + s.lineWidth,
            ),
          ),
          s.stroke());
        for (let t of e.classList.contains(`inking`)
          ? []
          : [`::before`, `::after`]) {
          let n = getComputedStyle(e, t);
          if (
            n.content === `none` ||
            n.content === `normal` ||
            n.visibility === `hidden` ||
            parseFloat(n.opacity) === 0 ||
            n.transform !== `none` ||
            n.scale !== `none` ||
            n.rotate !== `none`
          )
            continue;
          if (n.position !== `absolute`) {
            t === `::before` && K(e, r, n, i);
            continue;
          }
          let a = parseFloat(n.width),
            o = parseFloat(n.height),
            c = parseFloat(n.left),
            l = parseFloat(n.top);
          if (![a, o, c, l].every(Number.isFinite)) continue;
          let u =
              n.boxSizing === `border-box`
                ? [0, 0]
                : [
                    (parseFloat(n.paddingLeft) || 0) +
                      (parseFloat(n.paddingRight) || 0) +
                      (parseFloat(n.borderLeftWidth) || 0) +
                      (parseFloat(n.borderRightWidth) || 0),
                    (parseFloat(n.paddingTop) || 0) +
                      (parseFloat(n.paddingBottom) || 0) +
                      (parseFloat(n.borderTopWidth) || 0) +
                      (parseFloat(n.borderBottomWidth) || 0),
                  ],
            d = i.left + e.clientLeft + c,
            f = i.top + e.clientTop + l,
            p = a + u[0],
            m = o + u[1];
          (h(n.backgroundColor) &&
            ((s.fillStyle = n.backgroundColor), s.fillRect(d, f, p, m)),
            O(n, d, f, p, m));
        }
        let n = getComputedStyle(e, `::after`);
        if (
          r.display === `flex` &&
          n.content !== `none` &&
          n.borderBottomStyle === `dotted` &&
          e.children.length >= 2
        ) {
          let t = e.children[0],
            i = t.getClientRects()[0],
            a = e.children[e.children.length - 1].getClientRects()[0],
            o = parseFloat(n.borderBottomWidth) || 1,
            c = parseFloat(r.columnGap) || 0;
          if (i && a && a.left - i.right > c * 2 + o) {
            let e = getComputedStyle(t);
            s.font = P(e);
            let r = s.measureText(`Hg`),
              l = r.fontBoundingBoxAscent ?? r.actualBoundingBoxAscent,
              u = r.fontBoundingBoxDescent ?? r.actualBoundingBoxDescent,
              d = parseFloat(n.translate.split(` `)[1] ?? ``) || 0,
              f = i.top + (i.height - (l + u)) / 2 + l + d - o / 2;
            ((s.strokeStyle = n.borderBottomColor),
              (s.lineWidth = o),
              s.setLineDash([o, o]),
              s.beginPath(),
              s.moveTo(i.right + c, f),
              s.lineTo(a.left - c, f),
              s.stroke(),
              s.setLineDash([]));
          }
        }
        let a = parseFloat(r.outlineWidth) || 0;
        if (a > 0 && r.outlineStyle !== `none` && r.outlineStyle !== `auto`) {
          let e = (parseFloat(r.outlineOffset) || 0) + a / 2;
          ((s.strokeStyle = r.outlineColor),
            (s.lineWidth = a),
            s.strokeRect(
              i.left - e,
              i.top - e,
              i.width + e * 2,
              i.height + e * 2,
            ));
        }
        if (
          (O(r, i.left, i.top, i.width, i.height),
          e instanceof HTMLCanvasElement && e.width > 0 && e.height > 0)
        ) {
          try {
            s.drawImage(e, i.left, i.top, i.width, i.height);
          } catch {}
          return;
        }
      }
      let c = e.classList.contains(`masthead__half`);
      if (c) {
        let n = (parseFloat(r.getPropertyValue(`--mast-crease`)) || 50) / 100,
          a = i.top + i.height * n;
        (s.save(),
          s.beginPath(),
          e.classList.contains(`masthead__half--top`)
            ? s.rect(0, i.top - i.height, t, a - (i.top - i.height))
            : s.rect(0, a, t, i.height * 2),
          s.clip());
      }
      for (let t of e.childNodes)
        t instanceof Element ? V(t) : t instanceof Text && F(t, r, e);
      c && s.restore();
    },
    U = null,
    W = new Map(),
    ee = (e, t, n, r) => {
      let a = `${e}|${t}|${n}|${r}`,
        o = W.get(a);
      if (o) return o;
      ((o = document.createElement(`canvas`)),
        (o.width = Math.max(1, Math.round(t * i))),
        (o.height = Math.max(1, Math.round(n * i))));
      let s = o.getContext(`2d`);
      return (
        s.scale(o.width / t, o.height / n),
        (s.fillStyle = e),
        s.beginPath(),
        s.arc(t / 2, n / 2, r, 0, y),
        s.fill(),
        W.set(a, o),
        o
      );
    },
    G = new Map(),
    te = (e, t) => {
      let n = !e.backgroundImage.includes(`radial-gradient`),
        r = [2, 1, 0]
          .map((t) => ({
            index: t,
            colour: e.getPropertyValue(`--p${t + 1}`).trim(),
          }))
          .filter((e) => e.colour && h(e.colour));
      if (r.length === 0) return;
      let a = r.length === 1,
        o = Math.ceil(t.width * i),
        c = Math.ceil(t.height * i);
      if (o <= 0 || c <= 0) return;
      let l = s;
      if (!a) {
        if (
          ((U ??= document.createElement(`canvas`)),
          (U.width < o || U.height < c) &&
            ((U.width = Math.max(U.width, o)),
            (U.height = Math.max(U.height, c))),
          (l = U.getContext(`2d`)),
          !l)
        )
          return;
        (l.setTransform(1, 0, 0, 1, 0, 0),
          (l.globalCompositeOperation = `source-over`),
          l.clearRect(0, 0, o, c),
          l.setTransform(i, 0, 0, i, -t.left * i, -t.top * i),
          (l.globalCompositeOperation =
            e.getPropertyValue(`--overprint`).trim() === `screen`
              ? `screen`
              : `multiply`));
      }
      let u = n ? [] : _(e.backgroundPosition),
        d = n ? [] : _(e.backgroundSize),
        f = (parseFloat(e.getPropertyValue(`--r`)) || 1.25) + 0.2;
      for (let { index: e, colour: i } of r) {
        if (n) {
          ((l.fillStyle = i), l.fillRect(t.left, t.top, t.width, t.height));
          continue;
        }
        let [r = `0px`, a = `0px`] = (u[e] ?? `0px 0px`).split(/\s+/),
          [o = `4px`, s = o] = (d[e] ?? `4px 4px`).split(/\s+/),
          c = v(o, t.width, 4) || 4,
          p = v(s, t.height, 4) || 4,
          m = ee(i, c, p, f);
        G.has(m) || G.set(m, l.createPattern(m, `repeat`));
        let h = G.get(m);
        h &&
          (h.setTransform(
            new DOMMatrix()
              .translate(t.left + v(r, t.width - c), t.top + v(a, t.height - p))
              .scale(c / m.width, p / m.height),
          ),
          (l.fillStyle = h),
          l.fillRect(t.left, t.top, t.width, t.height));
      }
      a || s.drawImage(U, 0, 0, o, c, t.left, t.top, o / i, c / i);
    },
    K = (e, t, n, r) => {
      let i = /^"(.*)"$/s.exec(n.content)?.[1];
      if (!i?.trim() || e.children.length > 0 || (e.textContent ?? ``).trim())
        return;
      ((s.font = P(n)),
        f &&
          (s.letterSpacing =
            n.letterSpacing === `normal` ? `0px` : n.letterSpacing),
        (s.fillStyle = n.color),
        (s.textBaseline = `alphabetic`));
      let a = s.measureText(`Hg`),
        o = a.fontBoundingBoxAscent ?? a.actualBoundingBoxAscent,
        c = a.fontBoundingBoxDescent ?? a.actualBoundingBoxDescent,
        l = r.left + e.clientLeft + (parseFloat(t.paddingLeft) || 0),
        u = r.top + e.clientTop + (parseFloat(t.paddingTop) || 0),
        d =
          e.clientHeight -
          (parseFloat(t.paddingTop) || 0) -
          (parseFloat(t.paddingBottom) || 0),
        p = /flex|grid/.test(t.display) && t.alignItems === `center`,
        m = parseFloat(n.lineHeight) || (o + c) * 1.2,
        h = p ? u + (d - m) / 2 : u;
      s.fillText(
        n.textTransform === `uppercase` ? i.toUpperCase() : i,
        l,
        h + (m - (o + c)) / 2 + o,
      );
    };
  return (
    s.save(),
    s.translate(0, -a),
    e.forEach(V),
    s.restore(),
    g(U, ...W.values()),
    r <= 0
      ? { canvas: o, period: n }
      : ((s.fillStyle = l),
        s.fillRect(0, n, t, r),
        (s.strokeStyle = u),
        (s.lineWidth = 1),
        s.setLineDash([6, 6]),
        s.beginPath(),
        s.moveTo(0, n + r / 2),
        s.lineTo(t, n + r / 2),
        s.stroke(),
        s.setLineDash([]),
        { canvas: o, period: n + r })
  );
}
var D = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aWeb;
uniform mat4 uView;
out vec3 vNormal;
out vec2 vWeb;
out vec3 vPlace;
void main() {
  vNormal = aNormal;
  vWeb = aWeb;
  vPlace = aPosition;
  gl_Position = uView * vec4(aPosition, 1.0);
}`,
  O = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vWeb;
in vec3 vPlace;
uniform sampler2D uPlate;
uniform int uKind;        // 0 paper, 1 roller, 2 frame, 3 floor
uniform float uCopies;    // how many pages the plate carries, one above another
uniform float uOffset;    // where the web is, in copies
uniform float uOld;       // with two pages on the plate: the copy, counted down the web, that is the old page
uniform float uSmear;     // how far the paper moves in one exposure, in copies
uniform float uSoft;      // how much each reading of the plate is softened, in mip levels
uniform float uInk;       // 0 before the plate is ready, 1 when it prints at full strength
uniform float uFlat;      // 0 beside the press, 1 facing the paper
uniform float uDepth;     // where the machine fades into the room
uniform float uReach;     // the distance that counts as far, for focus
uniform float uSpin;      // how far the rollers have turned
uniform float uLoose;     // 1 for a copy cut from the web, whose back may be seen: it is bare paper
uniform vec3 uPaper;
uniform vec3 uRoom;
uniform vec3 uEye;
uniform vec3 uLamp;       // the pool of light over the machine: x, z, and its radius
out vec4 colour;

const vec3 LIGHT = normalize(vec3(0.3, 0.8, 0.52));

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(uEye - vPlace);
  float away = smoothstep(uDepth * 0.5, uDepth, -vPlace.z) * (1.0 - uFlat);
  vec2 fromLamp = (vPlace.xz - uLamp.xy) / uLamp.z;
  float pool = mix(0.2 + 0.8 * exp(-dot(fromLamp, fromLamp)), 1.0, uFlat);
  vec3 shade;

  if (uKind == 0) {
    // Sixteen readings along the web, spread over the distance it moved in one exposure.
    // A little noise hides the steps between them.
    float jitter = grain(gl_FragCoord.xy) - 0.5;
    vec3 sum = vec3(0.0);
    for (int tap = 0; tap < 16; tap++) {
      float along = (float(tap) + 0.5 + jitter) / 16.0 - 0.5;
      float copy = vWeb.y + uOffset + along * uSmear;
      // One page: it repeats down the web. Two: every copy is the new page, in the upper half of
      // the plate, but for the one being left, which is in the lower half. More than two: the whole
      // paper, a page to a copy, in order up the web, so the next page is the next one to come down.
      float down = uCopies < 1.5 ? copy
        : uCopies > 2.5 ? (mod(-floor(copy), uCopies) + fract(copy)) / uCopies
        : (floor(copy) == uOld ? 0.5 + fract(copy) * 0.5 : fract(copy) * 0.5);
      sum += texture(uPlate, vec2(vWeb.x, down), uSoft).rgb;
    }
    vec3 printed = mix(uPaper, sum / 16.0, uInk);
    // The back of a loose sheet has nothing printed on it. It is lit from its own side, and is
    // in the shade of the sheet.
    if (uLoose > 0.5 && dot(normal, toEye) < 0.0) {
      printed = uPaper * 0.7;
      normal = -normal;
    }
    float lit = 0.34 + 0.66 * clamp(dot(normal, LIGHT), 0.0, 1.0);
    float sheen = pow(clamp(dot(normal, normalize(LIGHT + toEye)), 0.0, 1.0), 36.0) * 0.16;
    shade = printed * mix(lit * pool, 1.0, uFlat) + sheen * pool * (1.0 - uFlat);
  } else if (uKind == 1) {
    // Polished steel. It shows the room: two long lamps overhead, the dark, and the pale paper.
    vec3 seen = reflect(-toEye, normal);
    float lamps = smoothstep(0.5, 0.82, seen.y) * (0.55 + 0.45 * smoothstep(0.25, -0.25, abs(seen.x) - 0.45));
    lamps += 0.3 * smoothstep(0.07, 0.0, abs(seen.y - 0.28));
    float below = smoothstep(0.15, -0.7, seen.y) * 0.2;
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 3.0);
    float brushed = (grain(vec2(floor(vPlace.x * 0.8), 7.0)) - 0.5) * 0.045;
    // One faint seam along each roller shows that it is turning.
    float round = fract(atan(normal.y, normal.z) / 6.2831853 + uSpin);
    float seam = smoothstep(0.012, 0.0, abs(round - 0.5)) * 0.1 * (1.0 - abs(normal.x));
    shade = vec3(0.04, 0.04, 0.043) + lamps * vec3(1.0, 0.95, 0.88) * 0.9 + below * uPaper + edge * 0.1 + brushed - seam;
    shade *= 0.35 + 0.65 * pool;
  } else if (uKind == 2) {
    float lit = 0.55 + 0.45 * clamp(dot(normal, LIGHT), 0.0, 1.0);
    shade = vec3(0.085, 0.08, 0.076) * lit * (0.7 + 0.6 * vWeb.y) * (0.3 + 0.7 * pool);
  } else {
    // The floor: dark, with the lamp's pool on it.
    shade = uRoom * 1.3 + vec3(0.07, 0.062, 0.052) * exp(-dot(fromLamp, fromLamp) * 0.7);
    away = max(away, smoothstep(uDepth * 0.6, uDepth * 1.4, length(vPlace.xz)) * (1.0 - uFlat));
  }
  // The alpha carries how far away this is, for the camera's focus.
  colour = vec4(mix(shade, uRoom, away), clamp(length(uEye - vPlace) / uReach, 0.0, 1.0));
}`,
  k = `#version 300 es
in vec2 aCorner;
void main() {
  gl_Position = vec4(aCorner, 0.0, 1.0);
}`,
  A = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uSize;
uniform float uFocus;     // the distance in focus, as the scene's alpha measures it
uniform float uAperture;  // how quickly things leave focus, in pixels
uniform float uFlat;
uniform float uTime;
out vec4 colour;

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  vec4 sharp = texelFetch(uScene, here, 0);
  if (uFlat >= 1.0) {
    colour = vec4(sharp.rgb, 1.0);
    return;
  }
  float look = 1.0 - uFlat;
  float blur = min(abs(sharp.a - uFocus) * uAperture, 18.0) * look;
  vec3 sum = sharp.rgb;
  float count = 1.0;
  if (blur > 0.6) {
    // Twenty readings on a spiral: the disc a lens makes of a point that is out of focus.
    float turn = grain(gl_FragCoord.xy) * 6.2831853;
    for (int tap = 1; tap <= 20; tap++) {
      float radius = sqrt(float(tap) / 20.0) * blur;
      float angle = float(tap) * 2.3999632 + turn;
      sum += texture(uScene, (gl_FragCoord.xy + radius * vec2(cos(angle), sin(angle))) / uSize).rgb;
      count += 1.0;
    }
  }
  vec3 seen = sum / count;
  // The look of film: corners fall away, the blacks are a little cold and the lights a little warm, and there is grain.
  vec2 centre = gl_FragCoord.xy / uSize - 0.5;
  float corner = 1.0 - smoothstep(0.35, 0.95, length(centre * vec2(1.0, 0.85))) * 0.75 * look;
  vec3 graded = mix(seen, seen * seen * (3.0 - 2.0 * seen), 0.35 * look);
  graded *= mix(vec3(1.0), mix(vec3(0.92, 0.98, 1.06), vec3(1.05, 1.0, 0.93), dot(seen, vec3(0.333))), look);
  graded += (grain(gl_FragCoord.xy + uTime) - 0.5) * 0.05 * look;
  colour = vec4(graded * corner, 1.0);
}`,
  j = (e, t) => [e[0] - t[0], e[1] - t[1], e[2] - t[2]],
  M = (e, t) => [
    e[1] * t[2] - e[2] * t[1],
    e[2] * t[0] - e[0] * t[2],
    e[0] * t[1] - e[1] * t[0],
  ],
  N = (e) => {
    let t = Math.hypot(e[0], e[1], e[2]) || 1;
    return [e[0] / t, e[1] / t, e[2] / t];
  },
  P = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
function F(e, t, n, r, i, a, o) {
  let s = N(j(e, t)),
    c = N(M([0, 1, 0], s)),
    l = M(s, c),
    u = [
      c[0] * Math.cos(n) + l[0] * Math.sin(n),
      c[1] * Math.cos(n) + l[1] * Math.sin(n),
      c[2] * Math.cos(n) + l[2] * Math.sin(n),
    ],
    d = M(s, u),
    f = 1 / Math.tan(r / 2),
    p = (o + a) / (a - o),
    m = (2 * o * a) / (a - o),
    h = [
      u[0],
      d[0],
      s[0],
      u[1],
      d[1],
      s[1],
      u[2],
      d[2],
      s[2],
      -P(u, e),
      -P(d, e),
      -P(s, e),
    ],
    g = new Float32Array(16);
  for (let e = 0; e < 4; e += 1) {
    let t = h[e * 3],
      n = h[e * 3 + 1],
      r = h[e * 3 + 2];
    ((g[e * 4] = (f / i) * t),
      (g[e * 4 + 1] = f * n),
      (g[e * 4 + 2] = p * r + (e === 3 ? m : 0)),
      (g[e * 4 + 3] = -r));
  }
  return g;
}
var I = (e, t) =>
  F(
    t.eye,
    t.target,
    t.roll,
    t.fov,
    e.width / e.height,
    e.facing * 0.02,
    e.facing * 14,
  );
function L(e, t, n, r, i = 0) {
  let a = t * 0.2,
    o = Math.max(34, t * 0.075),
    s = Math.min(t, e * 1.3),
    c = s * 4,
    l = s * 2.5,
    u = -n / 2 - a,
    d = n / 2 + a,
    f = d + o,
    p = [],
    m = [],
    h = (e, t, n, r, i, a, o, s) => p.push(e, t, n, r, i, a, o, s),
    g = 0,
    _ = (e) => {
      (m.push({ kind: e, first: g, count: p.length / 8 - g }),
        (g = p.length / 8));
    },
    v = [],
    y = (o * Math.PI) / 2,
    b = -a / r,
    x = b - (y + l - o * 2) / r,
    S = s * 4;
  v.push({ y: f + o + S, z: -l, ny: 0, nz: 1, along: x - (y + S) / r });
  for (let e = 0; e <= 16; e += 1) {
    let t = Math.PI + (Math.PI / 2) * (e / 16);
    v.push({
      y: f + o + o * Math.sin(t),
      z: -l + o + o * Math.cos(t),
      ny: -Math.sin(t),
      nz: -Math.cos(t),
      along: x - (y * (1 - e / 16)) / r,
    });
  }
  for (let e = 0; e <= 16; e += 1) {
    let t = (Math.PI / 2) * (1 - e / 16);
    v.push({
      y: d + o * Math.sin(t),
      z: -o + o * Math.cos(t),
      ny: Math.sin(t),
      nz: Math.cos(t),
      along: b - (y * (1 - e / 16)) / r,
    });
  }
  let C = (n + a) / r,
    w = u,
    T,
    E = 0;
  if (i > 0) {
    E = i * r - n - a * 2 - y * 2;
    let e = E + o * 2;
    for (let e = 0; e <= 16; e += 1) {
      let t = (Math.PI / 2) * (e / 16);
      v.push({
        y: u - o * Math.sin(t),
        z: o - o * Math.cos(t),
        ny: Math.sin(t),
        nz: Math.cos(t),
        along: C + ((e / 16) * y) / r,
      });
    }
    for (let e = 0; e <= 16; e += 1) {
      let t = (Math.PI / 2) * (1 - e / 16);
      v.push({
        y: u - o * 2 + o * Math.sin(t),
        z: o + E + o * Math.cos(t),
        ny: Math.sin(t),
        nz: Math.cos(t),
        along: C + (y + E + (e / 16) * y) / r,
      });
    }
    w = u - o * 2 - a * 2 - n;
    let s = C + (y * 2 + E + a * 2 + n) / r;
    for (let t = 0; t <= 16; t += 1) {
      let n = (t / 16) * -(Math.PI / 2);
      v.push({
        y: w + o * Math.sin(n),
        z: e - o + o * Math.cos(n),
        ny: Math.sin(n),
        nz: Math.cos(n),
        along: s + ((t / 16) * y) / r,
      });
    }
    (v.push({
      y: w - o,
      z: e - t * 1.2,
      ny: -1,
      nz: 0,
      along: s + (y + t * 1.2 - o) / r,
    }),
      (T = { y: u - o * 2 - a - n / 2, z: e, copies: i }));
  } else {
    for (let e = 0; e <= 16; e += 1) {
      let t = (e / 16) * -(Math.PI / 2);
      v.push({
        y: u + o * Math.sin(t),
        z: -o + o * Math.cos(t),
        ny: Math.sin(t),
        nz: Math.cos(t),
        along: C + ((e / 16) * y) / r,
      });
    }
    v.push({
      y: u - o,
      z: -t * 1.2,
      ny: -1,
      nz: 0,
      along: C + (y + t * 1.2 - o) / r,
    });
  }
  for (let t of v)
    (h(-e / 2, t.y, t.z, 0, t.ny, t.nz, 0, t.along),
      h(e / 2, t.y, t.z, 0, t.ny, t.nz, 1, t.along));
  _(0);
  let D = e / 2 + Math.max(40, e * 0.09),
    O = (e, t, n) => {
      for (let r = 0; r <= 40; r += 1) {
        let i = (r / 40) * Math.PI * 2,
          a = Math.sin(i),
          o = Math.cos(i);
        (h(-D, e + n * a, t + n * o, 0, a, o, 0, 0),
          h(D, e + n * a, t + n * o, 0, a, o, 1, 0));
      }
      _(1);
      for (let r of [-1, 1]) {
        for (let i = 0; i <= 20; i += 1)
          for (let a of [i, 40 - i]) {
            let i = (a / 40) * Math.PI * 2;
            h(r * D, e + n * Math.sin(i), t + n * Math.cos(i), r, 0, 0, 0, 0);
          }
        _(1);
      }
    };
  (O(d, -o, o - 1.5),
    T
      ? (O(u, o, o - 1.5),
        O(u - o * 2, o + E, o - 1.5),
        O(w, T.z - o, o - 1.5),
        O(u - o * 2.62, o + E * 0.5, o * 0.6))
      : O(u, -o, o - 1.5),
    O(f + o, -l + o, o - 1.5),
    O(f - o * 0.62, -l * 0.36, o * 0.6),
    O(f - o * 0.62, -l * 0.68, o * 0.6));
  let k = (e, t, n, r, i = 2) => {
      (e.forEach(([e, i, a], o) => h(e, i, a, t, n, r, o < 2 ? 0 : 1, o % 2)),
        _(i));
    },
    A = Math.max(60, e * 0.12),
    j = w - o * 3;
  for (let e of [-1, 1]) {
    let t = e * D,
      n = e * (D + A),
      r = f + o + S;
    (T &&
      k(
        [
          [t, j, T.z - o * 0.2],
          [t, u - o * 1.3, T.z - o * 0.2],
          [t, j, -o * 0.2],
          [t, u - o * 1.3, -o * 0.2],
        ],
        -e,
        0,
        0,
      ),
      k(
        [
          [t, j, -o * 0.2],
          [t, f - o * 0.3, -o * 0.2],
          [t, j, -c],
          [t, f - o * 0.3, -c],
        ],
        -e,
        0,
        0,
      ),
      k(
        [
          [t, j, -l + o * 2.4],
          [t, r, -l + o * 2.4],
          [n, j, -l + o * 2.4],
          [n, r, -l + o * 2.4],
        ],
        0,
        0,
        1,
      ),
      k(
        [
          [t, j, -l + o * 2.4],
          [t, r, -l + o * 2.4],
          [t, j, -l - o * 2],
          [t, r, -l - o * 2],
        ],
        -e,
        0,
        0,
      ));
  }
  let M = c * 3;
  return (
    k(
      [
        [-M, j, M],
        [M, j, M],
        [-M, j, -M],
        [M, j, -M],
      ],
      0,
      1,
      0,
      3,
    ),
    {
      data: new Float32Array(p),
      parts: m,
      depth: c,
      over: a,
      dims: { unit: s, deck: f, far: l, radius: o, second: T },
    }
  );
}
function R(e) {
  let t = document.createElement(`canvas`).getContext(`2d`);
  ((t.fillStyle = e), t.fillRect(0, 0, 1, 1));
  let [n, r, i] = t.getImageData(0, 0, 1, 1).data;
  return [n / 255, r / 255, i / 255];
}
var z = 24;
function B(e = !1, t, n = 0) {
  let r = document.createElement(`canvas`),
    i = r.getContext(`webgl2`, {
      antialias: !1,
      alpha: !1,
      powerPreference: `high-performance`,
    });
  if (!i) return null;
  let a = window.innerWidth,
    o = t ?? window.innerHeight,
    s = Math.min(2, window.devicePixelRatio || 1),
    c = e ? o * 2 : o,
    l = c + 40;
  ((r.className = `press`),
    r.setAttribute(`aria-hidden`, `true`),
    (r.width = Math.round(a * s)),
    (r.height = Math.round(o * s)),
    (r.style.width = `${a}px`),
    (r.style.height = `${o}px`));
  let u = (e, t) => {
      let n = i.createProgram();
      for (let [r, a] of [
        [i.VERTEX_SHADER, e],
        [i.FRAGMENT_SHADER, t],
      ]) {
        let e = i.createShader(r);
        (i.shaderSource(e, a), i.compileShader(e), i.attachShader(n, e));
      }
      if ((i.linkProgram(n), !i.getProgramParameter(n, i.LINK_STATUS)))
        return (
          console.warn(`The press could not be built.`, i.getProgramInfoLog(n)),
          null
        );
      let r = new Map();
      return {
        program: n,
        at(e) {
          return (
            r.has(e) || r.set(e, i.getUniformLocation(n, e)),
            r.get(e) ?? null
          );
        },
      };
    },
    d = u(D, O),
    f = u(k, A);
  if (!d || !f) return null;
  let p = L(a, o, c, l, n),
    m = i.createVertexArray();
  (i.bindVertexArray(m),
    i.bindBuffer(i.ARRAY_BUFFER, i.createBuffer()),
    i.bufferData(i.ARRAY_BUFFER, p.data, i.STATIC_DRAW));
  let h = (e, t, n) => {
    let r = i.getAttribLocation(d.program, e);
    r < 0 ||
      (i.enableVertexAttribArray(r),
      i.vertexAttribPointer(r, t, i.FLOAT, !1, 32, n));
  };
  (h(`aPosition`, 3, 0), h(`aNormal`, 3, 12), h(`aWeb`, 2, 24));
  let g = new Float32Array(496),
    _ = i.createVertexArray();
  i.bindVertexArray(_);
  let v = i.createBuffer();
  (i.bindBuffer(i.ARRAY_BUFFER, v),
    i.bufferData(i.ARRAY_BUFFER, g.byteLength, i.DYNAMIC_DRAW),
    h(`aPosition`, 3, 0),
    h(`aNormal`, 3, 12),
    h(`aWeb`, 2, 24));
  let y = (e, t) => {
      let n = 0,
        r = (e, t, r, i, a, o, s) => {
          (g.set([e, t, r, 0, i, a, o, s / l], n), (n += 8));
        },
        o = c / 2,
        s = (e, t, n, i) => {
          (r(-a / 2, e, 0, 0, 1, 0, n),
            r(a / 2, e, 0, 0, 1, 1, n),
            r(-a / 2, t, 0, 0, 1, 0, i),
            r(a / 2, t, 0, 0, 1, 1, i));
        };
      (s(o, 0, 0, o),
        s(o + p.over, o + p.over * e, -p.over, -p.over * e),
        s(-o - 40 - p.over * e, -o - p.over, c + 40 + p.over * e, c + p.over));
      let u = 0,
        d = 0,
        f = o / z;
      for (let e = 0; e <= z; e += 1) {
        let n = e / z,
          i = t * (0.9 + 0.2 * n);
        if (e > 0) {
          let e = t * (0.9 + 0.2 * (n - 0.5 / z));
          ((u -= f * Math.cos(e)), (d -= f * Math.sin(e)));
        }
        (r(-a / 2, u, d, -Math.sin(i), Math.cos(i), 0, o + o * n),
          r(a / 2, u, d, -Math.sin(i), Math.cos(i), 1, o + o * n));
      }
      (i.bindBuffer(i.ARRAY_BUFFER, v), i.bufferSubData(i.ARRAY_BUFFER, 0, g));
    },
    b = i.createVertexArray();
  (i.bindVertexArray(b),
    i.bindBuffer(i.ARRAY_BUFFER, i.createBuffer()),
    i.bufferData(
      i.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      i.STATIC_DRAW,
    ));
  let x = i.getAttribLocation(f.program, `aCorner`);
  (i.enableVertexAttribArray(x),
    i.vertexAttribPointer(x, 2, i.FLOAT, !1, 0, 0));
  let S = i.createTexture();
  (i.activeTexture(i.TEXTURE1),
    i.bindTexture(i.TEXTURE_2D, S),
    i.texImage2D(
      i.TEXTURE_2D,
      0,
      i.RGBA,
      r.width,
      r.height,
      0,
      i.RGBA,
      i.UNSIGNED_BYTE,
      null,
    ),
    i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MIN_FILTER, i.LINEAR),
    i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MAG_FILTER, i.LINEAR),
    i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE),
    i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE));
  let C = i.createRenderbuffer();
  (i.bindRenderbuffer(i.RENDERBUFFER, C),
    i.renderbufferStorage(
      i.RENDERBUFFER,
      i.DEPTH_COMPONENT24,
      r.width,
      r.height,
    ));
  let w = i.createFramebuffer();
  if (
    (i.bindFramebuffer(i.FRAMEBUFFER, w),
    i.framebufferTexture2D(
      i.FRAMEBUFFER,
      i.COLOR_ATTACHMENT0,
      i.TEXTURE_2D,
      S,
      0,
    ),
    i.framebufferRenderbuffer(
      i.FRAMEBUFFER,
      i.DEPTH_ATTACHMENT,
      i.RENDERBUFFER,
      C,
    ),
    i.checkFramebufferStatus(i.FRAMEBUFFER) !== i.FRAMEBUFFER_COMPLETE)
  )
    return null;
  let T = R(
      getComputedStyle(document.documentElement)
        .getPropertyValue(`--paper`)
        .trim() || `#eeeae3`,
    ),
    E = [0.05, 0.047, 0.045],
    M = (30 * Math.PI) / 180,
    N = o / 2 / Math.tan(M / 2),
    P = N * 5,
    F = i.createTexture();
  (i.activeTexture(i.TEXTURE0),
    i.bindTexture(i.TEXTURE_2D, F),
    i.texImage2D(
      i.TEXTURE_2D,
      0,
      i.RGBA,
      1,
      1,
      0,
      i.RGBA,
      i.UNSIGNED_BYTE,
      new Uint8Array([...T.map((e) => Math.round(e * 255)), 255]),
    ));
  let B = 1,
    V = 1,
    H = i.getParameter(i.MAX_TEXTURE_SIZE),
    U = new WeakMap(),
    W = new Set();
  return {
    canvas: r,
    width: a,
    height: o,
    gap: 40,
    copy: c,
    machine: p.dims,
    fov: M,
    facing: N,
    plateScale: (e, t = 4096) => {
      let n = Math.min(t, H);
      return Math.min(s, n / a, n / (e * l));
    },
    mount(e, t) {
      ((B = t),
        (V = e.height),
        i.activeTexture(i.TEXTURE0),
        i.bindTexture(i.TEXTURE_2D, F),
        i.texImage2D(i.TEXTURE_2D, 0, i.RGBA, i.RGBA, i.UNSIGNED_BYTE, e),
        i.generateMipmap(i.TEXTURE_2D),
        i.texParameteri(
          i.TEXTURE_2D,
          i.TEXTURE_MIN_FILTER,
          i.LINEAR_MIPMAP_LINEAR,
        ),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MAG_FILTER, i.LINEAR),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.REPEAT));
      let n = i.getExtension(`EXT_texture_filter_anisotropic`);
      n &&
        i.texParameterf(
          i.TEXTURE_2D,
          n.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(8, i.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
        );
    },
    patch(e, t, n) {
      (i.activeTexture(i.TEXTURE0), i.bindTexture(i.TEXTURE_2D, F));
      let r = e,
        a = U.get(e);
      a ||
        ((a = [
          document.createElement(`canvas`),
          document.createElement(`canvas`),
        ]),
        a.forEach((e) => W.add(e)),
        U.set(e, a));
      for (let o = 0; o < 3; o += 1) {
        if (o > 0) {
          let t = a[o - 1],
            n = Math.max(1, e.width >> o),
            i = Math.max(1, e.height >> o);
          (t.width !== n && (t.width = n), t.height !== i && (t.height = i));
          let s = t.getContext(`2d`);
          ((s.globalCompositeOperation = `copy`),
            s.drawImage(r, 0, 0, n, i),
            (r = t));
        }
        i.texSubImage2D(
          i.TEXTURE_2D,
          o,
          t >> o,
          n >> o,
          i.RGBA,
          i.UNSIGNED_BYTE,
          r,
        );
      }
    },
    render(e) {
      (i.bindFramebuffer(i.FRAMEBUFFER, w),
        i.viewport(0, 0, r.width, r.height),
        i.enable(i.DEPTH_TEST),
        i.clearColor(E[0], E[1], E[2], 1),
        i.clear(i.COLOR_BUFFER_BIT | i.DEPTH_BUFFER_BIT),
        i.useProgram(d.program),
        i.bindVertexArray(m),
        i.uniformMatrix4fv(
          d.at(`uView`),
          !1,
          I({ width: a, height: o, facing: N }, e),
        ),
        i.uniform3fv(d.at(`uEye`), e.eye),
        i.uniform3fv(d.at(`uPaper`), T),
        i.uniform3fv(d.at(`uRoom`), E),
        i.uniform3f(
          d.at(`uLamp`),
          0,
          -p.dims.unit * 0.5 + (e.lamp ?? 0),
          p.dims.unit * 2.2,
        ),
        i.uniform1f(d.at(`uDepth`), p.depth),
        i.uniform1f(d.at(`uReach`), P),
        i.uniform1f(d.at(`uFlat`), e.light ?? e.flat),
        i.uniform1f(d.at(`uCopies`), B),
        i.uniform1f(d.at(`uOffset`), B > 1 ? e.offset : e.offset % 1),
        i.uniform1f(d.at(`uOld`), e.old ?? -1));
      let t = e.speed * e.shutter;
      i.uniform1f(d.at(`uSmear`), t);
      let n = (t / 16 / B) * V;
      (i.uniform1f(d.at(`uSoft`), n > 1 ? Math.log2(n) * 0.6 : 0),
        i.uniform1f(d.at(`uInk`), e.ink),
        i.uniform1f(d.at(`uSpin`), e.time * 4e-4 * e.speed),
        i.uniform1i(d.at(`uPlate`), 0),
        i.uniform1f(d.at(`uLoose`), 0));
      for (let t of p.parts)
        (e.cut === void 0 || t.kind !== 0) &&
          (i.uniform1i(d.at(`uKind`), t.kind),
          i.drawArrays(i.TRIANGLE_STRIP, t.first, t.count));
      (e.cut !== void 0 &&
        (y(e.cut, e.fold ?? 0),
        i.bindVertexArray(_),
        i.uniform1i(d.at(`uKind`), 0),
        i.uniform1f(d.at(`uLoose`), 1),
        i.drawArrays(i.TRIANGLE_STRIP, 0, 4),
        i.drawArrays(i.TRIANGLE_STRIP, 4, 4),
        i.drawArrays(i.TRIANGLE_STRIP, 8, 4),
        i.drawArrays(i.TRIANGLE_STRIP, 12, 50)),
        i.bindFramebuffer(i.FRAMEBUFFER, null),
        i.disable(i.DEPTH_TEST),
        i.useProgram(f.program),
        i.bindVertexArray(b),
        i.uniform1i(f.at(`uScene`), 1),
        i.uniform2f(f.at(`uSize`), r.width, r.height),
        i.uniform1f(
          f.at(`uFocus`),
          Math.min(1, Math.hypot(...j(e.eye, e.focus)) / P),
        ),
        i.uniform1f(f.at(`uAperture`), e.aperture * s),
        i.uniform1f(f.at(`uFlat`), e.flat),
        i.uniform1f(f.at(`uTime`), (e.time % 1e3) * 0.37),
        i.drawArrays(i.TRIANGLES, 0, 3));
    },
    destroy() {
      r.remove();
      for (let e of W) ((e.width = 0), (e.height = 0));
      (W.clear(),
        i.getExtension(`WEBGL_lose_context`)?.loseContext(),
        (r.width = 0),
        (r.height = 0));
    },
  };
}
var V = (e) =>
    `<svg class="slug__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${e}</svg>`,
  H = {
    press: V(
      `<rect x="1.25" y="1.75" width="13.5" height="3.5" rx="1.75"/><path d="M3.5 5.25v9h9v-9M6 8.75h4M6 11.25h4"/>`,
    ),
    day: V(
      `<circle cx="8" cy="8" r="2.9"/><path d="M8 1.25v1.6M8 13.15v1.6M1.25 8h1.6M13.15 8h1.6M3.23 3.23l1.13 1.13M11.64 11.64l1.13 1.13M3.23 12.77l1.13-1.13M11.64 4.36l1.13-1.13"/>`,
    ),
    night: V(
      `<path d="M13.6 9.7A5.9 5.9 0 0 1 6.3 2.4a5.9 5.9 0 1 0 7.3 7.3Z"/>`,
    ),
    motion: V(
      `<path d="M1.25 5h5.5M3.25 8h3.5M1.25 11h5.5"/><circle cx="11.5" cy="8" r="3"/>`,
    ),
  };
function U(e) {
  return getComputedStyle(document.documentElement).getPropertyValue(e).trim();
}
function W(e) {
  let t = U(e),
    n = parseFloat(t) || 0;
  return /\d\s*ms$/.test(t) ? n : /\d\s*s$/.test(t) ? n * 1e3 : n;
}
var ee = `fold-proof`,
  G = document.documentElement;
function te() {
  try {
    return JSON.parse(localStorage.getItem(ee) || `{}`);
  } catch {
    return {};
  }
}
function K(e) {
  try {
    localStorage.setItem(ee, JSON.stringify({ ...te(), ...e }));
  } catch {}
}
function q() {
  G.dispatchEvent(new CustomEvent(`fold:proof`));
}
function ne() {
  let e = G.dataset.edition;
  return e ? e === `night` : matchMedia(`(prefers-color-scheme: dark)`).matches;
}
function J() {
  return (
    G.dataset.motion !== `off` &&
    !matchMedia(`(prefers-reduced-motion: reduce)`).matches
  );
}
function re(e) {
  let t = e.querySelector(`[data-proof="edition"]`);
  t && (t.value = G.dataset.edition ?? ``);
  let n = e.querySelector(`[data-proof="lattice"]`);
  n && (n.checked = G.hasAttribute(`data-lattice`));
  let r = e.querySelector(`[data-proof="pitch"]`),
    i = e.querySelector(`[data-proof-out="pitch"]`),
    a = getComputedStyle(G).getPropertyValue(`--dot-pitch`).trim() || `6`;
  (r && (r.value = a), i && (i.textContent = a));
  let o = e.querySelector(`[data-proof="turnstyle"]`);
  o && (o.value = G.dataset.turnStyle ?? ``);
  let s = e.querySelector(`[data-proof="turn"]`),
    c = e.querySelector(`[data-proof-out="turn"]`),
    l = String(W(`--t-turn`) || 1300);
  (s && (s.value = l), c && (c.textContent = l));
}
function ie() {
  let e = ne();
  document.querySelectorAll(`[data-switch="edition"]`).forEach((t) => {
    (t.setAttribute(`aria-pressed`, String(e)),
      t.setAttribute(`aria-label`, `${e ? `Night` : `Day`} edition`),
      (t.innerHTML = `${e ? H.night : H.day}<span class="slug__label"><b>${e ? `Night` : `Day`}</b><span class="slug__more"> edition</span></span>`));
  });
  let t = J();
  document.querySelectorAll(`[data-switch="motion"]`).forEach((e) => {
    (e.setAttribute(`aria-pressed`, String(t)),
      (e.innerHTML = `${H.motion}<span class="slug__label">Motion <b>${t ? `on` : `off`}</b></span>`));
  });
}
function ae() {
  let e = document.querySelector(`[data-proofer]`);
  (e &&
    (e.addEventListener(`input`, (t) => {
      let n = t.target;
      (n.dataset.proof === `edition`
        ? (n.value ? (G.dataset.edition = n.value) : delete G.dataset.edition,
          K({ edition: n.value }))
        : n.dataset.proof === `lattice`
          ? (G.toggleAttribute(`data-lattice`, n.checked),
            K({ lattice: n.checked }))
          : n.dataset.proof === `pitch`
            ? (G.style.setProperty(`--dot-pitch`, n.value),
              K({ pitch: Number(n.value) }))
            : n.dataset.proof === `turnstyle`
              ? (n.value
                  ? (G.dataset.turnStyle = n.value)
                  : delete G.dataset.turnStyle,
                K({ turnStyle: n.value }))
              : n.dataset.proof === `turn` &&
                (G.style.setProperty(`--t-turn`, `${n.value}ms`),
                K({ turn: Number(n.value) })),
        re(e),
        ie(),
        q());
    }),
    e.addEventListener(`click`, (t) => {
      let n = t.target.closest(`a`);
      n &&
        ((e.open = !1),
        n.href === location.href && !n.hash && location.reload());
    }),
    re(e)),
    document.addEventListener(`click`, (t) => {
      let n = t.target.closest(`[data-switch]`);
      if (!n) return;
      let r = n.dataset.switch;
      if (r === `edition`) {
        let e = ne() ? `day` : `night`;
        ((G.dataset.edition = e), K({ edition: e }));
      } else if (r === `motion`) {
        let e = J() ? `off` : `on`;
        ((G.dataset.motion = e), K({ motion: e }));
      }
      (e && re(e), ie(), q());
    }),
    matchMedia(`(prefers-color-scheme: dark)`).addEventListener(
      `change`,
      () => {
        (ie(), q());
      },
    ),
    ie());
}
var oe = 3600,
  se = 280,
  Y = 1050,
  ce = 4930,
  le = 0.3,
  ue = 4.5,
  de = 0.027,
  fe = 0.86,
  pe = 2.3,
  me = 8e3,
  he = Math.PI * 0.985,
  ge = (e) => (e * Math.PI) / 180,
  X = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
function _e(e, t, n, r, i) {
  return (
    0.5 *
    (2 * t +
      (n - e) * i +
      (2 * e - 5 * t + 4 * n - r) * i * i +
      (3 * t - e - 3 * n + r) * i * i * i)
  );
}
function ve(e, t) {
  let n = e.findIndex((n, r) => r < e.length - 1 && t <= e[r + 1].at);
  n < 0 && (n = e.length - 2);
  let [r, i, a, o] = [
      e[Math.max(0, n - 1)],
      e[n],
      e[n + 1],
      e[Math.min(e.length - 1, n + 2)],
    ],
    s = (t - i.at) / (a.at - i.at),
    c = (e) => [0, 1, 2].map((t) => _e(e(r)[t], e(i)[t], e(a)[t], e(o)[t], s));
  return {
    eye: c((e) => e.eye),
    target: c((e) => e.target),
    fov: _e(r.fov, i.fov, a.fov, o.fov, s),
    roll: _e(r.roll, i.roll, a.roll, o.roll, s),
  };
}
function ye() {
  (document.documentElement.setAttribute(`data-bar`, ``),
    document.documentElement.removeAttribute(`data-press`),
    document.documentElement.removeAttribute(`data-hold`));
}
var be = !0;
function xe(e = document) {
  let t = e.querySelector(`.sheet`),
    n = e.querySelector(`.half--top`) !== null,
    r = be;
  if (((be = !1), !t || !r || e.querySelector(`[data-spike]`)))
    return (ye(), () => {});
  let i = new URLSearchParams(location.search),
    a = i.has(`at`) ? Math.min(1, Math.max(0, Number(i.get(`at`)) || 0)) : null,
    o = i.has(`intro`) || a !== null,
    s = !n || i.get(`intro`) !== `folded`,
    c = s ? oe : ce,
    l =
      document.documentElement.hasAttribute(`data-press`) &&
      Number(getComputedStyle(document.body, `::before`).opacity) < 0.5,
    u = J() && !l && (o || window.scrollY <= 4) ? B(!0) : null;
  if (!u) return (ye(), () => {});
  let { width: d, height: f, facing: p } = u,
    { unit: m, deck: h, far: _ } = u.machine,
    v = Math.min(1, d / f),
    y = [
      {
        at: 0,
        eye: [d * 0.15, h + m * 0.12, -_ * 0.06],
        target: [-d * 0.05, h + m * 0.05, -_ * 0.85],
        fov: ge(56),
        roll: -0.1,
      },
      {
        at: 0.46,
        eye: [d * (0.55 + 0.35 * v), h + m * 0.7, m * (1.9 - 0.3 * v)],
        target: [0, h * 0.55, -_ * 0.25],
        fov: ge(42),
        roll: 0.045,
      },
      {
        at: 0.8,
        eye: [d * 0.22, f * 0.3, p * pe * 1.12],
        target: [0, f * 0.04, 0],
        fov: ge(32),
        roll: 0,
      },
      { at: 1, eye: [0, 0, p * pe], target: [0, 0, 0], fov: u.fov, roll: 0 },
    ];
  if (s) {
    let e = f / 2;
    ((y[2] = {
      at: 0.8,
      eye: [d * 0.22, e + f * 0.3, p * 1.12],
      target: [0, e + f * 0.04, 0],
      fov: ge(32),
      roll: 0,
    }),
      (y[3] = {
        at: 1,
        eye: [0, e, p],
        target: [0, e, 0],
        fov: u.fov,
        roll: 0,
      }));
  }
  let b = !0,
    x = t.closest(`[data-taxi]`) ?? t,
    S = () => {
      let e = u.plateScale(1),
        n = document.createElement(`canvas`);
      ((n.width = Math.round(d * e)),
        (n.height = Math.round((f * 2 + u.gap) * e)));
      let r = n.getContext(`2d`),
        i = getComputedStyle(document.documentElement),
        a = i.getPropertyValue(`--paper`).trim() || `#eeeae3`,
        o = E([x], d, f, 0, e);
      (r.drawImage(o.canvas, 0, 0), g(o.canvas));
      let s = t.querySelector(`:scope > .fold`),
        c = s ? s.getBoundingClientRect().bottom : f;
      if (
        ((r.fillStyle = a),
        c < f && r.fillRect(0, c * e, n.width, (f - c) * e),
        s)
      ) {
        let t = [];
        for (let e = s.nextElementSibling; e; e = e.nextElementSibling)
          t.push(e);
        let n = E(t, d, f, 0, e, c).canvas;
        (r.drawImage(n, 0, Math.round(f * e)), g(n));
      } else {
        let t = E([x], d, f, 0, e, f).canvas;
        (r.drawImage(t, 0, Math.round(f * e)), g(t));
      }
      (r.fillRect(0, f * 2 * e, n.width, u.gap * e),
        (r.strokeStyle = i.getPropertyValue(`--ink`).trim() || `#2d2926`),
        (r.lineWidth = e),
        r.setLineDash([6 * e, 6 * e]),
        r.beginPath(),
        r.moveTo(0, (f * 2 + u.gap / 2) * e),
        r.lineTo(n.width, (f * 2 + u.gap / 2) * e),
        r.stroke(),
        u.mount(n, 1),
        g(n));
    },
    C = document.querySelector(`[data-slug-where]`),
    w = C?.textContent ?? ``,
    T = oe / 1e3,
    D = ue * 0.7 * T,
    O = 0,
    k,
    A = 0,
    j = (e, t) => {
      if (e < oe || s) {
        let n = Math.min(1, e / oe),
          r = Math.max(0, (n - le) / 0.7),
          i = n < le ? D / 3 + ue * (le - n) * T : (D / 3) * (1 - r) ** 3,
          a = n < le ? ue : ue * (1 - r) ** 2,
          o = 1 - (1 - Math.min(1, n / fe)) ** 1.5,
          s = ve(y, o),
          c = X((o - 0.74) / 0.26),
          l = m * 0.003 * (a / ue) * (1 - c),
          d = [Math.sin(t * 0.067) * l, Math.sin(t * 0.089 + 1.3) * l, 0],
          f = X(o / 0.8);
        if (
          (u.render({
            eye: [s.eye[0] + d[0], s.eye[1] + d[1], s.eye[2]],
            target: [
              s.target[0] + d[0] * 0.4,
              s.target[1] + d[1] * 0.4,
              s.target[2],
            ],
            roll: s.roll,
            fov: s.fov,
            offset: i,
            speed: a,
            shutter: de,
            ink: 1,
            flat: c,
            focus: [0, h * (1 - f), -_ * 0.3 * (1 - f)],
            aperture: 60,
            time: t,
          }),
          C)
        ) {
          let e = Math.round(a * 36) * 100,
            t =
              e > 0
                ? `Press running, ${e.toLocaleString(`en-GB`)} copies an hour`
                : `Press slowing`;
          C.textContent !== t && (C.textContent = t);
        }
        return;
      }
      let n = Math.min(1, (e - oe) / se),
        r = X((e - oe - se) / Y),
        i = X((e - oe - se * 0.5) / 1190),
        a = p * (pe + -1.2999999999999998 * i),
        o = (f / 2) * i,
        c = {
          eye: [0, o, a],
          target: [0, o, 0],
          roll: 0,
          fov: u.fov,
          offset: 0,
          speed: 0,
          shutter: de,
          ink: 1,
          flat: 1,
          light: 1 - 0.5 * Math.sin(Math.PI * i),
          cut: 1 - (1 - n) ** 3,
          fold: he * r,
          focus: [0, 0, 0],
          aperture: 0,
          time: t,
        };
      (u.render(c),
        C && (C.textContent = n < 1 ? `Press stopped. Cut` : `Folded`));
    },
    M = () => {
      b &&
        ((b = !1),
        cancelAnimationFrame(O),
        clearTimeout(H),
        N.forEach((e) => window.removeEventListener(e, P, !0)),
        window.removeEventListener(`keydown`, R),
        window.removeEventListener(`resize`, L),
        ye(),
        A
          ? (u.canvas
              .animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: W(`--t-snap`) || 120,
                easing: `linear`,
                fill: `forwards`,
              })
              .finished.finally(() => u.destroy()),
            document.documentElement.dispatchEvent(
              new CustomEvent(`fold:page`),
            ),
            C &&
              n &&
              ((C.textContent = `This copy is yours. Unfold to read`),
              (k = window.setTimeout(() => {
                C.textContent?.startsWith(`This copy`) && (C.textContent = w);
              }, 2400))))
          : u.destroy());
    },
    N = [`wheel`, `touchmove`],
    P = (e) => {
      (e.cancelable && e.preventDefault(), e.stopImmediatePropagation());
    },
    F = new Set([
      ` `,
      `Spacebar`,
      `PageDown`,
      `PageUp`,
      `ArrowDown`,
      `ArrowUp`,
      `Home`,
      `End`,
    ]),
    I = window.innerWidth,
    L = () => {
      window.innerWidth !== I && M();
    },
    R = (e) => {
      e.key === `Escape`
        ? M()
        : F.has(e.key) &&
          !e.target?.closest?.(
            `input, textarea, select, button, a, [contenteditable]`,
          ) &&
          e.preventDefault();
    },
    z = (e) => {
      let t = e - A;
      (j(t, e), t >= c ? M() : (O = requestAnimationFrame(z)));
    },
    V = () => {
      b &&
        (a === null &&
        Number(getComputedStyle(document.body, `::before`).opacity) < 0.5
          ? M()
          : (S(),
            document.body.append(u.canvas),
            document.documentElement.setAttribute(`data-press`, `run`),
            (A = performance.now()),
            j(a === null ? 0 : a * c, A),
            a === null && (O = requestAnimationFrame(z))));
    };
  a === null &&
    (N.forEach((e) =>
      window.addEventListener(e, P, { passive: !1, capture: !0 }),
    ),
    window.addEventListener(`keydown`, R),
    window.addEventListener(`resize`, L));
  let H = window.setTimeout(() => {
      !A && a === null && M();
    }, me),
    U = (e, t) => requestAnimationFrame(() => (e > 1 ? U(e - 1, t) : t()));
  return (
    document.fonts.ready.then(() => U(3, V)),
    () => {
      (clearTimeout(k),
        b &&
          ((b = !1),
          cancelAnimationFrame(O),
          clearTimeout(H),
          N.forEach((e) => window.removeEventListener(e, P, !0)),
          window.removeEventListener(`keydown`, R),
          window.removeEventListener(`resize`, L),
          u.destroy(),
          ye()),
        C && (C.textContent = w));
    }
  );
}
var Se = 0.034,
  Ce = 5,
  we = (e) =>
    new Promise((t) => {
      let n = (e) => requestAnimationFrame(() => (e > 1 ? n(e - 1) : t()));
      n(e);
    });
function Te(e, t, n, r, i) {
  let a = e.machine.second;
  if (!a) return;
  let { width: o, height: s, facing: c } = e,
    { unit: l } = e.machine,
    u = Math.min(1, o / s),
    d = -s * 0.7 - e.machine.radius,
    f = a.z,
    p = a.y,
    m = [
      { at: 0, eye: [0, 0, c], target: [0, 0, 0], fov: e.fov, roll: 0 },
      {
        at: 0.3,
        eye: [o * (0.55 + 0.3 * u), d + s * 0.8, f + s * 0.6],
        target: [0, d, f * 0.35],
        fov: ge(44),
        roll: 0.045,
      },
      {
        at: 0.58,
        eye: [o * (0.75 + 0.25 * u), d + s * 0.3, f + s * 1],
        target: [0, d - s * 0.3, f * 0.85],
        fov: ge(42),
        roll: 0.02,
      },
      {
        at: 0.83,
        eye: [o * 0.22, p + s * 0.3, f + c * 1.12],
        target: [0, p + s * 0.04, f],
        fov: ge(32),
        roll: 0,
      },
      { at: 1, eye: [0, p, f + c], target: [0, p, f], fov: e.fov, roll: 0 },
    ],
    { moved: h, camera: g } = n,
    _ = ve(m, g),
    v = Math.max(X(1 - g / 0.16), X((g - 0.78) / 0.22)),
    y = 1 - v,
    b = l * 0.0025 * y * Math.min(1, i / 4),
    x = [Math.sin(r * 0.067) * b, Math.sin(r * 0.089 + 1.3) * b, 0];
  e.render({
    eye: [_.eye[0] + x[0], _.eye[1] + x[1], _.eye[2]],
    target: [_.target[0] + x[0] * 0.4, _.target[1] + x[1] * 0.4, _.target[2]],
    roll: _.roll,
    fov: _.fov,
    offset: t * h,
    speed: i,
    shutter: Se,
    ink: 1,
    flat: v,
    focus: _.target,
    aperture: 50 * y,
    time: r,
    lamp: (f + l * 0.5) * X(g / 0.7),
  });
}
function Ee(e) {
  let t = Math.min(1, Math.max(0, e)),
    n = t * t * (3 - 2 * t);
  return {
    moved: t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
    camera: 0.45 * t + 0.55 * n,
  };
}
function De(e, t) {
  let n = Math.min(1, Math.max(0, e)),
    r = n * n * (3 - 2 * n),
    i = Math.min(1, Math.max(0, t));
  return { moved: i * n + (1 - i) * r, camera: 0.4 * n + 0.6 * r };
}
function Oe(e, t, n, r, i) {
  let a = e.machine.second;
  if (!a) return;
  let { height: o, facing: s } = e,
    { unit: c } = e.machine,
    l = a.z,
    u = a.y,
    d = l + s * 1.3,
    f = [
      { at: 0, eye: [0, 0, s], target: [0, 0, 0], fov: e.fov, roll: 0 },
      {
        at: 0.5,
        eye: [0, -o * 0.04, d],
        target: [0, -o * 0.04, 0],
        fov: e.fov,
        roll: 0,
      },
      {
        at: 0.8,
        eye: [0, u + o * 0.34, d + s * 0.04],
        target: [0, u + o * 0.34, l],
        fov: e.fov,
        roll: 0,
      },
      { at: 1, eye: [0, u, l + s], target: [0, u, l], fov: e.fov, roll: 0 },
    ],
    { moved: p, camera: m } = n,
    h = ve(f, m),
    g = Math.max(X(1 - m / 0.16), X((m - 0.82) / 0.18)),
    _ = 1 - g,
    v = c * 0.0025 * _ * Math.min(1, i / 4),
    y = [Math.sin(r * 0.067) * v, Math.sin(r * 0.089 + 1.3) * v, 0];
  e.render({
    eye: [h.eye[0] + y[0], h.eye[1] + y[1], h.eye[2]],
    target: [h.target[0] + y[0] * 0.4, h.target[1] + y[1] * 0.4, h.target[2]],
    roll: h.roll,
    fov: h.fov,
    offset: t * p,
    speed: i,
    shutter: Se,
    ink: 1,
    flat: g,
    focus: h.target,
    aperture: 36 * _,
    time: r,
    lamp: (l + c * 0.5) * X(m / 0.7),
  });
}
var ke = new Set();
function Ae() {
  for (let e of ke) {
    let t = e();
    if (t) return t;
  }
  return null;
}
function je(e) {
  let t = J() ? B() : null;
  if (!t) return null;
  let n = t.plateScale(2),
    r = E([e], t.width, t.height, t.gap, n),
    i = r.canvas.height,
    a = document.createElement(`canvas`);
  ((a.width = r.canvas.width), (a.height = i * 2));
  let o = a.getContext(`2d`);
  ((o.fillStyle =
    getComputedStyle(document.documentElement)
      .getPropertyValue(`--paper`)
      .trim() || `#eeeae3`),
    o.fillRect(0, 0, a.width, a.height),
    o.drawImage(r.canvas, 0, i));
  let s = Ae();
  (s && o.drawImage(s, 0, i, a.width, Math.round(t.height * n)),
    g(r.canvas),
    t.mount(a, 2));
  let c = !1,
    l = document.documentElement.dataset.turnStyle === `line`,
    u = l ? 8 : Ce,
    d = (e, n, r, i) => ({
      eye: [0, 0, t.facing * (1 + 0.22 * r)],
      target: [0, 0, 0],
      roll: 0,
      fov: t.fov,
      offset: c ? u * e : u * (1 - e),
      old: c ? 0 : u,
      speed: n,
      shutter: Se,
      ink: 1,
      flat: 1,
      focus: [0, 0, 0],
      aperture: 0,
      time: i,
    });
  return (
    t.render(d(0, 0, 0, 0)),
    document.body.append(t.canvas),
    {
      async to(r) {
        ((c = r), await we(3));
        let i = E([e], t.width, t.height, t.gap, n);
        (o.drawImage(i.canvas, 0, 0), g(i.canvas), t.mount(a, 2), g(a));
        let s = (W(`--t-turn`) || 1300) * (l ? 1.9 : 1),
          { width: f, height: p, facing: m } = t,
          { unit: h, deck: _, far: v } = t.machine,
          y = Math.min(1, f / p),
          b = { eye: [0, 0, m], target: [0, 0, 0], fov: t.fov, roll: 0 },
          x = [
            { at: 0, ...b },
            {
              at: 0.3,
              eye: [f * (0.55 + 0.35 * y), _ + h * 0.7, h * (1.9 - 0.3 * y)],
              target: [0, _ * 0.55, -v * 0.25],
              fov: ge(42),
              roll: 0.045,
            },
            {
              at: 0.56,
              eye: [f * (0.8 + 0.3 * y), _ + h * 0.45, -v * 0.12],
              target: [0, _ * 0.7, -v * 0.62],
              fov: ge(44),
              roll: 0.02,
            },
            {
              at: 0.82,
              eye: [f * 0.22, p * 0.3, m * 1.12],
              target: [0, p * 0.04, 0],
              fov: ge(32),
              roll: 0,
            },
            { at: 1, ...b },
          ];
        (await new Promise((e) => {
          let n = performance.now(),
            r = (i) => {
              let a = Math.min(1, (i - n) / s),
                o = a < 0.5 ? 4 * a * a * a : 1 - (-2 * a + 2) ** 3 / 2,
                c = a < 0.5 ? 12 * a * a : 12 * (1 - a) * (1 - a),
                f = (u * c) / (s / 1e3);
              if (l) {
                let e = X(a),
                  n = ve(x, e),
                  r = Math.max(X(1 - e / 0.16), X((e - 0.78) / 0.22)),
                  s = 1 - r,
                  c = h * 0.0025 * s * Math.min(1, f / 4),
                  l = [
                    Math.sin(i * 0.067) * c,
                    Math.sin(i * 0.089 + 1.3) * c,
                    0,
                  ];
                t.render({
                  ...d(o, f, 0, i),
                  eye: [n.eye[0] + l[0], n.eye[1] + l[1], n.eye[2]],
                  target: [
                    n.target[0] + l[0] * 0.4,
                    n.target[1] + l[1] * 0.4,
                    n.target[2],
                  ],
                  roll: n.roll,
                  fov: n.fov,
                  flat: r,
                  focus: [0, _ * 0.6 * s, -v * 0.3 * s],
                  aperture: 50 * s,
                });
              } else t.render(d(o, f, Math.sin(Math.PI * a), i));
              a < 1 ? requestAnimationFrame(r) : e();
            };
          requestAnimationFrame(r);
        }),
          await t.canvas
            .animate([{ opacity: 1 }, { opacity: 0 }], {
              duration: W(`--t-snap`) || 120,
              easing: `linear`,
              fill: `forwards`,
            })
            .finished.catch(() => {}),
          t.destroy());
      },
    }
  );
}
var Me = document.documentElement,
  Ne = null;
function Pe(e) {
  if (e === Ne) return;
  Ne = e;
  let t = document.querySelector(`[data-contents-toggle]`),
    n = t?.querySelector(`[data-slug-page]`),
    r = t?.querySelector(`[data-slug-patch]`);
  if (!t || !n) return;
  let i = null;
  document.querySelectorAll(`[data-contents] a[data-path]`).forEach((t) => {
    let n = t.dataset.path === e.dataset.path;
    (n && (i = t),
      n
        ? t.setAttribute(`aria-current`, `page`)
        : t.removeAttribute(`aria-current`));
  });
  let a = (e, t = ``) => {
      let n = document.createElement(`span`);
      return (t && (n.className = t), (n.textContent = e), n);
    },
    o = i;
  if (o) {
    let e = o.querySelector(`.contents__no`)?.textContent?.trim() ?? ``,
      r = o.querySelector(`.contents__word`)?.textContent?.trim() ?? ``,
      i = a(`·`, `slug__dot`);
    (i.setAttribute(`aria-hidden`, `true`),
      n.replaceChildren(a(e, `slug__no`), i, a(r)),
      n.toggleAttribute(`data-long`, r.length > 9),
      t.setAttribute(`aria-label`, `Contents. Now reading: ${e}, ${r}`));
  } else {
    let r = e.dataset.page ?? ``;
    (n.replaceChildren(a(r)),
      n.removeAttribute(`data-long`),
      t.setAttribute(`aria-label`, `Contents. Now reading: ${r}`));
  }
  r &&
    ((r.className = `patch patch--solid${o ? ` patch--${o.dataset.plate}` : ``}`),
    (r.hidden = !o));
}
function Fe() {
  let e = document.querySelector(`[data-contents]`),
    t = e?.querySelector(`.contents__sheet`),
    n = document.querySelector(`[data-contents-toggle]`);
  if (!e || !t || !n) return;
  let r = !1,
    i = !1,
    a = (a) => {
      a !== r &&
        ((r = a),
        r
          ? ((t.scrollTop = 0),
            (i = t.scrollHeight > t.clientHeight + 1),
            t.toggleAttribute(`data-scrolls`, i))
          : e.contains(document.activeElement) &&
            n.focus({ preventScroll: !0 }),
        (e.inert = !r),
        e.toggleAttribute(`data-open`, r),
        n.setAttribute(`aria-expanded`, String(r)),
        Me.toggleAttribute(`data-contents-open`, r));
    };
  (n.addEventListener(`click`, () => a(!r)),
    document.addEventListener(
      `click`,
      (e) => {
        r && e.target.closest(`a[href], [data-press-view]`) && a(!1);
      },
      !0,
    ),
    document.addEventListener(`pointerdown`, (e) => {
      r && !e.target.closest(`.slug`) && a(!1);
    }),
    document.addEventListener(
      `wheel`,
      (e) => {
        r && (t.contains(e.target) ? i || e.preventDefault() : a(!1));
      },
      { passive: !1 },
    ),
    window.addEventListener(
      `keydown`,
      (e) => {
        r &&
          e.key === `Escape` &&
          (e.stopImmediatePropagation(),
          e.preventDefault(),
          a(!1),
          n.focus({ preventScroll: !0 }));
      },
      !0,
    ),
    window.addEventListener(`popstate`, () => a(!1)));
  let o = null,
    s = (n) => {
      if (!o) return;
      let r = o.moved;
      if (((o = null), !r)) return;
      ((t.style.transition = ``),
        t.offsetHeight,
        (t.style.transform = ``),
        e.removeAttribute(`data-held`),
        n && a(!1));
      let i = (e) => {
        (e.preventDefault(), e.stopPropagation());
      };
      (document.addEventListener(`click`, i, { capture: !0, once: !0 }),
        setTimeout(() => document.removeEventListener(`click`, i, !0), 400));
    };
  (t.addEventListener(`pointerdown`, (e) => {
    r &&
      !i &&
      e.pointerType === `touch` &&
      e.isPrimary &&
      (o = {
        id: e.pointerId,
        y: e.clientY,
        by: 0,
        at: e.timeStamp,
        speed: 0,
        moved: !1,
      });
  }),
    window.addEventListener(
      `pointermove`,
      (n) => {
        if (!o || n.pointerId !== o.id) return;
        let r = n.clientY - o.y;
        if (!o.moved) {
          if (Math.abs(r) < 8) return;
          ((o.moved = !0),
            e.setAttribute(`data-held`, ``),
            (t.style.transition = `none`));
        }
        let i = Math.max(1, n.timeStamp - o.at);
        ((o.speed += ((r - o.by) / i - o.speed) * 0.5),
          (o.by = r),
          (o.at = n.timeStamp),
          (t.style.transform = `translateY(${(r > 0 ? r : r * 0.12).toFixed(1)}px)`));
      },
      { passive: !0 },
    ));
  let c = (e) => {
    o &&
      e.pointerId === o.id &&
      s(
        e.type === `pointerup` &&
          (o.by > t.offsetHeight * 0.33 || (o.by > 24 && o.speed > 0.45)),
      );
  };
  (window.addEventListener(`pointerup`, c),
    window.addEventListener(`pointercancel`, c));
}
var Ie = 0.93,
  Le = 8;
function Re(e) {
  let t = document.createRange();
  t.selectNodeContents(e);
  let n = new Set();
  for (let e of t.getClientRects()) e.width > 0 && n.add(Math.round(e.top));
  return n.size;
}
function ze(e) {
  return e.scrollWidth > e.clientWidth + 1;
}
function Be(e) {
  let t = getComputedStyle(e),
    n = Number(t.getPropertyValue(`--fit-lines`)) || Number(e.dataset.fit) || 2,
    r = parseFloat(t.getPropertyValue(`--hed-wdth-min`)) || 100,
    i = parseFloat(t.getPropertyValue(`--hed-wdth-max`)) || 100,
    a = () => Re(e) <= n && !ze(e);
  e.style.setProperty(`--fit-wdth`, `${r}%`);
  let o = 1;
  e.style.setProperty(`--fit-scale`, `1`);
  for (let t = 0; t < Le && !a(); t += 1)
    ((o *= Ie), e.style.setProperty(`--fit-scale`, o.toFixed(3)));
  if (i > r) {
    let t = r,
      n = i;
    for (let r = 0; r < 7; r += 1) {
      let r = (t + n) / 2;
      (e.style.setProperty(`--fit-wdth`, `${r}%`), a() ? (t = r) : (n = r));
    }
    e.style.setProperty(`--fit-wdth`, `${t.toFixed(1)}%`);
  } else e.style.removeProperty(`--fit-wdth`);
  e.dataset.fitted = `${n} lines, width ${i > r ? e.style.getPropertyValue(`--fit-wdth`) : `fixed`}, size ${Math.round(o * 100)}%`;
  let s = e.parentElement?.querySelector(`[data-fit-readout]`);
  s &&
    (s.textContent = `${Re(e)} of ${n} ${n === 1 ? `line` : `lines`} · ${i > r ? `width ${e.style.getPropertyValue(`--fit-wdth`)}` : `no width axis`} · size ${Math.round(o * 100)}%`);
}
function Ve(e = document) {
  let t = [...e.querySelectorAll(`[data-fit]`)];
  if (t.length === 0) return () => {};
  let n = 0,
    r = new WeakMap(),
    i = () => {
      (cancelAnimationFrame(n),
        (n = requestAnimationFrame(() => t.forEach(Be))));
    },
    a = new ResizeObserver((e) => {
      let t = !1;
      for (let n of e) {
        let e = Math.round(n.contentRect.width);
        r.get(n.target) !== e && (r.set(n.target, e), (t = !0));
      }
      t && i();
    });
  t.forEach((e) => a.observe(e));
  let o = () => {
    ((r = new WeakMap()),
      document.fonts.ready.then(i),
      setTimeout(() => void document.fonts.ready.then(i), 300));
  };
  return (
    document.documentElement.addEventListener(`fold:proof`, o),
    document.fonts.ready.then(i),
    document.fonts.addEventListener(`loadingdone`, i),
    () => {
      (cancelAnimationFrame(n),
        a.disconnect(),
        document.documentElement.removeEventListener(`fold:proof`, o),
        document.fonts.removeEventListener(`loadingdone`, i));
    }
  );
}
var He = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in float aKind;
uniform float uTurn;   // how far this half is turned on the screw
uniform mat3 uTilt;    // how the pair is held
uniform vec2 uScale;   // what one of its own units is on the picture
uniform vec2 uScrew;   // where the screw is on the picture
uniform float uOff;    // how far off the eye is
out vec3 vNormal;
out vec3 vPlace;
out vec3 vOwn;
out float vKind;
void main() {
  float c = cos(uTurn);
  float s = sin(uTurn);
  vec3 place = vec3(c * aPosition.x - s * aPosition.y, s * aPosition.x + c * aPosition.y, aPosition.z);
  vec3 normal = vec3(c * aNormal.x - s * aNormal.y, s * aNormal.x + c * aNormal.y, aNormal.z);
  vPlace = uTilt * place;
  vNormal = uTilt * normal;
  vOwn = aPosition;
  vKind = aKind;
  // What is nearer the eye is drawn larger.
  float w = 1.0 - vPlace.z / uOff;
  gl_Position = vec4((vPlace.xy * uScale + uScrew * w), -vPlace.z * 0.5 * w, w);
}`,
  Ue = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vPlace;
in vec3 vOwn;
in float vKind;
uniform float uOff;
uniform vec3 uPaper;
uniform vec3 uInk;
out vec4 colour;

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec3 normal = normalize(vNormal);
  if (!gl_FrontFacing) normal = -normal;
  vec3 toEye = normalize(vec3(0.0, 0.0, uOff) - vPlace);
  vec3 seen = reflect(-toEye, normal);
  // The room it shows: a lamp overhead and a little behind, a long window to one side, and the paper under it.
  float lamp = smoothstep(0.62, 0.97, dot(seen, normalize(vec3(-0.22, 0.38, 0.9))));
  float window = smoothstep(0.16, 0.0, abs(seen.y + 0.34)) * smoothstep(-0.1, 0.5, seen.z);
  float under = smoothstep(0.2, -0.6, seen.z);
  float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 3.0);
  vec3 shade;
  if (vKind < 0.5) {
    // Steel, ground along the blade.
    float brushed = (grain(vec2(floor(vOwn.y * 900.0), 3.0)) - 0.5) * 0.05;
    shade = vec3(0.4, 0.4, 0.42) + lamp * vec3(1.0, 0.97, 0.9) * 0.7 + window * 0.34 + under * uPaper * 0.3 + edge * 0.14 + brushed;
  } else {
    // Black enamel: it shows the lamp sharply and little else.
    float glint = smoothstep(0.86, 0.99, dot(seen, normalize(vec3(-0.22, 0.38, 0.9))));
    shade = uInk * (0.75 + 0.5 * clamp(normal.z, 0.0, 1.0)) + glint * vec3(1.0, 0.97, 0.9) * 0.85 + window * 0.1 + edge * 0.1;
  }
  colour = vec4(shade, 1.0);
}`;
function We(e, t) {
  let n = [],
    r = 0.016,
    i = (t, r, i) => n.push(t[0], t[1] * e, t[2], r[0], r[1] * e, r[2], i),
    a = (t, n, r, a) => {
      (e === 1 ? [t, n, r] : [t, r, n]).forEach(([e, t]) => i(e, t, a));
    },
    o = (e, n) => {
      let i = t + r;
      for (let r = 1; r < e.length - 1; r += 1) {
        let o = [0, r, r + 1],
          [s, c, l] = o.map((t) => [[e[t][0], e[t][1], i], n[t]]);
        a(s, c, l, 0);
        let [u, d, f] = o.map((n) => [
          [e[n][0], e[n][1], t],
          [0, 0, -1],
        ]);
        a(u, f, d, 0);
      }
      e.forEach((n, r) => {
        let o = e[(r + 1) % e.length],
          s = Math.hypot(o[0] - n[0], o[1] - n[1]) || 1,
          c = [(o[1] - n[1]) / s, -(o[0] - n[0]) / s, 0],
          l = (e, t) => [[e[0], e[1], t], c];
        (a(l(n, t), l(o, t), l(o, i), 0), a(l(n, t), l(o, i), l(n, i), 0));
      });
    },
    s = [0, 0, 1],
    c = [0, -0.55, 0.835];
  (o(
    [
      [-0.06, 0],
      [0.64, 0],
      [0.3, 0.06],
      [-0.06, 0.075],
    ],
    [c, c, s, s],
  ),
    o(
      [
        [-0.06, 0],
        [-0.06, 0.075],
        [-0.3, -0.045],
        [-0.3, -0.105],
      ],
      [s, s, s, s],
    ));
  let l = [-0.395, -0.105, t + r / 2],
    u = 0.098,
    d = 0.029,
    f = (e, t) => {
      let n = (e / 28) * Math.PI * 2,
        r = (t / 10) * Math.PI * 2,
        i = [Math.cos(n) * Math.cos(r), Math.sin(n) * Math.cos(r), Math.sin(r)];
      return [
        [
          l[0] + Math.cos(n) * (u * 1.12 + d * Math.cos(r)),
          l[1] + Math.sin(n) * (u + d * Math.cos(r)),
          l[2] + d * Math.sin(r),
        ],
        i,
      ];
    };
  for (let e = 0; e < 28; e += 1)
    for (let t = 0; t < 10; t += 1)
      (a(f(e, t), f(e + 1, t), f(e + 1, t + 1), 1),
        a(f(e, t), f(e + 1, t + 1), f(e, t + 1), 1));
  return new Float32Array(n);
}
function Ge() {
  let e = [],
    t = 0.024,
    n = 0.03;
  for (let r = 0; r < 20; r += 1) {
    let i = (r / 20) * Math.PI * 2,
      a = ((r + 1) / 20) * Math.PI * 2,
      o = [Math.cos(i) * t, Math.sin(i) * t, 0],
      s = [Math.cos(a) * t, Math.sin(a) * t, 0];
    (e.push(
      0,
      0,
      0.034,
      0,
      0,
      1,
      0,
      o[0],
      o[1],
      n,
      o[0] * 8,
      o[1] * 8,
      0.98,
      0,
      s[0],
      s[1],
      n,
      s[0] * 8,
      s[1] * 8,
      0.98,
      0,
    ),
      e.push(
        o[0],
        o[1],
        -0.012,
        o[0],
        o[1],
        0,
        0,
        s[0],
        s[1],
        -0.012,
        s[0],
        s[1],
        0,
        0,
        s[0],
        s[1],
        n,
        s[0],
        s[1],
        0,
        0,
      ),
      e.push(
        o[0],
        o[1],
        -0.012,
        o[0],
        o[1],
        0,
        0,
        s[0],
        s[1],
        n,
        s[0],
        s[1],
        0,
        0,
        o[0],
        o[1],
        n,
        o[0],
        o[1],
        0,
        0,
      ));
  }
  return new Float32Array(e);
}
function Ke(e) {
  let t = document.createElement(`canvas`),
    n = t.getContext(`webgl2`, {
      antialias: !0,
      alpha: !0,
      premultipliedAlpha: !0,
    });
  if (!n) return null;
  let r = Math.round(e * 1.7),
    i = Math.round(e * 1.15),
    a = Math.min(2, window.devicePixelRatio || 1);
  ((t.width = Math.round(r * a)),
    (t.height = Math.round(i * a)),
    (t.style.width = `${r}px`),
    (t.style.height = `${i}px`),
    t.setAttribute(`aria-hidden`, `true`));
  let o = n.createProgram();
  for (let [e, t] of [
    [n.VERTEX_SHADER, He],
    [n.FRAGMENT_SHADER, Ue],
  ]) {
    let r = n.createShader(e);
    (n.shaderSource(r, t), n.compileShader(r), n.attachShader(o, r));
  }
  if ((n.linkProgram(o), !n.getProgramParameter(o, n.LINK_STATUS)))
    return (
      console.warn(`The scissors could not be made.`, n.getProgramInfoLog(o)),
      null
    );
  n.useProgram(o);
  let s = (e) => n.getUniformLocation(o, e),
    c = (e) => {
      let t = n.createVertexArray();
      return (
        n.bindVertexArray(t),
        n.bindBuffer(n.ARRAY_BUFFER, n.createBuffer()),
        n.bufferData(n.ARRAY_BUFFER, e, n.STATIC_DRAW),
        [
          [`aPosition`, 3, 0],
          [`aNormal`, 3, 12],
          [`aKind`, 1, 24],
        ].forEach(([e, t, r]) => {
          let i = n.getAttribLocation(o, e);
          i < 0 ||
            (n.enableVertexAttribArray(i),
            n.vertexAttribPointer(i, t, n.FLOAT, !1, 28, r));
        }),
        { array: t, count: e.length / 7 }
      );
    },
    l = c(We(1, 0.002)),
    u = c(We(-1, -0.016)),
    d = c(Ge()),
    f = ((e, t) => {
      let n = document.createElement(`canvas`).getContext(`2d`);
      if (!n) return t;
      ((n.fillStyle = e), n.fillRect(0, 0, 1, 1));
      let [r, i, a] = n.getImageData(0, 0, 1, 1).data;
      return [r / 255, i / 255, a / 255];
    })(
      getComputedStyle(document.documentElement)
        .getPropertyValue(`--paper`)
        .trim() || `#eeeae3`,
      [0.93, 0.92, 0.89],
    ),
    p = { x: r * 0.44, y: i * 0.5 },
    m = 0.3,
    h = 0.2,
    g = (e) => {
      let [t, n] = [Math.cos(e), Math.sin(e)],
        [r, i] = [Math.cos(m), Math.sin(m)],
        [a, o] = [Math.cos(h), Math.sin(h)],
        s = [1, 0, 0, 0, a, o, 0, -o, a],
        c = [r, 0, -i, 0, 1, 0, i, 0, r],
        l = [t, n, 0, -n, t, 0, 0, 0, 1],
        u = (e, t) => {
          let n = Array(9).fill(0);
          for (let r = 0; r < 3; r += 1)
            for (let i = 0; i < 3; i += 1)
              for (let a = 0; a < 3; a += 1)
                n[r * 3 + i] += e[a * 3 + i] * t[r * 3 + a];
          return n;
        };
      return new Float32Array(u(l, u(c, s)));
    };
  return (
    n.enable(n.DEPTH_TEST),
    n.clearColor(0, 0, 0, 0),
    n.uniform2f(s(`uScale`), (e / r) * 2, (e / i) * 2),
    n.uniform2f(s(`uScrew`), (p.x / r) * 2 - 1, 1 - (p.y / i) * 2),
    n.uniform1f(s(`uOff`), 3.4),
    n.uniform3fv(s(`uPaper`), f),
    n.uniform3f(s(`uInk`), 0.075, 0.07, 0.066),
    {
      canvas: t,
      long: e,
      screw: p,
      draw(e, r = 0) {
        (n.viewport(0, 0, t.width, t.height),
          n.clear(n.COLOR_BUFFER_BIT | n.DEPTH_BUFFER_BIT),
          n.uniformMatrix3fv(s(`uTilt`), !1, g(r)),
          n.uniform1f(s(`uTurn`), -e / 2),
          n.bindVertexArray(u.array),
          n.drawArrays(n.TRIANGLES, 0, u.count),
          n.uniform1f(s(`uTurn`), e / 2),
          n.bindVertexArray(l.array),
          n.drawArrays(n.TRIANGLES, 0, l.count),
          n.uniform1f(s(`uTurn`), 0),
          n.bindVertexArray(d.array),
          n.drawArrays(n.TRIANGLES, 0, d.count));
      },
      destroy() {
        (t.remove(), n.getExtension(`WEBGL_lose_context`)?.loseContext());
      },
    }
  );
}
var qe = 24,
  Je = `http://www.w3.org/2000/svg`;
function Ye(e = document) {
  let t = e.querySelector(`[data-cut]`),
    n = t?.querySelector(`[data-cut-sheet]`),
    r = t?.querySelector(`[data-cut-note]`);
  if (!t || !n || !r) return () => {};
  let i = t.querySelector(`[data-cut-said]`),
    a = t.querySelector(`[data-cut-source]`),
    o = t.querySelector(`[data-cut-reset]`),
    s = t.querySelector(`[data-cut-send]`),
    c = [];
  for (let e of n.querySelectorAll(`[data-cut-line]`)) {
    let t = e.dataset.cutLine ?? ``,
      n = (e.textContent ?? ``).trim().split(/\s+/);
    ((e.textContent = ``),
      n.forEach((r, i) => {
        let a = document.createElement(`span`);
        ((a.dataset.cutWord = String(c.length)),
          (a.textContent = r),
          e.append(a, i < n.length - 1 ? ` ` : ``),
          c.push({ element: a, text: r, face: t }));
      }));
  }
  let l = null,
    u = !1,
    d = 0,
    f = () => (
      !l &&
        !u &&
        ((l = Ke(window.innerWidth < 600 ? 116 : 156)),
        l ? (l.canvas.className = `cut__pair`) : (u = !0)),
      l
    ),
    p = {
      x: 0,
      y: 0,
      shown: !1,
      down: !1,
      drawn: !1,
      run: 0,
      turn: -0.08,
      want: -0.08,
      open: 0.42,
      fromX: 0,
      fromY: 0,
      pointer: -1,
      frame: 0,
    },
    m = 0,
    h = !1,
    g = [],
    _ = 0,
    v = new Set(),
    y = (e) => (((e * 37) % 9) - 4) * 0.55,
    b = () => g.map((e) => c[e].text).join(` `),
    x = (e) => {
      (i &&
        (e?.did === `cut`
          ? (i.textContent = `Cut “${c[e.id].text}”. The note reads: ${b()}`)
          : e?.did === `back`
            ? (i.textContent = g.length
                ? `Put “${c[e.id].text}” back. The note reads: ${b()}`
                : `Put “${c[e.id].text}” back. The note is blank.`)
            : (i.textContent = g.length
                ? `The note reads: ${b()}`
                : `Nothing is cut yet.`)),
        a &&
          (a.textContent =
            e?.did === `cut`
              ? `Cut    Ctrl or ⌘ and X   “${c[e.id].text}”\nPaste  Ctrl or ⌘ and V   the note, place ${g.length}`
              : `Cut    Ctrl or ⌘ and X
Paste  Ctrl or ⌘ and V`));
    },
    S = () => {
      c.forEach(({ element: e }, t) => {
        let n = g.includes(t);
        (e.toggleAttribute(`data-out`, n),
          n
            ? e.setAttribute(`aria-label`, `${c[t].text}, cut out`)
            : e.removeAttribute(`aria-label`),
          e.toggleAttribute(`data-point`, t === _));
      });
      let e = new Map(
        [...r.querySelectorAll(`[data-slip]`)].map((e) => [
          Number(e.dataset.slip),
          e,
        ]),
      );
      (e.forEach((e, t) => !g.includes(t) && e.remove()),
        g.forEach((t, n) => {
          let i = e.get(t);
          (i ||
            ((i = document.createElement(`button`)),
            (i.type = `button`),
            (i.className = `cut__slip ${c[t].face}`),
            (i.dataset.slip = String(t)),
            i.style.setProperty(`--tilt`, `${y(t)}deg`),
            (i.textContent = c[t].text),
            i.setAttribute(`aria-label`, `${c[t].text}. Put it back`)),
            r.children[n] !== i && r.insertBefore(i, r.children[n] ?? null));
        }),
        r.toggleAttribute(`data-blank`, g.length === 0),
        s && (s.disabled = g.length === 0),
        o && (o.disabled = g.length === 0));
    },
    C = (e, t = !1) => {
      if (!J()) return;
      let n = r.querySelector(`[data-slip="${e}"]`);
      if (!n) return;
      let i = c[e].element.getBoundingClientRect(),
        a = n.getBoundingClientRect(),
        o = i.left - a.left,
        s = i.top - a.top,
        l = t ? null : f();
      if (!t) {
        if (l) {
          document.body.append(l.canvas);
          let e = (d += 1),
            t = performance.now();
          m = t + 320;
          let n = i.width + l.long * 0.3,
            r = (a) => {
              if (e !== d) return;
              let o = Math.min(1, (a - t) / 300);
              (l.draw(0.5 * (1 - o * o) + 0.05, -0.04),
                (l.canvas.style.transform = `translate3d(${(i.left - l.screw.x - l.long * 0.5 + n * o).toFixed(1)}px, ${(i.top - l.screw.y).toFixed(1)}px, 0)`),
                o < 1
                  ? requestAnimationFrame(r)
                  : p.shown
                    ? O()
                    : l.canvas.remove());
            };
          requestAnimationFrame(r);
        } else {
          u = !0;
          let e = document.createElementNS(Je, `svg`);
          (e.setAttribute(`class`, `cut__scissors`),
            e.setAttribute(`viewBox`, `0 0 24 24`),
            e.setAttribute(`aria-hidden`, `true`),
            (e.innerHTML = `<circle cx="5" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><path d="M7.5 7.6 L22 17 M7.5 16.4 L22 7"/>`),
            (e.style.left = `${i.left + window.scrollX}px`),
            (e.style.top = `${i.top + window.scrollY - 8}px`),
            document.body.append(e),
            e
              .animate(
                [
                  { transform: `translateX(-22px)` },
                  { transform: `translateX(${i.width - 6}px)` },
                ],
                { duration: 200, easing: `linear` },
              )
              .finished.catch(() => {})
              .then(() => e.remove()));
        }
      }
      let h = n.animate(
        [
          {
            transform: `translate(${o}px, ${s}px) rotate(0deg) scale(1)`,
            boxShadow: `0 0 0 rgb(0 0 0 / 0)`,
          },
          {
            offset: 0.3,
            transform: `translate(${o}px, ${s - 12}px) rotate(-4deg) scale(1.1)`,
            boxShadow: `0 12px 18px rgb(0 0 0 / 0.32)`,
          },
          { transform: `translate(0, 0) rotate(${y(e)}deg) scale(1)` },
        ],
        {
          duration: 560,
          delay: t ? 40 : 250,
          easing: `cubic-bezier(0.3, 0, 0.1, 1)`,
          fill: `backwards`,
        },
      );
      (n.setAttribute(`data-flying`, ``),
        v.add(h),
        h.finished
          .catch(() => {})
          .then(() => {
            (v.delete(h), n.removeAttribute(`data-flying`));
          }));
    },
    w = (e, t = !1, n = !1) => {
      if (c[e]) {
        if (g.includes(e)) {
          if (n) return;
          ((_ = e), T(e));
        } else
          ((_ = e),
            g.length >= qe
              ? (S(),
                i &&
                  (i.textContent = `The note is full at ${qe} words. Put one back to cut another.`))
              : (g.push(e), S(), x({ did: `cut`, id: e }), C(e, t)));
      }
    },
    T = (e) => {
      g.includes(e) &&
        ((g = g.filter((t) => t !== e)),
        S(),
        x({ did: `back`, id: e }),
        J() &&
          c[e].element.animate(
            [{ transform: `scale(1.18) rotate(-3deg)` }, { transform: `none` }],
            { duration: 260, easing: `cubic-bezier(0.2, 0.9, 0.25, 1.08)` },
          ));
    },
    E = (e) => {
      if (h) {
        h = !1;
        return;
      }
      let t = e.target.closest(`[data-cut-word]`);
      (t && w(Number(t.dataset.cutWord), p.shown),
        p.shown && ((p.open = 0.04), O()));
    },
    D = () => {
      p.frame = 0;
      let e = l;
      if (!e || !p.shown) return;
      if (performance.now() < m) {
        O();
        return;
      }
      p.turn += (p.want - p.turn) * 0.25;
      let t = p.down
        ? p.drawn
          ? 0.06 +
            0.4 * (0.5 + 0.5 * Math.cos((p.run / (e.long * 0.5)) * Math.PI * 2))
          : 0.07
        : 0.42;
      ((p.open += (t - p.open) * 0.45), e.draw(p.open, p.turn));
      let n = e.long * 0.2,
        r = p.x - Math.cos(p.turn) * n - e.screw.x,
        i = p.y + Math.sin(p.turn) * n - e.screw.y;
      ((e.canvas.style.transform = `translate3d(${r.toFixed(1)}px, ${i.toFixed(1)}px, 0)`),
        (Math.abs(t - p.open) > 0.004 || Math.abs(p.want - p.turn) > 0.004) &&
          O());
    },
    O = () => {
      p.frame ||= requestAnimationFrame(D);
    },
    k = (e) => {
      e !== p.shown &&
        (!e || f()) &&
        ((p.shown = e),
        n.toggleAttribute(`data-held`, e),
        l &&
          (e
            ? (document.body.append(l.canvas), (p.open = 0.42), O())
            : performance.now() >= m && l.canvas.remove()));
    },
    A = (e, t) => {
      let r = document.elementFromPoint(e, t)?.closest(`[data-cut-word]`);
      r && n.contains(r) && w(Number(r.dataset.cutWord), !0, !0);
    },
    j = (e, t, n, r) => {
      let i = Math.hypot(n - e, r - t),
        a = Math.max(1, Math.ceil(i / 10));
      for (let i = 1; i <= a; i += 1)
        A(e + ((n - e) * i) / a, t + ((r - t) * i) / a);
      return i;
    },
    M = (e, t) => {
      let r = n.getBoundingClientRect();
      return e >= r.left && e <= r.right && t >= r.top && t <= r.bottom;
    },
    N = (e) => {
      if (!J()) return;
      let t = e.pointerType === `touch`;
      if (p.down && e.pointerId !== p.pointer) return;
      let r = p.x,
        i = p.y;
      if (((p.x = e.clientX), (p.y = e.clientY), !p.down)) {
        t || ((p.want = -0.08), k(!0), O());
        return;
      }
      if (!p.drawn) {
        let r = Math.abs(p.x - p.fromX),
          i = Math.abs(p.y - p.fromY);
        if (Math.hypot(r, i) < 6 || (t && i > r)) return;
        ((p.drawn = !0), (h = !0));
        try {
          n.setPointerCapture(e.pointerId);
        } catch {}
        (k(!0), A(p.fromX, p.fromY));
      }
      let a = j(r, i, p.x, p.y);
      ((p.run += a),
        a > 1.5 &&
          (p.want = Math.max(
            -0.6,
            Math.min(
              0.6,
              -Math.atan2(
                (p.y - i) * Math.sign(p.x - r || 1),
                Math.abs(p.x - r),
              ),
            ),
          )),
        O());
    },
    P = (e) => {
      e.button === 0 &&
        J() &&
        ((p.down = !0),
        (p.drawn = !1),
        (p.run = 0),
        (p.pointer = e.pointerId),
        (p.x = p.fromX = e.clientX),
        (p.y = p.fromY = e.clientY),
        (h = !1),
        e.pointerType !== `touch` && e.preventDefault(),
        O());
    },
    F = (e) => {
      e.pointerId === p.pointer &&
        (p.drawn && e.type === `pointerup` && j(p.x, p.y, e.clientX, e.clientY),
        (p.down = !1),
        (p.pointer = -1),
        (p.want = -0.08),
        k(
          e.pointerType !== `touch` &&
            e.type !== `pointercancel` &&
            M(e.clientX, e.clientY),
        ),
        O());
    },
    I = (e) => {
      e.pointerType !== `touch` && !p.down && !M(e.clientX, e.clientY) && k(!1);
    },
    L = (e) => {
      let t = e.target.closest(`[data-slip]`);
      t && T(Number(t.dataset.slip));
    },
    R = (e) => {
      e.target === n &&
        (e.key === `ArrowRight` || e.key === `ArrowLeft`
          ? ((_ = Math.min(
              c.length - 1,
              Math.max(0, _ + (e.key === `ArrowRight` ? 1 : -1)),
            )),
            S(),
            c[_].element.scrollIntoView({ block: `nearest` }),
            i &&
              (i.textContent = `Scissors over “${c[_].text}”${g.includes(_) ? `, which is cut out` : ``}.`),
            e.preventDefault())
          : (e.key === `Enter` || e.key === ` `) && (w(_), e.preventDefault()));
    },
    z = () => {
      ((g = []), S(), x());
    },
    B = async () => {
      if (!g.length) return;
      let e = new URL(location.href);
      ((e.search = ``),
        (e.hash = `cut-title`),
        e.searchParams.set(`note`, g.join(`.`)));
      let t = b();
      try {
        navigator.share
          ? (await navigator.share({
              title: `A note from The Fold`,
              text: t,
              url: e.href,
            }),
            i && (i.textContent = `Sent.`))
          : (await navigator.clipboard.writeText(`${t}\n${e.href}`),
            i &&
              (i.textContent = `The note and its link are copied. Paste them where you like.`));
      } catch {
        i &&
          !navigator.share &&
          (i.textContent = `Copying was refused. The link is ${e.href}`);
      }
    },
    V = new URLSearchParams(location.search).get(`note`);
  return (
    V &&
      (g = V.split(`.`)
        .map(Number)
        .filter(
          (e, t, n) =>
            Number.isInteger(e) && e >= 0 && e < c.length && n.indexOf(e) === t,
        )
        .slice(0, qe)),
    n.addEventListener(`click`, E),
    n.addEventListener(`keydown`, R),
    n.addEventListener(`pointermove`, N),
    n.addEventListener(`pointerdown`, P),
    n.addEventListener(`pointerup`, F),
    n.addEventListener(`pointercancel`, F),
    n.addEventListener(`pointerleave`, I),
    r.addEventListener(`click`, L),
    o?.addEventListener(`click`, z),
    s?.addEventListener(`click`, B),
    S(),
    x(),
    V &&
      g.length &&
      i &&
      (i.textContent = `A note was sent to you. It reads: ${b()}`),
    () => {
      (v.forEach((e) => e.cancel()),
        (d += 1),
        cancelAnimationFrame(p.frame),
        n.removeEventListener(`pointermove`, N),
        n.removeEventListener(`pointerdown`, P),
        n.removeEventListener(`pointerup`, F),
        n.removeEventListener(`pointercancel`, F),
        n.removeEventListener(`pointerleave`, I),
        n.removeAttribute(`data-held`),
        l?.destroy(),
        document.querySelectorAll(`.cut__scissors`).forEach((e) => e.remove()),
        n.removeEventListener(`click`, E),
        n.removeEventListener(`keydown`, R),
        r.removeEventListener(`click`, L),
        o?.removeEventListener(`click`, z),
        s?.removeEventListener(`click`, B));
    }
  );
}
function Xe(e) {
  return new Intl.DateTimeFormat(`en-GB`, {
    weekday: `long`,
    day: `numeric`,
    month: `long`,
    year: `numeric`,
  })
    .format(e)
    .replace(`,`, ``);
}
var Ze = `fold-weather`,
  Qe = null,
  $e = () => (
    (Qe ??= (async () => {
      try {
        let e = JSON.parse(sessionStorage.getItem(Ze) ?? `null`);
        if (e && Date.now() - e.at < 12e5) return e.forecast;
      } catch {}
      try {
        let e = await fetch(`/api/weather`, {
          headers: { Accept: `application/json` },
        });
        if (!e.ok) return null;
        let t = await e.json();
        if (typeof t.degrees != `string` || typeof t.line != `string`)
          return null;
        try {
          sessionStorage.setItem(
            Ze,
            JSON.stringify({ at: Date.now(), forecast: t }),
          );
        } catch {}
        return t;
      } catch {
        return null;
      }
    })()),
    Qe
  );
$e();
function et(e = document) {
  e.querySelectorAll(`[data-today]`).forEach(
    (e) => (e.textContent = Xe(new Date())),
  );
  let t = e.querySelector(`[data-weather-degrees]`),
    n = e.querySelector(`[data-weather-line]`);
  if (!t || !n) return () => {};
  let r = !0;
  return (
    $e().then((e) => {
      r &&
        (e
          ? ((t.textContent = e.degrees),
            (n.textContent = e.place ? `${e.place}. ${e.line}` : e.line))
          : (n.textContent = `No forecast reached the press.`));
    }),
    () => {
      r = !1;
    }
  );
}
var tt = 0.58,
  nt = (84 * Math.PI) / 180,
  rt = 24,
  it = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aPlace;
uniform mat4 uView;
uniform float uShift;   // moves the picture so that the fold line is the top edge of the canvas
out vec3 vNormal;
out vec2 vPlace;
void main() {
  vNormal = aNormal;
  vPlace = aPlace;
  gl_Position = uView * vec4(aPosition, 1.0);
  gl_Position.y += uShift * gl_Position.w;
}`,
  at = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vPlace;
uniform sampler2D uPlate;
uniform int uKind;      // 0 the sheet, 1 the dark behind it
uniform float uBack;    // how far from flat the sheet is, 0 to 1
uniform float uDeep;    // the sheet's length in pixels
uniform vec3 uRoom;
out vec4 colour;

// The light is in front of the paper and a little above, so a sheet lying back is in shade.
const vec3 LIGHT = normalize(vec3(0.0, 0.25, 1.0));

void main() {
  if (uKind == 1) {
    // Darkest just under the fold, where the upper half shades it.
    colour = vec4(uRoom * (0.55 + 0.45 * smoothstep(0.0, 0.5, vPlace.y)), 1.0);
    return;
  }
  vec3 printed = texture(uPlate, vPlace).rgb;
  float lit = 0.3 + 0.7 * clamp(dot(normalize(vNormal), LIGHT), 0.0, 1.0);
  float flat_ = 0.3 + 0.7 * LIGHT.z;
  // The crease holds a shadow until the sheet is flat.
  float crease = 1.0 - 0.45 * uBack * exp(-vPlace.y * uDeep / 70.0);
  colour = vec4(printed * min(lit / flat_, 1.1) * crease, 1.0);
}`,
  ot = !1;
function st() {
  let e = document.createElement(`div`);
  ((e.style.cssText = `position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none`),
    document.body.append(e));
  let t = e.offsetHeight;
  return (e.remove(), Math.max(t, window.innerHeight));
}
function ct(e = document) {
  let t = e.querySelector(`.sheet`),
    n = t?.querySelector(`:scope > .fold`);
  if (
    (new URLSearchParams(location.search).has(`fold`) && (ot = !1),
    !t || !n || ot || !J())
  )
    return () => {};
  if (location.hash || n.getBoundingClientRect().top < window.innerHeight * 0.5)
    return ((ot = !0), () => {});
  let r = document.createElement(`canvas`),
    i = r.getContext(`webgl2`, { alpha: !1, antialias: !0 });
  if (!i) return () => {};
  let a = i.createProgram();
  for (let [e, t] of [
    [i.VERTEX_SHADER, it],
    [i.FRAGMENT_SHADER, at],
  ]) {
    let n = i.createShader(e);
    (i.shaderSource(n, t), i.compileShader(n), i.attachShader(a, n));
  }
  if ((i.linkProgram(a), !i.getProgramParameter(a, i.LINK_STATUS)))
    return () => {};
  i.useProgram(a);
  let o = (e) => i.getUniformLocation(a, e),
    s = {
      view: o(`uView`),
      shift: o(`uShift`),
      kind: o(`uKind`),
      back: o(`uBack`),
      deep: o(`uDeep`),
      room: o(`uRoom`),
      plate: o(`uPlate`),
    },
    c = new Float32Array(432);
  (i.bindBuffer(i.ARRAY_BUFFER, i.createBuffer()),
    i.bufferData(i.ARRAY_BUFFER, c.byteLength, i.DYNAMIC_DRAW));
  let l = (e, t, n) => {
    let r = i.getAttribLocation(a, e);
    r < 0 ||
      (i.enableVertexAttribArray(r),
      i.vertexAttribPointer(r, t, i.FLOAT, !1, 32, n));
  };
  (l(`aPosition`, 3, 0), l(`aNormal`, 3, 12), l(`aPlace`, 2, 24));
  let u = i.createTexture();
  (i.bindTexture(i.TEXTURE_2D, u),
    i.uniform1i(s.plate, 0),
    i.uniform3f(s.room, 0.05, 0.047, 0.045),
    (r.className = `fold-sheet`),
    r.setAttribute(`aria-hidden`, `true`),
    (r.style.visibility = `hidden`),
    document.body.append(r),
    t.setAttribute(`data-folded`, ``));
  let d = (30 * Math.PI) / 180,
    f = document.querySelector(`.slug`),
    p = 0,
    m = 0,
    h = 0,
    _ = -1,
    v = !1,
    y = () => {
      let e = [];
      for (let t = n.nextElementSibling; t; t = t.nextElementSibling) e.push(t);
      return e;
    },
    b = () => {
      let e = Math.round(n.getBoundingClientRect().bottom + window.scrollY);
      e !== _ && ((_ = e), (r.style.top = `${_}px`));
    },
    x = () => {
      if (!O) return;
      b();
      let e = Math.min(2, window.devicePixelRatio || 1),
        t = Math.min(4096, i.getParameter(i.MAX_TEXTURE_SIZE)),
        a = E(
          y(),
          p,
          m,
          0,
          Math.min(e, t / p, t / m),
          n.getBoundingClientRect().bottom,
        );
      (i.bindTexture(i.TEXTURE_2D, u),
        i.texImage2D(
          i.TEXTURE_2D,
          0,
          i.RGBA,
          i.RGBA,
          i.UNSIGNED_BYTE,
          a.canvas,
        ),
        g(a.canvas),
        i.generateMipmap(i.TEXTURE_2D),
        i.texParameteri(
          i.TEXTURE_2D,
          i.TEXTURE_MIN_FILTER,
          i.LINEAR_MIPMAP_LINEAR,
        ),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MAG_FILTER, i.LINEAR),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE));
      let o = i.getExtension(`EXT_texture_filter_anisotropic`);
      (o &&
        i.texParameterf(
          i.TEXTURE_2D,
          o.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(8, i.getParameter(o.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
        ),
        (v = !0),
        k(n.getBoundingClientRect().bottom),
        (r.style.visibility = ``),
        M());
    },
    S = () => {
      let e = Math.min(2, window.devicePixelRatio || 1);
      ((p = document.documentElement.clientWidth),
        (m = st()),
        (h = m / 2 / Math.tan(d / 2)),
        (r.width = Math.round(p * e)),
        (r.height = Math.round(m * e)),
        (r.style.width = `${p}px`),
        (r.style.height = `${m}px`),
        i.viewport(0, 0, r.width, r.height),
        i.uniformMatrix4fv(
          s.view,
          !1,
          F([0, 0, h], [0, 0, 0], 0, d, p / m, h * 0.05, h * 6),
        ),
        i.uniform1f(s.deep, m),
        b());
    },
    C = 0,
    w = 0,
    T = 0,
    D = 0,
    O = !0,
    k = (e) => {
      if (!v) return;
      let t = m / 2 - e,
        n = nt * (1 - C),
        r = 0,
        a = (e, t, n, i, a, o, s) => {
          (c.set([e, t, n, 0, i, a, o, s], r), (r += 8));
        };
      (a(-p / 2, t, 0, 0, 1, 0, 0),
        a(p / 2, t, 0, 0, 1, 1, 0),
        a(-p / 2, t - m, 0, 0, 1, 0, 1),
        a(p / 2, t - m, 0, 0, 1, 1, 1));
      let o = t,
        l = 0,
        u = m / rt;
      for (let e = 0; e <= rt; e += 1) {
        let t = e / rt,
          r = n * (0.86 + 0.28 * t);
        if (e > 0) {
          let e = n * (0.86 + 0.28 * (t - 0.5 / rt));
          ((o -= u * Math.cos(e)), (l -= u * Math.sin(e)));
        }
        (a(-p / 2, o, l, -Math.sin(r), Math.cos(r), 0, t),
          a(p / 2, o, l, -Math.sin(r), Math.cos(r), 1, t));
      }
      (i.bufferSubData(i.ARRAY_BUFFER, 0, c),
        i.uniform1f(s.shift, (2 * e) / m),
        i.uniform1i(s.kind, 1),
        i.drawArrays(i.TRIANGLE_STRIP, 0, 4),
        i.uniform1i(s.kind, 0),
        i.uniform1f(s.back, Math.min(1, Math.max(0, Math.sin(n)))),
        i.drawArrays(i.TRIANGLE_STRIP, 4, 50));
    },
    A = () => {
      O &&
        ((O = !1),
        (ot = !0),
        cancelAnimationFrame(D),
        clearTimeout(L),
        P(),
        z.forEach(([e, t, n]) => e.removeEventListener(t, n)),
        t.removeAttribute(`data-folded`),
        r
          .animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: W(`--t-snap`) || 120,
            easing: `linear`,
            fill: `forwards`,
          })
          .finished.finally(() => {
            (r.remove(), i.getExtension(`WEBGL_lose_context`)?.loseContext());
          }));
    },
    j = (e) => {
      if (((D = 0), !O)) return;
      let t = n.getBoundingClientRect().bottom;
      if (t < -m * 0.25) {
        A();
        return;
      }
      let r = window.innerHeight - (f?.offsetHeight ?? 0),
        i = Math.min(1, Math.max(0, (r - t) / (m * tt))),
        a = Math.min(0.034, T ? (e - T) / 1e3 : 0.016);
      ((T = e), (w += (95 * (i - C) - 13.5 * w) * a), (C += w * a), k(t));
      let o = Math.abs(i - C) < 0.0015 && Math.abs(w) < 0.02;
      o && i >= 1 ? A() : o ? (T = 0) : (D = requestAnimationFrame(j));
    },
    M = () => {
      O && !D && (D = requestAnimationFrame(j));
    },
    N = 0,
    P = () => {
      (cancelAnimationFrame(N), (N = 0));
    },
    I = () => {
      if (
        !O ||
        window.scrollY > 2 ||
        n.getBoundingClientRect().top > window.innerHeight
      )
        return;
      if (document.querySelector(`canvas.press`)) {
        L = window.setTimeout(I, 1500);
        return;
      }
      let e = performance.now(),
        t = Math.min(64, window.innerHeight * 0.07),
        r = (n) => {
          let i = (n - e) / 900;
          if (i >= 1) {
            (window.scrollTo(0, 0), (N = 0));
            return;
          }
          let a =
            i < 0.35 ? 1 - (1 - i / 0.35) ** 3 : (1 - (i - 0.35) / 0.65) ** 2;
          (window.scrollTo(0, t * a), (N = requestAnimationFrame(r)));
        };
      N = requestAnimationFrame(r);
    },
    L = window.setTimeout(I, 7e3),
    R = () => {
      (clearTimeout(L), P());
    },
    z = [
      [window, `scroll`, M],
      [
        window,
        `resize`,
        () => {
          document.documentElement.clientWidth === p ? M() : (S(), x());
        },
      ],
      [
        document.documentElement,
        `fold:proof`,
        () => requestAnimationFrame(() => requestAnimationFrame(x)),
      ],
      [window, `wheel`, R],
      [window, `touchstart`, R],
      [window, `keydown`, R],
      [window, `pointerdown`, R],
    ];
  return (
    z.forEach(([e, t, n]) => e.addEventListener(t, n, { passive: !0 })),
    S(),
    document.fonts.ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => requestAnimationFrame(x)),
      ),
    ),
    () => {
      O &&
        ((O = !1),
        cancelAnimationFrame(D),
        clearTimeout(L),
        P(),
        z.forEach(([e, t, n]) => e.removeEventListener(t, n)),
        t.removeAttribute(`data-folded`),
        r.remove());
    }
  );
}
var lt = { turn: -0.44, open: 0, tilt: 0 },
  Z = (e) => {
    let t = Math.round(255 * (1 - Math.min(1, Math.max(0, e))));
    return `rgb(${t},${t},${t})`;
  };
function ut(e, t, n, r, i, a) {
  let o = e.createLinearGradient(t, n, r, i);
  for (let [e, t] of a) o.addColorStop(e, Z(t));
  return o;
}
function dt(e) {
  let t = e;
  return () => ((t = (t * 1664525 + 1013904223) % 4294967296), t / 4294967296);
}
function ft(e, t, n, r, i) {
  ((e.shadowColor = `rgba(0,0,0,${t})`),
    (e.shadowBlur = n),
    (e.shadowOffsetX = r),
    (e.shadowOffsetY = i));
}
function pt(e) {
  ((e.shadowColor = `transparent`),
    (e.shadowBlur = 0),
    (e.shadowOffsetX = 0),
    (e.shadowOffsetY = 0));
}
function mt(e, t, n, r, i, a, o = 0.055) {
  let s = dt(i),
    c = Math.min(t, n * 2.4);
  e.fillStyle = Z(a);
  for (let i of r) {
    let r = t * 0.06;
    for (; r < t * 0.94;) {
      let a = c * (0.04 + s() * 0.09);
      if (r + a > t * 0.94) break;
      (e.fillRect(r, n * i, a, n * o), (r += a + c * 0.02));
    }
  }
}
var ht = (e) => Math.min(1, Math.max(0, e)),
  gt = (e) => {
    let t = ht(e);
    return t * t * (3 - 2 * t);
  };
function _t(e, t, n, r, i, a, o, s) {
  let c = dt(o),
    l = t;
  for (; l < n;) {
    let t = a * (0.05 + c() * 0.09);
    if (l + t > n) break;
    ((!s || l + t < s[0] || l > s[1]) && e.fillRect(l, r, t, i),
      (l += t + a * 0.022));
  }
}
var vt = [0, 1].map(() =>
    typeof document > `u` ? null : document.createElement(`canvas`),
  ),
  yt = {
    fold(e, t, n, r) {
      if (r !== `k`) return;
      ((e.fillStyle = ut(e, 0, 0, 0, n, [
        [0, 0.12],
        [1, 0.3],
      ])),
        e.fillRect(0, 0, t, n));
      let i = Math.min(t * 0.6, n * 1.55),
        a = i * 0.52;
      (e.save(),
        e.translate(t * 0.5, n * 0.5),
        e.rotate(-0.07),
        ft(e, 0.55, n * 0.09, n * 0.03, n * 0.07),
        (e.fillStyle = Z(0.14)),
        e.fillRect(-i / 2 + i * 0.012, -a / 2 + a * 0.05, i, a),
        pt(e),
        (e.fillStyle = ut(e, 0, -a / 2, 0, a / 2, [
          [0, 0],
          [0.82, 0.015],
          [1, 0.12],
        ])),
        e.fillRect(-i / 2, -a / 2, i, a));
      let o = -i / 2 + i * 0.05,
        s = i * 0.9;
      ((e.fillStyle = Z(0.92)),
        e.fillRect(-i * 0.2, -a / 2 + a * 0.07, i * 0.4, a * 0.13),
        (e.fillStyle = Z(0.7)),
        e.fillRect(o, -a / 2 + a * 0.25, s, a * 0.012),
        (e.fillStyle = Z(0.88)),
        e.fillRect(o, -a / 2 + a * 0.31, s * 0.62, a * 0.1),
        e.fillRect(o, -a / 2 + a * 0.44, s * 0.5, a * 0.1),
        (e.fillStyle = ut(e, 0, -a / 2 + a * 0.3, i * 0.3, a * 0.1, [
          [0, 0.62],
          [1, 0.34],
        ])),
        e.fillRect(o + s * 0.68, -a / 2 + a * 0.31, s * 0.32, a * 0.5),
        (e.fillStyle = Z(0.26)));
      for (let t = 0; t < 3; t += 1)
        for (let n = 0; n < 5; n += 1)
          e.fillRect(
            o + t * s * 0.225,
            -a / 2 + a * (0.61 + n * 0.07),
            s * 0.195,
            a * 0.03,
          );
      e.restore();
    },
    front(e, t, n, r, i = lt) {
      let a = e,
        o = Math.min(1, Math.max(0, i.open)),
        s = Math.min(t * 0.6, n * 0.88) * (1 - o * 0.12),
        c = s * 0.7,
        l = Math.PI * (1 - o),
        u = Math.cos(i.turn),
        d = Math.sin(i.turn),
        f = 0.3 + i.tilt,
        p = Math.cos(f),
        m = Math.sin(f),
        h = t * (0.43 - i.turn * 0.05),
        g = n * (0.81 - o * 0.3),
        _ = {
          x: t * (0.74 + i.turn * 0.07),
          y: n * 0.48,
          r: Math.min(t * 0.26, n * 0.6),
        },
        v = s * 3.2,
        y = (e, t, n) => {
          let r = e * u + n * d,
            i = -e * d + n * u;
          return [r, t * p - i * m, t * m + i * p];
        },
        b = (e, t, n) => {
          let r = y(e, t, n),
            i = v / (v - r[2]);
          return [h + r[0] * i, g - r[1] * i];
        },
        x = [-0.3, 0.1, 0.95],
        S = (e) => {
          let t = y(...e),
            n = t[2] >= 0;
          return {
            coverage:
              0.012 +
              0.22 *
                (1 -
                  Math.max(
                    0,
                    (n ? 1 : -1) * (t[0] * x[0] + t[1] * x[1] + t[2] * x[2]),
                  )) **
                  1.6,
            front: n,
          };
        },
        C = (e, t) => (n, r) =>
          b(e[0] + n + t[0] * r, e[1] + t[1] * r, e[2] + t[2] * r),
        w = (e) => {
          (a.beginPath(),
            a.moveTo(...e(-s / 2, 0)),
            a.lineTo(...e(s / 2, 0)),
            a.lineTo(...e(s / 2, c)),
            a.lineTo(...e(-s / 2, c)),
            a.closePath());
        },
        T = a,
        E = Math.max(1, Math.abs(T.getTransform().a) * 1.6),
        D = (e, t, n) => {
          let r = Math.max(1, Math.ceil(s * E)),
            i = Math.max(1, Math.ceil(c * E));
          (t.width !== r && (t.width = r),
            t.height !== i && (t.height = i),
            (a = t.getContext(`2d`)),
            a.setTransform(E, 0, 0, E, (s / 2) * E, 0),
            n(),
            (a = T));
          for (let n = 0; n < 12; n += 1) {
            let o = -s / 2 + (n * s) / 12,
              l = o + s / 12,
              u = (o + l) / 2,
              d = e(u, 0),
              f = e(u, c),
              p = e(o, 0),
              m = e(l, 0),
              h = (m[0] - p[0]) / (l - o),
              g = (m[1] - p[1]) / (l - o),
              _ = (f[0] - d[0]) / c,
              v = (f[1] - d[1]) / c,
              y = n < 11 ? 1.2 : 0,
              b = (o + s / 2) * E,
              x = Math.min(r - b, (l - o + y) * E);
            (a.save(),
              a.transform(h, g, _, v, d[0] - h * u, d[1] - g * u),
              a.drawImage(t, b, 0, x, i, o, 0, x / E, c),
              a.restore());
          }
        },
        O = () => a.fillRect(-s / 2 - 1, -1, s + 2, c + 2),
        k = s * 0.024,
        A = C([0, c, 0], [0, -1, 0]),
        j = C([0, c, -k], [0, -1, 0]),
        M = C([0, 0, -k], [0, -Math.cos(l), -Math.sin(l)]),
        N = S([0, -Math.sin(l), Math.cos(l)]),
        P = S([0, 0, 1]);
      if (r === `second`) {
        ((a.fillStyle = Z(0.92)),
          a.beginPath(),
          a.arc(_.x, _.y, _.r, 0, Math.PI * 2),
          a.fill(),
          (a.fillStyle = Z(0)));
        for (let e of [M, j, A]) (w(e), a.fill());
        return;
      }
      ((a.fillStyle = ut(a, 0, 0, 0, n, [
        [0, 0.3],
        [1, 0.46],
      ])),
        a.fillRect(0, 0, t, n),
        (a.fillStyle = Z(0.03)),
        a.beginPath(),
        a.arc(_.x, _.y, _.r, 0, Math.PI * 2),
        a.fill());
      let F = -s / 2 + s * 0.05,
        I = s * 0.9;
      (ft(a, 0.6, n * 0.08, n * 0.035, n * 0.06),
        (a.fillStyle = Z(N.coverage)),
        w(M),
        a.fill(),
        pt(a),
        D(M, vt[0], () => {
          if (((a.fillStyle = Z(N.coverage)), O(), !N.front)) {
            a.fillStyle = Z(N.coverage + 0.2);
            for (let e = 0; e < 6; e += 1)
              for (let t = 0; 0.08 + t * 0.05 < 0.94; t += 1)
                a.fillRect(
                  F + e * I * 0.17,
                  c * (0.08 + t * 0.05),
                  I * 0.15,
                  c * 0.02,
                );
          } else {
            ((a.fillStyle = Z(0.34)), a.fillRect(F, 0, I * 0.64, c * 0.2));
            for (let e = 0; e < 4; e += 1) {
              let t = F + e * I * 0.255,
                n = e < 3 ? 0.27 : 0.04;
              (e < 3 &&
                ((a.fillStyle = Z(0.9)),
                a.fillRect(
                  t,
                  c * 0.245,
                  I * (e === 1 ? 0.16 : 0.21),
                  c * 0.035,
                )),
                (a.fillStyle = Z(0.46)));
              for (let e = 0; n + 0.06 + e * 0.034 < 0.94; e += 1)
                a.fillRect(
                  t,
                  c * (n + 0.06 + e * 0.034),
                  I * (e % 6 == 5 ? 0.14 : 0.235),
                  c * 0.014,
                );
            }
          }
        }),
        ft(a, 0.64, n * 0.08, n * 0.035, n * 0.06),
        (a.fillStyle = Z(Math.min(0.7, P.coverage + 0.22))),
        w(j),
        a.fill(),
        pt(a),
        D(A, vt[1], () => {
          ((a.fillStyle = ut(a, 0, 0, 0, c, [
            [0, P.coverage],
            [0.86, P.coverage + 0.012],
            [1, P.coverage + 0.1],
          ])),
            O(),
            (a.fillStyle = Z(0.96)),
            (a.textAlign = `center`),
            (a.textBaseline = `alphabetic`),
            (a.font = `400 ${s * 0.17}px Pavilion, Georgia, serif`),
            a.fillText(`The Fold`, 0, c * 0.21),
            a.fillRect(F, c * 0.255, I, c * 0.008),
            a.fillRect(F, c * 0.3, I, c * 0.008),
            (a.fillStyle = Z(0.5)),
            a.fillRect(F, c * 0.272, I * 0.18, c * 0.016),
            a.fillRect(F + I * 0.82, c * 0.272, I * 0.18, c * 0.016),
            (a.fillStyle = Z(0.94)),
            (a.textAlign = `left`),
            (a.font = `700 ${s * 0.072}px 'Atelier Fleur', Georgia, serif`),
            a.fillText(`Best stories move to the top half`, F, c * 0.42, I));
          let e = c * 0.48,
            t = I * 0.64,
            n = c * 0.52;
          ((a.fillStyle = Z(0.34)),
            a.fillRect(F, e, t, n + 2),
            (a.fillStyle = Z(0.62)),
            a.beginPath(),
            a.arc(F + t * 0.72, e + n * 0.46, n * 0.36, 0, Math.PI * 2),
            a.fill(),
            a.save(),
            a.beginPath(),
            a.rect(F, e, t, n + 2),
            a.clip(),
            a.translate(F + t * 0.42, e + n * 0.18),
            a.rotate(-0.07),
            (a.fillStyle = Z(0)),
            a.fillRect(-t * 0.33, 0, t * 0.66, n * 1.2),
            (a.fillStyle = Z(0.9)),
            a.fillRect(-t * 0.15, n * 0.08, t * 0.3, n * 0.09),
            a.fillRect(-t * 0.29, n * 0.25, t * 0.5, n * 0.06),
            a.restore());
          let r = F + I * 0.68;
          ((a.fillStyle = Z(0.9)),
            a.fillRect(r, e, I * 0.3, c * 0.04),
            a.fillRect(r, e + c * 0.06, I * 0.2, c * 0.04),
            (a.fillStyle = Z(0.4)));
          for (let t = 0; t < 11; t += 1)
            a.fillRect(
              r,
              e + c * (0.14 + t * 0.034),
              I * (t % 5 == 4 ? 0.2 : 0.32),
              c * 0.014,
            );
        }));
    },
    web(e, t, n, r) {
      if (r !== `k`) return;
      ((e.fillStyle = ut(e, 0, 0, 0, n, [
        [0, 0.1],
        [1, 0.3],
      ])),
        e.fillRect(0, 0, t, n));
      let i = n * 0.4,
        a = Math.max(t * 0.27, i + n * 0.08),
        o = n * 0.54,
        s = n * 0.17,
        c = t * 0.8,
        l = n * 0.5;
      (ft(e, 0.45, n * 0.06, 0, n * 0.05),
        (e.fillStyle = Z(0.02)),
        e.beginPath(),
        e.moveTo(a, o - i),
        e.lineTo(c, l - s),
        e.arc(c, l, s, -Math.PI / 2, 0),
        e.lineTo(c + s, n),
        e.lineTo(c + s - n * 0.035, n),
        e.lineTo(c + s - n * 0.035, l),
        e.arc(c, l, s - n * 0.035, 0, -Math.PI / 2, !0),
        e.lineTo(a, o - i + n * 0.035),
        e.closePath(),
        e.fill(),
        pt(e));
      let u = e.createRadialGradient(
        c - s * 0.3,
        l - s * 0.3,
        s * 0.1,
        c,
        l,
        s,
      );
      (u.addColorStop(0, Z(0.35)),
        u.addColorStop(1, Z(0.9)),
        (e.fillStyle = u),
        e.beginPath(),
        e.arc(c, l, s - n * 0.035, 0, Math.PI * 2),
        e.fill(),
        ft(e, 0.5, n * 0.08, n * 0.02, n * 0.06));
      let d = e.createRadialGradient(
        a - i * 0.25,
        o - i * 0.3,
        i * 0.1,
        a,
        o,
        i,
      );
      (d.addColorStop(0, Z(0)),
        d.addColorStop(1, Z(0.16)),
        (e.fillStyle = d),
        e.beginPath(),
        e.arc(a, o, i, 0, Math.PI * 2),
        e.fill(),
        pt(e),
        (e.strokeStyle = Z(0.34)),
        (e.lineWidth = Math.max(1, n * 0.012)));
      for (let t = 0.38; t < 1; t += 0.155)
        (e.beginPath(), e.arc(a, o, i * t, 0, Math.PI * 2), e.stroke());
      ((e.fillStyle = Z(0.6)),
        e.beginPath(),
        e.arc(a, o, i * 0.24, 0, Math.PI * 2),
        e.fill(),
        (e.fillStyle = Z(0.96)),
        e.beginPath(),
        e.arc(a, o, i * 0.15, 0, Math.PI * 2),
        e.fill());
    },
    markup(e, t, n, r, i) {
      let a = Math.min(1, Math.max(0, i?.open ?? 0.62)),
        o = Math.min(t * 0.78, n * 3.2),
        s = o * 0.085,
        c = Math.PI - 0.36,
        l = n * 0.68 + n * 0.086,
        u = t * 0.12,
        d = u + t * 0.62 * a;
      if (r === `k`) {
        ((e.fillStyle = Z(0.03)), e.fillRect(0, 0, t, n));
        let r = dt(7);
        e.fillStyle = Z(0.36);
        for (let i = 0; i < 6; i += 1) {
          let a = n * (0.14 + i * 0.135),
            o = t * 0.06;
          for (; o < t * 0.92;) {
            let i = t * (0.03 + r() * 0.07);
            if (o + i > t * 0.94) break;
            (e.fillRect(o, a, i, n * 0.055), (o += i + t * 0.014));
          }
        }
        ((e.fillStyle = Z(0.95)),
          e.fillRect(t * 0.1, n * 0.275 + n * 0.018, t * 0.2, n * 0.02));
      }
      (e.save(),
        e.translate(d - (o / 2) * Math.cos(c), l - (o / 2) * Math.sin(c)),
        e.rotate(c));
      let f = -o / 2,
        p = o * 0.13,
        m = o / 2 - p;
      (r === `k`
        ? (ft(e, 0.5, n * 0.07, n * 0.02, n * 0.09),
          (e.fillStyle = Z(0.3)),
          e.fillRect(f, -s / 2, o - p * 0.4, s),
          pt(e),
          (e.fillStyle = Z(0.06)),
          e.fillRect(f, -s / 2, m - f, s / 3),
          (e.fillStyle = Z(0.2)),
          e.fillRect(f, -s / 6, m - f, s / 3),
          (e.fillStyle = Z(0.46)),
          e.fillRect(f, s / 6, m - f, s / 3),
          (e.fillStyle = ut(e, 0, -s / 2, 0, s / 2, [
            [0, 0.04],
            [1, 0.3],
          ])),
          e.beginPath(),
          e.moveTo(m, -s / 2),
          e.lineTo(o / 2, 0),
          e.lineTo(m, s / 2),
          e.closePath(),
          e.fill(),
          (e.fillStyle = Z(0.75)),
          e.fillRect(f, -s / 2, o * 0.035, s))
        : ((e.fillStyle = Z(0.88)),
          e.fillRect(f + o * 0.035, -s / 2, m - f - o * 0.035, s),
          e.beginPath(),
          e.moveTo(o / 2 - p * 0.38, -s * 0.19),
          e.lineTo(o / 2, 0),
          e.lineTo(o / 2 - p * 0.38, s * 0.19),
          e.closePath(),
          e.fill()),
        e.restore(),
        r === `second` &&
          ((e.fillStyle = Z(0.9)),
          e.fillRect(u, l - n * 0.011, Math.max(0, d - u), n * 0.022)));
    },
    leading(e, t, n, r, i) {
      if (r !== `k`) return;
      let a = Math.min(1, Math.max(0, i?.open ?? 1));
      ((e.fillStyle = ut(e, 0, 0, 0, n, [
        [0, 0.1],
        [1, 0.22],
      ])),
        e.fillRect(0, 0, t, n));
      let o = dt(21),
        s = n * 0.135,
        c = n * 0.05 * a,
        l = n * 0.03 * a,
        u = s + c + l,
        d = (n - (4 * u - c - l)) / 2,
        f = t * 0.07,
        p = t * 0.9;
      for (let r = 0; r < 4; r += 1) {
        let i = d + r * u,
          m = f;
        for (; m < p - t * 0.012;) {
          let n = Math.min(t * (0.012 + o() * 0.022), p - m);
          ((e.fillStyle = ut(e, 0, i, 0, i + s, [
            [0, 0.62],
            [0.2, 0.86],
            [1, 0.95],
          ])),
            e.fillRect(m, i, n - 1, s),
            (m += n),
            o() < 0.17 && (m += t * 0.012));
        }
        if (r === 3 || c < 0.5) continue;
        let h = r === 1;
        (e.save(),
          h &&
            (e.translate(t * (0.05 + 0.62 * (1 - a)), n * 0.012 * a),
            e.rotate(0.035),
            ft(e, 0.6, n * 0.06, 0, n * 0.045)),
          (e.fillStyle = ut(e, 0, i + s, 0, i + s + c + n * 0.02, [
            [0, 0],
            [0.6, 0.03],
            [1, 0.2],
          ])),
          e.fillRect(f, i + s + l * 0.4, p - f, c),
          e.restore(),
          pt(e));
      }
    },
    cut(e, t, n, r, i) {
      if (r !== `k`) return;
      let a = Math.min(1, Math.max(0, i?.open ?? 0.5)),
        o = i ? 0.03 + 0.2 * Math.abs(Math.cos(a * Math.PI * 3)) : 0.2;
      ((e.fillStyle = Z(0.03)), e.fillRect(0, 0, t, n));
      let s = dt(3);
      e.fillStyle = Z(0.24);
      for (let r of [0.14, 0.27, 0.68, 0.81]) {
        let i = t * 0.06;
        for (; i < t * 0.92;) {
          let a = t * (0.03 + s() * 0.07);
          if (i + a > t * 0.94) break;
          (e.fillRect(i, n * r, a, n * 0.05), (i += a + t * 0.014));
        }
      }
      let c = Math.min(t * 0.36, n * 1.25),
        l = t * (0.3 + 0.28 * a),
        u = n * 0.5;
      e.fillStyle = Z(0.7);
      for (let r = t * 0.05; r < t * 0.95; r += t * 0.03)
        r > l + c * 0.5 &&
          e.fillRect(r, n * 0.5 - n * 0.008, t * 0.016, n * 0.016);
      ((e.fillStyle = Z(0.55)),
        e.fillRect(
          0,
          n * 0.5 - n * 0.012,
          Math.max(0, l - c * 0.1),
          n * 0.024,
        ));
      let d = (t) => {
        (e.save(),
          e.translate(l, u),
          e.rotate(t * o),
          ft(e, 0.45, n * 0.05, n * 0.015, n * 0.06),
          (e.fillStyle = ut(
            e,
            0,
            -c * 0.07,
            0,
            c * 0.07,
            t > 0
              ? [
                  [0, 0.3],
                  [1, 0.8],
                ]
              : [
                  [0, 0.75],
                  [1, 0.35],
                ],
          )),
          e.beginPath(),
          e.moveTo(-c * 0.1, -t * c * 0.055),
          e.lineTo(c * 1.02, t * c * 0.005),
          e.lineTo(-c * 0.1, t * c * 0.075),
          e.closePath(),
          e.fill(),
          (e.strokeStyle = Z(0.9)),
          (e.lineWidth = c * 0.075),
          (e.lineCap = `round`),
          e.beginPath(),
          e.moveTo(-c * 0.08, t * c * 0.01),
          e.lineTo(-c * 0.42, -t * c * 0.02),
          e.stroke(),
          e.beginPath(),
          e.ellipse(
            -c * 0.64,
            -t * c * 0.045,
            c * 0.2,
            c * 0.135,
            t * 0.1,
            0,
            Math.PI * 2,
          ),
          e.stroke(),
          e.restore(),
          pt(e));
      };
      (d(1),
        d(-1),
        (e.fillStyle = Z(0.96)),
        e.beginPath(),
        e.arc(l, u, c * 0.045, 0, Math.PI * 2),
        e.fill(),
        (e.fillStyle = Z(0.2)),
        e.beginPath(),
        e.arc(l, u, c * 0.018, 0, Math.PI * 2),
        e.fill());
    },
    spiked(e, t, n, r, i) {
      if (r !== `k`) return;
      let a = Math.min(1, Math.max(0, i?.open ?? 1)),
        o = a * a * (3 - 2 * a),
        s = dt((i?.seed ?? 1) * 7919 + 13);
      ((e.fillStyle = ut(e, 0, 0, 0, n, [
        [0, 0.24],
        [1, 0.4],
      ])),
        e.fillRect(0, 0, t, n));
      let c = n * 0.86,
        l = Math.min(t * 0.82, c * 0.74),
        u = t / 2,
        d = n / 2,
        f = Math.min(t, n) * 0.3,
        p = (s() - 0.5) * 0.5 * (1 - o),
        m = [];
      for (let e = 0; e <= 7; e += 1)
        for (let t = 0; t <= 6; t += 1) {
          let r = (t / 6 - 0.5) * l,
            i = (e / 7 - 0.5) * c,
            a = Math.min(1, Math.hypot(r / (l / 2), i / (c / 2))),
            h = Math.atan2(i, r) + (s() - 0.5) * 1.1,
            g = f * a * (0.62 + s() * 0.5),
            _ = Math.cos(h) * g,
            v = Math.sin(h) * g * 0.88 + n * 0.05,
            y = _ + (r - _) * o,
            b = v + (i - v) * o;
          m.push([
            u + y * Math.cos(p) - b * Math.sin(p),
            d + y * Math.sin(p) + b * Math.cos(p),
          ]);
        }
      let h = (e, t) => m[t * 7 + e];
      (e.save(),
        ft(e, 0.62, n * 0.09, n * 0.02, n * (0.05 + 0.03 * (1 - o))),
        (e.fillStyle = Z(0.3)),
        e.beginPath(),
        e.moveTo(...h(0, 0)));
      for (let t = 1; t <= 6; t += 1) e.lineTo(...h(t, 0));
      for (let t = 1; t <= 7; t += 1) e.lineTo(...h(6, t));
      for (let t = 5; t >= 0; --t) e.lineTo(...h(t, 7));
      for (let t = 6; t >= 1; --t) e.lineTo(...h(0, t));
      (e.closePath(), e.fill(), e.restore(), pt(e));
      let g = 0.62 * (1 - o) + 0.06;
      for (let t = 0; t < 7; t += 1)
        for (let n = 0; n < 6; n += 1) {
          let r = [h(n, t), h(n + 1, t), h(n + 1, t + 1), h(n, t + 1)];
          for (let t of [
            [0, 1, 2],
            [0, 2, 3],
          ]) {
            let n = s();
            ((e.fillStyle = Z(0.012 + n * n * g)),
              (e.strokeStyle = e.fillStyle),
              (e.lineWidth = 0.8),
              e.beginPath(),
              e.moveTo(...r[t[0]]),
              e.lineTo(...r[t[1]]),
              e.lineTo(...r[t[2]]),
              e.closePath(),
              e.fill(),
              e.stroke());
          }
        }
      let _ = Math.max(0, (o - 0.72) / 0.28);
      if (_ > 0) {
        let t = u - l / 2 + l * 0.08,
          n = l * 0.84,
          r = d - c / 2,
          i = (e) => Z(e * _);
        ((e.fillStyle = i(0.9)),
          e.fillRect(u - n * 0.22, r + c * 0.06, n * 0.44, c * 0.05),
          e.fillRect(t, r + c * 0.14, n, c * 0.008),
          e.fillRect(t, r + c * 0.19, n * (0.7 + s() * 0.3), c * 0.06),
          e.fillRect(t, r + c * 0.27, n * (0.4 + s() * 0.4), c * 0.06),
          (e.fillStyle = i(0.5)),
          e.fillRect(t, r + c * 0.37, n * 0.56, c * 0.26),
          (e.fillStyle = i(0.42)));
        for (let i = 0; i < 9; i += 1)
          e.fillRect(
            t + n * 0.62,
            r + c * (0.375 + i * 0.03),
            n * (i % 4 == 3 ? 0.24 : 0.38),
            c * 0.012,
          );
        for (let i = 0; i < 3; i += 1)
          for (let a = 0; a < 8; a += 1)
            e.fillRect(
              t + i * n * 0.345,
              r + c * (0.67 + a * 0.03),
              n * (a === 7 ? 0.2 : 0.31),
              c * 0.012,
            );
      }
    },
    clock(e, t, n, r, i) {
      if (r !== `k`) return;
      let a = i ? i.open : 0.847;
      ((e.fillStyle = Z(0.03)),
        e.fillRect(0, 0, t, n),
        mt(e, t, n, [0.12, 0.28, 0.44, 0.6, 0.76], 11, 0.26));
      let o = Math.min(n * 0.41, t * 0.32),
        s = t / 2,
        c = n / 2;
      (ft(e, 0.5, o * 0.3, o * 0.06, o * 0.14),
        (e.fillStyle = Z(0.96)),
        e.beginPath(),
        e.arc(s, c, o, 0, Math.PI * 2),
        e.fill(),
        pt(e),
        (e.fillStyle = Z(0)),
        e.beginPath(),
        e.arc(s, c, o * 0.84, 0, Math.PI * 2),
        e.fill(),
        (e.strokeStyle = Z(0.9)),
        (e.lineCap = `butt`));
      for (let t = 0; t < 12; t += 1) {
        let n = (t / 12) * Math.PI * 2,
          r = t % 3 == 0 ? 0.58 : 0.68;
        ((e.lineWidth = o * (t % 3 == 0 ? 0.09 : 0.05)),
          e.beginPath(),
          e.moveTo(s + Math.sin(n) * o * r, c - Math.cos(n) * o * r),
          e.lineTo(s + Math.sin(n) * o * 0.78, c - Math.cos(n) * o * 0.78),
          e.stroke());
      }
      let l = (t, n, r) => {
        let i = t * Math.PI * 2;
        ((e.lineWidth = o * r),
          e.beginPath(),
          e.moveTo(s - Math.sin(i) * o * 0.1, c + Math.cos(i) * o * 0.1),
          e.lineTo(s + Math.sin(i) * o * n, c - Math.cos(i) * o * n),
          e.stroke());
      };
      ((e.strokeStyle = Z(0.97)),
        (e.lineCap = `round`),
        l(a, 0.4, 0.15),
        l((a * 12) % 1, 0.64, 0.1),
        (e.fillStyle = Z(0.97)),
        e.beginPath(),
        e.arc(s, c, o * 0.1, 0, Math.PI * 2),
        e.fill());
    },
    correct(e, t, n, r, i) {
      let a = i ? i.open : 0.8,
        o = Math.min(1, Math.max(0, a / 0.26)),
        s = Math.min(1, Math.max(0, (a - 0.34) / 0.3)),
        c = Math.min(t, n * 2.2),
        l = c * 0.3,
        u = t / 2 - l * 0.62,
        d = n * 0.56,
        f = n * 0.075;
      if (r === `k`) {
        ((e.fillStyle = Z(0.03)),
          e.fillRect(0, 0, t, n),
          mt(e, t, n, [0.1, 0.24, 0.56, 0.72, 0.86], 17, 0.28, 0.075),
          (e.fillStyle = Z(0)),
          e.fillRect(u - c * 0.03, d - n * 0.02, l + c * 0.06, f + n * 0.04),
          (e.fillStyle = Z(0.72)),
          e.fillRect(u, d, l, f));
        return;
      }
      if (
        ((e.fillStyle = Z(0.96)),
        (e.strokeStyle = Z(0.96)),
        (e.lineCap = `round`),
        (e.lineJoin = `round`),
        o > 0 &&
          e.fillRect(
            u - c * 0.035,
            d + f / 2 - n * 0.022,
            (l + c * 0.07) * o,
            n * 0.044,
          ),
        s <= 0)
      )
        return;
      let p = u + l + c * 0.06;
      ((e.lineWidth = n * 0.036),
        e.beginPath(),
        e.moveTo(p - c * 0.035, d + f + n * 0.07),
        e.lineTo(p, d + f * 0.2),
        e.lineTo(p + c * 0.035, d + f + n * 0.07),
        e.stroke());
      let m = u + l * 0.35,
        h = c * 0.36 * s;
      ((e.lineWidth = n * 0.04), e.beginPath());
      for (let t = 0; t <= 40; t += 1) {
        let r = (t / 40) * h,
          i = m + r,
          a =
            n * 0.42 -
            Math.sin((r / c) * 58) * n * 0.045 -
            Math.sin((r / c) * 21) * n * 0.012;
        t === 0 ? e.moveTo(i, a) : e.lineTo(i, a);
      }
      e.stroke();
    },
    candle(e, t, n, r, i) {
      let a = i ? i.open : 0.1,
        o = Math.PI * 2 * a,
        s = 0.12 * Math.sin(o * 3) + 0.06 * Math.sin(o * 7 + 1),
        c = 1 + 0.1 * Math.sin(o * 5 + 0.6) + 0.05 * Math.sin(o * 11),
        l = Math.min(n, t * 0.8),
        u = t / 2,
        d = n * 0.9,
        f = l * 0.17,
        p = l * 0.34,
        m = d - p,
        h = m - l * 0.04,
        g = l * 0.3 * c,
        _ = l * 0.085,
        v = s * g,
        y = () => {
          (e.beginPath(),
            e.moveTo(u, h + _ * 0.3),
            e.bezierCurveTo(
              u + _ * 1.6,
              h - g * 0.12,
              u + _ * 0.7 + v * 0.6,
              h - g * 0.6,
              u + v,
              h - g,
            ),
            e.bezierCurveTo(
              u - _ * 0.7 + v * 0.6,
              h - g * 0.6,
              u - _ * 1.6,
              h - g * 0.12,
              u,
              h + _ * 0.3,
            ),
            e.closePath());
        };
      if (r === `k`) {
        let r = Math.max(t * 0.5, n * 0.8) * (1 + 0.05 * Math.sin(o * 5 + 0.6)),
          i = e.createRadialGradient(
            u + v * 0.4,
            h - g * 0.4,
            l * 0.04,
            u,
            h - g * 0.4,
            r,
          );
        (i.addColorStop(0, Z(0.1)),
          i.addColorStop(0.3, Z(0.5)),
          i.addColorStop(1, Z(0.94)),
          (e.fillStyle = i),
          e.fillRect(0, 0, t, n),
          (e.fillStyle = Z(0.3)),
          e.beginPath(),
          e.ellipse(u, d, l * 0.24, l * 0.05, 0, 0, Math.PI * 2),
          e.fill(),
          (e.fillStyle = ut(e, 0, m, 0, d, [
            [0, 0],
            [0.5, 0.12],
            [1, 0.42],
          ])),
          e.fillRect(u - f / 2, m, f, p),
          (e.fillStyle = Z(0)),
          e.beginPath(),
          e.ellipse(u, m, f / 2, l * 0.022, 0, 0, Math.PI * 2),
          e.fill(),
          (e.strokeStyle = Z(0.97)),
          (e.lineWidth = l * 0.022),
          (e.lineCap = `round`),
          e.beginPath(),
          e.moveTo(u, m),
          e.lineTo(u + v * 0.08, h - l * 0.01),
          e.stroke(),
          (e.fillStyle = Z(0)),
          y(),
          e.fill());
        return;
      }
      let b = e.createRadialGradient(
        u + v * 0.4,
        h - g * 0.45,
        0,
        u + v * 0.4,
        h - g * 0.45,
        l * 0.42,
      );
      (b.addColorStop(0, Z(0.55)),
        b.addColorStop(1, Z(0)),
        (e.fillStyle = b),
        e.fillRect(0, 0, t, n),
        (e.fillStyle = Z(0.97)),
        y(),
        e.fill());
    },
    glass(e, t, n, r, i) {
      if (r !== `k`) return;
      let a = i ? i.open : 0.12,
        o = Math.PI * 2 * a,
        s = [0.1, 0.25, 0.4, 0.55, 0.7, 0.85];
      ((e.fillStyle = Z(0.03)),
        e.fillRect(0, 0, t, n),
        mt(e, t, n, s, 5, 0.3, 0.065));
      let c = Math.min(n * 0.29, t * 0.2),
        l = t * 0.47 + Math.max(0, t * 0.4 - c * 1.3) * Math.sin(o),
        u = n * (0.42 + 0.07 * Math.sin(o * 2));
      (ft(e, 0.45, c * 0.3, c * 0.1, c * 0.18),
        (e.strokeStyle = Z(0.95)),
        (e.lineWidth = c * 0.32),
        (e.lineCap = `round`),
        e.beginPath(),
        e.moveTo(l + c * 0.8, u + c * 0.8),
        e.lineTo(l + c * 1.7, u + c * 1.7),
        e.stroke(),
        (e.fillStyle = Z(0.96)),
        e.beginPath(),
        e.arc(l, u, c * 1.16, 0, Math.PI * 2),
        e.fill(),
        pt(e),
        e.save(),
        e.beginPath(),
        e.arc(l, u, c, 0, Math.PI * 2),
        e.clip(),
        (e.fillStyle = Z(0)),
        e.fillRect(l - c, u - c, c * 2, c * 2),
        e.translate(l, u),
        e.scale(2, 2),
        e.translate(-l, -u),
        mt(e, t, n, s, 5, 0.85, 0.065),
        e.restore());
    },
    bell(e, t, n, r, i) {
      let a = i ? i.open : 0.06,
        o = Math.PI * 2 * a,
        s = 0.4 * Math.sin(o * 2),
        c = 0.6 * Math.sin(o * 2 - 1.1),
        l = Math.min(n * 0.9, t * 0.7),
        u = t / 2,
        d = n * 0.07;
      if (r === `k`) {
        ((e.fillStyle = Z(0.03)), e.fillRect(0, 0, t, n));
        let r = l * 0.2,
          i = (a * 4) % 1;
        ((e.strokeStyle = Z(0.55)),
          (e.lineWidth = l * 0.04),
          (e.lineCap = `round`));
        for (let a = 0; a < 40; a += 1) {
          let o = l * 0.52 + (a + i) * r;
          if (o > t / 2 + l * 0.1) break;
          for (let t of [0, Math.PI])
            (e.beginPath(),
              e.arc(u, n * 0.55, o, t - 0.48, t + 0.48),
              e.stroke());
        }
      }
      (e.save(), e.translate(u, d), e.rotate(s));
      let f = () => {
        (e.beginPath(),
          e.moveTo(-l * 0.08, l * 0.25),
          e.bezierCurveTo(
            -l * 0.22,
            l * 0.3,
            -l * 0.2,
            l * 0.58,
            -l * 0.36,
            l * 0.72,
          ),
          e.lineTo(l * 0.36, l * 0.72),
          e.bezierCurveTo(
            l * 0.2,
            l * 0.58,
            l * 0.22,
            l * 0.3,
            l * 0.08,
            l * 0.25,
          ),
          e.closePath());
      };
      (r === `k`
        ? (e.save(),
          e.translate(0, l * 0.4),
          e.rotate(c - s * 0.4),
          (e.strokeStyle = Z(0.97)),
          (e.lineWidth = l * 0.045),
          e.beginPath(),
          e.moveTo(0, 0),
          e.lineTo(0, l * 0.4),
          e.stroke(),
          (e.fillStyle = Z(0.97)),
          e.beginPath(),
          e.arc(0, l * 0.44, l * 0.085, 0, Math.PI * 2),
          e.fill(),
          e.restore(),
          ft(e, 0.4, l * 0.08, l * 0.02, l * 0.05),
          (e.fillStyle = ut(e, -l * 0.36, 0, l * 0.36, 0, [
            [0, 0.82],
            [0.3, 0.3],
            [0.52, 0.08],
            [0.75, 0.4],
            [1, 0.9],
          ])),
          f(),
          e.fill(),
          pt(e),
          (e.fillStyle = Z(0.93)),
          e.fillRect(-l * 0.39, l * 0.69, l * 0.78, l * 0.055),
          e.fillRect(-l * 0.05, 0, l * 0.1, l * 0.27))
        : ((e.fillStyle = Z(0.9)), f(), e.fill()),
        e.restore());
    },
    links(e, t, n, r, i) {
      let a = i ? i.open : 0.7,
        o = [
          [0.11, 0.33],
          [0.32, 0.7],
          [0.5, 0.28],
          [0.69, 0.69],
          [0.89, 0.36],
        ],
        s = [
          [0, 1],
          [0, 2],
          [1, 2],
          [2, 3],
          [1, 3],
          [2, 4],
          [3, 4],
        ],
        c = [-1, 0, 1, 3, 5],
        l = Math.min(t * 0.125, n * 0.3),
        u = l * 1.3,
        d = (e) => ht(e < 0 ? (a - 0.02) / 0.02 : (a - 0.05 - e * 0.085) / 0.1),
        f = ht((a - 0.84) / 0.13),
        p = (e) => [t * o[e][0] - l / 2, n * o[e][1] - u / 2];
      r === `k`
        ? ((e.fillStyle = Z(0.03)),
          e.fillRect(0, 0, t, n),
          o.forEach((t, n) => {
            let [r, i] = p(n);
            (ft(e, 0.45, l * 0.22, l * 0.05, l * 0.1),
              (e.fillStyle = Z(0.9)),
              e.fillRect(r - 1.5, i - 1.5, l + 3, u + 3),
              pt(e),
              (e.fillStyle = Z(0)),
              e.fillRect(r, i, l, u),
              (e.fillStyle = Z(0.9)),
              e.fillRect(r + l * 0.14, i + u * 0.13, l * 0.56, u * 0.13),
              (e.fillStyle = Z(0.4)));
            for (let t of [0.38, 0.52, 0.8])
              e.fillRect(
                r + l * 0.14,
                i + u * t,
                l * (t === 0.8 ? 0.5 : 0.72),
                u * 0.07,
              );
            e.fillRect(r + l * 0.14, i + u * 0.66, l * 0.2, u * 0.07);
          }))
        : ((e.strokeStyle = Z(0.96)),
          (e.fillStyle = Z(0.96)),
          (e.lineCap = `round`),
          (e.lineWidth = Math.max(2, n * 0.026)),
          s.forEach(([r, i], a) => {
            let s = d(a);
            if (s <= f) return;
            let c = [t * o[r][0], n * o[r][1]],
              l = [t * o[i][0], n * o[i][1]];
            (e.beginPath(),
              e.moveTo(c[0] + (l[0] - c[0]) * f, c[1] + (l[1] - c[1]) * f),
              e.lineTo(c[0] + (l[0] - c[0]) * s, c[1] + (l[1] - c[1]) * s),
              e.stroke());
          }),
          o.forEach((t, n) => {
            let [r, i] = p(n);
            ((e.fillStyle = Z(0)),
              e.fillRect(r - 2, i - 2, l + 4, u + 4),
              d(c[n]) < 1 ||
                f > 0.92 ||
                ((e.fillStyle = Z(0.96)),
                e.fillRect(r + l * 0.4, i + u * 0.65, l * 0.42, u * 0.08),
                e.fillRect(
                  r + l * 0.4,
                  i + u * 0.75,
                  l * 0.42,
                  Math.max(1, u * 0.025),
                )));
          }));
    },
    tag(e, t, n, r, i) {
      let a = i ? i.open : 0.72,
        o = 1 - ht((a - 0.9) / 0.08),
        s = ht(a / 0.16),
        c = gt((a - 0.26) / 0.16) * o,
        l = gt((a - 0.48) / 0.16) * o,
        u = Math.min(t, n * 2.2),
        d = u * 0.25,
        f = n * 0.1,
        p = t / 2 - d / 2,
        m = n * 0.44,
        h = u * 0.1;
      if (r === `k`) {
        ((e.fillStyle = Z(0.03)),
          e.fillRect(0, 0, t, n),
          mt(e, t, n, [0.09, 0.24, 0.71, 0.86], 23, 0.28, 0.075),
          (e.fillStyle = Z(0.28)),
          _t(
            e,
            t * 0.06,
            t * 0.94,
            m + f * 0.12,
            n * 0.075,
            Math.min(t, n * 2.4),
            29,
            [p - h, p + d + h],
          ));
        let r = f * 0.42 * l;
        ((e.fillStyle = Z(0.9)),
          e.beginPath(),
          e.moveTo(p + r, m),
          e.lineTo(p + d + r, m),
          e.lineTo(p + d, m + f),
          e.lineTo(p, m + f),
          e.closePath(),
          e.fill());
        return;
      }
      ((e.fillStyle = Z(0.96)),
        (e.strokeStyle = Z(0.96)),
        (e.lineCap = `round`),
        (e.lineJoin = `round`));
      let g = s * (1 - c) * o;
      if (
        (g > 0.02 && e.fillRect(p, m + f + n * 0.045, d * g, n * 0.04),
        c <= 0.02)
      )
        return;
      e.lineWidth = Math.max(2, n * 0.04);
      let _ = f * 0.78 * c,
        v = u * 0.034 * c,
        y = m + f / 2;
      for (let t of [-1, 1]) {
        let n = (t < 0 ? p : p + d + f * 0.42 * l) + t * u * 0.062;
        (e.beginPath(),
          e.moveTo(n - t * v, y - _),
          e.lineTo(n, y),
          e.lineTo(n - t * v, y + _),
          e.stroke());
      }
    },
    leads(e, t, n, r, i) {
      let a = i ? i.open : 0.5,
        o = n * 0.092,
        s = n * 0.112,
        c = n * 0.068,
        l = t * 0.07,
        u = t * 0.86,
        d = Array.from({ length: 4 }, (e, t) => {
          let n = (a - 0.04 - t * 0.085) / 0.15,
            r = (a - 0.56 - t * 0.085) / 0.15;
          return {
            inn: gt((n - 0.25) / 0.75),
            out: gt(r / 0.75),
            gap: gt(n / 0.5) - gt((r - 0.55) / 0.45),
          };
        }),
        f = (n - (5 * s - (s - o) + d.reduce((e, t) => e + c * t.gap, 0))) / 2;
      r === `k` && ((e.fillStyle = Z(0.03)), e.fillRect(0, 0, t, n));
      for (let i = 0; i < 5; i += 1) {
        (r === `k` &&
          ((e.fillStyle = Z(0.88)),
          _t(
            e,
            l,
            l + u * (i === 4 ? 0.62 : 1),
            f,
            o,
            Math.min(t, n * 2.4),
            31 + i * 7,
          )),
          (f += s));
        let a = d[i];
        if (!a) continue;
        let p = c * a.gap,
          m = l + u * a.out,
          h = l + u * a.inn;
        if (h - m > 1) {
          let t = c * 0.58,
            n = f - (s - o) / 2 + p / 2 - t / 2;
          ((e.fillStyle = Z(r === `k` ? 0.4 : 0.96)),
            e.fillRect(m, n, h - m, t),
            r === `k` &&
              ((e.fillStyle = Z(0.12)),
              e.fillRect(m, n, h - m, Math.max(1, t * 0.22))));
        }
        f += p;
      }
    },
    paste(e, t, n, r, i) {
      let a = i ? i.open : 0.3,
        o = a >= 0.5,
        s = (a - (o ? 0.5 : 0)) / 0.5,
        c = ht(s / 0.16),
        l = gt((s - 0.18) / 0.12) * (1 - gt((s - 0.74) / 0.1)),
        u = gt((s - 0.3) / 0.44),
        d = Math.min(t, n * 2.2),
        f = Math.min(t, n * 2.4),
        p = d * 0.2,
        m = n * 0.085,
        h = d * 0.022,
        g = [t / 2 - d * 0.3, n * 0.235],
        _ = [t / 2 + d * 0.12, n * 0.735],
        v = o ? _ : g,
        y = o ? g : _,
        b = v[0] + (y[0] - v[0]) * u,
        x =
          v[1] +
          (y[1] - v[1]) * u -
          n * 0.035 * l -
          Math.sin(Math.PI * u) * n * 0.05;
      if (r === `k`) {
        ((e.fillStyle = Z(0.03)),
          e.fillRect(0, 0, t, n),
          mt(e, t, n, [0.09, 0.38, 0.59, 0.88], 41, 0.3, 0.085),
          (e.fillStyle = Z(0.3)),
          _t(e, t * 0.06, t * 0.94, g[1], m, f, 43, [g[0] - h, g[0] + p + h]),
          _t(e, t * 0.06, t * 0.94, _[1], m, f, 47, [_[0] - h, _[0] + p + h]),
          ft(e, 0.5 * l, n * 0.06 * l, n * 0.012 * l, n * 0.05 * l),
          (e.fillStyle = Z(0.9)),
          e.fillRect(b, x, p, m),
          pt(e));
        return;
      }
      if (
        ((e.strokeStyle = Z(0.96)),
        (e.fillStyle = Z(0.96)),
        (e.lineWidth = Math.max(1.5, n * 0.022)),
        s > 0.16 &&
          s < 0.8 &&
          e.fillRect(
            y[0] - h * 0.2,
            y[1] - m * 0.3,
            Math.max(2, n * 0.024),
            m * 1.6,
          ),
        s >= 0.84)
      )
        return;
      let S = h * 0.9,
        C = [
          [b - S, x - S],
          [b + p + S, x - S],
          [b + p + S, x + m + S],
          [b - S, x + m + S],
          [b - S, x - S],
        ],
        w = 2 * (p + m + S * 4) * c;
      (e.setLineDash([n * 0.04, n * 0.03]),
        e.beginPath(),
        e.moveTo(C[0][0], C[0][1]));
      for (let t = 1; t < C.length && w > 0; t += 1) {
        let n = Math.hypot(C[t][0] - C[t - 1][0], C[t][1] - C[t - 1][1]),
          r = Math.min(1, w / n);
        (e.lineTo(
          C[t - 1][0] + (C[t][0] - C[t - 1][0]) * r,
          C[t - 1][1] + (C[t][1] - C[t - 1][1]) * r,
        ),
          (w -= n));
      }
      (e.stroke(), e.setLineDash([]));
    },
    ramp(e, t, n, r) {
      r === `k` &&
        ((e.fillStyle = ut(e, 0, 0, t, 0, [
          [0, 0],
          [1, 1],
        ])),
        e.fillRect(0, 0, t, n));
    },
  },
  bt = (e) => e + 1.04 * e * (1 - e);
function xt(e, t, n, r, i, a, o, s, c, l) {
  let u = (o * Math.PI) / 180,
    d = Math.cos(u),
    f = Math.sin(u),
    p = Math.ceil(Math.hypot(r, i) / a / 2) + 1,
    { data: m, width: h, height: g } = t,
    _ = l ? (l.r + a) ** 2 : 0;
  ((e.fillStyle = s), e.beginPath());
  for (let t = -p; t <= p; t += 1)
    for (let o = -p; o <= p; o += 1) {
      let s = r / 2 + (t * d - o * f) * a,
        u = i / 2 + (t * f + o * d) * a;
      if (
        s < -a ||
        u < -a ||
        s > r + a ||
        u > i + a ||
        (l && (s - l.x) ** 2 + (u - l.y) ** 2 > _)
      )
        continue;
      let p = Math.min(h - 1, Math.max(0, Math.round(s * n))),
        v =
          1 -
          m[(Math.min(g - 1, Math.max(0, Math.round(u * n))) * h + p) * 4] /
            255;
      if ((c && (v = bt(v)), v < 0.025)) continue;
      let y = Math.min(a * 0.72, a * Math.sqrt(v / Math.PI));
      (e.moveTo(s + y, u), e.arc(s, u, y, 0, Math.PI * 2));
    }
  e.fill();
}
var St = (e) => {
  ((e.width = 0), (e.height = 0));
};
function Ct(e) {
  e &&
    (St(e.rest),
    e.scratch?.forEach(St),
    (e.fine = void 0),
    (e.coarse = void 0));
}
var wt = new WeakMap(),
  Tt = new WeakMap(),
  Et = new WeakMap();
function Dt(e, t) {
  Et.set(e, t);
  let n = wt.get(e);
  if (!n) return;
  ((n.pose = t),
    (n.scratch ??= []),
    (n.fine = void 0),
    (n.coarse = Ot(n, n.pitch)),
    (n.posedAt = performance.now()));
  let r = n.rest.getContext(`2d`);
  (r.setTransform(1, 0, 0, 1, 0, 0),
    r.clearRect(0, 0, n.rest.width, n.rest.height),
    r.setTransform(n.ratio, 0, 0, n.ratio, 0, 0),
    kt(r, n, n.coarse, n.pitch),
    Mt(e));
}
function Ot(e, t) {
  let n = Math.min(1, 3 / t),
    r = Math.max(1, Math.round(e.w * n)),
    i = Math.max(1, Math.round(e.h * n));
  return {
    scale: n,
    sources: e.plates.map(({ plate: t }, a) => {
      let o = e.scratch?.[a] ?? document.createElement(`canvas`);
      (e.scratch && (e.scratch[a] = o),
        o.width !== r && (o.width = r),
        o.height !== i && (o.height = i));
      let s = o.getContext(`2d`, { willReadFrequently: !0 });
      (s.setTransform(1, 0, 0, 1, 0, 0),
        (s.fillStyle = `#fff`),
        s.fillRect(0, 0, r, i),
        s.scale(n, n),
        e.painter(s, e.w, e.h, t, e.pose));
      let c = s.getImageData(0, 0, r, i);
      return (e.scratch || St(o), c);
    }),
  };
}
function kt(e, t, n, r, i) {
  (t.plates.forEach(({ plate: a, degrees: o, ink: s }, c) => {
    ((e.globalCompositeOperation =
      a === `k` && t.plates.length > 1 ? t.overprint : `source-over`),
      xt(e, n.sources[c], n.scale, t.w, t.h, r, o, s, t.gain, i));
  }),
    (e.globalCompositeOperation = `source-over`));
}
function At(e) {
  let t = yt[e.dataset.halftone ?? ``],
    n = e.getBoundingClientRect(),
    r = Math.round(n.width),
    i = Math.round(n.height);
  if (!t || r === 0 || i === 0) return;
  let a = getComputedStyle(e),
    o =
      Number(e.dataset.pitch) || Number(a.getPropertyValue(`--dot-pitch`)) || 6,
    s = Math.min(window.devicePixelRatio || 1, 2),
    c = [
      { plate: `k`, degrees: 45, ink: a.getPropertyValue(`--ink-soft`).trim() },
    ],
    l = e.dataset.duo;
  l &&
    c.unshift({
      plate: `second`,
      degrees: 75,
      ink: a.getPropertyValue(`--${l}`).trim(),
    });
  let u = document.createElement(`canvas`);
  ((u.width = r * s), (u.height = i * s));
  let d = {
      w: r,
      h: i,
      pitch: o,
      ratio: s,
      gain: e.dataset.gain !== `off`,
      painter: t,
      plates: c,
      overprint: a.getPropertyValue(`--overprint`).trim() || `multiply`,
      rim: a.getPropertyValue(`--ink`).trim(),
      rest: u,
      pose: Et.get(e),
      scratch: Et.has(e) ? [] : void 0,
    },
    f = u.getContext(`2d`);
  (f.setTransform(s, 0, 0, s, 0, 0),
    kt(f, d, Ot(d, o), o),
    Ct(wt.get(e)),
    wt.set(e, d),
    (e.width = u.width),
    (e.height = u.height),
    Mt(e));
}
var jt = 160;
function Mt(e) {
  let t = Tt.get(e);
  t ? Pt(e, t.x, t.y) : Nt(e);
}
function Nt(e) {
  let t = wt.get(e);
  if (!t) return;
  let n = e.getContext(`2d`);
  return (
    n.setTransform(1, 0, 0, 1, 0, 0),
    n.clearRect(0, 0, e.width, e.height),
    n.drawImage(t.rest, 0, 0),
    t
  );
}
function Pt(e, t, n) {
  let r = Nt(e);
  if (!r) return;
  let i = Math.max(2, r.pitch / 2),
    a = r.coarse !== void 0 && performance.now() - (r.posedAt ?? -1 / 0) < jt;
  (clearTimeout(r.sharpen),
    a
      ? (r.sharpen = window.setTimeout(() => Mt(e), 180))
      : (r.fine ??= Ot(r, i)));
  let o = r.fine ?? r.coarse,
    s = Math.min(72, Math.max(40, Math.min(r.w, r.h) * 0.34)),
    c = e.getContext(`2d`);
  (c.setTransform(r.ratio, 0, 0, r.ratio, 0, 0),
    c.save(),
    c.beginPath(),
    c.arc(t, n, s, 0, Math.PI * 2),
    c.clip(),
    c.clearRect(t - s, n - s, s * 2, s * 2),
    kt(c, r, o, i, { x: t, y: n, r: s }),
    c.restore(),
    c.beginPath(),
    c.arc(t, n, s - 0.5, 0, Math.PI * 2),
    (c.lineWidth = 1),
    (c.strokeStyle = r.rim),
    c.stroke());
}
var Ft = null,
  It = null,
  Lt = null,
  Rt = new Set(),
  zt = null;
function Bt(e) {
  ((zt = e), Ut());
}
var Vt = (e) => Tt.has(e);
function Ht() {
  ((It = Ft ? document.elementFromPoint(Ft.x, Ft.y) : null),
    (Lt = Ft ? (zt && It === zt.element ? zt.onPage(Ft.x, Ft.y) : Ft) : null));
}
function Ut() {
  (Ft || Rt.size !== 0) && (Ht(), Rt.forEach((e) => e()));
}
var Wt = !1;
function Gt() {
  Wt ||
    ((Wt = !0),
    window.addEventListener(
      `pointermove`,
      (e) => {
        e.pointerType !== `touch` &&
          ((Ft = { x: e.clientX, y: e.clientY }), Ut());
      },
      { passive: !0 },
    ),
    document.documentElement.addEventListener(`pointerleave`, () => {
      ((Ft = null), Ut());
    }),
    window.addEventListener(`scroll`, Ut, { passive: !0 }));
}
function Kt(e) {
  Gt();
  let t = 0,
    n = 0,
    r = null,
    i = (e, t) =>
      t !== null &&
      t.x >= e.left &&
      t.x <= e.right &&
      t.y >= e.top &&
      t.y <= e.bottom,
    a = () => {
      ((t = 0), clearTimeout(n), Ht());
      let s = e.getBoundingClientRect(),
        c = i(s, Lt),
        l = c && It !== e && It !== zt?.element;
      if (!c || l) {
        ((r = null),
          Tt.delete(e) && Mt(e),
          l && (n = window.setTimeout(o, 200)));
        return;
      }
      let u = { x: Lt.x - s.left, y: Lt.y - s.top };
      ((r ??= { ...u }),
        (r.x += (u.x - r.x) * 0.3),
        (r.y += (u.y - r.y) * 0.3),
        Tt.set(e, r),
        Mt(e),
        Math.abs(u.x - r.x) + Math.abs(u.y - r.y) > 0.4 &&
          (t = requestAnimationFrame(a)));
    },
    o = () => {
      t ||= requestAnimationFrame(a);
    },
    s = () => {
      (Tt.has(e) || i(e.getBoundingClientRect(), Lt)) && o();
    };
  return (
    Rt.add(s),
    () => {
      (cancelAnimationFrame(t), clearTimeout(n), Tt.delete(e), Rt.delete(s));
    }
  );
}
function qt(e = document, t = !1) {
  let n = [...e.querySelectorAll(`canvas[data-halftone]`)];
  if (n.length === 0) return () => {};
  let r = t && `IntersectionObserver` in window,
    i = new Set(r ? [] : n),
    a = (e) => {
      i.has(e) || (i.add(e), At(e));
    },
    o = (e) => {
      i.delete(e) &&
        (Ct(wt.get(e)), wt.delete(e), (e.width = 0), (e.height = 0));
    },
    s = r
      ? new IntersectionObserver(
          (e) => {
            for (let t of e) t.isIntersecting ? a(t.target) : o(t.target);
          },
          { rootMargin: `150% 0px` },
        )
      : null;
  n.forEach((e) => s?.observe(e));
  let c = (t) => {
    let r = t.detail;
    if (!s || (r && !(r === e || r.contains(e)))) return;
    let o = n.filter((e) => !i.has(e));
    (o.forEach(a),
      setTimeout(() => {
        o.forEach((e) => {
          (s.unobserve(e), s.observe(e));
        });
      }, 0));
  };
  document.documentElement.addEventListener(`fold:plating`, c);
  let l = 0,
    u = () => {
      (cancelAnimationFrame(l),
        (l = requestAnimationFrame(() => n.forEach((e) => i.has(e) && At(e)))));
    },
    d = new ResizeObserver(u);
  n.forEach((e) => d.observe(e));
  let f = n.map(Kt);
  (document.documentElement.addEventListener(`fold:proof`, u), u());
  let p = !0;
  return (
    document.fonts.ready.then(() => p && u()),
    () => {
      ((p = !1),
        cancelAnimationFrame(l),
        d.disconnect(),
        s?.disconnect(),
        document.documentElement.removeEventListener(`fold:plating`, c),
        f.forEach((e) => e()),
        document.documentElement.removeEventListener(`fold:proof`, u));
    }
  );
}
var Jt = (e) => e * e * (3 - 2 * e),
  Yt = (e) => Math.min(1, Math.max(0, e));
function Xt(e = document) {
  let t = e.querySelector(`canvas[data-halftone="front"]`);
  if (!t || !J()) return () => {};
  let n = { ...lt },
    r = { x: 0, y: 0 },
    i = 0,
    a = !1,
    o = !1,
    s = () => {
      let e = t.getBoundingClientRect(),
        n = Math.max(1, e.bottom + window.scrollY - window.innerHeight * 0.12),
        i = Yt(window.scrollY / n);
      return {
        turn: lt.turn + 0.86 * Jt(i) + r.x * 0.16,
        open: 0.9 * Jt(Yt((i - 0.04) / 0.76)),
        tilt: r.y * 0.1,
      };
    },
    c = () => {
      i = 0;
      let e = t.getBoundingClientRect();
      if (e.bottom < 0 || e.top > window.innerHeight) return;
      let r = s();
      if (
        !(
          Math.abs(r.turn - n.turn) +
            Math.abs(r.open - n.open) +
            Math.abs(r.tilt - n.tilt) <
          0.002
        )
      ) {
        if (
          ((n.turn += (r.turn - n.turn) * 0.2),
          (n.open += (r.open - n.open) * 0.2),
          (n.tilt += (r.tilt - n.tilt) * 0.2),
          (o = a && !o),
          !o)
        ) {
          let e = performance.now();
          (Dt(t, { ...n }), (a = performance.now() - e > 9));
        }
        l();
      }
    },
    l = () => {
      i ||= requestAnimationFrame(c);
    },
    u = (e) => {
      if (e.pointerType === `touch`) return;
      let n = t.getBoundingClientRect();
      ((r.x = Yt((e.clientX - n.left) / n.width) * 2 - 1),
        (r.y = Yt((e.clientY - n.top) / n.height) * 2 - 1),
        l());
    },
    d = () => {
      ((r.x = 0), (r.y = 0), l());
    };
  return (
    window.addEventListener(`scroll`, l, { passive: !0 }),
    t.addEventListener(`pointermove`, u),
    t.addEventListener(`pointerleave`, d),
    l(),
    () => {
      (cancelAnimationFrame(i),
        window.removeEventListener(`scroll`, l),
        t.removeEventListener(`pointermove`, u),
        t.removeEventListener(`pointerleave`, d));
    }
  );
}
function Zt(e) {
  let t = document.querySelector(`.slug`);
  if (!t) return;
  let n = t.querySelector(`[data-slug-where]`),
    r = t.querySelector(`.slug__scale`),
    i = ``,
    a = 0,
    o = () => {
      a = 0;
      let t = e();
      if (
        !t ||
        (Pe(t),
        document.documentElement.getAttribute(`data-press`) === `run`) ||
        document.documentElement.hasAttribute(`data-run`)
      )
        return;
      let o = (
          t.querySelector(`:scope > .press-margin`) ?? t
        ).getBoundingClientRect().top,
        s = t.getBoundingClientRect().bottom - o - window.innerHeight,
        c = s > 0 ? Math.min(1, Math.max(0, -o / s)) : 0,
        l = c.toFixed(3);
      if ((l !== i && ((i = l), r?.style.setProperty(`--read`, l)), !n)) return;
      let u = t.querySelector(`.sheet > .fold`),
        d = u
          ? u.getBoundingClientRect().top < window.innerHeight * 0.5
            ? `Below the fold`
            : `Above the fold`
          : `${Math.round(c * 100)}% read`;
      n.textContent !== d && (n.textContent = d);
    },
    s = () => {
      a ||= requestAnimationFrame(o);
    };
  (window.addEventListener(`scroll`, s, { passive: !0 }),
    window.addEventListener(`resize`, s),
    document.documentElement.addEventListener(`fold:page`, s),
    o());
}
function Qt() {
  let e = document.querySelector(`.focus-mark`);
  if (!e) return;
  let t = null,
    n = () => {
      if (!t || !t.isConnected) {
        e.removeAttribute(`data-on`);
        return;
      }
      let n = t.getBoundingClientRect();
      ((e.style.translate = `${Math.round(n.left - 12)}px ${Math.round(n.top - 12)}px`),
        e.setAttribute(`data-on`, ``));
    };
  (document.addEventListener(`focusin`, (e) => {
    let r = e.target;
    ((t = r.matches(`:focus-visible`) ? r : null), n());
  }),
    document.addEventListener(`focusout`, () => {
      ((t = null), n());
    }),
    window.addEventListener(`scroll`, n, { passive: !0, capture: !0 }),
    window.addEventListener(`resize`, n));
}
var $t = 4,
  en = (e) =>
    e.replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`),
  tn = (e) => [`no`, `one`, `two`, `three`, `four`][e] ?? String(e);
function nn(e = document) {
  let t = e.querySelector(`[data-leading]`),
    n = t?.querySelector(`[data-leading-forme]`),
    r = n?.querySelector(`[data-leading-copy]`);
  if (!t || !n || !r) return () => {};
  let i = t.querySelector(`[data-leading-said]`),
    a = t.querySelector(`[data-leading-source]`),
    o = [...t.querySelectorAll(`[data-lead]`)],
    s = [...t.querySelectorAll(`[data-lead-all]`)],
    c = (r.textContent ?? ``).trim().split(/\s+/),
    l = [],
    u = [],
    d = `in`,
    f = 0,
    p = () => {
      let e = document.createElement(`p`);
      ((e.className = `leading__line leading__measure`),
        (e.innerHTML = c.map((e) => `<span>${en(e)}</span>`).join(` `)),
        n.append(e));
      let t = [],
        r = -1;
      for (let n of e.querySelectorAll(`span`)) {
        let e = Math.round(n.getBoundingClientRect().top);
        (e !== r && (t.push([]), (r = e)),
          t[t.length - 1].push(n.textContent ?? ``));
      }
      return (e.remove(), t.map((e) => e.join(` `)));
    },
    m = () => {
      let e = l.every((e) => e === l[0]),
        t = l[0] ?? 0;
      if (e && t === 0)
        (i && (i.textContent = `Set solid: twelve-point type with no lead.`),
          a && (a.textContent = `p { line-height: 1; }`));
      else if (e) {
        let e = t * 2;
        (i &&
          (i.textContent = `Twelve-point type with ${e} points of lead: ${12 + e} points from line to line.`),
          a &&
            (a.textContent = `p { line-height: ${Number(((12 + e) / 12).toFixed(3))}; }`));
      } else
        (i &&
          (i.textContent = `Leads between the lines, from the top: ${l.join(`, `)}. A compositor can lead one line and not the next.`),
          a &&
            (a.textContent = `/* A paragraph has one line-height. Only its first line can be named apart. */`));
    },
    h = (e) => {
      ((n.innerHTML = u
        .map((e, t) => {
          let n = t === u.length - 1,
            r = l[t] ?? 0,
            i = n
              ? ``
              : `<button type="button" class="leading__gap" data-gap="${t}" aria-label="Between lines ${t + 1} and ${t + 2}: ${tn(r)} ${r === 1 ? `lead` : `leads`}">${`<i class="leading__lead"></i>`.repeat(r)}</button>`;
          return `<span class="leading__line"${n ? ` data-last` : ``}>${en(e)}</span>${i}`;
        })
        .join(``)),
        e !== void 0 &&
          n.querySelector(`[data-gap="${e}"]`)?.focus({ preventScroll: !0 }),
        m());
    },
    g = () => {
      let e = Math.round(n.getBoundingClientRect().width);
      e !== f &&
        e !== 0 &&
        ((f = e),
        (u = p()),
        (l = u.slice(0, -1).map((e, t) => l[t] ?? 0)),
        h());
    },
    _ = (e, t) => {
      let n = l[e] ?? 0;
      ((l[e] = Math.min($t, Math.max(0, n + t))),
        h(e),
        l[e] === n &&
          i &&
          (i.textContent =
            t > 0
              ? `That gap is full. Four leads is as many as it will take.`
              : `There is no lead there to take out.`));
    },
    v = (e) => {
      ((d = e),
        o.forEach((t) =>
          t.setAttribute(`aria-pressed`, String(t.dataset.lead === e)),
        ),
        (t.dataset.tool = e));
    },
    y = (e) => v(e.currentTarget.dataset.lead),
    b = (e) => {
      let t = Number(e.currentTarget.dataset.leadAll);
      ((l = l.map((e) => (t === 0 ? 0 : Math.min($t, e + 1)))), h());
    },
    x = (e) => {
      let t = e.target.closest(`[data-gap]`);
      t && _(Number(t.dataset.gap), d === `in` ? 1 : -1);
    },
    S = (e) => {
      let t = e.target.closest(`[data-gap]`);
      if (!t) return;
      let r = Number(t.dataset.gap);
      e.key === `ArrowDown` || e.key === `ArrowUp`
        ? (n
            .querySelector(
              `[data-gap="${Math.min(l.length - 1, Math.max(0, r + (e.key === `ArrowDown` ? 1 : -1)))}"]`,
            )
            ?.focus(),
          e.preventDefault())
        : e.key === `+` || e.key === `=` || e.key === `ArrowRight`
          ? (_(r, 1), e.preventDefault())
          : (e.key === `-` || e.key === `ArrowLeft`) &&
            (_(r, -1), e.preventDefault());
    };
  (o.forEach((e) => e.addEventListener(`click`, y)),
    s.forEach((e) => e.addEventListener(`click`, b)),
    n.addEventListener(`click`, x),
    n.addEventListener(`keydown`, S));
  let C = new ResizeObserver(g);
  return (
    C.observe(n),
    document.fonts.ready.then(() => {
      ((f = 0), g());
    }),
    v(`in`),
    g(),
    () => {
      (C.disconnect(),
        o.forEach((e) => e.removeEventListener(`click`, y)),
        s.forEach((e) => e.removeEventListener(`click`, b)),
        n.removeEventListener(`click`, x),
        n.removeEventListener(`keydown`, S));
    }
  );
}
var rn = 9,
  an = 500;
function on(e) {
  let t = e?.querySelector(`:scope > [data-pressrun]`);
  return !e || !t || t.offsetHeight === 0
    ? 0
    : Math.max(
        0,
        (e.querySelector(`:scope > .press-margin`) ?? e).getBoundingClientRect()
          .top,
      );
}
function sn(e = document) {
  let t = e.querySelector(`[data-pressrun]`),
    n = t?.closest(`[data-taxi-view]`);
  if (!t || !n) return () => {};
  let r = document.documentElement,
    i = document.querySelector(`[data-slug-where]`),
    a = t.dataset.pressrun === `over`,
    o = !0,
    s = null,
    c = !1,
    l = !1,
    u = !1,
    d = 0,
    f = 0,
    p = 0,
    m = 0,
    h = { first: 0, last: 0 },
    _ = null,
    v = () =>
      !s || !u || !_
        ? null
        : ((a ? Oe : Te)(s.press, s.copies, _.place, _.now, _.speed),
          s.press.canvas);
  ke.add(v);
  let y = (e) => e.querySelector(`:scope > .press-margin`) ?? e,
    b = () => {
      let e = [...(n.parentElement?.children ?? [])].filter(
        (e) => e instanceof HTMLElement && e.hasAttribute(`data-taxi-view`),
      );
      return e.slice(0, e.indexOf(n));
    },
    x = () =>
      r.hasAttribute(`data-turning`) ||
      r.hasAttribute(`data-press`) ||
      r.hasAttribute(`data-stone`) ||
      document.querySelector(
        `.pressview, canvas.press:not(.pressrun__press)`,
      ) !== null,
    S = () => {
      let e = c || !J();
      if (t.hidden === e) return;
      let r =
          n.previousElementSibling !== null &&
          y(n).getBoundingClientRect().top <= 1,
        i = t.offsetHeight;
      t.hidden = e;
      let a = t.offsetHeight - i;
      a !== 0 &&
        r &&
        requestAnimationFrame(() =>
          window.scrollTo({ top: window.scrollY + a, behavior: `instant` }),
        );
    };
  S();
  let C = (e, t, n, i) => {
      r.dispatchEvent(new CustomEvent(`fold:plating`, { detail: n }));
      let a = E(
        [n],
        e.press.width,
        e.press.height,
        e.press.gap,
        e.scale,
        i,
      ).canvas;
      (e.ctx.drawImage(a, 0, t), g(a));
    },
    w = (e, n) => {
      let r = e.pages[e.pages.length - 1];
      (C(e, e.first, r, t.getBoundingClientRect().top - e.press.height),
        (h.first = n));
    },
    T = (e, i) => {
      (r.dispatchEvent(new CustomEvent(`fold:firstscreen`, { detail: n })),
        C(e, e.last, n, t.getBoundingClientRect().bottom),
        (h.last = i));
    },
    D = () => {
      let e = b();
      if (e.length === 0) return;
      let n = B(!1, st(), 3),
        i = n?.machine.second;
      if (!n || !i) {
        (n?.destroy(), (c = !0), S());
        return;
      }
      n.canvas.classList.add(`pressrun__press`);
      let o = e.length + 2,
        l = n.plateScale(o, 8192),
        u = document.createElement(`canvas`);
      u.width = Math.round(n.width * l);
      let d = Math.round((n.height + n.gap) * l);
      u.height = d * o;
      let f = u.getContext(`2d`);
      ((f.fillStyle =
        getComputedStyle(r).getPropertyValue(`--paper`).trim() || `#eeeae3`),
        f.fillRect(0, 0, u.width, u.height));
      let p = (e) => (((-e % o) + o) % o) * d,
        m = a ? 1 : o - 1,
        h = (((m - i.copies) % o) + o) % o;
      for (; h < 2;) h += o;
      let g = {
          press: n,
          sheet: u,
          ctx: f,
          pages: e,
          count: o,
          first: p(0),
          last: p(m),
          scale: l,
          slot: d,
          copies: h,
          at: a
            ? (e) =>
                De(e, (t.offsetHeight + n.height) / (h * (n.height + n.gap)))
            : Ee,
          steps: [],
        },
        _ = () => {
          let e = performance.now();
          (w(g, e), T(g, e), n.mount(u, o));
        };
      ((g.steps = [
        ...e.map(
          (e, t) => () =>
            C(g, p(t + (a ? 2 : 1)), e, y(e).getBoundingClientRect().top),
        ),
        _,
      ]),
        (s = g));
    },
    O = (e) => {
      s &&
        e !== u &&
        ((u = e),
        e
          ? (document.body.append(s.press.canvas),
            r.setAttribute(`data-run`, ``))
          : (s.press.canvas.remove(), r.removeAttribute(`data-run`)));
    },
    k = () => {
      (O(!1), s?.press.destroy(), g(s?.sheet), (s = null));
    },
    A = (e) => {
      if (((d = 0), !o || !l)) return;
      d = requestAnimationFrame(A);
      let n = t.getBoundingClientRect();
      if (n.height < 1 || x()) {
        O(!1);
        return;
      }
      if (
        (s &&
          (s.pages.length !== b().length ||
            s.press.width !== window.innerWidth) &&
          k(),
        !s && (!c && document.fonts.status === `loaded` && D(), !s))
      )
        return;
      let r = s,
        g = r.press.height,
        v = (g - n.top) / (n.height + g),
        y = g - n.top > 0.5 && n.bottom > 2;
      if (y) for (; r.steps.length;) r.steps.shift()();
      else r.steps.shift()?.();
      if (!y) {
        O(!1);
        return;
      }
      u ||
        (e - Math.min(h.first, h.last) > an &&
          (w(r, e), T(r, e), r.press.mount(r.sheet, r.count)),
        (p = r.at(v).moved),
        (m = 0),
        (f = e));
      let S = Math.min(0.1, Math.max(0.004, (e - f) / 1e3));
      f = e;
      let C = r.at(v),
        E = C.moved,
        j = Math.min(rn, (Math.abs(E - p) * r.copies) / S);
      if (
        ((p = E),
        (m += (j - m) * (1 - 5e-4 ** S)),
        m < 0.01 && (m = 0),
        (a ? Oe : Te)(r.press, r.copies, C, e, m),
        (_ = { place: C, now: e, speed: m }),
        O(!0),
        i)
      ) {
        let e =
          E > 0.02 && E < 0.98
            ? `On the press`
            : v < 0.5
              ? `Leaving the page`
              : a
                ? `The next page`
                : `The last page`;
        i.textContent !== e && (i.textContent = e);
      }
    },
    j = new IntersectionObserver(
      (e) => {
        ((l = e.some((e) => e.isIntersecting)),
          l && !d && (d = requestAnimationFrame(A)),
          l || k());
      },
      { rootMargin: `300% 0px 300% 0px` },
    );
  j.observe(t);
  let M = () => {
      (k(), (c = !1), S());
    },
    N = () => {
      s &&
        (s.press.width !== window.innerWidth || s.press.height !== st()) &&
        k();
    };
  (r.addEventListener(`fold:proof`, M), window.addEventListener(`resize`, N));
  let P = matchMedia(`(prefers-reduced-motion: reduce)`);
  return (
    P.addEventListener(`change`, M),
    () => {
      ((o = !1),
        ke.delete(v),
        cancelAnimationFrame(d),
        j.disconnect(),
        r.removeEventListener(`fold:proof`, M),
        window.removeEventListener(`resize`, N),
        P.removeEventListener(`change`, M),
        k());
    }
  );
}
var cn = new URLSearchParams(location.search).get(`leads`) !== `off`,
  ln = 0.68,
  un = 1,
  dn = 110,
  fn = 70,
  pn = 120,
  mn = (e) => {
    let t = Math.min(1, Math.max(0, e));
    return t * t * (3 - 2 * t);
  };
function hn(e = document) {
  let t = e instanceof HTMLElement ? e : e.querySelector(`[data-taxi-view]`),
    n = e.querySelector(`.page__body .legs`);
  if (!cn || !t || !n || !t.dataset.page?.includes(`Leading`) || !J())
    return () => {};
  n.setAttribute(`data-leads`, ``);
  let r = !0,
    i = document.documentElement,
    a = t.querySelector(`.sheet`),
    o = [],
    s = null,
    c = 0,
    l = 1,
    u = 0,
    d = 0,
    f = 0,
    p = -1,
    m = () => {
      if (
        (o.forEach((e) => {
          (e.bar?.remove(),
            e.parts.forEach((e) => e.style.removeProperty(`translate`)));
        }),
        (o = []),
        !a)
      )
        return;
      let e = a.getBoundingClientRect(),
        t = [
          ...a.querySelectorAll(
            `:scope > .folio, :scope > section.band > *, :scope > hr:not(.rule-cutoff)`,
          ),
        ]
          .map((e) => ({ part: e, box: e.getBoundingClientRect() }))
          .filter(({ box: e }) => e.height > 0)
          .sort((e, t) => e.box.top - t.box.top),
        n = 0,
        r = 1 / 0,
        i = -1 / 0;
      for (let { part: a, box: s } of t) {
        ((r = Math.min(r, s.left)), (i = Math.max(i, s.right)));
        let t = o[o.length - 1];
        (t && s.top < n - 4
          ? t.parts.push(a)
          : o.push({
              parts: [a],
              thick: t ? Math.max(0, s.top - n) : 0,
              at: n - e.top,
              bar: null,
              off: 0,
            }),
          (n = Math.max(n, s.bottom)));
      }
      for (let t of o) {
        if (t.thick < 6) {
          t.thick = 0;
          continue;
        }
        let n = document.createElement(`div`);
        ((n.className = `lead__bar`),
          n.setAttribute(`aria-hidden`, `true`),
          (n.style.cssText = `left:${r - e.left}px;top:${t.at}px;width:${i - r}px;height:${t.thick}px`),
          n.append(document.createElement(`i`)),
          a.append(n),
          (t.bar = n));
      }
    },
    h = () => {
      if (!r) return;
      (s?.remove(), (s = null), m());
      let e = n.getBoundingClientRect(),
        t = n.querySelector(`p`);
      if (!t || e.width < 2) return;
      let i = getComputedStyle(t);
      l = parseFloat(i.lineHeight) || 24;
      let a = Math.max(2, l - parseFloat(i.fontSize) * un),
        o = getComputedStyle(n),
        d = Math.max(1, parseInt(o.columnCount, 10) || 1),
        f = (d > 1 && parseFloat(o.columnGap)) || 0,
        p = (e.width - f * (d - 1)) / d,
        h = document.createRange(),
        _ = Array.from({ length: d }, () => []);
      for (let t of n.querySelectorAll(`:scope > p`)) {
        h.selectNodeContents(t);
        for (let t of h.getClientRects()) {
          if (t.width < 1) continue;
          let n = Math.min(
              d - 1,
              Math.max(0, Math.floor((t.left - e.left + f / 2) / (p + f))),
            ),
            r = (t.top + t.bottom) / 2 - e.top;
          _[n].some((e) => Math.abs(e - r) < l * 0.5) || _[n].push(r);
        }
      }
      if (
        (_.forEach((e) => e.sort((e, t) => e - t)),
        (u = Math.max(..._.map((e) => e.length))),
        u === 0)
      )
        return;
      c = Math.min(..._.filter((e) => e.length > 0).map((e) => e[0])) - l / 2;
      let v = n.cloneNode(!0);
      (v.removeAttribute(`data-leads`),
        v.classList.add(`lead__copy`),
        (v.style.width = `${e.width}px`),
        v.querySelectorAll(`[id]`).forEach((e) => e.removeAttribute(`id`)));
      let y = document.createElement(`div`);
      ((y.className = `leads`),
        y.setAttribute(`aria-hidden`, `true`),
        (y.inert = !0),
        y.style.setProperty(`--gap`, a.toFixed(2)),
        _.forEach((e, t) => {
          let n = t * (p + f);
          e.forEach((e, t) => {
            let r = e - l / 2,
              i = document.createElement(`div`);
            ((i.className = `lead__line`),
              (i.style.cssText = `left:${n}px;top:${r}px;width:${p}px;height:${l}px;--line:${t}`));
            let o = v.cloneNode(!0);
            if (
              ((o.style.left = `${-n}px`),
              (o.style.top = `${-r}px`),
              i.append(o),
              y.append(i),
              t === 0)
            )
              return;
            let s = document.createElement(`div`);
            ((s.className = `lead__strip`),
              (s.style.cssText = `left:${n}px;top:${r - a / 2}px;width:${p}px;height:${a}px;--k:${t}`),
              s.append(document.createElement(`i`)),
              y.append(s));
          });
        }),
        n.append(y),
        (s = y),
        g());
    },
    g = () => {
      d = 0;
      let e = on(t);
      if (a && o.length > 0) {
        let t = a.getBoundingClientRect().top - e,
          n = window.innerHeight * ln,
          r = 0;
        for (let e of o) {
          if (e.bar) {
            let i = n - (t + e.at + e.thick / 2),
              a = mn(i / dn),
              o = mn((i - dn - fn) / pn);
            r += e.thick * (1 - a);
            let s = e.bar.firstElementChild;
            ((s.style.transform = `translateX(${((a - 1) * 100).toFixed(2)}%)`),
              (s.style.clipPath = `inset(0 0 0 ${(o * 100).toFixed(2)}%)`));
          }
          let i = Math.round(r * 2) / 2;
          i !== e.off &&
            ((e.off = i),
            e.parts.forEach((e) =>
              i
                ? (e.style.translate = `0 ${-i}px`)
                : e.style.removeProperty(`translate`),
            ));
        }
      }
      if (!s) return;
      let r = n.getBoundingClientRect().top + c - e,
        f = (window.innerHeight * ln - r) / l,
        m = i.hasAttribute(`data-turning`)
          ? u + 5
          : Math.min(u + 5, Math.max(-1, f));
      ((p =
        i.hasAttribute(`data-turning`) || Math.abs(m - p) < 0.02
          ? m
          : p + (m - p) * 0.3),
        s.style.setProperty(`--in`, p.toFixed(3)),
        p !== m && _());
    },
    _ = () => {
      !d && r && (d = requestAnimationFrame(g));
    },
    v = (e = 200) => {
      (clearTimeout(f), (f = window.setTimeout(h, e)));
    },
    y = 0,
    b = new ResizeObserver(() => {
      let e =
        Math.round(n.getBoundingClientRect().width) +
        Math.round(a?.offsetWidth ?? 0) * 1e4 +
        Math.round(a?.offsetHeight ?? 0) * 1e9;
      e !== y && ((y = e), v());
    });
  (b.observe(n),
    a && b.observe(a),
    document.fonts.ready.then(() => v(120)),
    window.addEventListener(`scroll`, _, { passive: !0 }),
    window.addEventListener(`resize`, _));
  let x = new MutationObserver(_);
  return (
    x.observe(i, { attributes: !0, attributeFilter: [`data-turning`] }),
    () => {
      ((r = !1),
        x.disconnect(),
        clearTimeout(f),
        cancelAnimationFrame(d),
        b.disconnect(),
        window.removeEventListener(`scroll`, _),
        window.removeEventListener(`resize`, _),
        s?.remove(),
        o.forEach((e) => {
          (e.bar?.remove(),
            e.parts.forEach((e) => e.style.removeProperty(`translate`)));
        }),
        n.removeAttribute(`data-leads`));
    }
  );
}
var gn = `canvas[data-halftone="markup"], canvas[data-halftone="leading"], canvas[data-halftone="cut"]`,
  _n = (e) => Math.min(1, Math.max(0, e));
function vn(e = document) {
  if (!J() || e.querySelector(`.sheet[data-reels]`)) return () => {};
  let t = [...e.querySelectorAll(gn)].map((e) => ({ canvas: e, at: -1 }));
  if (t.length === 0) return () => {};
  let n =
      e instanceof HTMLElement
        ? e.closest(`[data-taxi-view]`)
        : e.querySelector(`[data-taxi-view]`),
    r = 0,
    i = !1,
    a = !1,
    o = () => {
      r = 0;
      let e = window.innerHeight,
        o = !1;
      a = i && !a;
      let c = on(n);
      for (let n of t) {
        let t = n.canvas.getBoundingClientRect(),
          r = t.top - c;
        if (t.height === 0 || r + t.height < 0 || r > e) continue;
        let s = _n((_n((e - r) / (e + t.height)) - 0.12) / 0.7);
        n.at < 0 && (n.at = s);
        let l = s - n.at;
        if (
          (Math.abs(l) < 0.003 && n.at >= 0 && n.canvas.dataset.posed) ||
          ((n.at += l * 0.25), (o = !0), a)
        )
          continue;
        let u = performance.now();
        (Dt(n.canvas, { turn: 0, open: n.at, tilt: 0 }),
          (n.canvas.dataset.posed = `1`),
          (i = performance.now() - u > 9));
      }
      o && s();
    },
    s = () => {
      r ||= requestAnimationFrame(o);
    };
  return (
    window.addEventListener(`scroll`, s, { passive: !0 }),
    o(),
    () => {
      (cancelAnimationFrame(r), window.removeEventListener(`scroll`, s));
    }
  );
}
var yn = { strike: `del`, italic: `em`, bold: `strong`, insert: `ins` },
  bn = {
    strike: `Deleted`,
    italic: `Set in italic`,
    bold: `Set in bold`,
    insert: `Inserted`,
  },
  xn = `http://www.w3.org/2000/svg`,
  Sn = (e) =>
    e.replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`);
function Cn(e) {
  let t = e * 9301 + 49297;
  return () => ((t = (t * 9301 + 49297) % 233280), t / 233280 - 0.5);
}
function wn(e = document) {
  let t = e.querySelector(`[data-markup]`),
    n = t?.querySelector(`[data-markup-copy]`);
  if (!t || !n) return () => {};
  let r = t.querySelector(`[data-markup-source]`),
    i = t.querySelector(`[data-markup-said]`),
    a = [...t.querySelectorAll(`[data-mark]`)],
    o = (n.textContent ?? ``).trim().split(/\s+/),
    s = o.map((e) => ({ text: e })),
    c = `strike`,
    l = 0,
    u = 0,
    d = document.createElementNS(xn, `svg`);
  (d.setAttribute(`class`, `pencil`), d.setAttribute(`aria-hidden`, `true`));
  let f = (e) => {
      let t = ``,
        n = 0;
      for (; n < s.length;) {
        let r = s[n],
          i = r.mark && !r.fresh ? r.mark : void 0,
          a = n;
        for (
          ;
          a + 1 < s.length &&
          (s[a + 1].mark && !s[a + 1].fresh ? s[a + 1].mark : void 0) === i;
        )
          a += 1;
        let o = s
          .slice(n, a + 1)
          .map((t, r) =>
            e
              ? `<span data-word="${n + r}"${t.mark ? ` data-marked="${t.mark}"` : ``}>${Sn(t.text)}</span>`
              : Sn(t.text),
          )
          .join(` `);
        ((t += (t ? ` ` : ``) + (i ? `<${yn[i]}>${o}</${yn[i]}>` : o)),
          (n = a + 1));
      }
      return t;
    },
    p = (e) => {
      let t = n.getBoundingClientRect();
      (d.setAttribute(`viewBox`, `0 0 ${t.width} ${t.height}`),
        d.replaceChildren(),
        s.forEach((r, i) => {
          if (!r.mark) return;
          let a = n.querySelector(`[data-word="${i}"]`);
          if (!a) return;
          let o = Cn(i + 1);
          for (let n of a.getClientRects()) {
            let a = n.left - t.left,
              s = n.right - t.left,
              c = n.top - t.top,
              l = document.createElementNS(xn, `path`),
              u = ``;
            if (r.mark === `strike`) {
              let e = c + n.height * 0.56;
              u = `M${a - 3} ${e + o() * 3} C${a + (s - a) * 0.3} ${e + o() * 4}, ${a + (s - a) * 0.7} ${e + o() * 4}, ${s + 3} ${e + o() * 3}`;
            } else if (r.mark === `italic`) {
              let e = c + n.height * 0.94;
              u = `M${a - 1} ${e + o() * 2} C${a + (s - a) * 0.4} ${e + o() * 3}, ${a + (s - a) * 0.6} ${e + o() * 3}, ${s + 1} ${e + o() * 2}`;
            } else if (r.mark === `bold`) {
              let e = c + n.height * 0.95,
                t = Math.max(2, Math.round((s - a) / 9)),
                r = (s - a) / t;
              u = `M${a} ${e}`;
              for (let e = 0; e < t; e += 1)
                u += ` q${r / 2} ${e % 2 ? 4.5 : -4.5} ${r} 0`;
            } else {
              let e = c + n.height;
              u = `M${a - 7} ${e + 3} L${a - 2} ${e - 6 + o() * 2} L${a + 3} ${e + 3}`;
            }
            (l.setAttribute(`d`, u),
              l.setAttribute(`pathLength`, `1`),
              i === e && l.setAttribute(`class`, `pencil__new`),
              d.append(l));
          }
        }));
    },
    m = (e) => {
      ((n.innerHTML = f(!0)),
        n.append(d),
        n.querySelector(`[data-word="${l}"]`)?.setAttribute(`data-point`, ``),
        p(e),
        r &&
          (r.innerHTML =
            f(!1).replace(
              /<(\/?)(del|em|strong|ins)>/g,
              `<b>&lt;$1$2&gt;</b>`,
            ) || `&nbsp;`));
    },
    h = (e, t) => {
      let n = s[e];
      n &&
        ((l = e),
        clearTimeout(u),
        s.forEach((e) => delete e.fresh),
        t === `insert`
          ? g(e)
          : n.added
            ? (s.splice(e, 1),
              (l = Math.max(0, e - 1)),
              m(),
              i && (i.textContent = `Rubbed out: “${n.text}” is gone again.`))
            : n.mark === t
              ? (delete n.mark,
                m(),
                i && (i.textContent = `Stet: “${n.text}” stands as it was.`))
              : ((n.mark = t),
                (n.fresh = !0),
                m(e),
                i &&
                  (i.innerHTML = `Marked “${Sn(n.text)}”. The typesetter is reading it.`),
                (u = window.setTimeout(() => {
                  (delete n.fresh,
                    m(),
                    i &&
                      (i.innerHTML = `${bn[t]}: <code>&lt;${yn[t]}&gt;${Sn(n.text)}&lt;/${yn[t]}&gt;</code>`));
                }, 520))));
    },
    g = (e) => {
      t.querySelector(`.markup__field`)?.remove();
      let r = n.querySelector(`[data-word="${e}"]`);
      if (!r) return;
      let a = document.createElement(`input`);
      ((a.className = `markup__field`),
        (a.type = `text`),
        (a.maxLength = 24),
        (a.autocapitalize = `off`),
        a.setAttribute(`aria-label`, `A word to insert before “${s[e].text}”`),
        (a.placeholder = `missing word`));
      let o = n.getBoundingClientRect(),
        c = r.getBoundingClientRect();
      ((a.style.left = `${Math.max(0, Math.min(o.width - 150, c.left - o.left - 20))}px`),
        (a.style.top = `${c.bottom - o.top + 6}px`),
        n.append(a),
        a.focus());
      let d = !1,
        f = (t) => {
          if (d) return;
          d = !0;
          let n = a.value.trim().split(/\s+/)[0] ?? ``;
          (a.remove(),
            t &&
              n &&
              (s.splice(e, 0, {
                text: n,
                mark: `insert`,
                added: !0,
                fresh: !0,
              }),
              (l = e),
              m(e),
              i &&
                (i.innerHTML = `Caret placed. The typesetter is reading it.`),
              (u = window.setTimeout(() => {
                (s.forEach((e) => delete e.fresh),
                  m(),
                  i &&
                    (i.innerHTML = `Inserted: <code>&lt;ins&gt;${Sn(n)}&lt;/ins&gt;</code>`));
              }, 520))));
        };
      (a.addEventListener(`keydown`, (e) => {
        (e.stopPropagation(),
          e.key === `Enter` && f(!0),
          e.key === `Escape` && f(!1));
      }),
        a.addEventListener(`blur`, () => f(!0)));
    },
    _ = (e) => {
      ((c = e),
        a.forEach((t) =>
          t.setAttribute(`aria-pressed`, String(t.dataset.mark === e)),
        ),
        (t.dataset.tool = e));
    },
    v = (e) => _(e.currentTarget.dataset.mark),
    y = (e) => {
      let t = e.target.closest(`[data-word]`);
      t && h(Number(t.dataset.word), c);
    },
    b = (e) => {
      e.target === n &&
        (e.key === `ArrowRight` || e.key === `ArrowLeft`
          ? ((l = Math.min(
              s.length - 1,
              Math.max(0, l + (e.key === `ArrowRight` ? 1 : -1)),
            )),
            n
              .querySelectorAll(`[data-point]`)
              .forEach((e) => e.removeAttribute(`data-point`)),
            n
              .querySelector(`[data-word="${l}"]`)
              ?.setAttribute(`data-point`, ``),
            i && (i.textContent = `Pencil over “${s[l].text}”.`),
            e.preventDefault())
          : e.key === `Enter` || e.key === ` `
            ? (h(l, c), e.preventDefault())
            : /^[1-4]$/.test(e.key) &&
              _([`strike`, `italic`, `bold`, `insert`][Number(e.key) - 1]));
    },
    x = () => {
      (clearTimeout(u),
        (s = o.map((e) => ({ text: e }))),
        (l = 0),
        m(),
        i && (i.textContent = `Clean copy. Nothing is marked.`));
    },
    S = t.querySelector(`[data-markup-reset]`);
  (a.forEach((e) => e.addEventListener(`click`, v)),
    n.addEventListener(`click`, y),
    n.addEventListener(`keydown`, b),
    S?.addEventListener(`click`, x));
  let C = 0,
    w = new ResizeObserver(() => {
      let e = Math.round(n.getBoundingClientRect().width);
      e !== C && ((C = e), p());
    });
  return (
    w.observe(n),
    document.fonts.ready.then(() => p()),
    _(`strike`),
    m(),
    () => {
      (clearTimeout(u),
        w.disconnect(),
        a.forEach((e) => e.removeEventListener(`click`, v)),
        n.removeEventListener(`click`, y),
        n.removeEventListener(`keydown`, b),
        S?.removeEventListener(`click`, x));
    }
  );
}
var Tn = `cubic-bezier(0.25, 1, 0.5, 1)`;
function En(e = document) {
  let t = [...e.querySelectorAll(`[data-move]`)],
    n = (e) => {
      let t = e.currentTarget;
      if (!J()) return;
      t.getAnimations({ subtree: !0 }).forEach((e) => e.cancel());
      let n = t.querySelector(`.move__sheet`),
        r = (e) => [...t.querySelectorAll(e)];
      switch (t.dataset.move) {
        case `settle`:
          n?.animate(
            [
              { translate: `0 -140%`, rotate: `-5deg` },
              { translate: `0 0`, rotate: `0deg` },
            ],
            { duration: W(`--t-fold`), easing: U(`--ease-settle`) },
          );
          break;
        case `slide`:
          n?.animate(
            [
              { translate: `0 0` },
              { translate: `-170% 0` },
              { translate: `170% 0`, offset: 0.5001 },
              { translate: `0 0` },
            ],
            { duration: W(`--t-slide`) * 2, easing: U(`--ease-slide`) },
          );
          break;
        case `lift`:
          n?.animate(
            [
              { transform: `perspective(600px) rotateX(0deg)` },
              { transform: `perspective(600px) rotateX(38deg)` },
              { transform: `perspective(600px) rotateX(0deg)` },
            ],
            { duration: W(`--t-slide`) * 2, easing: U(`--ease-lift`) },
          );
          break;
        case `ink`:
          n?.firstElementChild?.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: W(`--t-ink`),
            easing: `linear`,
          });
          break;
        case `run`:
          t.querySelector(`.move__web`)?.animate(
            [{ translate: `0 0` }, { translate: `0 -87.5%` }],
            { duration: 4200, easing: Tn },
          );
          break;
        case `impression`:
          r(`.move__plate`).forEach((e, t) => {
            let n = [
              [`-7px`, `4px`],
              [`6px`, `-5px`],
              [`-4px`, `-6px`],
              [`5px`, `5px`],
            ][t % 4];
            e.animate(
              [
                { opacity: 0, translate: `${n[0]} ${n[1]}` },
                { opacity: 1, translate: `${n[0]} ${n[1]}`, offset: 0.01 },
                { opacity: 1, translate: `${n[0]} ${n[1]}`, offset: 0.45 },
                { opacity: 1, translate: `0 0` },
              ],
              {
                duration: W(`--t-slide`) * 1.6,
                delay: t * 150,
                easing: U(`--ease-slide`),
                fill: `backwards`,
              },
            );
          });
          break;
        case `splice`:
          t.querySelector(`.move__web`)?.animate(
            [
              { translate: `0 0` },
              { translate: `0 -50%`, offset: 0.55 },
              { translate: `0 -50%` },
            ],
            { duration: W(`--t-slide`) * 4, easing: U(`--ease-slide`) },
          );
          break;
        case `delivery`:
          r(`.move__copy`).forEach((e, t) => {
            e.animate([{ translate: `420% 0` }, { translate: `0 0` }], {
              duration: W(`--t-fold`) * 0.7,
              delay: t * 90,
              easing: U(`--ease-settle`),
              fill: `backwards`,
            });
          });
          break;
        case `inkup`:
          t.querySelector(`.move__proof`)?.animate(
            [
              { opacity: 0.12 },
              { opacity: 0.4 },
              { opacity: 1 },
              { opacity: 1 },
            ],
            { duration: W(`--t-ink`) * 5, easing: `steps(1, end)` },
          );
      }
    };
  return (
    t.forEach((e) => e.addEventListener(`click`, n)),
    () => t.forEach((e) => e.removeEventListener(`click`, n))
  );
}
var Dn = `http://www.w3.org/2000/svg`,
  On = 0.78,
  kn = 340,
  An = 260,
  jn = 200,
  Mn = (e) => new Promise((t) => setTimeout(t, e));
function Nn(e = document) {
  let t = e instanceof HTMLElement ? e : e.querySelector(`[data-taxi-view]`),
    n = e.querySelector(`.page__body .legs`),
    r = n ? [...n.querySelectorAll(`[data-obey]`)] : [];
  if (!t || !n || r.length === 0 || !J()) return () => {};
  n.setAttribute(`data-obey-live`, ``);
  for (let e of r) {
    let t = e.nextSibling,
      n = t instanceof Text ? /^[.,;:!?]+/.exec(t.data)?.[0] : void 0;
    if (!n) continue;
    let r = document.createElement(`span`);
    ((r.className = `obey__keep`),
      e.before(r),
      (t.data = t.data.slice(n.length)),
      r.append(e, n));
  }
  let i = !0,
    a = 0,
    o = 0,
    s = 0,
    c = new Set(r),
    l = new Set(),
    u = () => {
      n.removeAttribute(`data-obey-live`);
      for (let e of r)
        (e.style.removeProperty(`width`),
          e.style.removeProperty(`--obey-track`));
      let e = r.map((e) => e.getBoundingClientRect().width);
      (n.setAttribute(`data-obey-live`, ``),
        r.forEach((t, n) => {
          let r = t.getBoundingClientRect().width,
            i = Math.max(1, (t.textContent ?? ``).length);
          (t.style.setProperty(
            `--obey-track`,
            `${Math.max(0, ((e[n] - r) / i) * 0.5).toFixed(2)}px`,
          ),
            (t.style.width = `${Math.ceil(e[n] * 100) / 100}px`));
        }));
    },
    d = (e, t, n) => {
      let r = e.animate(t, n);
      return (
        l.add(r),
        r.finished.catch(() => {}).then(() => void l.delete(r))
      );
    },
    f = (e) => {
      let t = document.createElementNS(Dn, `svg`);
      return (
        t.setAttribute(`class`, `obey__mark`),
        t.setAttribute(`aria-hidden`, `true`),
        e.append(t),
        t
      );
    },
    p = async (e, t, n = kn, r = !1) => {
      let i = document.createElementNS(Dn, `path`);
      if ((i.setAttribute(`d`, t), e.append(i), r)) {
        (i.setAttribute(`class`, `obey__dots`),
          await d(
            i,
            [
              { clipPath: `inset(-4px 100% -4px 0)` },
              { clipPath: `inset(-4px 0 -4px 0)` },
            ],
            { duration: n, easing: `linear` },
          ));
        return;
      }
      let a = i.getTotalLength();
      ((i.style.strokeDasharray = `${a}`),
        await d(i, [{ strokeDashoffset: a }, { strokeDashoffset: 0 }], {
          duration: n,
          easing: `cubic-bezier(0.3, 0, 0.3, 1)`,
          fill: `both`,
        }));
    },
    m = async (e) => {
      (await d(
        e,
        [
          { clipPath: `inset(-1em 0 -1em 0)` },
          { clipPath: `inset(-1em 0 -1em 100%)` },
        ],
        { duration: An, easing: `linear`, fill: `forwards` },
      ),
        e.remove());
    },
    h = (e) => {
      let t = e.textContent ?? ``;
      [...e.childNodes]
        .filter(
          (e) =>
            !(e instanceof SVGElement) &&
            !(e instanceof HTMLElement && e.classList.contains(`obey__note`)),
        )
        .forEach((e) => e.remove());
      let n = [...t].map((e) => {
        let t = document.createElement(`span`);
        return ((t.className = `obey__letter`), (t.textContent = e), t);
      });
      return (
        e.prepend(...n),
        {
          letters: n,
          together() {
            (n.forEach((e) => e.remove()), e.prepend(t));
          },
        }
      );
    },
    g = async (e) => {
      let t = e.dataset.obey,
        { width: n, height: r } = e.getBoundingClientRect(),
        i = r * 0.9,
        a = r * 0.56,
        o = (e) =>
          `M-1 ${e.toFixed(1)} C ${(n * 0.3).toFixed(1)} ${(e - 1.4).toFixed(1)}, ${(n * 0.66).toFixed(1)} ${(e + 1.4).toFixed(1)}, ${(n + 1).toFixed(1)} ${(e - 0.4).toFixed(1)}`,
        s = f(e);
      if (t === `italic`) await p(s, o(i));
      else if (t === `caps`)
        for (let e of [0, 3.2, 6.4]) await p(s, o(i + e - 1.5), kn * 0.6);
      else if (t === `bold`) {
        let e = `M-1 ${i.toFixed(1)}`;
        for (let t = 0, r = !0; t < n + 4; t += 5, r = !r)
          e += ` Q ${(t + 1.5).toFixed(1)} ${(i + (r ? -3 : 3)).toFixed(1)}, ${(t + 4).toFixed(1)} ${i.toFixed(1)}`;
        await p(s, e, kn * 1.3);
      } else if (t === `caret`) {
        let t = Math.min(n / 2, 10);
        await p(
          s,
          `M${(t - 5).toFixed(1)} ${(i + 6).toFixed(1)} L ${t.toFixed(1)} ${(i - 3).toFixed(1)} L ${(t + 5).toFixed(1)} ${(i + 6).toFixed(1)}`,
          kn * 0.7,
        );
        let { letters: r, together: a } = h(e);
        (e.setAttribute(`data-obeyed`, ``),
          await Promise.all(
            r.map((e, t) =>
              d(
                e,
                [
                  {
                    transform: `translateY(-1.7em) rotate(-9deg)`,
                    visibility: `hidden`,
                  },
                  {
                    transform: `translateY(-1.7em) rotate(-9deg)`,
                    visibility: `visible`,
                    offset: 0.01,
                  },
                  { transform: `translateY(0.08em) rotate(1deg)`, offset: 0.8 },
                  { transform: `none` },
                ],
                {
                  duration: 360,
                  delay: t * 42,
                  easing: `cubic-bezier(0.5, 0, 0.9, 0.6)`,
                  fill: `backwards`,
                },
              ),
            ),
          ),
          a());
      } else if (t === `stet`) {
        await p(s, o(a));
        let { letters: t, together: r } = h(e),
          c = t.map((e, t) => ({
            far: 2.5 + ((t * 37) % 10) / 9,
            turn: (((t * 53) % 11) - 5) * 9,
            aside: (((t * 29) % 7) - 3) * 0.09,
          }));
        (await Promise.all(
          t.map((e, t) =>
            d(
              e,
              [
                { transform: `none` },
                {
                  transform: `translate(${c[t].aside}em, ${c[t].far}em) rotate(${c[t].turn}deg)`,
                },
              ],
              {
                duration: 520,
                delay: t * 55,
                easing: `cubic-bezier(0.55, 0, 1, 0.5)`,
                fill: `both`,
              },
            ),
          ),
        ),
          await Mn(260),
          await p(
            s,
            `M0 ${(i + 1).toFixed(1)} H ${n.toFixed(1)}`,
            kn * 0.8,
            !0,
          ));
        let u = document.createElement(`span`);
        ((u.className = `obey__note`),
          u.setAttribute(`aria-hidden`, `true`),
          (u.textContent = `stet`),
          e.append(u),
          await d(
            u,
            [{ clipPath: `inset(0 100% 0 0)` }, { clipPath: `inset(0 0 0 0)` }],
            { duration: kn, easing: `linear`, fill: `both` },
          ),
          await Mn(200),
          l.forEach(
            (e) =>
              t.includes(
                e.effect instanceof KeyframeEffect ? e.effect.target : null,
              ) && e.cancel(),
          ),
          await Promise.all(
            t.map((e, t) =>
              d(
                e,
                [
                  {
                    transform: `translate(${c[t].aside}em, ${c[t].far}em) rotate(${c[t].turn}deg)`,
                  },
                  { transform: `translateY(-0.1em)`, offset: 0.85 },
                  { transform: `none` },
                ],
                {
                  duration: 430,
                  delay: t * 45,
                  easing: `cubic-bezier(0.2, 0.8, 0.3, 1)`,
                  fill: `backwards`,
                },
              ),
            ),
          ),
          r(),
          m(u));
      }
      (e.setAttribute(`data-obeyed`, ``),
        await Mn(t === `italic` || t === `bold` || t === `caps` ? 320 : 120),
        s.isConnected && (await m(s)));
    },
    _ = () => {
      if (((a = 0), !i || c.size === 0)) return;
      let e = performance.now();
      for (let t of c) {
        let n = t.getBoundingClientRect();
        if (!(n.top > window.innerHeight * On)) {
          if (n.bottom < 0) (c.delete(t), t.setAttribute(`data-obeyed`, ``));
          else {
            if (e - s < jn) {
              (clearTimeout(o), (o = window.setTimeout(v, jn - (e - s) + 10)));
              break;
            }
            ((s = e), c.delete(t), g(t));
          }
        }
      }
    },
    v = () => {
      !a && i && (a = requestAnimationFrame(_));
    };
  u();
  let y = Math.round(n.getBoundingClientRect().width),
    b = new ResizeObserver(() => {
      let e = Math.round(n.getBoundingClientRect().width);
      e !== y && ((y = e), u());
    });
  (b.observe(n), document.fonts.ready.then(() => i && u()));
  let x = window.setInterval(v, 300);
  return (
    window.addEventListener(`scroll`, v, { passive: !0 }),
    v(),
    () => {
      ((i = !1),
        cancelAnimationFrame(a),
        clearTimeout(o),
        clearInterval(x),
        b.disconnect(),
        window.removeEventListener(`scroll`, v),
        l.forEach((e) => e.cancel()),
        n
          .querySelectorAll(`.obey__mark, .obey__note`)
          .forEach((e) => e.remove()),
        n.removeAttribute(`data-obey-live`),
        r.forEach((e) => {
          (e.style.removeProperty(`width`),
            e.removeAttribute(`data-obeyed`),
            e.querySelector(`.obey__letter`) &&
              (e.textContent = e.textContent));
        }));
    }
  );
}
var Pn = 9,
  Fn = 8,
  In = 2300,
  Ln = 220,
  Rn = 380;
function zn(e = document) {
  let t = e.querySelector(`[data-pie]`),
    n = t?.querySelector(`[data-pie-stage]`),
    r = t?.querySelector(`[data-pie-text]`);
  if (!t || !n || !r) return () => {};
  let i = r.textContent?.trim() ?? ``,
    a = [...r.querySelectorAll(`.pie__side`)],
    o = document.querySelector(`.slug`),
    s = !0,
    c = [],
    l = [],
    u = 0,
    d = 0,
    f = { x: 0, y: 0 },
    p = 0,
    m = 0,
    h = 0,
    g = 20261116,
    _ = () => ((g = (g * 16807) % 2147483647), g / 2147483647),
    v = () => {
      let e = (e) => (
          r.style.setProperty(`--pie-deep`, `${e}px`),
          (
            r.lastElementChild?.getBoundingClientRect() ??
            r.getBoundingClientRect()
          ).bottom <=
            a[0].getBoundingClientRect().bottom + 1
        ),
        t = 60,
        n = 1600;
      if (e(n)) {
        for (let r = 0; r < 12; r += 1) {
          let r = (t + n) / 2;
          e(r) ? (n = r) : (t = r);
        }
        e(Math.ceil(n));
      }
    },
    y = () => {
      if (!s) return;
      if (
        (r.replaceChildren(...a),
        (c = []),
        (u = 0),
        i.split(/\s+/).forEach((e, t) => {
          t > 0 && r.append(` `);
          let n = document.createElement(`span`);
          n.className = `pie__word`;
          for (let t of e) {
            let e = document.createElement(`span`);
            ((e.className = `pie__letter`), (e.textContent = t), n.append(e));
          }
          r.append(n);
        }),
        r.setAttribute(`aria-label`, i),
        r
          .querySelectorAll(`.pie__word`)
          .forEach((e) => e.setAttribute(`aria-hidden`, `true`)),
        r.style.removeProperty(`--pie-size`),
        a.length === 2)
      ) {
        v();
        let e = 1;
        for (
          let t = 0;
          t < 8 && r.getBoundingClientRect().height > n.offsetHeight * 0.56;
          t += 1
        )
          ((e *= 0.93), r.style.setProperty(`--pie-size`, e.toFixed(3)), v());
      }
      if (!J()) return;
      let e = n.getBoundingClientRect(),
        t = parseFloat(getComputedStyle(r).fontSize) || 20;
      ((c = [...r.querySelectorAll(`.pie__letter`)].map((n) => {
        let r = n.getBoundingClientRect(),
          i = r.left + r.width / 2 - e.left,
          a = r.top + r.height / 2 - e.top;
        return {
          element: n,
          homeX: i,
          homeY: a,
          size: t,
          state: `set`,
          x: i,
          y: a,
          turn: 0,
          speedX: 0,
          speedY: 0,
          spin: 0,
          since: 0,
          fromX: i,
          fromY: a,
          fromTurn: 0,
          slice: 0,
          rise: 0,
        };
      })),
        (l = Array(Math.ceil(e.width / Pn) + 2).fill(0)),
        (d = n.offsetHeight - (o?.offsetHeight ?? 0) - 2));
      let p = r.getBoundingClientRect(),
        m = a[0]?.getBoundingClientRect().bottom ?? p.bottom;
      ((f = {
        x: p.left + p.width / 2 - e.left,
        y: Math.min(m, p.bottom) + t * 0.5 - e.top,
      }),
        w());
    },
    b = () => {
      let e = -t.getBoundingClientRect().top,
        r = t.offsetHeight - n.offsetHeight;
      if (r <= 0) return 0;
      let i = Math.min(1, Math.max(0, (e - r * 0.08) / (r * 0.8)));
      return Math.round(i * c.length);
    },
    x = (e) => {
      let t = Math.min(l.length - 2, Math.max(1, Math.floor(e.x / Pn)));
      for (let e = 0; e < 30; e += 1) {
        let e = l[t - 1],
          n = l[t + 1],
          r = Math.min(e, n);
        if (l[t] - r <= Fn) break;
        let i = e === n ? (_() < 0.5 ? -1 : 1) : e < n ? -1 : 1;
        if (t + i < 1 || t + i > l.length - 2) break;
        t += i;
      }
      ((e.slice = t),
        (e.rise = e.size * 0.36),
        (e.x = (t + 0.2 + _() * 0.6) * Pn),
        (e.y = d - l[t] - e.size * 0.28),
        (l[t] += e.rise),
        (e.turn = (_() - 0.5) * Math.PI * 1.6),
        (e.state = `lying`));
    },
    S = (e) => {
      e.element.style.transform =
        e.state === `set`
          ? ``
          : `translate3d(${(e.x - e.homeX).toFixed(1)}px, ${(e.y - e.homeY).toFixed(1)}px, 0) rotate(${e.turn.toFixed(3)}rad)`;
    },
    C = (e) => {
      if (((p = 0), !s || c.length === 0)) return;
      let t = Math.min(0.04, m ? (e - m) / 1e3 : 1 / 60);
      m = e;
      let n = b(),
        r = 14;
      for (; u < n && r > 0;) {
        let t = c[c.length - 1 - u];
        ((t.state = `sliding`),
          (t.since = e + (14 - r) * 9),
          (t.fromX = t.homeX),
          (t.fromY = t.homeY),
          (u += 1),
          --r);
      }
      for (; u > n && r > 0;) {
        --u;
        let t = c[c.length - 1 - u];
        (t.state === `lying` && (l[t.slice] = Math.max(0, l[t.slice] - t.rise)),
          (t.state = `homing`),
          (t.since = e),
          (t.fromX = t.x),
          (t.fromY = t.y),
          (t.fromTurn = t.turn),
          --r);
      }
      let i = u !== n;
      for (let n of c)
        if (n.state !== `set` && n.state !== `lying`) {
          if (((i = !0), n.state === `sliding`)) {
            let t = (e - n.since) / Ln;
            if (t < 0) continue;
            let r = Math.min(1, t) ** 2;
            ((n.x = n.fromX + (f.x - n.fromX) * r),
              (n.y = n.fromY + (f.y - n.fromY) * r),
              (n.turn = r * 0.5 * (n.homeX < f.x ? 1 : -1)),
              t >= 1 &&
                ((n.state = `falling`),
                (n.speedX = (_() - 0.5) * 150),
                (n.speedY = 90 + _() * 80),
                (n.spin = (_() - 0.5) * 14)));
          } else if (n.state === `falling`) {
            ((n.speedY += In * t),
              (n.x += n.speedX * t),
              (n.y += n.speedY * t),
              (n.turn += n.spin * t));
            let e = Math.min(l.length - 2, Math.max(1, Math.floor(n.x / Pn)));
            n.y >= d - l[e] - n.size * 0.28 && x(n);
          } else if (n.state === `homing`) {
            let t = Math.min(1, (e - n.since) / Rn),
              r = 1 - (1 - t) ** 3;
            ((n.x = n.fromX + (n.homeX - n.fromX) * r),
              (n.y = n.fromY + (n.homeY - n.fromY) * r),
              (n.turn = n.fromTurn * (1 - r)),
              t >= 1 && (n.state = `set`));
          }
          S(n);
        }
      i ? (p = requestAnimationFrame(C)) : (m = 0);
    },
    w = () => {
      !p && s && c.length > 0 && (p = requestAnimationFrame(C));
    },
    T = (e = 180) => {
      (clearTimeout(h), (h = window.setTimeout(y, e)));
    },
    E = 0,
    D = new ResizeObserver(() => {
      let e = Math.round(n.getBoundingClientRect().width);
      if (e === E) return;
      let t = E === 0;
      ((E = e), t || T());
    });
  D.observe(n);
  let O = () => T(320);
  return (
    document.documentElement.addEventListener(`fold:proof`, O),
    y(),
    document.fonts.ready.then(() => T(60)),
    window.addEventListener(`scroll`, w, { passive: !0 }),
    () => {
      ((s = !1),
        clearTimeout(h),
        cancelAnimationFrame(p),
        D.disconnect(),
        document.documentElement.removeEventListener(`fold:proof`, O),
        window.removeEventListener(`scroll`, w));
    }
  );
}
var Bn = 40,
  Vn = 0.03,
  Hn = 0.42,
  Un = (e) =>
    new Promise((t) => {
      let n = (e) => requestAnimationFrame(() => (e > 1 ? n(e - 1) : t()));
      n(e);
    }),
  Wn = (e, t) => ((e % t) + t) % t,
  Gn = () =>
    location.pathname.endsWith(`/`)
      ? location.pathname
      : `${location.pathname}/`;
function Kn(e) {
  let t = document.documentElement,
    n = [];
  try {
    n = JSON.parse(document.getElementById(`press-pages`)?.textContent ?? `[]`);
  } catch {}
  if (n.length < 3) return;
  let r = n.length,
    i = ``,
    a = new Map(),
    o = null,
    s = () =>
      `${window.innerWidth}x${window.innerHeight}|${t.dataset.edition ?? ``}|${getComputedStyle(t).getPropertyValue(`--dot-pitch`).trim()}`,
    c = () =>
      Math.min(
        2,
        window.devicePixelRatio || 1,
        8192 / window.innerWidth,
        8192 / (r * (window.innerHeight + Bn)),
      ),
    l = async (e) => {
      let n = await fetch(e, { credentials: `same-origin` })
        .then((e) => (e.ok ? e.text() : null))
        .catch(() => null);
      if (!n) return null;
      let r = new DOMParser()
        .parseFromString(n, `text/html`)
        .querySelector(`[data-taxi-view]`);
      if (!r) return null;
      let i = t.clientWidth,
        a = window.innerHeight,
        o = document.createElement(`div`);
      ((o.className = `pressview-stage`),
        o.setAttribute(`aria-hidden`, `true`),
        (o.inert = !0),
        (o.style.width = `${i}px`),
        (o.style.height = `${a}px`));
      let s = document.importNode(r, !0);
      (s.removeAttribute(`data-taxi-view`),
        o.append(s),
        o.querySelectorAll(`[id]`).forEach((e) => e.removeAttribute(`id`)),
        document.body.append(o));
      let l = [Ve(o), qt(o)];
      (await document.fonts.ready, await Un(4));
      let u = E([o], i, a, Bn, c(), o.getBoundingClientRect().top).canvas;
      return (l.forEach((e) => e()), o.remove(), u);
    },
    u = (e) => {
      s() !== i && ((i = s()), (a = new Map()));
      let t = a.get(e);
      return (t || ((t = l(e)), a.set(e, t)), t);
    },
    d = async () => {
      for (let { path: e } of n) {
        if (f !== `closed` || !J()) return;
        e !== Gn() &&
          (await u(e), await new Promise((e) => setTimeout(e, 350)));
      }
    },
    f = `closed`,
    p = null,
    m = null,
    h = null,
    _ = 0,
    v = 0,
    y = 0,
    b = 0,
    x = 0,
    S = 0,
    C = 0,
    w = 1,
    T = 0,
    D = 0,
    O = -1,
    k = null,
    A = [],
    j = () => n[Wn(Math.round(v), r)],
    M = (e) => {
      let t = ve(A, b),
        n = 1 - X(b / 0.55);
      return {
        eye: t.eye,
        target: t.target,
        roll: t.roll,
        fov: t.fov,
        offset: v,
        speed: T,
        shutter: Vn,
        ink: 1,
        flat: n,
        focus: [0, 0, 0],
        aperture: 16 * (1 - n),
        time: e,
      };
    },
    N = () => {
      if (!m) return;
      let e = j(),
        t = m.querySelector(`[data-pv="read"]`);
      t && (t.innerHTML = `Read page ${e.page} · <b>${e.name}</b>`);
    },
    P = (e) => {
      if (((_ = 0), !p || f === `closed`)) return;
      let t = Math.min(0.05, Math.max(0.001, (e - D) / 1e3));
      D = e;
      let n = v;
      k || (v += (y - v) * (1 - Math.exp(-t * 7.5)));
      let r = (v - n) / t;
      if (((T += (Math.abs(r) - T) * 0.35), C)) {
        let t = Math.min(1, (e - C) / w);
        ((b = x + (S - x) * X(t)), t >= 1 && (C = 0));
      }
      (p.render(M(e)), N(), (_ = requestAnimationFrame(P)));
    },
    F = (e, t) => (
      (x = b),
      (S = e),
      (w = t),
      (C = performance.now()),
      new Promise((e) => setTimeout(e, t))
    ),
    I = async () => {
      if (!p) return;
      let e = p.canvas.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 140,
        easing: `linear`,
        fill: `forwards`,
      });
      (m?.remove(),
        (m = null),
        await e.finished.catch(() => {}),
        cancelAnimationFrame(_),
        p.destroy(),
        (p = null),
        g(o),
        (o = null),
        (f = `closed`),
        t.removeAttribute(`data-pressview`),
        window.removeEventListener(`keydown`, q),
        document.removeEventListener(`click`, U, !0),
        h?.focus({ preventScroll: !0 }),
        (h = null));
    },
    L = async (t) => {
      if (f !== `open` || !p) return;
      ((f = `entering`), (k = null));
      let i = Wn(t - Math.round(v), r);
      ((y = Math.round(v) + (i > r / 2 ? i - r : i)),
        m?.setAttribute(`data-leaving`, ``));
      let a = n[Wn(t, r)],
        o = a.path === Gn() ? Promise.resolve() : e(a.path).catch(() => {});
      (await Promise.all([F(0, 900), o]), await Un(3), await I());
    },
    R = async (t) => {
      f === `open` &&
        p &&
        ((f = `entering`),
        (k = null),
        m?.setAttribute(`data-leaving`, ``),
        await e(t).catch(() => {}),
        await Un(3),
        await I());
    },
    z = async (e) => {
      if (f !== `closed` || !J()) return;
      let i = B();
      if (!i) return;
      ((p = i), (f = `opening`), (h = e ?? null));
      let { width: a, height: s, facing: c } = i,
        { unit: l, deck: d, far: x } = i.machine,
        S = Math.min(1, a / s),
        C = [
          [0, 0, c],
          [0, 0, 0],
        ],
        w = [
          [a * (0.55 + 0.35 * S), d + l * 0.7, l * (1.9 - 0.3 * S)],
          [0, d * 0.55, -x * 0.25],
        ],
        k = (e, t) => C[t].map((n, r) => n + (w[t][r] - n) * e),
        j = 1 - S,
        I = (e) => {
          let t = k(e, 0);
          return [t[0], t[1] + l * 0.5 * j * e, t[2] * (1 + 1.25 * j * e)];
        };
      A = [
        { at: 0, eye: C[0], target: C[1], fov: i.fov, roll: 0 },
        {
          at: 0.5,
          eye: I(0.26),
          target: k(0.22, 1),
          fov: ge(33 + 3 * j),
          roll: 0.012,
        },
        {
          at: 1,
          eye: I(0.6),
          target: k(0.6, 1),
          fov: ge(38 + 6 * j),
          roll: 0.03,
        },
      ];
      let L = i.plateScale(r, 8192),
        R = Math.round((s + i.gap) * L),
        z = document.createElement(`canvas`);
      ((z.width = Math.round(a * L)), (z.height = R * r));
      let V = z.getContext(`2d`);
      ((V.fillStyle =
        getComputedStyle(t).getPropertyValue(`--paper`).trim() || `#eeeae3`),
        V.fillRect(0, 0, z.width, z.height));
      let te = (e, t) =>
        V.drawImage(t, 0, 0, t.width, t.height, 0, Wn(-e, r) * R, z.width, R);
      O = n.findIndex((e) => e.path === Gn());
      let ne = document.querySelector(`[data-taxi]`);
      if (O >= 0 && ne) {
        let e = E([ne], a, s, i.gap, L).canvas;
        (te(O, e), g(e));
      }
      (i.mount(z, r),
        g(o),
        (o = z),
        (v = y = Math.max(0, O)),
        (b = 0),
        (T = 0),
        i.render(M(performance.now())),
        document.body.append(i.canvas),
        O < 0 &&
          i.canvas.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 200,
            easing: `linear`,
          }),
        t.setAttribute(`data-pressview`, ``),
        n.forEach(({ path: e }, t) => {
          t !== O &&
            u(e).then((e) => {
              e && p === i && (te(t, e), i.mount(z, r));
            });
        }),
        (m = document.createElement(`div`)),
        (m.className = `pressview agate`),
        m.setAttribute(`role`, `dialog`),
        m.setAttribute(`aria-modal`, `true`),
        m.setAttribute(
          `aria-label`,
          `Press view: every page of the paper, on the press`,
        ),
        (m.innerHTML = `
      <p class="pressview__head"><b>Press view</b> <span>Drag to run the press. Tap to read the page in front.</span></p>
      <button type="button" class="pressview__close" data-pv="close">Close <span aria-hidden="true">×</span></button>
      <div class="pressview__foot">
        <button type="button" data-pv="earlier" aria-label="The page before"><span aria-hidden="true">☜</span></button>
        <button type="button" class="pressview__read" data-pv="read"></button>
        <button type="button" data-pv="later" aria-label="The page after"><span aria-hidden="true">☞</span></button>
      </div>`),
        document.body.append(m),
        N(),
        m.addEventListener(`click`, H),
        m.addEventListener(`pointerdown`, W),
        m.addEventListener(`pointermove`, ee),
        m.addEventListener(`pointerup`, G),
        m.addEventListener(`pointercancel`, G),
        m.addEventListener(`wheel`, K, { passive: !1 }),
        m.addEventListener(`touchmove`, (e) => e.preventDefault(), {
          passive: !1,
        }),
        window.addEventListener(`keydown`, q),
        document.addEventListener(`click`, U, !0),
        (D = performance.now()),
        (_ = requestAnimationFrame(P)),
        await F(1, 950),
        f === `opening` && (f = `open`),
        m?.querySelector(`[data-pv="read"]`)?.focus({ preventScroll: !0 }));
    },
    V = (e) => {
      f === `open` && (y = Math.round(y) + e);
    },
    H = (e) => {
      let t = e.target.closest(`[data-pv]`);
      if (!t) return;
      let n = t.dataset.pv;
      n === `earlier`
        ? V(-1)
        : n === `later`
          ? V(1)
          : n === `read`
            ? L(Math.round(y))
            : n === `close` && L(O >= 0 ? O : Math.round(y));
    },
    U = (e) => {
      let t = e.target.closest(`.slug__home, [data-contents] a[href]`);
      if (!t) return;
      (e.preventDefault(), e.stopPropagation());
      let r = new URL(t.href, location.href).pathname,
        i = n.findIndex((e) => e.path === r);
      i >= 0 ? L(i) : R(r);
    },
    W = (e) => {
      f !== `open` ||
        e.target.closest(`[data-pv]`) ||
        ((k = { y: e.clientY, position: v, moved: 0, at: performance.now() }),
        m?.setPointerCapture(e.pointerId));
    },
    ee = (e) => {
      if (!k || !p) return;
      let t = e.clientY - k.y;
      ((k.moved = Math.max(k.moved, Math.abs(t))),
        (v = k.position - t / (p.height * Hn)));
    },
    G = (e) => {
      if (!k) return;
      let t = k;
      ((k = null),
        m?.releasePointerCapture(e.pointerId),
        t.moved < 8 && performance.now() - t.at < 500
          ? L(Math.round(v))
          : (y = Math.round(
              v + Math.sign(v - t.position) * Math.min(0.35, T * 0.12),
            )));
    },
    te = 0,
    K = (e) => {
      (e.preventDefault(),
        f === `open` &&
          p &&
          ((y += e.deltaY / (p.height * 1.2)),
          clearTimeout(te),
          (te = window.setTimeout(() => (y = Math.round(y)), 140))));
    },
    q = (e) => {
      if (f === `open`) {
        if (e.key === `Escape`) L(O >= 0 ? O : Math.round(y));
        else if (e.key === `ArrowDown` || e.key === `ArrowRight`) V(1);
        else if (e.key === `ArrowUp` || e.key === `ArrowLeft`) V(-1);
        else return;
        e.preventDefault();
      }
    };
  document.addEventListener(`click`, (e) => {
    let t = e.target.closest(`[data-press-view]`);
    t && (e.preventDefault(), z(t));
  });
  let ne = navigator.connection?.saveData === !0,
    re = matchMedia(`(pointer: coarse)`).matches || window.innerWidth < 768;
  !ne && !re && setTimeout(() => void document.fonts.ready.then(d), 2200);
}
function qn(e = new Date()) {
  return {
    key: `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, `0`)}-${String(e.getDate()).padStart(2, `0`)}`,
    number: Math.floor(
      Date.UTC(e.getFullYear(), e.getMonth(), e.getDate()) / 864e5,
    ),
    words: e.toLocaleDateString(`en-GB`, {
      weekday: `long`,
      day: `numeric`,
      month: `long`,
      year: `numeric`,
    }),
  };
}
function Jn(e) {
  let t = e >>> 0 || 1;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
var Yn = { size: 9, boxRows: 3, boxCols: 3 },
  Xn = 34,
  Zn = (e, t) => {
    let n = [...e];
    for (let e = n.length - 1; e > 0; --e) {
      let r = Math.floor(t() * (e + 1));
      [n[e], n[r]] = [n[r], n[e]];
    }
    return n;
  },
  Qn = (() => {
    let { size: e, boxRows: t, boxCols: n } = Yn;
    return Array.from({ length: e * e }, (r, i) => {
      let a = Math.floor(i / e),
        o = i % e,
        s = [];
      for (let r = 0; r < e * e; r += 1) {
        if (r === i) continue;
        let c = Math.floor(r / e),
          l = r % e;
        (c === a ||
          l === o ||
          (Math.floor(c / t) === Math.floor(a / t) &&
            Math.floor(l / n) === Math.floor(o / n))) &&
          s.push(r);
      }
      return s;
    });
  })();
function $n(e, t = 2) {
  let { size: n } = Yn,
    r = -1,
    i = n + 1,
    a = [];
  for (let t = 0; t < e.length; t += 1) {
    if (e[t]) continue;
    let o = new Set(Qn[t].map((t) => e[t])),
      s = [];
    for (let e = 1; e <= n; e += 1) o.has(e) || s.push(e);
    if (s.length < i && ((i = s.length), (r = t), (a = s), i === 0)) return 0;
  }
  if (r < 0) return 1;
  let o = 0;
  for (let n of a)
    if (((e[r] = n), (o += $n(e, t - o)), (e[r] = 0), o >= t)) break;
  return o;
}
function er(e) {
  let { size: t, boxRows: n, boxCols: r } = Yn,
    i = Jn(e * 2654435761 + 17),
    a = t / n,
    o = t / r,
    s = Zn([...Array(a).keys()], i).flatMap((e) =>
      Zn([...Array(n).keys()], i).map((t) => e * n + t),
    ),
    c = Zn([...Array(o).keys()], i).flatMap((e) =>
      Zn([...Array(r).keys()], i).map((t) => e * r + t),
    ),
    l = Zn([...Array(t).keys()], i).map((e) => e + 1),
    u = s.flatMap((e) =>
      c.map((i) => l[((e % n) * r + Math.floor(e / n) + i) % t]),
    ),
    d = [...u],
    f = d.length;
  for (let e of Zn([...d.keys()], i)) {
    if (f <= Xn) break;
    let t = d[e];
    ((d[e] = 0), $n([...d]) === 1 ? --f : (d[e] = t));
  }
  return { given: d, solution: u };
}
var tr = [
  {
    across: [`PAPER`, `STAMP`, `EVERY`],
    down: [`PASTE`, `PLATE`, `REPLY`],
    clues: {
      across: [
        `What a newspaper is printed on`,
        `It pays for a letter’s journey`,
        `Each one, with none left out`,
      ],
      down: [`What follows cut`, `A flat dish`, `An answer`],
    },
  },
  {
    across: [`PRESS`, `PLATE`, `RULER`],
    down: [`PAPER`, `EMAIL`, `STEER`],
    clues: {
      across: [
        `To push down on`,
        `Dinner is served on one`,
        `It draws a straight line, or wears a crown`,
      ],
      down: [
        `Sheets of it make a book`,
        `A letter with no stamp`,
        `To guide a car or a ship`,
      ],
    },
  },
  {
    across: [`PROOF`, `SHEET`, `EMAIL`],
    down: [`PASTE`, `OPERA`, `FATAL`],
    clues: {
      across: [
        `A trial print, read for mistakes`,
        `One piece of paper`,
        `It arrives in an inbox`,
      ],
      down: [`Glue for paper`, `A play that is sung`, `Deadly`],
    },
  },
  {
    across: [`SERIF`, `ALIGN`, `PRESS`],
    down: [`STAMP`, `RAISE`, `FONTS`],
    clues: {
      across: [
        `The small foot at the end of a letter’s stroke`,
        `To bring into line`,
        `Newspapers, taken together`,
      ],
      down: [
        `To bring a foot down hard`,
        `To lift`,
        `Typefaces, as a computer lists them`,
      ],
    },
  },
  {
    across: [`TITLE`, `PLATE`, `SHEET`],
    down: [`TYPOS`, `TRADE`, `EVENT`],
    clues: {
      across: [
        `The name of a book`,
        `A car carries its number on one`,
        `It goes on a bed`,
      ],
      down: [
        `Slips of the keyboard`,
        `Buying and selling`,
        `Something that happens`,
      ],
    },
  },
  {
    across: [`CARET`, `SPACE`, `STYLE`],
    down: [`CASES`, `READY`, `THEME`],
    clues: {
      across: [
        `The mark that shows where something is to go in`,
        `The longest key on a keyboard`,
        `A manner of writing`,
      ],
      down: [
        `Upper and lower, for letters`,
        `Prepared`,
        `The subject that runs through a work`,
      ],
    },
  },
  {
    across: [`BLEED`, `IMAGE`, `FOLDS`],
    down: [`BRIEF`, `EMAIL`, `DRESS`],
    clues: {
      across: [
        `To lose blood`,
        `A picture`,
        `Creases made by doubling paper over`,
      ],
      down: [
        `Short`,
        `It is sent to an address with an @ in it`,
        `To put clothes on`,
      ],
    },
  },
];
function nr(e) {
  let t = tr[((e % tr.length) + tr.length) % tr.length],
    n = [];
  for (let e = 0; e < 5; e += 1)
    for (let r = 0; r < 5; r += 1) {
      let i = e % 2 == 0 ? t.across[e / 2][r] : ``,
        a = r % 2 == 0 ? t.down[r / 2][e] : ``;
      if (i && a && i !== a)
        throw Error(
          `The crossword does not cross at row ${e + 1}, column ${r + 1}.`,
        );
      n.push(i || a || `#`);
    }
  let r = Array(25).fill(0),
    i = [],
    a = 1;
  for (let e = 0; e < 25; e += 1) {
    let n = Math.floor(e / 5),
      o = e % 5,
      s = n % 2 == 0 && o === 0,
      c = o % 2 == 0 && n === 0;
    (s || c) &&
      ((r[e] = a),
      s &&
        i.push({
          number: a,
          way: `across`,
          text: t.clues.across[n / 2],
          cells: Array.from({ length: 5 }, (e, t) => n * 5 + t),
        }),
      c &&
        i.push({
          number: a,
          way: `down`,
          text: t.clues.down[o / 2],
          cells: Array.from({ length: 5 }, (e, t) => t * 5 + o),
        }),
      (a += 1));
  }
  return (
    i.sort((e, t) =>
      e.way === t.way ? e.number - t.number : e.way === `across` ? -1 : 1,
    ),
    { size: 5, letters: n, numbers: r, clues: i }
  );
}
function rr(e, t) {
  let n = () => 1 + Math.floor(t() * (e.length - 2)),
    r = Zn([0, 1, 2, 3], t);
  for (let i of r)
    for (let r = 0; r < 6; r += 1) {
      let r = n();
      if (i === 0 && r < e.length - 2 && e[r] !== e[r + 1])
        return e.slice(0, r) + e[r + 1] + e[r] + e.slice(r + 2);
      if (i === 1 && e[r] !== e[r - 1] && e[r] !== e[r + 1])
        return e.slice(0, r) + e.slice(r + 1);
      if (i === 2 && e[r] !== e[r + 1] && e[r] !== e[r - 1])
        return e.slice(0, r) + e[r] + e.slice(r);
      if (i === 3 && `aeiou`.includes(e[r])) {
        let n = Zn(
          [...`aeiou`].filter((t) => t !== e[r]),
          t,
        )[0];
        return e.slice(0, r) + n + e.slice(r + 1);
      }
    }
  return e.slice(0, 1) + e.slice(2);
}
function ir(e, t, n = 5) {
  let r = Jn(t * 40503 + 911),
    i = e.split(/\s+/).filter(Boolean),
    a = i.map((e) => /^([^A-Za-z]*)([a-z]{5,})([^A-Za-z]*)$/.exec(e)),
    o = a.map((e, t) => (e && t > 0 ? t : -1)).filter((e) => e >= 0),
    s = [];
  for (let e of Zn(o, r))
    if (!s.some((t) => Math.abs(t - e) < 3) && (s.push(e), s.length === n))
      break;
  return i.map((e, t) => {
    let n = a[t];
    return !n || !s.includes(t)
      ? { shown: e, right: e }
      : { shown: n[1] + rr(n[2], r) + n[3], right: e };
  });
}
var ar = 0.068,
  or = { wide: 0.3, tall: 0.42 },
  sr = { tall: 0.36, foot: 0.122, rim: 0.172, base: 0.012 },
  cr = { side: 0.46, back: -0.5, front: 0.5 },
  lr = 9.8,
  ur = (34 * Math.PI) / 180,
  dr = 8,
  fr = `#eeeae3`,
  pr = `#2d2926`,
  mr = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aUV;
uniform mat4 uView;
uniform highp int uKind;  // 0 floor, 1 steel, 2 paper
uniform vec3 uPlace;      // a sheet: where its middle is
uniform highp vec4 uTurn; // and how it is turned
uniform highp float uOpen;  // 0 screwed up, 1 smoothed out
uniform highp float uSeed;
uniform highp vec2 uShape;  // a sheet that is not the usual size: how much wider and taller it is, lying flat
out vec3 vPlace;
out vec3 vNormal;
out vec2 vUV;

vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}
// How far it is to the nearest of a scatter of points. Crumpled paper is dented between its ridges, and this is the dent.
float cells(vec3 p) {
  vec3 whole = floor(p);
  vec3 part = fract(p);
  float nearest = 1.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 cell = vec3(float(x), float(y), float(z));
    vec3 to = cell + hash3(whole + cell) - part;
    nearest = min(nearest, dot(to, to));
  }
  return sqrt(nearest);
}
vec3 turned(vec3 v, vec4 q) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}

void main() {
  vUV = aUV;
  if (uKind != 2) {
    vPlace = aPosition;
    vNormal = aNormal;
    gl_Position = uView * vec4(aPosition, 1.0);
    return;
  }
  // The sheet lying flat. It is never quite flat again once it has been screwed up.
  vec2 across = aUV - 0.5;
  float crease = cells(vec3(aUV * vec2(5.0, 7.0), uSeed)) - 0.45;
  vec3 lying = vec3(across.x * ${or.wide.toFixed(3)} * uShape.x, across.y * ${or.tall.toFixed(3)} * uShape.y, crease * 0.0022);
  // The same sheet wrapped round a ball: its middle on the near side, its edges meeting at the back.
  vec2 e = across * 2.0;
  vec3 way = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  if (way.z < 0.0) way.xy = (1.0 - abs(way.yx)) * vec2(way.x < 0.0 ? -1.0 : 1.0, way.y < 0.0 ? -1.0 : 1.0);
  way = normalize(way);
  float dent = cells(way * 2.7 + uSeed * 7.31);
  float small = cells(way * 6.3 + uSeed * 3.17);
  vec3 ball = way * ${ar.toFixed(3)} * (1.06 - 0.36 * dent - 0.1 * small);
  // It does not open all at once. The edges of the sheet let go first and its middle last, as a ball of paper is opened by its corners.
  float late = 0.4 * (1.0 - min(1.0, length(across) * 1.7)) + 0.1 * dent;
  float share = clamp(uOpen * 1.5 - late, 0.0, 1.0);
  share = share * share * (3.0 - 2.0 * share);
  vec3 local = mix(ball, lying, share);
  vPlace = uPlace + turned(local, uTurn);
  vNormal = turned(mix(way, vec3(0.0, 0.0, 1.0), share), uTurn);
  gl_Position = uView * vec4(vPlace, 1.0);
}`,
  hr = `#version 300 es
precision highp float;
in vec3 vPlace;
in vec3 vNormal;
in vec2 vUV;
uniform sampler2D uPrint;
uniform highp int uKind;
uniform int uSelf;        // which ball this is, so it does not shade itself
uniform highp float uOpen;
uniform highp float uSeed;
uniform highp vec4 uTurn;
uniform highp vec2 uShape;  // a sheet that is not the usual size: its creases are the same size as anyone's
uniform vec3 uEye;
uniform vec3 uGround;      // the page's paper: the floor
uniform float uNight;      // 1 in the night edition, when the lamp is what lights the floor
uniform float uHeld;       // how far a sheet is held up to be read: the floor is dimmed behind it
uniform vec2 uSize;
uniform float uReach;
uniform vec4 uBalls[8];   // where each ball is, and how far it is opened
uniform int uCount;
out vec4 colour;

const vec3 LIGHT = normalize(vec3(0.22, 0.86, 0.42));
const float TALL = ${sr.tall.toFixed(3)};
const float FOOT = ${sr.foot.toFixed(3)};
const float RIM = ${sr.rim.toFixed(3)};
const float BALL = ${ar.toFixed(3)};

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}
vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
vec3 turned(vec3 v, vec4 q) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
// Smooth, slow unevenness: the swell left in a sheet that has been flattened by hand.
float swell(vec2 p) {
  vec2 whole = floor(p);
  vec2 part = fract(p);
  part = part * part * (3.0 - 2.0 * part);
  return mix(mix(hash2(whole).x, hash2(whole + vec2(1.0, 0.0)).x, part.x), mix(hash2(whole + vec2(0.0, 1.0)).x, hash2(whole + vec2(1.0, 1.0)).x, part.x), part.y);
}
float hash1(vec2 p) {
  return fract(sin(dot(p, vec2(41.37, 289.13))) * 43758.5453);
}
// A sheet screwed up into a ball and smoothed out again keeps a net of creases: straight folds that
// meet at points, with flat triangles between them, each tipped its own way. Points scattered near
// the points of a grid, each at its own height, joined into triangles, make that net. Until 23
// November it was a patchwork of cells, each with a line all round it, and Ross saw cracked
// plaster in it, not paper.
const float FLATS = 0.55;
const float BENDS = 1.3;
vec3 knot(vec2 g, float seed) {
  vec2 j = hash2(g + seed * 13.7);
  return vec3(g + (j - 0.5) * 0.8, hash1(g + seed * 7.1) - 0.5);
}
// The flat a point is on: its slope, and the nearest of its edges, as how far off it is and which way is out.
struct Flat { vec2 slope; float edge; vec2 out_; };
bool onFlat(vec2 p, vec3 a, vec3 b, vec3 c, inout Flat f) {
  vec2 e0 = b.xy - a.xy;
  vec2 e1 = c.xy - b.xy;
  vec2 e2 = a.xy - c.xy;
  float s = sign(e0.x * (c.y - a.y) - e0.y * (c.x - a.x));
  float w0 = (e0.x * (p.y - a.y) - e0.y * (p.x - a.x)) * s;
  float w1 = (e1.x * (p.y - b.y) - e1.y * (p.x - b.x)) * s;
  float w2 = (e2.x * (p.y - c.y) - e2.y * (p.x - c.x)) * s;
  if (min(w0, min(w1, w2)) < -1e-5) return false;
  vec2 u = b.xy - a.xy;
  vec2 v = c.xy - a.xy;
  float du = b.z - a.z;
  float dv = c.z - a.z;
  f.slope = vec2(du * v.y - dv * u.y, dv * u.x - du * v.x) / (u.x * v.y - u.y * v.x);
  // A long thin flat would be steep: paper is not, and it is held to a slope of one in one.
  float steep = length(f.slope);
  if (steep > 1.0) f.slope /= steep;
  float d0 = w0 / length(e0);
  float d1 = w1 / length(e1);
  float d2 = w2 / length(e2);
  f.edge = d0;
  f.out_ = normalize(vec2(e0.y, -e0.x)) * s;
  if (d1 < f.edge) { f.edge = d1; f.out_ = normalize(vec2(e1.y, -e1.x)) * s; }
  if (d2 < f.edge) { f.edge = d2; f.out_ = normalize(vec2(e2.y, -e2.x)) * s; }
  return true;
}
Flat flatAt(vec2 p, float seed) {
  vec2 n = floor(p + 0.5);
  Flat f = Flat(vec2(0.0), 1.0, vec2(0.0, 1.0));
  for (int y = -1; y <= 0; y++) for (int x = -1; x <= 0; x++) {
    vec2 g = n + vec2(float(x), float(y));
    vec3 a = knot(g, seed);
    vec3 b = knot(g + vec2(1.0, 0.0), seed);
    vec3 c = knot(g + vec2(1.0, 1.0), seed);
    vec3 d = knot(g + vec2(0.0, 1.0), seed);
    bool across = hash1(g + seed * 3.3) < 0.5;
    if (across ? (onFlat(p, a, b, c, f) || onFlat(p, a, c, d, f)) : (onFlat(p, a, b, d, f) || onFlat(p, b, c, d, f))) return f;
  }
  return f;
}
// One set of creases at one size, turned by 'turn': the slope of the paper at p, and how dark the
// fold of a valley is. Each crease is a narrow bend, not a corner: across it the paper leans one
// way and then the other, so it shows light on one side of its line and shade on the other, which
// side by where the lamp is.
vec3 creaseSet(vec2 p, float size, mat2 turn, float seed) {
  vec2 at = turn * p * size + seed * 3.1;
  Flat here = flatAt(at, seed);
  Flat there = flatAt(at + here.out_ * (here.edge + 0.03), seed);
  float bend = clamp(dot(there.slope - here.slope, here.out_), -1.5, 1.5);
  // The bend is about a pixel and a half wide on the screen, however near the sheet is.
  float pixel = max(fwidth(at.x) + fwidth(at.y), 1e-5);
  float near = clamp(1.0 - here.edge / (pixel * 1.4), 0.0, 1.0);
  // The flats are tipped less than the bends between them: smoothed out, the sheet is nearly flat, and the folds still show.
  vec2 slope = here.slope * FLATS - here.out_ * bend * near * BENDS;
  // Creases closer together on the screen than a few pixels would only shimmer: they fade out.
  float seen = smoothstep(5.0, 12.0, 1.0 / pixel);
  return vec3(transpose(turn) * slope, max(bend, 0.0) * near) * seen;
}
// The slope of the paper and how dark its folds are, at a point on a sheet measured in widths of
// the usual sheet. Some parts were crushed harder than others: the fine creases come and go.
vec3 crumpled(vec2 sheet, float seed) {
  float crushed = smoothstep(0.25, 0.75, swell(sheet * 2.2 + seed));
  vec3 big = creaseSet(sheet, 4.5, mat2(0.94, 0.34, -0.34, 0.94), seed);
  vec3 small = creaseSet(sheet, 10.35, mat2(0.6, -0.8, 0.8, 0.6), seed + 1.0);
  vec3 least = creaseSet(sheet, 22.95, mat2(0.24, 0.97, -0.97, 0.24), seed + 2.0);
  return big + small * 0.5 * mix(0.35, 1.0, crushed) + least * 0.25 * crushed;
}

void main() {
  vec3 toEye = normalize(uEye - vPlace);
  float out_ = length(vPlace.xz);
  // The lamp hangs over the basket, and its light falls away across the floor.
  float pool = 0.2 + 0.8 * exp(-dot(vPlace.xz, vPlace.xz) / 1.4);
  vec3 shade;

  if (uKind == 0) {
    // The floor. Each ball throws a shadow under itself, sharper the nearer it is to the floor, and the basket throws one too.
    float dark = 0.0;
    for (int index = 0; index < 8; index++) {
      if (index >= uCount) break;
      vec4 ball = uBalls[index];
      float up = max(0.0, ball.y - BALL);
      float size = BALL * (0.9 + ball.w * 1.2);
      float under = 1.0 - smoothstep(size * 0.35, size * (1.5 + up * 7.0), length(vPlace.xz - ball.xz - vec2(-0.05, -0.1) * up));
      dark = max(dark, under * 0.78 / (1.0 + up * 5.0));
    }
    float ring = (1.0 - smoothstep(FOOT * 0.8, FOOT * 2.3, out_)) * 0.6;
    // The wire's shadow is a faint lattice thrown outward from the foot.
    float spoke = 0.5 + 0.5 * cos(atan(vPlace.z, vPlace.x) * 22.0 + out_ * 14.0);
    float lattice = smoothstep(0.55, 0.95, spoke) * smoothstep(RIM * 3.4, FOOT * 1.1, out_) * smoothstep(FOOT * 0.95, FOOT * 1.3, out_) * 0.12;
    // The floor is the page's own paper. By night the lamp warms it under the basket.
    vec3 boards = uGround + vec3(0.2, 0.172, 0.14) * exp(-dot(vPlace.xz, vPlace.xz) / 0.3) * 0.55 * uNight;
    boards *= 1.0 + 0.05 * (grain(floor(vPlace.xz * 420.0)) - 0.5);
    // By day the whole room is light, and shadows are thinner for it.
    float thin = mix(0.6, 1.0, uNight);
    shade = boards * (1.0 - max(dark, ring) * thin) * (1.0 - lattice * thin);
    // The picture has no edge. Far off, and toward the edges of the stage, the floor is the page and nothing else.
    vec2 on = gl_FragCoord.xy / uSize;
    // A sheet held up to be read has the floor behind it in its shade: a round of it, about the middle of the stage.
    float behind = 1.0 - smoothstep(0.22, 0.62, length((on - vec2(0.5, 0.56)) * vec2(uSize.x / uSize.y, 1.0)));
    shade *= 1.0 - 0.2 * uHeld * behind;
    float within = smoothstep(0.0, 0.1, min(on.x, 1.0 - on.x)) * smoothstep(0.0, 0.1, on.y) * smoothstep(0.0, 0.14, 1.0 - on.y);
    shade = mix(uGround, shade, within * (1.0 - smoothstep(1.4, 4.2, out_)));
  } else if (uKind == 1) {
    // Steel wire. It shows the lamp overhead and the dark of the room.
    vec3 normal = normalize(vNormal);
    if (dot(normal, toEye) < 0.0) normal = -normal;
    vec3 seen = reflect(-toEye, normal);
    float lamps = smoothstep(0.35, 0.9, seen.y);
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 2.0);
    float lit = 0.4 + 0.6 * clamp(dot(normal, LIGHT), 0.0, 1.0);
    shade = vec3(0.2, 0.196, 0.188) * lit + lamps * vec3(1.0, 0.95, 0.86) * 0.8 + edge * 0.16;
    // The far side of the basket, seen through the near side, is in the basket's own shade.
    shade *= 0.5 + 0.5 * smoothstep(-RIM, RIM, dot(vPlace.xz, normalize(uEye.xz)));
    shade *= 0.45 + 0.55 * pool;
  } else {
    // Paper. Its creases are read from the mesh itself, so every facet of a ball catches the light its own way.
    vec3 facet = normalize(cross(dFdx(vPlace), dFdy(vPlace)));
    if (dot(facet, toEye) < 0.0) facet = -facet;
    vec3 smoothed = normalize(vNormal);
    bool back = dot(smoothed, toEye) < 0.0 && uOpen > 0.5;
    vec2 at = back ? vec2(1.0 - vUV.x, vUV.y) : vUV;
    vec3 printed = texture(uPrint, vec2(at.x, 1.0 - at.y)).rgb;
    if (back) printed = mix(printed, vec3(0.86, 0.84, 0.8), 0.55);
    // Smoothed out, the sheet is flat but for its creases.
    float flatness = smoothstep(0.35, 1.0, uOpen);
    // The creases, read where the sheet is being smoothed out. Flattened paper is nearly one tone,
    // and the creases show by how each flat and each bend takes the light: tipped far, each flat
    // showed as a patch of its own grey (Ross's screenshot, 16 November, "like a giraffe's hide").
    vec3 crumple = vec3(0.0);
    if (flatness > 0.0) crumple = crumpled(vUV * vec2(uShape.x, uShape.y * ${(or.tall / or.wide).toFixed(3)}), uSeed);
    vec3 lying = turned(vec3(0.0, 0.0, 1.0), uTurn);
    if (dot(lying, toEye) < 0.0) lying = -lying;
    vec3 seen = normalize(mix(facet, lying, flatness));
    float lit = 0.34 + 0.66 * clamp(dot(seen, LIGHT), 0.0, 1.0);
    // Held up to be read it is turned to the reader and not to the lamp, and is lit for reading.
    lit = mix(lit, (0.8 + 0.5 * (dot(seen, normalize(smoothed + vec3(0.0, 0.5, 0.0))) - 0.82)) * mix(1.12, 1.0, uNight), flatness);
    // The crumple in the sheet's own terms: a lamp above it and to the left, and the folds of the valleys a little darker.
    vec3 bent = normalize(vec3(-crumple.xy * 0.14, 1.0));
    vec3 lamp = normalize(vec3(-0.45, 0.65, 1.0));
    float relief = dot(bent, lamp) / lamp.z - 1.0 - crumple.z * 0.085;
    // And the sheet is not quite even: a slow swell across it, and the tooth of newsprint.
    float uneven = (swell(vUV * vec2(2.6, 3.6) + uSeed) - 0.5) * 0.05 + (grain(floor(gl_FragCoord.xy * 0.75)) - 0.5) * 0.022;
    lit *= 1.0 + flatness * (relief + uneven);
    // A crease is darker in its fold.
    float fold = clamp(dot(facet, smoothed), 0.0, 1.0);
    lit *= mix(mix(0.72, 1.0, fold * fold), 1.0, flatness);
    // Down in the basket less light gets in, and where two balls touch they shade each other.
    float inside = (1.0 - smoothstep(FOOT, RIM * 1.05, out_)) * smoothstep(TALL * 1.05, TALL * 0.2, vPlace.y);
    float shut = inside * 0.5;
    for (int index = 0; index < 8; index++) {
      if (index >= uCount || index == uSelf) continue;
      vec4 ball = uBalls[index];
      shut += (1.0 - smoothstep(BALL * 0.9, BALL * 2.1, length(vPlace - ball.xyz))) * 0.38 * (1.0 - ball.w);
    }
    shut += (1.0 - smoothstep(0.0, BALL * 0.9, vPlace.y)) * 0.3;
    lit *= 1.0 - min(0.74, shut) * (1.0 - uOpen) * mix(0.7, 1.0, uNight);
    float held = smoothstep(0.0, 1.0, uOpen);
    // By night a ball away from the lamp is in the dark. By day it is not.
    float far = mix(0.82, 0.5, uNight);
    shade = printed * lit * mix(far + (1.0 - far) * pool, 1.0, held);
  }
  // The alpha carries how far away this is, for the camera's focus.
  colour = vec4(shade, clamp(length(uEye - vPlace) / uReach, 0.0, 1.0));
}`,
  gr = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uSize;
uniform float uFocus;     // the distance in focus, as the scene's alpha measures it
uniform float uAperture;  // how quickly things leave focus, in pixels
uniform float uTime;
out vec4 colour;

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec4 sharp = texelFetch(uScene, ivec2(gl_FragCoord.xy), 0);
  float blur = min(abs(sharp.a - uFocus) * uAperture, 18.0);
  vec3 sum = sharp.rgb;
  float count = 1.0;
  if (blur > 0.6) {
    float turn = grain(gl_FragCoord.xy) * 6.2831853;
    for (int tap = 1; tap <= 20; tap++) {
      float radius = sqrt(float(tap) / 20.0) * blur;
      float angle = float(tap) * 2.3999632 + turn;
      sum += texture(uScene, (gl_FragCoord.xy + radius * vec2(cos(angle), sin(angle))) / uSize).rgb;
      count += 1.0;
    }
  }
  vec3 seen = sum / count;
  // Grain, but none where the picture runs out into the page.
  vec2 on = gl_FragCoord.xy / uSize;
  float within = smoothstep(0.0, 0.1, min(on.x, 1.0 - on.x)) * smoothstep(0.0, 0.1, on.y) * smoothstep(0.0, 0.14, 1.0 - on.y);
  seen += (grain(gl_FragCoord.xy + uTime) - 0.5) * 0.035 * within;
  colour = vec4(seen, 1.0);
}`,
  Q = (e, t) => [e[0] + t[0], e[1] + t[1], e[2] + t[2]],
  _r = (e, t) => [e[0] - t[0], e[1] - t[1], e[2] - t[2]],
  $ = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  vr = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
  yr = (e, t) => [
    e[1] * t[2] - e[2] * t[1],
    e[2] * t[0] - e[0] * t[2],
    e[0] * t[1] - e[1] * t[0],
  ],
  br = (e) => Math.hypot(e[0], e[1], e[2]),
  xr = (e) => $(e, 1 / (br(e) || 1)),
  Sr = (e, t, n) => [
    e[0] + (t[0] - e[0]) * n,
    e[1] + (t[1] - e[1]) * n,
    e[2] + (t[2] - e[2]) * n,
  ],
  Cr = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)),
  wr = (e) => {
    let t = Cr(e);
    return t * t * (3 - 2 * t);
  },
  Tr = (e) => {
    let t = Math.hypot(e[0], e[1], e[2], e[3]) || 1;
    return [e[0] / t, e[1] / t, e[2] / t, e[3] / t];
  };
function Er(e, t, n) {
  let [r, i, a] = e,
    [o, s, c] = t,
    [l, u, d] = n,
    f = r + s + d;
  if (f > 0) {
    let e = Math.sqrt(f + 1) * 2;
    return Tr([(c - u) / e, (l - a) / e, (i - o) / e, e / 4]);
  }
  if (r > s && r > d) {
    let e = Math.sqrt(1 + r - s - d) * 2;
    return Tr([e / 4, (o + i) / e, (l + a) / e, (c - u) / e]);
  }
  if (s > d) {
    let e = Math.sqrt(1 + s - r - d) * 2;
    return Tr([(o + i) / e, e / 4, (u + c) / e, (l - a) / e]);
  }
  let p = Math.sqrt(1 + d - r - s) * 2;
  return Tr([(l + a) / p, (u + c) / p, p / 4, (i - o) / p]);
}
function Dr(e, t, n) {
  let r = e[0] * t[0] + e[1] * t[1] + e[2] * t[2] + e[3] * t[3] < 0 ? -1 : 1;
  return Tr([
    e[0] + (t[0] * r - e[0]) * n,
    e[1] + (t[1] * r - e[1]) * n,
    e[2] + (t[2] * r - e[2]) * n,
    e[3] + (t[3] * r - e[3]) * n,
  ]);
}
function Or(e, t, n) {
  let [r, i, a] = t;
  return Tr([
    e[0] + 0.5 * n * (r * e[3] + i * e[2] - a * e[1]),
    e[1] + 0.5 * n * (i * e[3] + a * e[0] - r * e[2]),
    e[2] + 0.5 * n * (a * e[3] + r * e[1] - i * e[0]),
    e[3] + 0.5 * n * (-r * e[0] - i * e[1] - a * e[2]),
  ]);
}
function kr(e, t) {
  let n = document.createElement(`canvas`);
  ((n.width = 640), (n.height = 896));
  let r = n.getContext(`2d`),
    { width: i, height: a } = n;
  ((r.fillStyle = fr),
    r.fillRect(0, 0, i, a),
    (r.fillStyle = pr),
    (r.strokeStyle = pr),
    (r.textBaseline = `alphabetic`),
    (r.font = `500 30px ${t}`),
    r.fillText(`The Fold`, 44, 70),
    (r.font = `500 17px Helvetica, Arial, sans-serif`),
    (r.textAlign = `right`),
    r.fillText(e.lost ? `No such page` : `Page ${e.page}`, i - 44, 68),
    (r.textAlign = `left`),
    r.fillRect(44, 86, i - 88, 2));
  let o = 104;
  if (e.lost)
    ((r.font = `500 250px ${t}`),
      (r.textAlign = `center`),
      r.fillText(`404`, i / 2, 330),
      (r.font = `500 44px ${t}`),
      r.fillText(`Spiked`, i / 2, 400),
      (r.textAlign = `left`),
      (o = 440));
  else {
    r.font = `500 66px ${t}`;
    let n = [],
      a = ``;
    for (let t of e.hed.split(/\s+/)) {
      let e = a ? `${a} ${t}` : t;
      a && r.measureText(e).width > i - 88 ? (n.push(a), (a = t)) : (a = e);
    }
    a && n.push(a);
    for (let e of n.slice(0, 4)) ((o += 68.64), r.fillText(e, 44, o));
    o += 34;
  }
  (r.fillRect(44, o, i - 88, 1), (o += 26));
  let s = (i - 88 - 24) / 2,
    c = Math.min(210, a - o - 150);
  if (c > 80)
    for (let t = 0; t < c / 7; t += 1)
      for (let n = 0; n < s / 7; n += 1) {
        let i =
          0.5 +
          0.5 *
            Math.sin(n * 0.31 + t * 0.17 + e.hed.length) *
            Math.cos(t * 0.23 - n * 0.08);
        (r.beginPath(),
          r.arc(
            44 + n * 7 + (t % 2 ? 3.5 : 0) + 3,
            o + t * 7 + 3,
            0.6 + 2.5 * i,
            0,
            Math.PI * 2,
          ),
          r.fill());
      }
  let l = e.hed.length * 97 + 13,
    u = () => ((l = (l * 16807) % 2147483647), l / 2147483647);
  r.globalAlpha = 0.78;
  for (let [e, t] of [
    [44, o + Math.max(0, c) + 22],
    [44 + s + 24, o],
  ])
    for (let n = t; n < a - 44; n += 15) {
      let t = u() < 0.12;
      r.fillRect(
        e + (t && u() < 0.5 ? 18 : 0),
        n,
        s * (t ? 0.4 + u() * 0.4 : 1),
        5,
      );
    }
  return ((r.globalAlpha = 1), n);
}
function Ar() {
  let e = [],
    t = [],
    n = (t, n) => (
      e.push(t[0], t[1], t[2], n[0], n[1], n[2], 0, 0),
      e.length / 8 - 1
    ),
    { tall: r, foot: i, rim: a, base: o } = sr,
    s = (e, t) => {
      let n = i + (a - i) * t;
      return [n * Math.cos(e), o + (r - o) * t, n * Math.sin(e)];
    },
    c = (e) => xr([Math.cos(e) * r, -(a - i), Math.sin(e) * r]),
    l = 1.05;
  for (let e of [-1, 1])
    for (let r = 0; r < 26; r += 1) {
      let i = (r / 26) * Math.PI * 2,
        a = -1;
      for (let r = 0; r <= 18; r += 1) {
        let o = r / 18,
          u = i + e * l * o,
          d = s(u, o),
          f = xr(_r(s(i + e * l * (o + 0.01), o + 0.01), d)),
          p = c(u),
          m = $(xr(yr(p, f)), 0.0038 / 2),
          h = $(p, e * 0.0012),
          g = n(Q(Q(d, m), h), p);
        (n(Q(_r(d, m), h), p),
          a >= 0 && t.push(a, a + 1, g, a + 1, g + 1, g),
          (a = g));
      }
    }
  let u = (r, i, a) => {
    let o = e.length / 8;
    for (let e = 0; e <= 56; e += 1) {
      let t = (e / 56) * Math.PI * 2;
      for (let e = 0; e <= 8; e += 1) {
        let o = (e / 8) * Math.PI * 2,
          s = [
            Math.cos(t) * Math.cos(o),
            Math.sin(o),
            Math.sin(t) * Math.cos(o),
          ];
        n(
          [
            (r + a * Math.cos(o)) * Math.cos(t),
            i + a * Math.sin(o),
            (r + a * Math.cos(o)) * Math.sin(t),
          ],
          s,
        );
      }
    }
    for (let e = 0; e < 56; e += 1)
      for (let n = 0; n < 8; n += 1) {
        let r = o + e * 9 + n,
          i = r + 8 + 1;
        t.push(r, i, r + 1, r + 1, i, i + 1);
      }
  };
  (u(a, r, 0.0072),
    u(i, o, 0.006),
    u(i + (a - i) * 0.52, o + (r - o) * 0.52, 0.0034));
  let d = n([0, o, 0], [0, 1, 0]);
  for (let e = 0; e <= 40; e += 1) {
    let r = (e / 40) * Math.PI * 2,
      a = n([i * Math.cos(r), o, i * Math.sin(r)], [0, 1, 0]);
    e > 0 && t.push(d, a - 1, a);
  }
  return { data: new Float32Array(e), index: new Uint16Array(t) };
}
function jr() {
  let e = [],
    t = [];
  for (let t = 0; t <= 46; t += 1)
    for (let n = 0; n <= 34; n += 1) e.push(0, 0, 0, 0, 0, 1, n / 34, t / 46);
  for (let e = 0; e < 46; e += 1)
    for (let n = 0; n < 34; n += 1) {
      let r = e * 35 + n,
        i = r + 34 + 1;
      t.push(r, r + 1, i, r + 1, i + 1, i);
    }
  return { data: new Float32Array(e), index: new Uint16Array(t) };
}
function Mr({ stage: e, pages: t, arriving: n, onRead: r, onFollow: i }) {
  let a = document.createElement(`canvas`),
    o = a.getContext(`webgl2`, {
      antialias: !1,
      alpha: !1,
      powerPreference: `high-performance`,
      preserveDrawingBuffer: !0,
    });
  if (!o) return null;
  ((a.className = `spike__scene`),
    a.setAttribute(`role`, `img`),
    a.setAttribute(
      `aria-label`,
      `A wire wastepaper basket under a lamp. The pages of this edition are in it, screwed up into balls.`,
    ));
  let s = (e, t) => {
      let n = o.createProgram();
      for (let [r, i] of [
        [o.VERTEX_SHADER, e],
        [o.FRAGMENT_SHADER, t],
      ]) {
        let e = o.createShader(r);
        (o.shaderSource(e, i),
          o.compileShader(e),
          o.getShaderParameter(e, o.COMPILE_STATUS) ||
            console.warn(
              `The basket could not be built.`,
              o.getShaderInfoLog(e),
            ),
          o.attachShader(n, e));
      }
      if ((o.linkProgram(n), !o.getProgramParameter(n, o.LINK_STATUS)))
        return (
          console.warn(
            `The basket could not be built.`,
            o.getProgramInfoLog(n),
          ),
          null
        );
      let r = new Map();
      return {
        program: n,
        at(e) {
          return (
            r.has(e) || r.set(e, o.getUniformLocation(n, e)),
            r.get(e) ?? null
          );
        },
      };
    },
    c = s(mr, hr),
    l = s(k, gr);
  if (!c || !l) return null;
  let u = (e, t) => {
      let n = o.createVertexArray();
      (o.bindVertexArray(n),
        o.bindBuffer(o.ARRAY_BUFFER, o.createBuffer()),
        o.bufferData(o.ARRAY_BUFFER, e, o.STATIC_DRAW));
      for (let [e, t, n] of [
        [`aPosition`, 3, 0],
        [`aNormal`, 3, 12],
        [`aUV`, 2, 24],
      ]) {
        let r = o.getAttribLocation(c.program, e);
        r < 0 ||
          (o.enableVertexAttribArray(r),
          o.vertexAttribPointer(r, t, o.FLOAT, !1, 32, n));
      }
      return (
        t &&
          (o.bindBuffer(o.ELEMENT_ARRAY_BUFFER, o.createBuffer()),
          o.bufferData(o.ELEMENT_ARRAY_BUFFER, t, o.STATIC_DRAW)),
        { array: n, count: t ? t.length : e.length / 8 }
      );
    },
    d = u(
      new Float32Array([
        -9, 0, 9, 0, 1, 0, 0, 0, 9, 0, 9, 0, 1, 0, 0, 0, -9, 0, -9, 0, 1, 0, 0,
        0, 9, 0, -9, 0, 1, 0, 0, 0,
      ]),
      null,
    ),
    f = Ar(),
    p = u(f.data, f.index),
    m = jr(),
    h = u(m.data, m.index),
    g = o.createVertexArray();
  (o.bindVertexArray(g),
    o.bindBuffer(o.ARRAY_BUFFER, o.createBuffer()),
    o.bufferData(
      o.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      o.STATIC_DRAW,
    ));
  let _ = o.getAttribLocation(l.program, `aCorner`);
  (o.enableVertexAttribArray(_),
    o.vertexAttribPointer(_, 2, o.FLOAT, !1, 0, 0));
  let v = o.createTexture(),
    y = o.createRenderbuffer(),
    b = o.createRenderbuffer(),
    x = o.createFramebuffer(),
    S = o.createFramebuffer(),
    C = 1,
    w = 1,
    T = 1,
    E = () => {
      let t = e.getBoundingClientRect();
      ((C = Math.max(1, Math.round(t.width))),
        (w = Math.max(1, Math.round(t.height))),
        (T = Math.min(2, window.devicePixelRatio || 1)),
        (a.width = Math.round(C * T)),
        (a.height = Math.round(w * T)),
        o.activeTexture(o.TEXTURE1),
        o.bindTexture(o.TEXTURE_2D, v),
        o.texImage2D(
          o.TEXTURE_2D,
          0,
          o.RGBA,
          a.width,
          a.height,
          0,
          o.RGBA,
          o.UNSIGNED_BYTE,
          null,
        ),
        o.texParameteri(o.TEXTURE_2D, o.TEXTURE_MIN_FILTER, o.LINEAR),
        o.texParameteri(o.TEXTURE_2D, o.TEXTURE_MAG_FILTER, o.LINEAR),
        o.texParameteri(o.TEXTURE_2D, o.TEXTURE_WRAP_S, o.CLAMP_TO_EDGE),
        o.texParameteri(o.TEXTURE_2D, o.TEXTURE_WRAP_T, o.CLAMP_TO_EDGE));
      let n = Math.min(4, o.getParameter(o.MAX_SAMPLES));
      (o.bindRenderbuffer(o.RENDERBUFFER, y),
        o.renderbufferStorageMultisample(
          o.RENDERBUFFER,
          n,
          o.RGBA8,
          a.width,
          a.height,
        ),
        o.bindRenderbuffer(o.RENDERBUFFER, b),
        o.renderbufferStorageMultisample(
          o.RENDERBUFFER,
          n,
          o.DEPTH_COMPONENT24,
          a.width,
          a.height,
        ),
        o.bindFramebuffer(o.FRAMEBUFFER, x),
        o.framebufferRenderbuffer(
          o.FRAMEBUFFER,
          o.COLOR_ATTACHMENT0,
          o.RENDERBUFFER,
          y,
        ),
        o.framebufferRenderbuffer(
          o.FRAMEBUFFER,
          o.DEPTH_ATTACHMENT,
          o.RENDERBUFFER,
          b,
        ),
        o.bindFramebuffer(o.FRAMEBUFFER, S),
        o.framebufferTexture2D(
          o.FRAMEBUFFER,
          o.COLOR_ATTACHMENT0,
          o.TEXTURE_2D,
          v,
          0,
        ));
    };
  if (
    (E(),
    o.bindFramebuffer(o.FRAMEBUFFER, x),
    o.checkFramebufferStatus(o.FRAMEBUFFER) !== o.FRAMEBUFFER_COMPLETE)
  )
    return null;
  let D = e.querySelector(`.banner`),
    O = (D && getComputedStyle(D).fontFamily) || `Georgia, serif`,
    A = o.getExtension(`EXT_texture_filter_anisotropic`),
    j = (e) => {
      (o.activeTexture(o.TEXTURE0),
        (e.print ??= o.createTexture()),
        o.bindTexture(o.TEXTURE_2D, e.print),
        o.texImage2D(
          o.TEXTURE_2D,
          0,
          o.RGBA,
          o.RGBA,
          o.UNSIGNED_BYTE,
          n && e.page.lost ? n.print : kr(e.page, O),
        ),
        o.generateMipmap(o.TEXTURE_2D),
        o.texParameteri(
          o.TEXTURE_2D,
          o.TEXTURE_MIN_FILTER,
          o.LINEAR_MIPMAP_LINEAR,
        ),
        o.texParameteri(o.TEXTURE_2D, o.TEXTURE_MAG_FILTER, o.LINEAR),
        o.texParameteri(o.TEXTURE_2D, o.TEXTURE_WRAP_S, o.CLAMP_TO_EDGE),
        o.texParameteri(o.TEXTURE_2D, o.TEXTURE_WRAP_T, o.CLAMP_TO_EDGE),
        A &&
          o.texParameterf(
            o.TEXTURE_2D,
            A.TEXTURE_MAX_ANISOTROPY_EXT,
            Math.min(8, o.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
          ));
    },
    M = 20261115,
    N = () => ((M = (M * 16807) % 2147483647), M / 2147483647),
    P = () => Tr([N() - 0.5, N() - 0.5, N() - 0.5, N() - 0.5]),
    I = [
      [-0.27, ar, 0.07],
      [0.25, ar, 0.17],
    ],
    L = t
      .slice(0, 8)
      .map((e, n) => ({
        page: e,
        place:
          !e.lost && n >= t.length - 1 - I.length && n < t.length - 1
            ? I[t.length - 2 - n]
            : [(N() - 0.5) * 0.08, 0.3 + n * 0.17, (N() - 0.5) * 0.08],
        speed: [0, 0, 0],
        turn: P(),
        spin: [0, 0, 0],
        open: 0,
        mode: `free`,
        thrown: !1,
        touching: !1,
        seed: n * 1.618 + 0.37,
        print: null,
        since: 0,
        via: null,
        shape: [1, 1],
      }));
  L.forEach(j);
  let R = !0;
  document.fonts.ready.then(() => R && L.forEach(j));
  let z = document
      .createElement(`canvas`)
      .getContext(`2d`, { willReadFrequently: !0 }),
    B = [0.93, 0.92, 0.89],
    V = 0,
    H = () => {
      ((z.fillStyle = `#eeeae3`),
        (z.fillStyle =
          getComputedStyle(e).getPropertyValue(`--paper`).trim() || `#eeeae3`),
        z.fillRect(0, 0, 1, 1));
      let [t, n, r] = z.getImageData(0, 0, 1, 1).data;
      ((B = [t / 255, n / 255, r / 255]), (V = +(t + n + r < 384)));
    };
  H();
  let U = cr.side,
    W = 1.3,
    ee = 0.4,
    G = 0,
    te = () => {
      let t = C / w,
        n = Cr(0.4 / (Math.tan(ur / 2) * t), 1.3, 2.5);
      ((U = Cr(Math.tan(ur / 2) * t * n - ar * 1.15, 0.3, 0.62)),
        (W = n),
        (ee = Math.tan(ur / 2) * t));
      let r = e.querySelector(`.spike__head`);
      G =
        -(r ? Cr((r.offsetTop + r.offsetHeight) / w, 0, 0.5) : 0) *
        (t < 1 ? 0.94 : 0.5);
      let i = [0, sr.tall * 0.52, 0],
        a = (21 * Math.PI) / 180;
      return { eye: Q(i, [0, n * Math.sin(a), n * Math.cos(a)]), target: i };
    },
    K = te(),
    q = K,
    ne = (e) => {
      let t = xr(_r(e.eye, e.target)),
        n = xr(yr([0, 1, 0], t));
      return { back: t, right: n, up: yr(t, n) };
    },
    J = (e) => {
      let { back: t, right: n, up: r } = ne(e),
        i = C / w,
        a = i < 1 ? 0.8 : 0.36 / i + 0.18,
        o = or.wide / (a * 2 * Math.tan(ur / 2) * i),
        s = or.tall / (1.2 * Math.tan(ur / 2)),
        c = Math.max(o, s),
        l = (n) =>
          Q(Q(e.eye, $(t, -n)), $(r, n * Math.tan(ur / 2) * (0.16 - G))),
        u = xr([t[0], 0, t[2]]);
      for (let e = 0; e < 40; e += 1) {
        let e = l(c),
          t = Q(
            e,
            $(r, Cr((sr.tall - e[1]) / (r[1] || 1), -or.tall / 2, or.tall / 2)),
          );
        if (t[1] > sr.tall + 0.03 || vr(t, u) > sr.rim + 0.06) break;
        c -= 0.025;
      }
      return { place: l(c), turn: Er(n, r, t) };
    },
    re = (e) => {
      let t = [(N() - 0.5) * 0.05, sr.tall + 0.16, (N() - 0.5) * 0.05],
        n = 0.4 + 0.13 * br(_r(t, e)),
        r = $(_r(t, e), 1 / n);
      return ((r[1] += 0.5 * lr * n), r);
    },
    ie = (e, t, n, r, i) => {
      let a = vr(e.speed, t);
      if (a < 0) {
        let r = a < -0.45 ? n : 0;
        e.speed = _r(e.speed, $(t, (1 + r) * a));
      }
      let o = _r(e.speed, $(t, vr(e.speed, t)));
      e.speed = _r(e.speed, $(o, Math.min(1, r * i)));
      let s = $(yr(t, e.speed), 1 / ar);
      ((e.spin = Sr(e.spin, s, 0.25)), (e.touching = !0), (e.thrown = !1));
    },
    ae = (e, t) => {
      let n = L.filter((e) => e.mode === `free` || e.mode === `held`);
      for (let r of n) {
        if (((r.touching = !1), r.mode === `held` && t)) {
          let e = $(_r(t, r.place), 20),
            n = br(e);
          r.speed = n > 6 ? $(e, 6 / n) : e;
        } else
          ((r.speed[1] -= lr * e),
            r.thrown || (r.speed = $(r.speed, 1 - 0.5 * e)));
        ((r.place = Q(r.place, $(r.speed, e))),
          (r.turn = Or(r.turn, r.spin, e)),
          (r.spin = $(r.spin, 1 - 0.6 * e)));
      }
      for (let t = 0; t < 3; t += 1) {
        for (let t of n) {
          let n = t.place;
          n[1] < ar && ((n[1] = ar), ie(t, [0, 1, 0], 0.34, 5.5, e));
          let r = Cr(ee * (W - n[2] * 0.93) - ar * 1.15, ar * 2, U);
          (Math.abs(n[0]) > r &&
            ((n[0] = Math.sign(n[0]) * r),
            ie(t, [-Math.sign(n[0]), 0, 0], 0.4, 2, e)),
            n[2] < cr.back
              ? ((n[2] = cr.back), ie(t, [0, 0, 1], 0.4, 2, e))
              : n[2] > cr.front &&
                ((n[2] = cr.front), ie(t, [0, 0, -1], 0.4, 2, e)),
            n[1] > 1.5 && ((n[1] = 1.5), t.speed[1] > 0 && (t.speed[1] = 0)));
          let i = Math.hypot(n[0], n[2]),
            a = i > 1e-5 ? [n[0] / i, n[2] / i] : [1, 0],
            o = [
              [sr.foot, sr.base, sr.rim, sr.tall],
              [0, sr.base, sr.foot, sr.base],
            ];
          for (let [r, s, c, l] of o) {
            let o = c - r,
              u = l - s,
              d = Cr(((i - r) * o + (n[1] - s) * u) / (o * o + u * u)),
              f = i - (r + o * d),
              p = n[1] - (s + u * d),
              m = Math.hypot(f, p);
            if (m >= ar || m < 1e-6) continue;
            let h = [(f / m) * a[0], p / m, (f / m) * a[1]];
            ((t.place = Q(t.place, $(h, ar - m))),
              (n[0] = t.place[0]),
              (n[1] = t.place[1]),
              (n[2] = t.place[2]),
              ie(t, h, 0.28, 7, e));
          }
        }
        for (let e = 0; e < n.length; e += 1)
          for (let t = e + 1; t < n.length; t += 1) {
            let r = n[e],
              i = n[t],
              a = _r(i.place, r.place),
              o = br(a);
            if (o >= ar * 2 || o < 1e-6) continue;
            let s = $(a, 1 / o),
              c = r.mode === `held` ? 0 : i.mode === `held` ? 1 : 0.5;
            ((r.place = _r(r.place, $(s, (ar * 2 - o) * c))),
              (i.place = Q(i.place, $(s, (ar * 2 - o) * (1 - c)))));
            let l = vr(_r(i.speed, r.speed), s);
            if (l < 0) {
              let e = (-1.25 * l) / 2;
              ((r.speed = _r(r.speed, $(s, e))),
                (i.speed = Q(i.speed, $(s, e))));
            }
            ((r.touching = !0),
              (i.touching = !0),
              (r.thrown = !1),
              (i.thrown = !1));
          }
      }
      for (let e of n)
        e.mode === `free` &&
          e.touching &&
          br(e.speed) < 0.05 &&
          ((e.speed = [0, 0, 0]), (e.spin = [0, 0, 0]));
    },
    oe = null,
    se = null,
    Y = null,
    ce = 0,
    le = (e, t) => {
      let { back: n, right: r, up: i } = ne(q),
        a = Math.tan(ur / 2),
        o = xr(
          Q(
            Q(
              $(r, ((e / C) * 2 - 1) * a * (C / w)),
              $(i, (1 - (t / w) * 2 - G) * a),
            ),
            $(n, -1),
          ),
        );
      return { from: q.eye, way: o };
    },
    ue = (e, t) => {
      let { from: n, way: r } = le(e, t),
        i = null,
        a = 1 / 0;
      for (let e of L) {
        if (e.mode !== `free`) continue;
        let t = _r(e.place, n),
          o = vr(t, r);
        br(_r(t, $(r, o))) < ar * 1.45 && o < a && ((a = o), (i = e));
      }
      return i;
    },
    de = (e, t) => {
      if (!se) return !1;
      let { from: n, way: r } = le(e, t),
        { back: i, right: a, up: o } = ne(q),
        s = _r(Q(n, $(r, vr(_r(se.place, n), i) / vr(r, i))), se.place);
      return (
        Math.abs(vr(s, a)) < or.wide / 2 && Math.abs(vr(s, o)) < or.tall / 2
      );
    },
    fe = () => {
      if (!Y || !oe) return null;
      let { from: e, way: t } = le(Y.x, Y.y);
      if (Math.abs(t[2]) < 1e-4) return null;
      let n = wr(
          (Q(e, $(t, (Y.depth - e[2]) / t[2]))[1] - sr.tall * 0.7) /
            (sr.tall * 0.6),
        ),
        r = Y.depth * (1 - n),
        i = Q(e, $(t, (r - e[2]) / t[2]));
      return [Cr(i[0], -U, U), Cr(i[1], ar, 1.4), r];
    },
    pe = (e) => {
      (se && me(se),
        (e.via =
          Math.hypot(e.place[0], e.place[2]) < sr.rim &&
          e.place[1] < sr.tall + ar
            ? [e.place[0] * 0.4, sr.tall + 0.25, e.place[2] * 0.4]
            : null),
        (e.mode = `rising`),
        (e.since = ce),
        (e.speed = [0, 0, 0]),
        (e.spin = [0, 0, 0]),
        (se = e),
        r(e.page));
    },
    me = (e) => {
      (e.mode === `rising` || e.mode === `read`) &&
        ((e.mode = `closing`),
        (e.since = ce),
        se === e && (se = null),
        r(null));
    },
    he = (t, n) => {
      if (Te) return !1;
      if (se)
        return (
          (Y = {
            x: t,
            y: n,
            startX: t,
            startY: n,
            at: performance.now(),
            depth: 0,
          }),
          !0
        );
      let r = ue(t, n);
      return r
        ? ((oe = r),
          (r.mode = `held`),
          (r.thrown = !1),
          (Y = {
            x: t,
            y: n,
            startX: t,
            startY: n,
            at: performance.now(),
            depth: r.place[2],
          }),
          e.setAttribute(`data-holding`, ``),
          ze(),
          !0)
        : !1;
    },
    ge = (e, t) => {
      Y && ((Y.x = e), (Y.y = t));
    },
    X = () => {
      if (!Y) return;
      let t =
          performance.now() - Y.at < 320 &&
          Math.hypot(Y.x - Y.startX, Y.y - Y.startY) < 10,
        n = oe,
        { startX: r, startY: a } = Y;
      if (((Y = null), (oe = null), e.removeAttribute(`data-holding`), n)) {
        if (((n.mode = `free`), t)) pe(n);
        else {
          let e = br(n.speed);
          (e > 4.2 && (n.speed = $(n.speed, 4.2 / e)),
            (n.thrown = e > 1),
            (n.spin = [(N() - 0.5) * 9, (N() - 0.5) * 9, (N() - 0.5) * 9]));
        }
      } else if (se && t) {
        let e = se;
        e.mode === `read` && de(r, a) ? i(e.page) : me(e);
      }
      ze();
    },
    _e = (e) => {
      let t = a.getBoundingClientRect();
      return [e.clientX - t.left, e.clientY - t.top];
    },
    ve = (e) => {
      if (e.touches.length > 1) return;
      let [t, n] = _e(e.changedTouches[0]);
      he(t, n) && e.preventDefault();
    },
    ye = (e) => {
      if (!Y) return;
      let [t, n] = _e(e.changedTouches[0]);
      (ge(t, n), e.preventDefault());
    },
    be = (e) => {
      let [t, n] = _e(e);
      he(t, n) && e.preventDefault();
    },
    xe = (e) => {
      let [t, n] = _e(e);
      (Y
        ? ge(t, n)
        : (a.style.cursor = !Te && (se || ue(t, n)) ? `pointer` : ``),
        (Se = [Cr((t / C) * 2 - 1, -1, 1), Cr((n / w) * 2 - 1, -1, 1)]),
        ze());
    },
    Se = [0, 0],
    Ce = [0, 0];
  (a.addEventListener(`touchstart`, ve, { passive: !1 }),
    a.addEventListener(`touchmove`, ye, { passive: !1 }),
    a.addEventListener(`touchend`, X),
    a.addEventListener(`touchcancel`, X),
    a.addEventListener(`mousedown`, be),
    window.addEventListener(`mousemove`, xe),
    window.addEventListener(`mouseup`, X));
  let we = L.find((e) => e.page.lost) ?? null,
    Te = we !== null,
    Ee = () => {
      let { right: e } = ne(K),
        t = br(_r(K.eye, K.target)),
        n = (31 * Math.PI) / 180,
        r = Q(K.target, [0, 0.06, 0]);
      return {
        eye: Q(
          Q(r, [0, t * 0.94 * Math.sin(n), t * 0.94 * Math.cos(n)]),
          $(e, 0.06),
        ),
        target: r,
      };
    };
  if (we) {
    let e = J(Ee());
    if (
      ((we.mode = `read`),
      (we.open = 1),
      (we.place = e.place),
      (we.turn = e.turn),
      n)
    ) {
      let t = Ee(),
        { back: r, right: i, up: a } = ne(t),
        o = vr(_r(t.eye, e.place), r),
        s = Math.tan(ur / 2) * o,
        c = C / w,
        { box: l } = n,
        u = ((l.left + l.width / 2) / C) * 2 - 1,
        d = 1 - ((l.top + l.height / 2) / w) * 2;
      ((we.place = Q(
        Q(Q(t.eye, $(r, -o)), $(i, s * c * u)),
        $(a, s * (d - G)),
      )),
        (we.shape = [
          ((l.width / C) * 2 * s * c) / or.wide,
          ((l.height / w) * 2 * s) / or.tall,
        ]));
    }
  }
  let De = 0;
  for (let e of L)
    e === we ||
      e.place[1] <= ar * 1.01 ||
      (Te && ((e.mode = `waiting`), (e.since = 0.8 + De * 0.18), (De += 1)));
  if (!Te) for (let e = 0; e < 900; e += 1) ae(1 / 180, null);
  let Oe = n ? 0.5 : 0.75,
    ke = 1.05,
    Ae = 2.3,
    je = 0,
    Me = 0,
    Ne = 0,
    Pe = !0,
    Fe = 0,
    Ie = new Float32Array(32),
    Le = (e) => {
      let { back: t } = ne(q);
      (o.bindFramebuffer(o.FRAMEBUFFER, x),
        o.viewport(0, 0, a.width, a.height),
        o.enable(o.DEPTH_TEST),
        o.clearColor(B[0], B[1], B[2], 1),
        o.clear(o.COLOR_BUFFER_BIT | o.DEPTH_BUFFER_BIT),
        o.useProgram(c.program));
      let n = F(q.eye, q.target, 0, ur, C / w, 0.05, 30);
      for (let e = 0; e < 4; e += 1) n[e * 4 + 1] += G * n[e * 4 + 3];
      (o.uniformMatrix4fv(c.at(`uView`), !1, n),
        o.uniform3fv(c.at(`uEye`), q.eye),
        o.uniform3fv(c.at(`uGround`), B),
        o.uniform1f(c.at(`uNight`), V),
        o.uniform2f(c.at(`uSize`), a.width, a.height));
      let r = L.reduce(
        (e, t) =>
          Math.max(
            e,
            t.mode === `free` || t.mode === `held` || t.mode === `waiting`
              ? 0
              : t.open,
          ),
        0,
      );
      (o.uniform1f(c.at(`uHeld`), r),
        o.uniform1f(c.at(`uReach`), dr),
        L.forEach((e, t) =>
          Ie.set(
            e.mode === `waiting`
              ? [0, 60, 0, 0]
              : [e.place[0], e.place[1], e.place[2], e.open],
            t * 4,
          ),
        ),
        o.uniform4fv(c.at(`uBalls[0]`), Ie),
        o.uniform1i(c.at(`uCount`), L.length),
        o.uniform1i(c.at(`uPrint`), 0),
        o.uniform1f(c.at(`uOpen`), 0),
        o.uniform1i(c.at(`uSelf`), -1),
        o.uniform1i(c.at(`uKind`), 0),
        o.bindVertexArray(d.array),
        o.drawArrays(o.TRIANGLE_STRIP, 0, 4),
        o.uniform1i(c.at(`uKind`), 1),
        o.bindVertexArray(p.array),
        o.drawElements(o.TRIANGLES, p.count, o.UNSIGNED_SHORT, 0),
        o.uniform1i(c.at(`uKind`), 2),
        o.bindVertexArray(h.array),
        o.activeTexture(o.TEXTURE0),
        L.forEach((e, t) => {
          e.mode !== `waiting` &&
            (o.bindTexture(o.TEXTURE_2D, e.print),
            o.uniform3fv(c.at(`uPlace`), e.place),
            o.uniform4fv(c.at(`uTurn`), e.turn),
            o.uniform1f(c.at(`uOpen`), e.open),
            o.uniform1f(c.at(`uSeed`), e.seed),
            o.uniform2f(c.at(`uShape`), e.shape[0], e.shape[1]),
            o.uniform1i(c.at(`uSelf`), t),
            o.drawElements(o.TRIANGLES, h.count, o.UNSIGNED_SHORT, 0));
        }),
        o.bindFramebuffer(o.READ_FRAMEBUFFER, x),
        o.bindFramebuffer(o.DRAW_FRAMEBUFFER, S),
        o.blitFramebuffer(
          0,
          0,
          a.width,
          a.height,
          0,
          0,
          a.width,
          a.height,
          o.COLOR_BUFFER_BIT,
          o.NEAREST,
        ),
        o.bindFramebuffer(o.FRAMEBUFFER, null),
        o.disable(o.DEPTH_TEST),
        o.useProgram(l.program),
        o.bindVertexArray(g),
        o.uniform1i(l.at(`uScene`), 1),
        o.uniform2f(l.at(`uSize`), a.width, a.height));
      let i = L.find(
          (e) => e.mode !== `free` && e.mode !== `held` && e.mode !== `waiting`,
        ),
        s = i ? vr(_r(q.eye, i.place), t) : 0,
        u = br(_r(q.eye, [0, sr.tall * 0.6, 0]));
      (o.uniform1f(l.at(`uFocus`), (u + (s - u) * wr(r * 1.4)) / dr),
        o.uniform1f(l.at(`uAperture`), (26 + 34 * r) * T),
        o.uniform1f(l.at(`uTime`), (e % 1e3) * 0.37),
        o.drawArrays(o.TRIANGLES, 0, 3));
    },
    Re = (t) => {
      if (((je = 0), !R)) return;
      let n = Math.min(0.05, Me ? (t - Me) / 1e3 : 1 / 60);
      ((Me = t),
        (ce += n),
        (Ce = [
          Ce[0] + (Se[0] - Ce[0]) * 0.06,
          Ce[1] + (Se[1] - Ce[1]) * 0.06,
        ]));
      let { right: r } = ne(K),
        i = Q($(r, Ce[0] * 0.05 + Math.sin(ce * 0.31) * 0.006), [
          0,
          -Ce[1] * 0.03 + Math.sin(ce * 0.23 + 1) * 0.004,
          0,
        ]),
        a = { eye: Q(K.eye, i), target: K.target };
      if (Te && we) {
        let t = Ee(),
          n = wr((ce - Oe * 0.5) / Ae),
          r = n * n * (3 - 2 * n);
        ((q = { eye: Sr(t.eye, a.eye, r), target: Sr(t.target, a.target, r) }),
          we.mode === `read` &&
            ce > Oe &&
            ((we.mode = `closing`), (we.since = ce)),
          ce > Oe * 0.5 + Ae && ((Te = !1), e.setAttribute(`data-ready`, ``)));
      } else q = a;
      for (let e of L)
        if (e.mode === `waiting`) {
          if (ce < e.since) continue;
          ((e.mode = `free`),
            (e.place = [(N() - 0.5) * 0.07, 1.25, (N() - 0.5) * 0.07]),
            (e.speed = [0, -1.6, 0]),
            (e.spin = [(N() - 0.5) * 10, (N() - 0.5) * 10, (N() - 0.5) * 10]));
        } else if (e.mode === `rising`) {
          let t = J(q),
            r = (ce - e.since) / (e.via ? ke * 1.2 : ke),
            i = e.via ? Sr(e.via, t.place, wr((r - 0.14) / 0.36)) : t.place;
          ((e.place = Sr(e.place, i, 1 - 6e-4 ** n)),
            (e.turn = Dr(e.turn, t.turn, 1 - 4e-4 ** n)));
          let a = e.via ? 0.42 : 0.22;
          ((e.open = wr((r - a) / (1 - a))),
            r >= 1 && ((e.mode = `read`), (e.open = 1)));
        } else if (e.mode === `read` && !(Te && e === we)) {
          let t = J(q);
          ((e.place = t.place), (e.turn = t.turn));
        } else if (e.mode === `closing`) {
          let t = (ce - e.since) / 0.62;
          ((e.open = 1 - wr(t)),
            (e.turn = Or(e.turn, [1.2, 2.6, 0.7], n * wr(t))),
            t >= 1 &&
              ((e.open = 0),
              (e.mode = `free`),
              (e.speed = re(e.place)),
              (e.spin = [(N() - 0.5) * 12, (N() - 0.5) * 12, (N() - 0.5) * 12]),
              (e.thrown = !0)));
        }
      Ne = Math.min(Ne + n, 0.06);
      let o = fe();
      for (; Ne >= 1 / 180;) (ae(1 / 180, o), (Ne -= 1 / 180));
      (Le(t),
        (Fe =
          Te ||
          oe !== null ||
          L.some((e) => e.mode !== `free` && e.mode !== `read`) ||
          L.some((e) => e.mode === `free` && br(e.speed) > 0.001)
            ? 0
            : Fe + n),
        Pe && Fe < 4 ? ze() : (Me = 0));
    },
    ze = () => {
      (Fe >= 4 && (Fe = 3), !je && R && Pe && (je = requestAnimationFrame(Re)));
    };
  e.prepend(a);
  let Be = new IntersectionObserver(([e]) => {
    ((Pe = e.isIntersecting), Pe && ze());
  });
  Be.observe(e);
  let Ve = `${C}x${w}`,
    He = new ResizeObserver(() => {
      let t = e.getBoundingClientRect(),
        n = `${Math.round(t.width)}x${Math.round(t.height)}`;
      n === Ve || t.width < 2 || ((Ve = n), E(), (K = te()), (Fe = 0), ze());
    });
  (He.observe(e), Te || e.setAttribute(`data-ready`, ``));
  let Ue = () => {
      (H(), (Fe = 0), ze());
    },
    We = matchMedia(`(prefers-color-scheme: dark)`);
  return (
    document.documentElement.addEventListener(`fold:proof`, Ue),
    We.addEventListener(`change`, Ue),
    ze(),
    {
      putBack() {
        (se && me(se), ze());
      },
      destroy() {
        ((R = !1),
          cancelAnimationFrame(je),
          Be.disconnect(),
          He.disconnect(),
          document.documentElement.removeEventListener(`fold:proof`, Ue),
          We.removeEventListener(`change`, Ue),
          a.removeEventListener(`touchstart`, ve),
          a.removeEventListener(`touchmove`, ye),
          a.removeEventListener(`touchend`, X),
          a.removeEventListener(`touchcancel`, X),
          a.removeEventListener(`mousedown`, be),
          window.removeEventListener(`mousemove`, xe),
          window.removeEventListener(`mouseup`, X),
          a.remove(),
          e.removeAttribute(`data-ready`),
          e.removeAttribute(`data-holding`),
          o.getExtension(`WEBGL_lose_context`)?.loseContext());
      },
    }
  );
}
var Nr = 0.03,
  Pr = 0.024,
  Fr = (30 * Math.PI) / 180,
  Ir = 3,
  Lr = `123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ`,
  Rr = `#eeeae3`,
  zr = `#2d2926`,
  Br = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aUV;
uniform mat4 uView;
uniform vec3 uPlace;
uniform vec3 uSize;
uniform highp vec4 uTurn;
out vec3 vPlace;
out vec3 vNormal;
out vec2 vUV;
out vec3 vOwn;
vec3 turned(vec3 v, vec4 q) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
void main() {
  vUV = aUV;
  vOwn = aPosition;
  vPlace = uPlace + turned(aPosition * uSize, uTurn);
  vNormal = turned(aNormal, uTurn);
  gl_Position = uView * vec4(vPlace, 1.0);
}`,
  Vr = `#version 300 es
precision highp float;
precision highp int;
in vec3 vPlace;
in vec3 vNormal;
in vec2 vUV;
in vec3 vOwn;
uniform sampler2D uFaces;   // every figure and letter, one to a square
uniform sampler2D uPrint;   // the proof
uniform int uKind;          // 0 stone, 1 steel, 2 type, 3 spacing, 4 paper, 5 roller
uniform vec4 uGlyph;        // where this piece's face is among the faces, or x < 0 for none
uniform vec4 uState;        // inked, wrong, the reader is on it, in its company
uniform vec3 uEye;
uniform vec3 uRoom;
uniform float uReach;
uniform float uHalf;        // half the width of the forme
uniform float uInked;       // how far across the forme the roller has been
uniform float uWood;        // spacing that is a black square
out vec4 colour;

const vec3 LIGHT = normalize(vec3(0.25, 0.86, 0.38));
const vec3 CYAN = vec3(0.13, 0.58, 0.72);
const vec3 MAGENTA = vec3(0.77, 0.37, 0.53);

float grain(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(uEye - vPlace);
  float pool = 0.24 + 0.76 * exp(-dot(vPlace.xz, vPlace.xz) / 0.16);
  float lit = 0.3 + 0.7 * clamp(dot(normal, LIGHT), 0.0, 1.0);
  vec3 seen = reflect(-toEye, normal);
  float lamp = smoothstep(0.45, 0.95, seen.y);
  vec3 shade;

  if (uKind == 0) {
    // The stone: smooth, dark and a little flecked. The forme throws a soft shadow round itself.
    vec2 off = max(abs(vPlace.xz) - vec2(uHalf), 0.0);
    float near = 1.0 - smoothstep(0.0, 0.05, length(off));
    float fleck = grain(floor(vPlace.xz * 900.0)) * 0.05 + grain(floor(vPlace.xz * 260.0)) * 0.04;
    shade = (uRoom * 1.6 + vec3(0.2, 0.19, 0.175) * pool) * (0.92 + fleck) * (1.0 - near * 0.62);
    shade += lamp * 0.035 * pool;
    shade = mix(shade, uRoom, smoothstep(0.5, 1.5, length(vPlace.xz)));
  } else if (uKind == 1) {
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 3.0);
    shade = vec3(0.13, 0.128, 0.125) * lit + lamp * vec3(1.0, 0.96, 0.88) * 0.42 + edge * 0.08;
    shade *= 0.5 + 0.5 * pool;
  } else if (uKind == 2 || uKind == 3) {
    bool top = normal.y > 0.5;
    vec3 metal = uKind == 2 ? vec3(0.62, 0.62, 0.635) : mix(vec3(0.21, 0.21, 0.22), vec3(0.2, 0.125, 0.07), uWood);
    if (!top) {
      // The sides of a piece of type stand close against the next, and little light gets down between them.
      float streak = grain(vec2(floor(vOwn.y * 140.0), 3.0)) * 0.08;
      shade = metal * (0.34 + streak) * lit * (0.25 + 0.75 * smoothstep(0.35, 1.0, vOwn.y));
      if (uWood > 0.5) shade *= 0.8 + 0.3 * grain(vec2(floor(vOwn.x * 60.0), 1.0));
    } else if (uKind == 3) {
      float board = uWood > 0.5 ? 0.8 + 0.35 * grain(vec2(floor(vUV.x * 46.0), 2.0)) : 1.0;
      shade = metal * board * (0.5 + 0.5 * lit) * 0.7;
    } else {
      // The face. The figure stands up from the shoulder of the piece, and is inked: black where the
      // puzzle printed it, the pencil's blue where the reader set it, magenta where it does not fit.
      // The roller, when the proof is pulled, inks them all black.
      vec2 at = vec2(vUV.x, 1.0 - vUV.y);
      float cover = 0.0;
      float thrown = 0.0;
      if (uGlyph.x >= 0.0) {
        cover = texture(uFaces, uGlyph.xy + at * uGlyph.zw).a;
        // The figure's shadow on the shoulder, away from the lamp.
        thrown = texture(uFaces, uGlyph.xy + clamp(at + vec2(-0.022, -0.034), 0.0, 1.0) * uGlyph.zw).a;
      }
      float raised = smoothstep(0.38, 0.56, cover);
      float rolled = step(vPlace.x, uInked);
      vec3 shoulder = metal * (0.78 + 0.22 * lit) * (1.0 - 0.34 * smoothstep(0.3, 0.6, thrown)) + lamp * 0.05;
      vec3 black = vec3(0.03, 0.028, 0.027);
      vec3 ink = mix(mix(CYAN * 0.82, black, uState.x), MAGENTA * 0.9, uState.y);
      ink = mix(ink, black, rolled);
      vec3 face = ink + lamp * 0.16;
      // The edge of the figure catches the light.
      float rim = smoothstep(0.26, 0.4, cover) * (1.0 - smoothstep(0.44, 0.6, cover));
      shade = mix(shoulder, face, raised) + rim * 0.2;
      shade += metal * 0.07 * uState.w * (1.0 - raised);
      // The bevel round the face of the piece.
      vec2 from = abs(vUV - 0.5);
      shade *= 1.0 - 0.3 * smoothstep(0.455, 0.5, max(from.x, from.y));
    }
    // The square the reader is on is ringed.
    if (top && uState.z > 0.5) {
      vec2 from = abs(vUV - 0.5);
      float ring = smoothstep(0.38, 0.41, max(from.x, from.y));
      shade = mix(shade, CYAN * 1.25, ring);
    }
    shade *= 0.55 + 0.45 * pool;
  } else if (uKind == 4) {
    // The proof. Its printed side is the one that is turned to the reader at the end.
    bool printed = dot(normal, toEye) > 0.0;
    vec3 sheet = printed ? texture(uPrint, vec2(vUV.x, 1.0 - vUV.y)).rgb : vec3(0.9, 0.885, 0.86);
    float light = 0.55 + 0.45 * abs(dot(normal, LIGHT));
    shade = sheet * mix(light * (0.6 + 0.4 * pool), 1.0, uState.x);
  } else {
    float edge = pow(1.0 - clamp(dot(normal, toEye), 0.0, 1.0), 2.0);
    shade = vec3(0.03, 0.028, 0.027) + lamp * 0.22 + edge * 0.05;
  }
  colour = vec4(shade, clamp(length(uEye - vPlace) / uReach, 0.0, 1.0));
}`,
  Hr = (e, t) => [e[0] + t[0], e[1] + t[1], e[2] + t[2]],
  Ur = (e, t) => [e[0] - t[0], e[1] - t[1], e[2] - t[2]],
  Wr = (e, t) => [e[0] * t, e[1] * t, e[2] * t],
  Gr = (e, t) => [
    e[1] * t[2] - e[2] * t[1],
    e[2] * t[0] - e[0] * t[2],
    e[0] * t[1] - e[1] * t[0],
  ],
  Kr = (e) => Wr(e, 1 / (Math.hypot(e[0], e[1], e[2]) || 1)),
  qr = (e, t, n) => [
    e[0] + (t[0] - e[0]) * n,
    e[1] + (t[1] - e[1]) * n,
    e[2] + (t[2] - e[2]) * n,
  ],
  Jr = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)),
  Yr = (e) => {
    let t = Jr(e);
    return t * t * (3 - 2 * t);
  },
  Xr = [0, 0, 0, 1];
function Zr() {
  let e = [],
    t = (t, n, r) => {
      let i = (i, a) => {
        let o = Hr(Hr(Wr(t, 0.5), Wr(n, i - 0.5)), Wr(r, a - 0.5));
        e.push(o[0], o[1] + 0.5, o[2], t[0], t[1], t[2], i, a);
      };
      (i(0, 0), i(1, 0), i(0, 1), i(1, 0), i(1, 1), i(0, 1));
    };
  return (
    t([0, 1, 0], [1, 0, 0], [0, 0, -1]),
    t([0, -1, 0], [1, 0, 0], [0, 0, 1]),
    t([0, 0, 1], [1, 0, 0], [0, 1, 0]),
    t([0, 0, -1], [-1, 0, 0], [0, 1, 0]),
    t([1, 0, 0], [0, 0, -1], [0, 1, 0]),
    t([-1, 0, 0], [0, 0, 1], [0, 1, 0]),
    new Float32Array(e)
  );
}
function Qr() {
  let e = [];
  for (let t = 0; t < 28; t += 1) {
    let [n, r] = [(t / 28) * Math.PI * 2, ((t + 1) / 28) * Math.PI * 2],
      i = (t, n) =>
        e.push(Math.cos(t), Math.sin(t), n, Math.cos(t), Math.sin(t), 0, 0, 0);
    (i(n, -0.5), i(r, -0.5), i(n, 0.5), i(r, -0.5), i(r, 0.5), i(n, 0.5));
    for (let t of [-0.5, 0.5])
      e.push(
        0,
        0,
        t,
        0,
        0,
        t * 2,
        0,
        0,
        Math.cos(n),
        Math.sin(n),
        t,
        0,
        0,
        t * 2,
        0,
        0,
        Math.cos(r),
        Math.sin(r),
        t,
        0,
        0,
        t * 2,
        0,
        0,
      );
  }
  return new Float32Array(e);
}
function $r(e) {
  let t = document.createElement(`canvas`);
  ((t.width = 768), (t.height = 768));
  let n = t.getContext(`2d`);
  return (
    (n.fillStyle = `#fff`),
    (n.textAlign = `center`),
    (n.textBaseline = `alphabetic`),
    (n.font = `600 94.72px ${e}`),
    [...Lr].forEach((e, t) => {
      let r = n.measureText(e),
        i = r.actualBoundingBoxAscent - r.actualBoundingBoxDescent;
      n.fillText(e, (t % 6) * 128 + 64, Math.floor(t / 6) * 128 + 64 + i / 2);
    }),
    t
  );
}
function ei(e, t, n) {
  let r = document.createElement(`canvas`);
  ((r.width = 800), (r.height = 1040));
  let i = r.getContext(`2d`),
    { width: a, height: o } = r;
  ((i.fillStyle = Rr),
    i.fillRect(0, 0, a, o),
    (i.fillStyle = zr),
    (i.strokeStyle = zr));
  let s = e.cells(),
    c = e.size,
    l = a * ti.grid,
    u = (a - l) / 2,
    d = o * ti.top,
    f = l / c;
  ((i.textAlign = `center`),
    (i.textBaseline = `alphabetic`),
    (i.font = `600 ${f * 0.7}px ${t}`),
    s.forEach((e, t) => {
      let n = u + (t % c) * f,
        r = d + Math.floor(t / c) * f;
      if (e.block) {
        i.fillRect(n + 2, r + 2, f - 4, f - 4);
        return;
      }
      let a = i.measureText(e.glyph);
      i.fillText(
        e.glyph,
        n + f / 2,
        r +
          f / 2 +
          (a.actualBoundingBoxAscent - a.actualBoundingBoxDescent) / 2,
      );
    }),
    (i.lineWidth = 3),
    i.strokeRect(u - 8, d - 8, l + 16, l + 16));
  let p = i.getImageData(0, 0, a, o);
  for (let e = 0; e < p.data.length; e += 4) {
    if (p.data[e] > 200) continue;
    let t = Math.random() < 0.035 ? 70 : Math.random() * 16;
    ((p.data[e] += t), (p.data[e + 1] += t), (p.data[e + 2] += t));
  }
  return (
    i.putImageData(p, 0, 0),
    (i.textAlign = `left`),
    (i.font = `500 34px ${t}`),
    i.fillText(`The Fold`, u - 8, d - 44),
    (i.textAlign = `right`),
    (i.font = `500 20px Helvetica, Arial, sans-serif`),
    i.fillText(`${e.title} · Proof`, u + l + 8, d - 46),
    (i.textAlign = `center`),
    (i.font = `500 44px ${t}`),
    i.fillText(`Solved in ${e.time()}`, a / 2, d + l + 96),
    (i.font = `500 22px Helvetica, Arial, sans-serif`),
    i.fillText(n, a / 2, d + l + 138),
    r
  );
}
var ti = { grid: 0.72, top: 0.16 };
function ni(e, t) {
  let n = document.createElement(`canvas`),
    r = n.getContext(`webgl2`, {
      antialias: !1,
      alpha: !1,
      powerPreference: `high-performance`,
    });
  if (!r) return null;
  let i = (e, t) => {
      let n = r.createProgram();
      for (let [i, a] of [
        [r.VERTEX_SHADER, e],
        [r.FRAGMENT_SHADER, t],
      ]) {
        let e = r.createShader(i);
        (r.shaderSource(e, a),
          r.compileShader(e),
          r.getShaderParameter(e, r.COMPILE_STATUS) ||
            console.warn(
              `The stone could not be built.`,
              r.getShaderInfoLog(e),
            ),
          r.attachShader(n, e));
      }
      if ((r.linkProgram(n), !r.getProgramParameter(n, r.LINK_STATUS)))
        return null;
      let i = new Map();
      return {
        program: n,
        at(e) {
          return (
            i.has(e) || i.set(e, r.getUniformLocation(n, e)),
            i.get(e) ?? null
          );
        },
      };
    },
    a = i(Br, Vr),
    o = i(k, A);
  if (!a || !o) return null;
  let s = (e) => {
      let t = r.createVertexArray();
      (r.bindVertexArray(t),
        r.bindBuffer(r.ARRAY_BUFFER, r.createBuffer()),
        r.bufferData(r.ARRAY_BUFFER, e, r.STATIC_DRAW));
      for (let [e, t, n] of [
        [`aPosition`, 3, 0],
        [`aNormal`, 3, 12],
        [`aUV`, 2, 24],
      ]) {
        let i = r.getAttribLocation(a.program, e);
        i < 0 ||
          (r.enableVertexAttribArray(i),
          r.vertexAttribPointer(i, t, r.FLOAT, !1, 32, n));
      }
      return { array: t, count: e.length / 8 };
    },
    c = s(Zr()),
    l = s(Qr()),
    u = r.createVertexArray();
  (r.bindVertexArray(u),
    r.bindBuffer(r.ARRAY_BUFFER, r.createBuffer()),
    r.bufferData(
      r.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      r.STATIC_DRAW,
    ));
  let d = r.getAttribLocation(o.program, `aCorner`);
  (r.enableVertexAttribArray(d),
    r.vertexAttribPointer(d, 2, r.FLOAT, !1, 0, 0));
  let f = document.createElement(`div`);
  ((f.className = `stone`),
    f.setAttribute(`role`, `dialog`),
    f.setAttribute(`aria-modal`, `true`),
    f.setAttribute(`aria-label`, `${e.title}, set in metal type on the stone`),
    f.setAttribute(`data-lenis-prevent`, ``),
    (f.innerHTML = `
    <header class="stone__bar">
      <p class="label">${e.title}</p>
      <p class="agate stone__time" data-stone-time></p>
      <button type="button" class="stone__leave" data-stone-leave>Back to the page</button>
    </header>
    <div class="stone__desk" data-stone-desk></div>
    <div class="stone__proof" data-stone-proof hidden>
      <p class="stone__said" aria-live="polite"></p>
      <button type="button" class="stone__leave stone__leave--proof" data-stone-leave>Back to the page</button>
    </div>`),
    (n.className = `stone__scene`),
    n.setAttribute(`role`, `img`),
    n.setAttribute(
      `aria-label`,
      `The ${e.title.toLowerCase()} as a forme of metal type. The squares and keys below play it.`,
    ),
    f.prepend(n));
  let p = f.querySelector(`[data-stone-desk]`),
    m = f.querySelector(`[data-stone-time]`),
    h = f.querySelector(`[data-stone-proof]`),
    g = J(),
    _ = e.desk
      .closest(`[data-puzzle]`)
      ?.querySelector(`[data-puzzle-board]`)
      ?.getBoundingClientRect();
  (g && _ && _.width > 0
    ? (f.style.setProperty(`--from-top`, `${Math.max(0, _.top).toFixed(0)}px`),
      f.style.setProperty(`--from-left`, `${Math.max(0, _.left).toFixed(0)}px`),
      f.style.setProperty(
        `--from-right`,
        `${Math.max(0, window.innerWidth - _.right).toFixed(0)}px`,
      ),
      f.style.setProperty(
        `--from-bottom`,
        `${Math.max(0, window.innerHeight - _.bottom).toFixed(0)}px`,
      ),
      f.setAttribute(`data-opening`, ``))
    : f.setAttribute(`data-set`, ``),
    p.append(e.desk),
    document.body.append(f),
    document.documentElement.setAttribute(`data-stone`, ``));
  let v = r.createTexture(),
    y = r.createRenderbuffer(),
    b = r.createRenderbuffer(),
    x = r.createFramebuffer(),
    S = r.createFramebuffer(),
    C = 1,
    w = 1,
    T = 1,
    E = 0,
    D = 0,
    O = () => {
      ((C = Math.max(1, f.clientWidth)),
        (w = Math.max(1, f.clientHeight)),
        (T = Math.min(2, window.devicePixelRatio || 1)),
        E ||
          (D = Jr(
            (w -
              p.getBoundingClientRect().top +
              f.getBoundingClientRect().top) /
              w,
            0,
            0.6,
          )),
        (n.width = Math.round(C * T)),
        (n.height = Math.round(w * T)),
        r.activeTexture(r.TEXTURE2),
        r.bindTexture(r.TEXTURE_2D, v),
        r.texImage2D(
          r.TEXTURE_2D,
          0,
          r.RGBA,
          n.width,
          n.height,
          0,
          r.RGBA,
          r.UNSIGNED_BYTE,
          null,
        ),
        r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MIN_FILTER, r.LINEAR),
        r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MAG_FILTER, r.LINEAR),
        r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_S, r.CLAMP_TO_EDGE),
        r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_T, r.CLAMP_TO_EDGE));
      let e = Math.min(4, r.getParameter(r.MAX_SAMPLES));
      (r.bindRenderbuffer(r.RENDERBUFFER, y),
        r.renderbufferStorageMultisample(
          r.RENDERBUFFER,
          e,
          r.RGBA8,
          n.width,
          n.height,
        ),
        r.bindRenderbuffer(r.RENDERBUFFER, b),
        r.renderbufferStorageMultisample(
          r.RENDERBUFFER,
          e,
          r.DEPTH_COMPONENT24,
          n.width,
          n.height,
        ),
        r.bindFramebuffer(r.FRAMEBUFFER, x),
        r.framebufferRenderbuffer(
          r.FRAMEBUFFER,
          r.COLOR_ATTACHMENT0,
          r.RENDERBUFFER,
          y,
        ),
        r.framebufferRenderbuffer(
          r.FRAMEBUFFER,
          r.DEPTH_ATTACHMENT,
          r.RENDERBUFFER,
          b,
        ),
        r.bindFramebuffer(r.FRAMEBUFFER, S),
        r.framebufferTexture2D(
          r.FRAMEBUFFER,
          r.COLOR_ATTACHMENT0,
          r.TEXTURE_2D,
          v,
          0,
        ));
    };
  O();
  let j = document.querySelector(`.banner, .hed-1, .hed-3`),
    M = (j && getComputedStyle(j).fontFamily) || `Georgia, serif`,
    N = (e, t) => {
      let n = r.createTexture();
      return (
        r.activeTexture(r.TEXTURE0 + e),
        r.bindTexture(r.TEXTURE_2D, n),
        r.texImage2D(r.TEXTURE_2D, 0, r.RGBA, r.RGBA, r.UNSIGNED_BYTE, t),
        r.generateMipmap(r.TEXTURE_2D),
        r.texParameteri(
          r.TEXTURE_2D,
          r.TEXTURE_MIN_FILTER,
          r.LINEAR_MIPMAP_LINEAR,
        ),
        r.texParameteri(r.TEXTURE_2D, r.TEXTURE_MAG_FILTER, r.LINEAR),
        r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_S, r.CLAMP_TO_EDGE),
        r.texParameteri(r.TEXTURE_2D, r.TEXTURE_WRAP_T, r.CLAMP_TO_EDGE),
        n
      );
    };
  N(0, $r(M));
  let P = !0;
  document.fonts.ready.then(() => P && N(0, $r(M)));
  let I = e.size,
    L = (I * Nr) / 2,
    R = 0.011,
    z = (e) => [
      ((e % I) - (I - 1) / 2) * Nr,
      0,
      (Math.floor(e / I) - (I - 1) / 2) * Nr,
    ],
    B = e.cells().map((e) => ({ glyph: e.glyph, lift: 0, speed: 0 })),
    V = e.cells().map((e, t) => {
      if (!g || e.block || !e.glyph) return 0;
      let n = Math.floor(t / I),
        r = t % I;
      return (
        0.55 +
        (n / Math.max(1, I - 1)) * 0.72 +
        (r / Math.max(1, I - 1)) * 0.16 +
        (e.given ? 0 : 0.34)
      );
    }),
    H = V.map((e) => e === 0),
    U = g ? Math.max(0.9, ...V) + 0.36 : 0,
    W = 0.24,
    ee = U + W + 0.12,
    G = !g,
    te = (I * Nr) / ti.grid,
    K = te * 1.3,
    q = [0, 0.0252, (0.5 - ti.top) * K - L],
    ne = Er([-1, 0, 0], [0, 0, -1], [0, -1, 0]),
    re = performance.now(),
    ie = () => {
      let e = C / w,
        t = 1 - D,
        n = L + R + 0.012,
        r = (57 * Math.PI) / 180;
      return {
        off: Math.max(
          (n * 1.02) / (Math.tan(Fr / 2) * e),
          (n * 1.08) / (Math.tan(Fr / 2) * t),
        ),
        lift: r,
      };
    },
    ae = (e, t) => {
      let n = Kr(Ur(e, t)),
        r = Kr(Gr([0, 1, 0], n));
      return { back: n, right: r, up: Gr(n, r) };
    },
    oe = [0, 1, 0.001],
    se = [0, Pr * 0.5, 0],
    Y = () =>
      Math.max(
        te / (1.72 * Math.tan(Fr / 2) * (C / w)),
        K / (1.4 * Math.tan(Fr / 2)),
      ),
    ce = () => D * 0.92,
    le = (e, t) => {
      let { back: n, right: r, up: i } = ae(oe, se),
        a = Math.tan(Fr / 2),
        o = Kr(
          Hr(
            Hr(
              Wr(r, ((e / C) * 2 - 1) * a * (C / w)),
              Wr(i, (1 - (t / w) * 2 - ce()) * a),
            ),
            Wr(n, -1),
          ),
        );
      if (Math.abs(o[1]) < 1e-5) return -1;
      let s = (Pr - oe[1]) / o[1],
        c = Hr(oe, Wr(o, s)),
        l = Math.floor((c[0] + L) / Nr),
        u = Math.floor((c[2] + L) / Nr);
      return l < 0 || l >= I || u < 0 || u >= I ? -1 : u * I + l;
    },
    ue = (t) => {
      if (E) return;
      let r = n.getBoundingClientRect(),
        i = le(t.clientX - r.left, t.clientY - r.top);
      i >= 0 && e.pick(i);
    },
    de = (t) => {
      t.key === `Escape`
        ? ye()
        : (!t.target.closest?.(`button`) ||
            (t.key !== `Enter` && t.key !== ` `)) &&
          !E &&
          e.typed(t) &&
          t.preventDefault();
    },
    fe = (e) => {
      e.target.closest(`[data-stone-leave]`) && ye();
    };
  (n.addEventListener(`click`, ue),
    document.addEventListener(`keydown`, de),
    f.addEventListener(`click`, fe));
  let pe = () => {
      E ||
        ((E = performance.now()),
        N(1, ei(e, M, e.day)),
        f.setAttribute(`data-proof`, ``),
        window.setTimeout(() => {
          P &&
            ((h.hidden = !1),
            (h.querySelector(`.stone__said`).textContent =
              `Proof pulled. Solved in ${e.time()}.`),
            h.querySelector(`button`)?.focus());
        }, 3600));
    },
    me = e.onChange((t) => {
      (e.cells().forEach((e, n) => {
        let r = B[n];
        (e.glyph && e.glyph !== r.glyph && (H[n] = !0),
          e.glyph &&
            e.glyph !== r.glyph &&
            n === t.set &&
            ((r.lift = 0.05), (r.speed = 0)),
          (r.glyph = e.glyph));
      }),
        (m.textContent = e.time()),
        t.solved && window.setTimeout(pe, 650));
    });
  m.textContent = e.time();
  let he = 0,
    ge = 0,
    X = (t) => {
      he = requestAnimationFrame(X);
      let i = Math.min(0.05, ge ? (t - ge) / 1e3 : 1 / 60);
      ge = t;
      let s = (t - re) / 1e3,
        d = E ? (t - E) / 1e3 : -1,
        { off: p, lift: m } = ie(),
        h = Yr(g ? (s - 0.15) / (U + W) : s / 1.5),
        _ = d > 0 ? Yr((d - 1.6) / 1.6) : 0,
        v = ((g ? 88 : 80) * Math.PI) / 180,
        y = v + (m - v) * h - _ * 0.2,
        b = p * ((g ? 1.5 : 1.22) - (g ? 0.5 : 0.22) * h) * (1 + _ * 0.95),
        D =
          g && s > U + W
            ? Math.exp(-(s - U - W) * 15) * 0.0022 * Math.cos((s - U - W) * 70)
            : 0,
        O = [
          (1 - h) * b * (g ? 0.003 : 0.05) +
            Math.sin(t * 31e-5) * 0.004 * (g ? h : 1),
          D,
          Math.sin(t * 23e-5 + 1) * 0.003,
        ];
      (G ||
        (V.forEach((e, t) => {
          H[t] || s < e || ((H[t] = !0), (B[t].lift = 0.085), (B[t].speed = 0));
        }),
        s >= ee &&
          ((G = !0),
          H.fill(!0),
          f.removeAttribute(`data-opening`),
          f.setAttribute(`data-set`, ``))),
        (oe = Hr(Hr(se, [0, b * Math.sin(y), b * Math.cos(y)]), O)));
      let { back: k, right: A, up: j } = ae(oe, se);
      for (let e of B)
        (e.lift <= 0 && e.speed === 0) ||
          ((e.speed -= 3.4 * i),
          (e.lift += e.speed * i),
          e.lift <= 0 &&
            ((e.lift = 0), (e.speed = e.speed < -0.12 ? -e.speed * 0.28 : 0)));
      (r.bindFramebuffer(r.FRAMEBUFFER, x),
        r.viewport(0, 0, n.width, n.height),
        r.enable(r.DEPTH_TEST),
        r.clearColor(0.05, 0.047, 0.045, 1),
        r.clear(r.COLOR_BUFFER_BIT | r.DEPTH_BUFFER_BIT),
        r.useProgram(a.program));
      let M = F(oe, se, 0, Fr, C / w, 0.02, 12);
      for (let e = 0; e < 4; e += 1)
        M[e * 4 + 1] += ce() * (1 - _) * M[e * 4 + 3];
      (r.uniformMatrix4fv(a.at(`uView`), !1, M),
        r.uniform3fv(a.at(`uEye`), oe),
        r.uniform3f(a.at(`uRoom`), 0.05, 0.047, 0.045),
        r.uniform1f(a.at(`uReach`), Ir),
        r.uniform1f(a.at(`uHalf`), L + R),
        r.uniform1i(a.at(`uFaces`), 0),
        r.uniform1i(a.at(`uPrint`), 1),
        r.uniform4fv(a.at(`uTurn`), Xr),
        r.uniform4f(a.at(`uState`), 0, 0, 0, 0),
        r.uniform4f(a.at(`uGlyph`), -1, 0, 0, 0),
        r.uniform1f(a.at(`uWood`), 0));
      let N = d >= 0 ? -L - 0.05 + Yr(d / 1.05) * (L * 2 + 0.1) : -9;
      r.uniform1f(a.at(`uInked`), d >= 1.05 ? 9 : N);
      let P = (e, t, n) => {
        (r.uniform1i(a.at(`uKind`), e),
          r.uniform3fv(a.at(`uPlace`), t),
          r.uniform3fv(a.at(`uSize`), n),
          r.drawArrays(r.TRIANGLES, 0, c.count));
      };
      (r.bindVertexArray(c.array), P(0, [0, -0.04, 0], [6, 0.04, 6]));
      let I = L * 2 + R * 2,
        J = g ? Math.min(1, Math.max(0, (s - U) / W)) : 1,
        le = (1 - J * J * J) * 0.045;
      (P(1, [0, 0, -L - R / 2 - le], [I, Pr * 0.86, R]),
        P(1, [0, 0, L + R / 2 + le], [I, Pr * 0.86, R]),
        P(1, [-L - R / 2 - le, 0, 0], [R, Pr * 0.86, L * 2]),
        P(1, [L + R / 2 + le, 0, 0], [R, Pr * 0.86, L * 2]));
      let ue = e.cells(),
        de = e.selected();
      if (
        (ue.forEach((e, t) => {
          let n = z(t),
            i = B[t];
          if (e.block || !e.glyph) {
            (r.uniform1f(a.at(`uWood`), +!!e.block),
              r.uniform4f(a.at(`uState`), 0, 0, +(t === de), +!!e.company),
              P(3, n, [Nr * 0.985, Pr * (e.block ? 0.8 : 0.62), Nr * 0.985]),
              r.uniform1f(a.at(`uWood`), 0));
            return;
          }
          if (!H[t]) return;
          let o = Lr.indexOf(e.glyph);
          (r.uniform4f(
            a.at(`uGlyph`),
            o < 0 ? -1 : (o % 6) / 6,
            Math.floor(o / 6) / 6,
            1 / 6,
            1 / 6,
          ),
            r.uniform4f(
              a.at(`uState`),
              +!!e.given,
              +!!e.wrong,
              +(t === de),
              +!!e.company,
            ),
            P(
              2,
              [n[0], i.lift + (e.wrong ? 0.0016 : 0), n[2]],
              [Nr * 0.985, Pr, Nr * 0.985],
            ),
            r.uniform4f(a.at(`uGlyph`), -1, 0, 0, 0));
        }),
        r.uniform4f(a.at(`uState`), 0, 0, 0, 0),
        d >= 0 &&
          (d < 1.05 &&
            (r.bindVertexArray(l.array),
            r.uniform1i(a.at(`uKind`), 5),
            r.uniform3f(a.at(`uPlace`), N, 0.035, 0),
            r.uniform3f(a.at(`uSize`), 0.011, 0.011, L * 2 + 0.03),
            r.drawArrays(r.TRIANGLES, 0, l.count),
            r.bindVertexArray(c.array)),
          d > 0.95))
      ) {
        let e = Yr((d - 0.95) / 0.75),
          t = Yr((d - 2.1) / 1.4),
          n = Math.tan(Fr / 2),
          i = Hr(Hr(oe, Wr(k, -Y())), Wr(j, Y() * n * 0.12)),
          o = qr([q[0], q[1] + 0.16 * (1 - e), q[2]], i, t);
        ((o[1] += Math.sin(t * Math.PI) * 0.03),
          r.uniform4fv(a.at(`uTurn`), Dr(ne, Er(A, j, k), t)),
          r.uniform4f(a.at(`uState`), t, 0, 0, 0),
          r.uniform1i(a.at(`uKind`), 4),
          r.uniform3fv(a.at(`uPlace`), o),
          r.uniform3f(a.at(`uSize`), te, K, 4e-4),
          r.bindVertexArray(_e.array),
          r.drawArrays(r.TRIANGLES, 0, _e.count),
          r.uniform4fv(a.at(`uTurn`), Xr),
          r.uniform4f(a.at(`uState`), 0, 0, 0, 0));
      }
      (r.bindFramebuffer(r.READ_FRAMEBUFFER, x),
        r.bindFramebuffer(r.DRAW_FRAMEBUFFER, S),
        r.blitFramebuffer(
          0,
          0,
          n.width,
          n.height,
          0,
          0,
          n.width,
          n.height,
          r.COLOR_BUFFER_BIT,
          r.NEAREST,
        ),
        r.bindFramebuffer(r.FRAMEBUFFER, null),
        r.disable(r.DEPTH_TEST),
        r.useProgram(o.program),
        r.bindVertexArray(u),
        r.uniform1i(o.at(`uScene`), 2),
        r.uniform2f(o.at(`uSize`), n.width, n.height));
      let fe = d > 0 ? Yr((d - 2.1) / 1.4) : 0,
        pe = Math.hypot(...Ur(oe, se));
      (r.uniform1f(o.at(`uFocus`), (pe + (Y() - pe) * fe) / Ir),
        r.uniform1f(o.at(`uAperture`), (60 + 80 * fe) * T),
        r.uniform1f(o.at(`uFlat`), 0),
        r.uniform1f(o.at(`uTime`), (t % 1e3) * 0.37),
        r.drawArrays(r.TRIANGLES, 0, 3));
    },
    _e = s(
      new Float32Array([
        -0.5, -0.5, 0, 0, 0, 1, 0, 0, 0.5, -0.5, 0, 0, 0, 1, 1, 0, -0.5, 0.5, 0,
        0, 0, 1, 0, 1, 0.5, -0.5, 0, 0, 0, 1, 1, 0, 0.5, 0.5, 0, 0, 0, 1, 1, 1,
        -0.5, 0.5, 0, 0, 0, 1, 0, 1,
      ]),
    ),
    ve = new ResizeObserver(() => {
      P && O();
    });
  (ve.observe(f),
    ve.observe(p),
    (he = requestAnimationFrame(X)),
    f.querySelector(`[data-stone-leave]`)?.focus({ preventScroll: !0 }),
    e.solved() && window.setTimeout(pe, 1500 + ee * 1e3));
  function ye() {
    P &&
      ((P = !1),
      cancelAnimationFrame(he),
      ve.disconnect(),
      me(),
      n.removeEventListener(`click`, ue),
      document.removeEventListener(`keydown`, de),
      f.removeEventListener(`click`, fe),
      document.documentElement.removeAttribute(`data-stone`),
      t(),
      f.remove(),
      r.getExtension(`WEBGL_lose_context`)?.loseContext());
  }
  return ((re = performance.now()), ye);
}
var ri = qn();
function ii(e) {
  try {
    let t = JSON.parse(localStorage.getItem(`fold:puzzle:${e}`) || `null`);
    return t && t.day === ri.key ? t : null;
  } catch {
    return null;
  }
}
function ai(e, t) {
  try {
    localStorage.setItem(
      `fold:puzzle:${e}`,
      JSON.stringify({ day: ri.key, ...t }),
    );
  } catch {}
}
var oi = (e) =>
  `${Math.floor(e / 60)}:${String(Math.floor(e % 60)).padStart(2, `0`)}`;
function si(e, t) {
  let n = e.querySelector(`[data-puzzle-board]`),
    r = e.querySelector(`[data-puzzle-keys]`),
    i = e.querySelector(`[data-puzzle-desk]`),
    a = e.querySelector(`[data-puzzle-said]`),
    o = e.querySelector(`[data-puzzle-time]`),
    s = e.querySelector(`[data-puzzle-clue]`),
    c = e.querySelector(`[data-puzzle-stone]`),
    l = e.querySelector(`[data-puzzle-again]`),
    { size: u, printed: d, solution: f } = t,
    p = t.name === `crossword`,
    m = ii(t.name),
    h =
      m && m.marks.length === d.length
        ? [...m.marks]
        : d.map((e) => (e === `#` ? `#` : e)),
    g = m?.seconds ?? 0,
    _ = m?.done ?? !1,
    v = new Set(),
    y = Math.max(
      0,
      d.findIndex((e) => e === ``),
    ),
    b = `across`,
    x = !1,
    S = 0,
    C = new Set();
  (n.style.setProperty(`--n`, String(u)),
    n.replaceChildren(
      ...d.map((e, n) => {
        if (e === `#`) {
          let e = document.createElement(`div`);
          return ((e.className = `pcell pcell--block`), e);
        }
        let r = document.createElement(`button`);
        ((r.type = `button`),
          (r.className = `pcell`),
          (r.dataset.cell = String(n)),
          e && (r.dataset.given = ``));
        let i = t.numbers?.[n];
        if (
          ((r.innerHTML = `${i ? `<span class="pcell__n">${i}</span>` : ``}<span class="pcell__mark"></span>`),
          !p)
        ) {
          let e = Math.floor(n / u),
            t = n % u;
          (t % Yn.boxCols === 0 && t > 0 && (r.dataset.edge = `left`),
            e % Yn.boxRows === 0 && e > 0 && (r.dataset.top = ``));
        }
        return r;
      }),
    ));
  let w = [...n.children];
  r.replaceChildren(
    ...t.keys.map((e) => {
      let t = document.createElement(`div`);
      return (
        (t.className = `pkeys__row`),
        t.append(
          ...e.map((e) => {
            let t = document.createElement(`button`);
            return (
              (t.type = `button`),
              (t.className = `pkey`),
              (t.dataset.key = e),
              (t.textContent = e === `back` ? (p ? `⌫` : `Rub out`) : e),
              e === `back` &&
                (t.classList.add(`pkey--wide`),
                t.setAttribute(`aria-label`, `Rub out`)),
              t
            );
          }),
        ),
        t
      );
    }),
  );
  let T = (e) => (t.clues ?? []).filter((t) => t.cells.includes(e)),
    E = () => {
      let e = T(y);
      return e.find((e) => e.way === b) ?? e[0] ?? null;
    },
    D = () => (p ? (E()?.cells ?? []) : Qn[y]),
    O = () => {
      let e = new Set();
      return p
        ? v
        : (h.forEach((t, n) => {
            t && Qn[n].some((e) => h[e] === t) && e.add(n);
          }),
          e);
    },
    k = () => {
      let t = O(),
        r = new Set(D()),
        i = !p && h[y] ? h[y] : ``;
      (w.forEach((e, n) => {
        if (d[n] === `#`) return;
        let a = h[n];
        ((e.querySelector(`.pcell__mark`).textContent = a),
          e.toggleAttribute(`data-selected`, n === y && !_),
          e.toggleAttribute(`data-company`, r.has(n) && !_),
          e.toggleAttribute(`data-same`, i !== `` && a === i && n !== y && !_),
          e.toggleAttribute(`data-wrong`, t.has(n) && d[n] === ``));
        let o = Math.floor(n / u) + 1,
          s = (n % u) + 1;
        e.setAttribute(
          `aria-label`,
          `Row ${o}, column ${s}: ${a || `empty`}${d[n] ? `, printed` : ``}${t.has(n) ? `, does not fit` : ``}`,
        );
      }),
        o && (o.textContent = oi(g)));
      let a = E();
      (s &&
        (s.innerHTML = a
          ? `<b>${a.number} ${a.way === `across` ? `Across` : `Down`}</b> ${a.text} (${a.cells.length})`
          : ``),
        e
          .querySelectorAll(`[data-clue]`)
          .forEach((e) =>
            e.toggleAttribute(
              `data-on`,
              a !== null && e.dataset.clue === `${a.number}-${a.way}`,
            ),
          ),
        e.toggleAttribute(`data-done`, _),
        (n.dataset.time = oi(g)),
        c &&
          (c.innerHTML = _
            ? `Pull a proof <span class="manicule" aria-hidden="true">☞</span>`
            : `Set it in metal <span class="manicule" aria-hidden="true">☞</span>`),
        l && (l.hidden = h.every((e, t) => e === (d[t] === `#` ? `#` : d[t]))));
    },
    A = () => ai(t.name, { marks: h, seconds: g, done: _ }),
    j = () => {
      S ||
        _ ||
        (S = window.setInterval(() => {
          document.hidden ||
            ((g += 1),
            o && (o.textContent = oi(g)),
            C.forEach((e) => e({})),
            g % 5 == 0 && A());
        }, 1e3));
    },
    M = () => {
      (clearInterval(S), (S = 0));
    },
    N = () => {
      if (!h.every((e) => e !== ``)) return;
      let e = h.map((e, t) => (e === f[t] ? -1 : t)).filter((e) => e >= 0);
      e.length
        ? p
          ? ((v = new Set(e)),
            a &&
              (a.textContent =
                e.length === 1
                  ? `One letter is not right. It is marked.`
                  : `${e.length} letters are not right. They are marked.`))
          : a && (a.textContent = `Some figures clash. They are marked.`)
        : ((_ = !0),
          M(),
          A(),
          a &&
            (a.textContent = `Solved in ${oi(g)}. Pull a proof of it on the stone.`),
          C.forEach((e) => e({ solved: !0 })));
    },
    P = (e) => {
      d[e] === `#` ||
        e < 0 ||
        e >= d.length ||
        (p && x && e === y && T(e).length > 1
          ? (b = b === `across` ? `down` : `across`)
          : p && !T(e).some((e) => e.way === b) && (b = T(e)[0]?.way ?? b),
        (y = e),
        (x = !0),
        k(),
        C.forEach((e) => e({})));
    },
    F = (e) => {
      if (_) return;
      if (e === `back`) {
        if (d[y] !== ``) return;
        let e = D();
        if (p && !h[y]) {
          let t = e.indexOf(y);
          t > 0 && (y = e[t - 1]);
        }
        if (d[y] === ``) {
          let e = h[y] !== ``;
          ((h[y] = ``), v.delete(y), e && C.forEach((e) => e({ cleared: y })));
        }
        (a && (a.textContent = ``), A(), k());
        return;
      }
      if (d[y] !== ``) return;
      j();
      let t = h[y];
      ((h[y] = !p && t === e ? `` : e), v.delete(y), a && (a.textContent = ``));
      let n = y;
      if (p) {
        let e = D(),
          t = e.indexOf(y);
        t >= 0 && t < e.length - 1 && (y = e[t + 1]);
      }
      (A(),
        k(),
        C.forEach((e) => e(h[n] ? { set: n } : { cleared: n })),
        N(),
        k());
    },
    I = (e, t) => {
      let n = Math.floor(y / u),
        r = y % u;
      for (
        let i = 0;
        i < u &&
        ((n = (n + t + u) % u), (r = (r + e + u) % u), d[n * u + r] === `#`);
        i += 1
      );
      p && (b = e ? `across` : `down`);
      let i = n * u + r;
      d[i] !== `#` &&
        ((y = i),
        p && !T(i).some((e) => e.way === b) && (b = T(i)[0]?.way ?? b),
        k(),
        C.forEach((e) => e({})));
    },
    L = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return !1;
      let t = e.key;
      if (t === `ArrowLeft`) I(-1, 0);
      else if (t === `ArrowRight`) I(1, 0);
      else if (t === `ArrowUp`) I(0, -1);
      else if (t === `ArrowDown`) I(0, 1);
      else if (t === `Backspace` || t === `Delete`) F(`back`);
      else if (p && /^[a-zA-Z]$/.test(t)) F(t.toUpperCase());
      else if (!p && /^[1-9]$/.test(t) && Number(t) <= u) F(t);
      else return !1;
      return !0;
    },
    R = null,
    z = {
      title: t.title,
      size: u,
      cells: () => {
        let e = O(),
          t = new Set(D());
        return h.map((n, r) => ({
          block: n === `#`,
          glyph: n === `#` ? `` : n,
          given: d[r] !== `` && d[r] !== `#`,
          wrong: e.has(r) && d[r] === ``,
          company: t.has(r),
        }));
      },
      selected: () => (_ ? -1 : y),
      pick: P,
      typed: L,
      solved: () => _,
      time: () => oi(g),
      day: ri.words,
      desk: i,
      onChange(e) {
        return (C.add(e), () => C.delete(e));
      },
    },
    B = (e) => {
      let t = e.target.closest(`[data-cell]`);
      t && P(Number(t.dataset.cell));
    },
    V = (e) => {
      let t = e.target.closest(`[data-key]`);
      t && F(t.dataset.key);
    },
    H = (e) => {
      R ||
        e.target.closest(`[data-puzzle-stone], [data-puzzle-again], a`) ||
        (L(e) && e.preventDefault());
    },
    U = (e) => {
      let r = e.target.closest(`[data-clue]`),
        i = t.clues?.find((e) => `${e.number}-${e.way}` === r?.dataset.clue);
      i &&
        ((b = i.way),
        (y = i.cells.find((e) => !h[e]) ?? i.cells[0]),
        k(),
        n.scrollIntoView({
          block: `nearest`,
          behavior: J() ? `smooth` : `auto`,
        }));
    },
    W = () => {
      if (R) return;
      let e = document.createComment(`desk`);
      (i.before(e),
        (R = ni(z, () => {
          (e.replaceWith(i), (R = null), k());
        })),
        R ||
          (e.remove(),
          a &&
            (a.textContent = `The stone cannot be drawn on this device. The puzzle is the same here on the page.`)));
    },
    ee = () => {
      ((h = d.map((e) => (e === `#` ? `#` : e))),
        (v = new Set()),
        (g = 0),
        (_ = !1),
        M(),
        (y = Math.max(
          0,
          d.findIndex((e) => e === ``),
        )),
        a && (a.textContent = ``),
        A(),
        k());
    };
  for (let n of e.querySelectorAll(`[data-puzzle-clues]`))
    n.replaceChildren(
      ...(t.clues ?? [])
        .filter((e) => e.way === n.dataset.puzzleClues)
        .map((e) => {
          let t = document.createElement(`li`);
          return (
            (t.innerHTML = `<button type="button" class="pclue" data-clue="${e.number}-${e.way}"><b>${e.number}</b> ${e.text} (${e.cells.length})</button>`),
            t
          );
        }),
    );
  return (
    n.addEventListener(`click`, B),
    r.addEventListener(`click`, V),
    e.addEventListener(`keydown`, H),
    e.addEventListener(`click`, U),
    c?.addEventListener(`click`, W),
    l?.addEventListener(`click`, ee),
    e.setAttribute(`data-live`, ``),
    _ &&
      a &&
      (a.textContent = `Solved in ${oi(g)}. Pull a proof of it on the stone.`),
    k(),
    () => {
      (M(),
        A(),
        R?.(),
        n.removeEventListener(`click`, B),
        r.removeEventListener(`click`, V),
        e.removeEventListener(`keydown`, H),
        e.removeEventListener(`click`, U),
        c?.removeEventListener(`click`, W),
        l?.removeEventListener(`click`, ee),
        e.removeAttribute(`data-live`));
    }
  );
}
function ci(e) {
  let t = e.querySelector(`[data-typo-copy]`),
    n = e.querySelector(`[data-typo-bank]`);
  if (!t || !n) return () => {};
  let r = e.querySelector(`[data-puzzle-said]`),
    i = e.querySelector(`[data-puzzle-time]`),
    a = e.querySelector(`[data-typo-left]`),
    o = e.querySelector(`[data-puzzle-again]`),
    s = [];
  try {
    s = JSON.parse(n.textContent || `[]`);
  } catch {}
  if (!s.length) return () => {};
  let c = ir(s[ri.number % s.length], ri.number),
    l = c.map((e, t) => (e.shown === e.right ? -1 : t)).filter((e) => e >= 0),
    u = ii(`typo`),
    d = new Set((u?.marks ?? []).map(Number).filter((e) => l.includes(e))),
    f = u?.seconds ?? 0,
    p = u?.done ?? !1,
    m = 0;
  t.replaceChildren(
    ...c.flatMap((e, t) => {
      let n = document.createElement(`button`);
      return (
        (n.type = `button`),
        (n.className = `typo__word`),
        (n.dataset.word = String(t)),
        (n.textContent = e.shown),
        t < c.length - 1 ? [n, ` `] : [n]
      );
    }),
  );
  let h = [...t.querySelectorAll(`.typo__word`)],
    g = () => ai(`typo`, { marks: [...d].map(String), seconds: f, done: p }),
    _ = () => {
      for (let e of d) {
        let t = h[e];
        if (t.hasAttribute(`data-found`)) continue;
        (t.setAttribute(`data-found`, ``), (t.innerHTML = ``));
        let n = document.createElement(`del`);
        n.textContent = c[e].shown;
        let r = document.createElement(`ins`);
        ((r.textContent = c[e].right.replace(/[^A-Za-z’'-]/g, ``)),
          t.append(n, r),
          t.setAttribute(
            `aria-label`,
            `${c[e].shown}, struck out. It should be ${r.textContent}`,
          ),
          (t.disabled = !0));
      }
      (i && (i.textContent = oi(f)),
        a && (a.textContent = p ? `All found` : `${l.length - d.size} to find`),
        e.toggleAttribute(`data-done`, p));
      let n = t?.parentElement;
      (n && (n.dataset.time = oi(f)),
        o && (o.hidden = d.size === 0 && f === 0));
    },
    v = () => {
      m ||
        p ||
        (m = window.setInterval(() => {
          document.hidden ||
            ((f += 1), i && (i.textContent = oi(f)), f % 5 == 0 && g());
        }, 1e3));
    },
    y = () => {
      (clearInterval(m), (m = 0));
    },
    b = (e) => {
      let t = e.target.closest(`.typo__word`);
      if (!t || p) return;
      let n = Number(t.dataset.word);
      (v(),
        l.includes(n)
          ? (d.add(n),
            d.size === l.length
              ? ((p = !0),
                y(),
                r && (r.textContent = `All ${l.length} found in ${oi(f)}.`))
              : r &&
                (r.textContent = `Struck out. It should be “${c[n].right.replace(/[^A-Za-z’'-]/g, ``)}”.`))
          : ((f += 5),
            t.removeAttribute(`data-miss`),
            t.offsetWidth,
            t.setAttribute(`data-miss`, ``),
            r &&
              (r.textContent = `“${c[n].shown.replace(/[^A-Za-z’'-]/g, ``)}” was right. 5 seconds are added.`)),
        g(),
        _());
    },
    x = () => {
      ((d = new Set()),
        (f = 0),
        (p = !1),
        y(),
        h.forEach((e, t) => {
          ((e.disabled = !1),
            e.removeAttribute(`data-found`),
            e.removeAttribute(`data-miss`),
            e.removeAttribute(`aria-label`),
            (e.textContent = c[t].shown));
        }),
        r && (r.textContent = ``),
        g(),
        _());
    };
  return (
    t.addEventListener(`click`, b),
    o?.addEventListener(`click`, x),
    e.setAttribute(`data-live`, ``),
    p && r && (r.textContent = `All ${l.length} found in ${oi(f)}.`),
    _(),
    () => {
      (y(),
        g(),
        t.removeEventListener(`click`, b),
        o?.removeEventListener(`click`, x),
        e.removeAttribute(`data-live`));
    }
  );
}
function li(e = document) {
  let t = [];
  e.querySelectorAll(`[data-puzzle-day]`).forEach(
    (e) => (e.textContent = ri.words),
  );
  let n = e.querySelector(`[data-puzzle="sudoku"]`);
  if (n) {
    let e = er(ri.number);
    t.push(
      si(n, {
        name: `sudoku`,
        title: `Sudoku`,
        size: Yn.size,
        printed: e.given.map((e) => (e ? String(e) : ``)),
        solution: e.solution.map(String),
        keys: [
          [`1`, `2`, `3`, `4`, `5`],
          [`6`, `7`, `8`, `9`, `back`],
        ],
      }),
    );
  }
  let r = e.querySelector(`[data-puzzle="crossword"]`);
  if (r) {
    let e = nr(ri.number);
    t.push(
      si(r, {
        name: `crossword`,
        title: `Crossword`,
        size: e.size,
        printed: e.letters.map((e) => (e === `#` ? `#` : ``)),
        solution: e.letters,
        numbers: e.numbers,
        clues: e.clues,
        keys: [
          `QWERTYUIOP`.split(``),
          `ASDFGHJKL`.split(``),
          [...`ZXCVBNM`.split(``), `back`],
        ],
      }),
    );
  }
  let i = e.querySelector(`[data-puzzle="typo"]`);
  return (i && t.push(ci(i)), () => t.forEach((e) => e()));
}
var ui = null;
function di(e) {
  ui = e;
}
function fi(e, t) {
  let n = e.querySelector(`[data-spike]`),
    r = n?.querySelector(`[data-spike-read]`),
    i = r?.querySelector(`[data-spike-link]`),
    a = r?.querySelector(`[data-spike-page]`);
  if (!n || !r || !i || !a) return null;
  let o = [...t.querySelectorAll(`[data-spiked]`)].flatMap((e) => {
      let t = e.querySelector(`.basket__hed a`);
      return t
        ? [
            {
              hed: t.textContent?.trim() ?? ``,
              page: e.dataset.page ?? ``,
              href: t.getAttribute(`href`) ?? `/`,
            },
          ]
        : [];
    }),
    s = ui;
  ((ui = null),
    o.push({
      hed: s ? `Read it again from the top` : `Go to the front page`,
      page: ``,
      href: `/`,
      lost: !0,
    }),
    n.style.setProperty(
      `--stage-top`,
      `${Math.round(n.getBoundingClientRect().top + window.scrollY)}px`,
    ),
    n.setAttribute(`data-live`, ``));
  let c = n.getBoundingClientRect(),
    l = Mr({
      stage: n,
      pages: o,
      arriving: s
        ? {
            print: s.print,
            box: {
              left: s.box.left - c.left,
              top: s.box.top - c.top,
              width: s.box.width,
              height: s.box.height,
            },
          }
        : void 0,
      onRead(e) {
        (n.toggleAttribute(`data-reading`, e !== null),
          (r.hidden = e === null),
          e &&
            ((a.textContent = e.lost
              ? s
                ? `The last copy`
                : `Not in this edition`
              : `Page ${e.page}`),
            (i.textContent = e.hed),
            i.setAttribute(`href`, e.href)));
      },
      onFollow: () => i.click(),
    });
  if (!l)
    return (
      n.removeAttribute(`data-live`),
      n.style.removeProperty(`--stage-top`),
      null
    );
  t.setAttribute(`data-scene`, ``);
  let u = (e) => {
    let t = e.target.closest(`[data-spike-go], [data-spike-back]`);
    t && (t.hasAttribute(`data-spike-go`) ? i.click() : l.putBack());
  };
  return (
    r.addEventListener(`click`, u),
    () => {
      (r.removeEventListener(`click`, u),
        l.destroy(),
        (r.hidden = !0),
        n.removeAttribute(`data-live`),
        n.style.removeProperty(`--stage-top`),
        n.removeAttribute(`data-reading`),
        t.removeAttribute(`data-scene`));
    }
  );
}
function pi(e = document) {
  let t = e.querySelector(`[data-basket]`);
  if (!t || !J()) return () => {};
  let n = fi(e, t);
  if (n) return n;
  let r = new Set(),
    i = [...t.querySelectorAll(`[data-spiked]`)].map((e) => {
      let t = e.querySelector(`canvas[data-halftone="spiked"]`);
      return {
        item: e,
        canvas: t,
        button: e.querySelector(`.basket__ball`),
        seed: Number(t?.dataset.seed) || 1,
        flat: 0,
        to: 0,
        frame: 0,
      };
    }),
    a = (e) =>
      e.canvas &&
      Dt(e.canvas, { turn: 0, open: e.flat, tilt: 0, seed: e.seed });
  (t.setAttribute(`data-live`, ``),
    i.forEach((e) => {
      (e.button?.setAttribute(`aria-expanded`, `false`), a(e));
    }));
  let o = (e) => {
      if (e.frame) return;
      let t = performance.now(),
        n = (i) => {
          (r.delete(e.frame), (e.frame = 0));
          let o = Math.min(50, i - t);
          t = i;
          let s = e.to > e.flat ? o / 820 : o / 420;
          ((e.flat =
            e.to > e.flat
              ? Math.min(e.to, e.flat + s)
              : Math.max(e.to, e.flat - s)),
            a(e),
            e.item.toggleAttribute(`data-flat`, e.flat > 0.86),
            e.flat !== e.to &&
              ((e.frame = requestAnimationFrame(n)), r.add(e.frame)));
        };
      ((e.frame = requestAnimationFrame(n)), r.add(e.frame));
    },
    s = (e) => {
      let t = e.target.closest(`.basket__ball`),
        n = i.find((e) => e.button === t);
      n &&
        ((n.to = n.to > 0.5 ? 0 : 1),
        n.button?.setAttribute(`aria-expanded`, String(n.to > 0.5)),
        o(n));
    };
  return (
    t.addEventListener(`click`, s),
    () => {
      (r.forEach((e) => cancelAnimationFrame(e)),
        t.removeEventListener(`click`, s),
        t.removeAttribute(`data-live`));
    }
  );
}
var mi = Math.PI * 0.985,
  hi = 0.03,
  gi = 380,
  _i = 520,
  vi = `/the-last-copy/`;
function yi(e = document, t) {
  let n = e.querySelector(`[data-lastcopy]`),
    r = n?.closest(`[data-taxi-view]`);
  if (!n || !r) return () => {};
  let i = document.documentElement,
    a = n.querySelector(`[data-endroll-panel]`);
  a && (a.inert = !0);
  let o = !0,
    s = null,
    c = 0,
    l = !1,
    u = 0,
    d = 0,
    f = !1,
    p = !1,
    m = null,
    h = 1,
    _ = null,
    v = 0,
    y = -1,
    b = () => window.scrollY >= i.scrollHeight - window.innerHeight - 2,
    x = () => {
      let e = B(!1, n.offsetHeight);
      return e
        ? (e.canvas.classList.add(`endroll__press`),
          (h = e.plateScale(1)),
          (m = E(
            [r],
            e.width,
            e.height,
            e.gap,
            h,
            n.getBoundingClientRect().top,
          ).canvas),
          e.mount(m, 1),
          e)
        : null;
    },
    S = (e) => {
      s &&
        e !== l &&
        ((l = e), e ? document.body.append(s.canvas) : s.canvas.remove());
    },
    C = (e) => {
      if (((c = 0), !o || p)) return;
      let t = Math.min(0.05, v ? (e - v) / 1e3 : 1 / 60);
      v = e;
      let r = window.scrollY !== y;
      y = window.scrollY;
      let l =
          i.hasAttribute(`data-turning`) ||
          i.hasAttribute(`data-press`) ||
          document.querySelector(
            `.pressview, canvas.press:not(.endroll__press)`,
          ) !== null,
        h = b() && !r && !l && J();
      h ? (d ||= e) : ((d = 0), b() || (f = !1));
      let w = h && !f && e - d > gi ? 1 : 0;
      if ((w && !s && (s = x()), !s)) {
        ((v = 0), b() && !f && (c = requestAnimationFrame(C)));
        return;
      }
      ((u += (w - u) * (1 - (w ? 0.06 : 0.004) ** t)),
        Math.abs(w - u) < 0.002 && (u = w));
      let T = u > 0.86;
      if (
        (i.toggleAttribute(`data-endroll-folded`, T),
        a && (a.inert = !T),
        u === 0)
      ) {
        (S(!1),
          s.destroy(),
          (s = null),
          g(m),
          (m = null),
          (v = 0),
          b() && !f && (c = requestAnimationFrame(C)));
        return;
      }
      let { width: E, height: D, facing: O } = s,
        k = 1 - Math.min(1, E / D),
        A = X(u / 0.3),
        j = X((u - 0.24) / 0.76),
        M = O * (1 + 0.21999999999999997 * X(u / 0.8) + 0.12 * k * j),
        N = (D / 4) * j,
        P = [Math.sin(e * 41e-5) * E * 0.012 * j, N + D * 0.03 * j, M],
        F = [0, N, 0];
      ((_ = { eye: P, target: F }),
        S(!0),
        (s.canvas.style.top = `${Math.round(n.getBoundingClientRect().top)}px`),
        (s.canvas.style.pointerEvents = u > 0.02 ? `auto` : `none`),
        s.render({
          eye: P,
          target: F,
          roll: 0,
          fov: s.fov,
          offset: 0,
          speed: 0,
          shutter: hi,
          ink: 1,
          flat: 1 - 0.9 * X(u / 0.5),
          light: 1 - 0.55 * j,
          cut: 1 - (1 - A) ** 3,
          fold: mi * j,
          focus: [0, 0, 0],
          aperture: 27 * X(u / 0.5),
          time: e,
        }),
        (c = requestAnimationFrame(C)));
    },
    w = () => {
      !c && o && (c = requestAnimationFrame(C));
    },
    T = (e) => {
      let t = e.target;
      t.closest(`[data-endroll-open]`)
        ? ((f = !0), w())
        : t.closest(`[data-endroll-throw]`) && !p && D();
    },
    D = async () => {
      if (!s || !m || !_ || !t || u < 0.86) {
        location.href = vi;
        return;
      }
      ((p = !0),
        cancelAnimationFrame(c),
        i.removeAttribute(`data-endroll-folded`),
        a && (a.inert = !0));
      let e = s,
        { width: n, height: r } = e,
        o = I(e, { ..._, roll: 0, fov: e.fov }),
        l = (e, t) => {
          let i = o[3] * e + o[7] * t + o[15];
          return {
            x: ((o[0] * e + o[4] * t + o[12]) / i / 2 + 0.5) * n,
            y: (0.5 - (o[1] * e + o[5] * t + o[13]) / i / 2) * r,
          };
        },
        d = l(-n / 2, r / 2),
        f = l(n / 2, 0),
        v = e.canvas.getBoundingClientRect(),
        y = document.createElement(`canvas`);
      ((y.width = m.width),
        (y.height = Math.round((r / 2) * h)),
        y.getContext(`2d`).drawImage(m, 0, 0),
        di({
          print: y,
          box: {
            left: v.left + d.x,
            top: v.top + d.y,
            width: f.x - d.x,
            height: f.y - d.y,
          },
        }),
        (await t(vi))
          ? (await new Promise((e) =>
              requestAnimationFrame(() => requestAnimationFrame(() => e())),
            ),
            (e.canvas.style.pointerEvents = `none`),
            await e.canvas
              .animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: _i,
                easing: `cubic-bezier(0.4, 0, 0.6, 1)`,
                fill: `forwards`,
              })
              .finished.catch(() => {}),
            e.destroy(),
            g(m),
            (m = null))
          : (location.href = vi));
    },
    O = window.innerWidth,
    k = () => {
      (window.innerWidth === O ||
        ((O = window.innerWidth),
        cancelAnimationFrame(c),
        (c = 0),
        S(!1),
        s?.destroy(),
        (s = null),
        g(m),
        (m = null),
        (u = 0),
        (d = 0),
        (v = 0),
        i.removeAttribute(`data-endroll-folded`),
        a && (a.inert = !0)),
        w());
    };
  return (
    window.addEventListener(`scroll`, w, { passive: !0 }),
    window.addEventListener(`resize`, k),
    a?.addEventListener(`click`, T),
    w(),
    () => {
      ((o = !1),
        cancelAnimationFrame(c),
        window.removeEventListener(`scroll`, w),
        window.removeEventListener(`resize`, k),
        a?.removeEventListener(`click`, T),
        i.removeAttribute(`data-endroll-folded`),
        p || (S(!1), s?.destroy(), g(m)));
    }
  );
}
var bi = window.ViewTimeline,
  xi = 86,
  Si = 10,
  Ci = 760,
  wi = { top: 0.84, bottom: 0.9 },
  Ti = `24 20 16`,
  Ei = `http://www.w3.org/2000/svg`,
  Di = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e));
function Oi(e = document) {
  let t = e.querySelector(`.sheet[data-reels]`),
    n = t?.closest(`[data-taxi-view]`);
  if (!t || !n || !J()) return () => {};
  let r = document.documentElement,
    i = new URLSearchParams(location.search).get(`reels`),
    a = matchMedia(`(pointer: coarse)`).matches,
    o =
      i === `off`
        ? `none`
        : i === `held`
          ? `held`
          : i === `driven`
            ? typeof bi == `function`
              ? `driven`
              : `none`
            : a
              ? `none`
              : `held`;
  if (o === `none`) return () => {};
  let s = o === `driven`,
    c = [],
    l = document.createElement(`div`);
  (l.setAttribute(`aria-hidden`, `true`), (l.hidden = !0), n.after(l));
  let u = !1,
    d = [`top`, `bottom`].map((e) => {
      let t = document.createElement(`div`);
      return (
        (t.className = `reel reel--${e}`),
        t.setAttribute(`aria-hidden`, `true`),
        (t.inert = !0),
        document.body.append(t),
        { side: e, frame: t, strips: [], curled: 0 }
      );
    }),
    f = document.createElementNS(Ei, `svg`);
  (f.setAttribute(`class`, `reel-smear`),
    f.setAttribute(`aria-hidden`, `true`),
    (f.innerHTML = `<filter id="reel-smear" x="0" y="-30%" width="100%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0.001"/></filter>`),
    document.body.append(f));
  let p = f.querySelector(`feGaussianBlur`),
    m = 0,
    h = 0,
    g = 0,
    _ = 0,
    v = !1,
    y = 0,
    b = 0,
    x = window.scrollY,
    S = document.querySelector(`.slug`),
    C = 0,
    w = 0,
    T = 0,
    E = !0,
    D = () => {
      ((h = n.offsetHeight),
        (l.style.height = `${h}px`),
        (m =
          u && !s
            ? l.getBoundingClientRect().top + window.scrollY
            : n.getBoundingClientRect().top + window.scrollY));
    },
    O = (e) => {
      if (e !== u) {
        if (
          (e && D(),
          (u = e),
          (l.hidden = !e || s),
          n.classList.toggle(`held`, e && !s),
          e)
        )
          (D(), N(0));
        else {
          (n.style.removeProperty(`transform`),
            clearTimeout(b),
            (v = !1),
            c.forEach((e) => e.cancel()),
            (c = []));
          for (let e of d)
            (e.frame.replaceChildren(),
              e.frame.removeAttribute(`data-on`),
              e.frame.removeAttribute(`data-fast`),
              (e.strips = []),
              (e.curled = 0));
        }
      }
    },
    k = () => document.querySelector(`[data-leaving], canvas.press`) !== null,
    A = () => {
      if (!E || !u || k()) return;
      let e = n.offsetHeight,
        t = n.offsetWidth;
      if (!e || !t) return;
      D();
      let i = Di((s ? st() : window.innerHeight) * 0.135, 84, 124),
        a = (xi / Si) * (Math.PI / 180);
      g = Math.max(8, Math.round(i * a));
      let o = 0,
        l = 0;
      for (let e = 0; e < Si; e += 1)
        ((o += g * Math.cos((e + 0.5) * a)),
          (l += g * Math.sin((e + 0.5) * a)));
      _ = Math.floor((o * Ci) / (Ci + l));
      let f = document.createElement(`div`);
      ((f.className = `reel__page`), (f.style.width = `${t}px`));
      let p = n.cloneNode(!0);
      (p.removeAttribute(`data-taxi-view`),
        p.removeAttribute(`style`),
        p.classList.remove(`held`),
        p.classList.add(`reel__body`));
      let m = n.querySelector(`:scope > .cutline`);
      (m &&
        getComputedStyle(m).display === `none` &&
        p.querySelector(`:scope > .cutline`)?.remove(),
        f.append(p),
        f.querySelectorAll(`[id]`).forEach((e) => e.removeAttribute(`id`)),
        f
          .querySelectorAll(`[data-rule], [data-apart], [data-slipping]`)
          .forEach((e) => {
            (e.removeAttribute(`data-rule`),
              e.removeAttribute(`data-apart`),
              e.style.removeProperty(`--off`),
              e.removeAttribute(`data-slipping`),
              e.style.removeProperty(`--slip`));
          }),
        r.dispatchEvent(new CustomEvent(`fold:plating`, { detail: n })));
      let h = [...n.querySelectorAll(`canvas`)];
      (f.querySelectorAll(`canvas`).forEach((e, t) => {
        let n = document.createElement(`img`);
        ((n.alt = ``), (n.className = `reel__picture`));
        try {
          let e = h[t],
            r = document.createElement(`canvas`);
          ((r.width = Math.max(1, Math.round(e.width / 2))),
            (r.height = Math.max(1, Math.round(e.height / 2))),
            r.getContext(`2d`).drawImage(e, 0, 0, r.width, r.height),
            (n.src = r.toDataURL()),
            (r.width = 0),
            (r.height = 0));
        } catch {}
        e.replaceWith(n);
      }),
        c.forEach((e) => e.cancel()),
        (c = []));
      let y = s && bi ? new bi({ subject: n, axis: `block` }) : null,
        b = n.getBoundingClientRect().height;
      for (let e of d) {
        let t = e.side === `top`;
        (e.frame.replaceChildren(),
          (e.frame.style.height = `${_}px`),
          (e.strips = []));
        for (let n = 0; n < Si; n += 1) {
          let r = document.createElement(`div`);
          ((r.className = `reel__strip`), (r.style.height = `${g}px`));
          let i = document.createElement(`div`);
          i.className = `reel__pane`;
          let o = f.cloneNode(!0);
          i.append(o);
          let s = document.createElement(`div`);
          s.className = `reel__shade`;
          let l = (t) => (wi[e.side] * (1 - Math.cos(t)) ** 0.62).toFixed(3);
          ((s.style.background = `linear-gradient(to ${t ? `top` : `bottom`}, rgb(${Ti} / ${l(n * a)}), rgb(${Ti} / ${l((n + 1) * a)}))`),
            i.append(s),
            r.append(i),
            e.frame.append(r));
          let u = { facet: r, pane: i, over: 1, shade: s, page: o, index: n };
          if (((i.style.inset = `-1px 0`), e.strips.push(u), !y)) continue;
          ((u.over = M((n + 0.5) * a)), (i.style.inset = `${-u.over}px 0`));
          let d = t ? 0 : parseFloat(getComputedStyle(e.frame).bottom) || 0,
            p = t ? (n + 1) * g - _ + u.over : d + _ - n * g + u.over,
            m = t ? `exit-crossing` : `entry-crossing`,
            h = o.animate(
              [
                { transform: `translate3d(0, ${p.toFixed(2)}px, 0)` },
                { transform: `translate3d(0, ${(p - b).toFixed(2)}px, 0)` },
              ],
              {
                timeline: y,
                fill: `both`,
                easing: `linear`,
                rangeStart: `${m} 0%`,
                rangeEnd: `${m} 100%`,
              },
            );
          c.push(h);
        }
      }
      let S = c[0]?.rangeStart;
      s && (!y || !S || typeof S == `string` || !S.rangeName)
        ? ((s = !1), O(!1), (E = !1))
        : ((v = !0),
          (x = window.scrollY),
          d.forEach((e) => j(e, e.curled)),
          P());
    },
    j = (e, t) => {
      e.curled = t;
      let n = (xi / Si) * (Math.PI / 180) * t,
        r = e.side === `top` ? 1 : -1,
        i = 0,
        a = 0;
      for (let o of e.strips) {
        let { facet: e, shade: c, index: l } = o,
          u = (l + 0.5) * n,
          d = M(u);
        (!s &&
          d !== o.over &&
          ((o.over = d), (o.pane.style.inset = `${-d}px 0`)),
          (e.style.transform = `perspective(${Ci}px) translate3d(0, ${(-r * i).toFixed(3)}px, ${(-a).toFixed(3)}px) rotateX(${(r * u).toFixed(5)}rad)`),
          (c.style.opacity = t.toFixed(3)),
          (i += g * Math.cos(u)),
          (a += g * Math.sin(u)));
      }
      e.frame.toggleAttribute(`data-on`, t > 0);
    },
    M = (e) =>
      Math.min(6, Math.max(1, Math.ceil(0.9 / Math.max(0.05, Math.cos(e))))),
    N = (e = 180) => {
      (clearTimeout(b), (b = window.setTimeout(A, e)));
    },
    P = () => {
      if (!E) return;
      let e = Di(
        window.scrollY,
        0,
        Math.max(0, r.scrollHeight - window.innerHeight),
      );
      u || D();
      let t = window.innerHeight * 1.5;
      if (
        (O(m - e < window.innerHeight + t && m + h - e > -t),
        !u || (s || (n.style.transform = `translate3d(0, ${m - e}px, 0)`), !v))
      )
        return;
      let i = Si * g - _ + 24,
        a = window.innerHeight - (S?.offsetHeight ?? 0);
      for (let t of d) {
        let n = t.side === `top`,
          r = n ? e - m : m + h - e - a,
          o = n ? m + h - e - _ : a - _ - (m - e),
          c = Math.min(Di((r - i) / 220), Di((o - 24) / 220)),
          l = c * c * (3 - 2 * c);
        if (
          (l !== t.curled &&
            (l === 0 || l === 1 || Math.abs(l - t.curled) > 5e-4) &&
            j(t, l),
          l === 0 || s)
        )
          continue;
        let u = t.side === `top` ? _ : t.frame.getBoundingClientRect().top;
        for (let { page: n, index: r, over: i } of t.strips) {
          let a = t.side === `top` ? u - (r + 1) * g : u + r * g;
          n.style.transform = `translate3d(0, ${m - e - a + i}px, 0)`;
        }
      }
    },
    F = () => {
      y = 0;
      let e = window.scrollY;
      if (((C += (e - x - C) * 0.5), (x = e), P(), s)) {
        (--T, T > 0 && I());
        return;
      }
      let t = Math.abs(C) > 5 ? Math.min(7, (Math.abs(C) - 5) * 0.22) : 0;
      ((Math.abs(t - w) > 0.2 || (t === 0 && w !== 0)) &&
        ((w = t),
        p.setAttribute(`stdDeviation`, `0 ${Math.max(0.001, w).toFixed(2)}`),
        d.forEach((e) => e.frame.toggleAttribute(`data-fast`, w > 0))),
        Math.abs(C) > 0.3 ? (T = 45) : --T,
        T > 0 && I());
    },
    I = () => {
      y ||= requestAnimationFrame(F);
    },
    L = () => {
      (P(), (T = 45), I());
    },
    R = ``,
    z = new ResizeObserver(() => {
      let e = `${n.offsetWidth}x${n.offsetHeight}`;
      if (e === R) return;
      let t = R === ``;
      ((R = e),
        requestAnimationFrame(() => {
          E && (D(), P());
        }),
        t || N());
    });
  z.observe(n);
  let B = k(),
    V = new MutationObserver(() => {
      (D(), P());
      let e = k();
      (B && !e && N(0), (B = e));
    });
  (n.parentElement && V.observe(n.parentElement, { childList: !0 }),
    V.observe(document.body, { childList: !0 }));
  let H = () => N(320),
    U = window.innerWidth,
    W = () => {
      (P(), window.innerWidth !== U && ((U = window.innerWidth), N(200)));
    },
    ee = (e) => {
      ((x += e.detail), D(), P());
    },
    G = (e) => {
      let t = e.detail;
      for (let e of d)
        (e.frame.toggleAttribute(`data-slipping`, t !== null),
          t === null
            ? e.frame.style.removeProperty(`--slip`)
            : e.frame.style.setProperty(`--slip`, t.toFixed(2)));
    };
  return (
    r.addEventListener(`fold:slip`, G),
    r.addEventListener(`fold:shift`, ee),
    r.addEventListener(`fold:proof`, H),
    document.fonts.ready.then(() => N(140)),
    window.addEventListener(`scroll`, L, { passive: !0 }),
    window.addEventListener(`resize`, W),
    window.visualViewport?.addEventListener(`resize`, L),
    window.visualViewport?.addEventListener(`scroll`, L),
    D(),
    P(),
    () => {
      ((E = !1),
        clearTimeout(b),
        cancelAnimationFrame(y),
        c.forEach((e) => e.cancel()),
        z.disconnect(),
        V.disconnect(),
        r.removeEventListener(`fold:proof`, H),
        r.removeEventListener(`fold:shift`, ee),
        r.removeEventListener(`fold:slip`, G),
        window.removeEventListener(`scroll`, L),
        window.removeEventListener(`resize`, W),
        window.visualViewport?.removeEventListener(`resize`, L),
        window.visualViewport?.removeEventListener(`scroll`, L),
        d.forEach((e) => e.frame.remove()),
        f.remove(),
        n.classList.remove(`held`),
        n.style.removeProperty(`transform`),
        l.remove());
    }
  );
}
var ki = 0.4,
  Ai = 250,
  ji = (e) => (e.endsWith(`/`) ? e : `${e}/`),
  Mi = 5200;
function Ni(e, t, n) {
  let r = document.documentElement,
    i = [];
  try {
    i = JSON.parse(document.getElementById(`roll-pages`)?.textContent ?? `[]`);
  } catch {}
  let a = e.querySelector(`:scope > [data-taxi-view]`),
    o = i.indexOf(ji(location.pathname));
  if (!a || o < 0) return null;
  let s = new Map(),
    c = !1,
    l = !1,
    u = new AbortController(),
    d = o,
    f = o,
    p = o,
    m = new ResizeObserver((e) => {
      let n = 0;
      for (let t of e) {
        let e = [...s].find(([, e]) => e.view === t.target)?.[0];
        if (e === void 0) continue;
        let r = s.get(e),
          i = r.view.offsetHeight;
        (e < p && (n += i - r.height), (r.height = i));
      }
      (n !== 0 && !c && t.shift(n), t.resized(), A());
    }),
    h = (e, t, n, r = () => {}) => {
      (s.set(e, {
        path: i[e],
        view: t,
        title: n,
        height: t.offsetHeight,
        leave: r,
      }),
        m.observe(t));
    };
  h(o, a, document.title, n);
  let g = new Map(),
    _ = (e) => {
      let t = g.get(e);
      return !t && !i[e]
        ? Promise.resolve(null)
        : (t ||
            ((t = fetch(i[e], { credentials: `same-origin` })
              .then((e) => (e.ok ? e.text() : null))
              .then((e) => {
                if (!e) return null;
                let t = new DOMParser().parseFromString(e, `text/html`),
                  n = t.querySelector(`[data-taxi-view]`);
                return n
                  ? { view: document.importNode(n, !0), title: t.title }
                  : null;
              })
              .catch(() => null)),
            g.set(e, t),
            t.then((t) => t === null && g.delete(e))),
          t);
    },
    v = Promise.resolve(!0),
    y = (n) => (
      (v = v.then(async () => {
        for (; f < n;) {
          let n = await _(f + 1);
          if (!n || l) return !1;
          (e.append(n.view),
            (f += 1),
            h(f, n.view, n.title),
            (s.get(f).leave = t.enter(n.view)),
            t.resized());
        }
        return !0;
      })),
      v
    ),
    b = (e) => e.querySelector(`:scope > .press-margin`) ?? e,
    x = (e) => e.querySelector(`:scope > [data-pressrun]`),
    S = async () => {
      if (d === 0) return;
      let n = await Promise.all(Array.from({ length: d }, (e, t) => _(t)));
      if (n.some((e) => e === null) || (await document.fonts.ready, l)) return;
      let r = s.get(d).view,
        i = r.querySelector(`:scope > .cutline`),
        a = () => (i?.offsetHeight ?? 0) + (x(r)?.offsetHeight ?? 0),
        o = a(),
        c = document.createElement(`div`);
      e.insertBefore(c, r);
      let u = c.getBoundingClientRect().top;
      (n.forEach((t, n) => {
        (e.insertBefore(t.view, c), h(n, t.view, t.title));
      }),
        (d = 0),
        n.forEach((e, n) => (s.get(n).leave = t.enter(e.view))));
      let f = c.getBoundingClientRect().top - u + a() - o;
      (c.remove(),
        s.forEach((e) => (e.height = e.view.offsetHeight)),
        t.shift(f),
        t.resized());
    },
    C = (e, t) => {
      let n = s.get(e);
      if (!n) return;
      let i = e !== p;
      if (((p = e), (document.title = n.title), Pe(n.view), t && i))
        try {
          history.replaceState(history.state, ``, n.path);
        } catch {}
      i && r.dispatchEvent(new CustomEvent(`fold:page`, { detail: n.view }));
    },
    w = () => {
      let e = window.innerHeight * ki,
        t = p;
      for (let [n, r] of s) {
        let i = r.view.getBoundingClientRect(),
          a = x(r.view);
        (a && a.offsetHeight > 0 ? a.getBoundingClientRect().bottom : i.top) <=
          e &&
          i.bottom > e &&
          (t = n);
      }
      return t;
    },
    T = !1,
    E = 0,
    D = () =>
      r.hasAttribute(`data-press`) ||
      document.querySelector(`canvas.press`) !== null,
    O = async () => {
      if (T || l || f >= i.length - 1) return;
      let e =
          s.get(f).view.getBoundingClientRect().bottom <
          window.innerHeight * 2.5,
        t = performance.now() - E > Ai && !D();
      (e || (t && f < p + 1)) && ((T = !0), await y(f + 1), (T = !1), A());
    },
    k = 0,
    A = () => {
      k ||= requestAnimationFrame(() => ((k = 0), void O()));
    },
    j = 0,
    M = () => {
      ((j = 0), c || l || (C(w(), !0), O()));
    };
  window.addEventListener(
    `scroll`,
    () => {
      ((E = performance.now()), (j ||= requestAnimationFrame(M)));
    },
    { passive: !0, signal: u.signal },
  );
  let N = window.setInterval(() => void O(), 400),
    P = (e, t = ``) => {
      let n = s.get(e).view,
        r = b(n),
        i = r;
      if (t.length > 1) {
        let e = document.getElementById(decodeURIComponent(t.slice(1)));
        e && n.contains(e) && (i = e);
      }
      return i === r && e === d
        ? 0
        : Math.max(
            0,
            Math.round(i.getBoundingClientRect().top + window.scrollY),
          );
    },
    F = (e, n, r = 1200) => {
      let i = performance.now() + r,
        a = !1,
        o = () => {
          a = !0;
        },
        s = [`touchstart`, `wheel`, `keydown`, `pointerdown`];
      s.forEach((e) =>
        window.addEventListener(e, o, { once: !0, passive: !0 }),
      );
      let c = () => {
        if (a || performance.now() > i) {
          s.forEach((e) => window.removeEventListener(e, o));
          return;
        }
        let r = P(e, n);
        (Math.abs(window.scrollY - r) > 1 && t.scrollTo(r),
          requestAnimationFrame(c));
      };
      requestAnimationFrame(c);
    },
    I = (e, n, a) => {
      (t.resized(),
        t.scrollTo(P(e, n)),
        a && history.pushState(null, ``, i[e] + n),
        C(e, !1),
        r.dispatchEvent(new CustomEvent(`fold:landed`)),
        F(e, n));
    },
    L = async (t, n, a, o) => {
      if (c || l) return;
      ((c = !0), r.setAttribute(`data-turning`, ``));
      let s = window.scrollY,
        u = o ? je(e) : null;
      try {
        if ((t < d && (await z), t < d || !(await y(t)))) {
          location.href = i[t] + n;
          return;
        }
        (I(t, n, a), await u?.to(window.scrollY >= s));
      } finally {
        (r.removeAttribute(`data-turning`), (c = !1), A());
      }
    };
  (document.addEventListener(
    `click`,
    (e) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      let t = e.target?.closest(`a[href]`);
      if (
        !t ||
        t.target ||
        t.hasAttribute(`download`) ||
        t.hasAttribute(`data-taxi-ignore`) ||
        t.getAttribute(`href`)?.startsWith(`#`)
      )
        return;
      let n = new URL(t.href, location.href);
      if (l || n.origin !== location.origin || n.search) return;
      let r = i.indexOf(ji(n.pathname));
      if (r < 0) return;
      let a = s.has(r) ? x(s.get(r).view) : null;
      (r === p + 1 ||
        (r === p && a !== null && a.getBoundingClientRect().bottom > 2)) &&
      n.hash.length <= 1 &&
      a &&
      a.offsetHeight > 0
        ? (e.preventDefault(), R(r))
        : (r === p && n.hash.length > 1) ||
          (e.preventDefault(),
          (r === p && s.has(r) && Math.abs(window.scrollY - P(r)) < 4) ||
            L(r, n.hash, !0, !0));
    },
    { signal: u.signal },
  ),
    window.addEventListener(
      `popstate`,
      () => {
        let e = i.indexOf(ji(location.pathname));
        l ||
          (e < 0
            ? location.reload()
            : (e === p && location.hash.length <= 1) ||
              L(e, location.hash, !1, e !== p));
      },
      { signal: u.signal },
    ));
  let R = async (e) => {
      if (!(c || l)) {
        c = !0;
        try {
          let n = (x(s.get(e).view)?.offsetHeight ?? 0) + window.innerHeight;
          (await t.glide(P(e), Math.round((Mi * n) / (window.innerHeight * 4))),
            ji(location.pathname) !== i[e] && history.pushState(null, ``, i[e]),
            C(e, !1));
        } finally {
          c = !1;
        }
      }
    },
    z = S().then(() => {
      (C(w(), !1), A());
    });
  return (
    window.setTimeout(() => f < i.length - 1 && void _(f + 1), 1200),
    A(),
    {
      go: (e, t = ``) => {
        let n = i.indexOf(ji(e));
        return n < 0 ? Promise.resolve() : L(n, t, !0, !0);
      },
      jump: (e) => {
        let t = i.indexOf(ji(e));
        return t < 0 ? Promise.resolve() : L(t, ``, !0, !1);
      },
      current: () => s.get(p).view,
      live: () => !l,
      destroy() {
        ((l = !0),
          u.abort(),
          clearInterval(N),
          cancelAnimationFrame(j),
          m.disconnect());
      },
    }
  );
}
var Pi = 0.64,
  Fi = 0.9,
  Ii = `.banner, .hed-1, .hed-2, .hed-3, .bill`,
  Li = `[data-arrive]`,
  Ri = `button, form, table, pre, nav, svg, canvas, select, [aria-live], [aria-hidden="true"], .visually-hidden, .turns, .crossword, .markup__sheet, .markup__tools, .markup__source, .cut__sheet, .cut__board, .leading__forme, [data-leads], [data-obey-live], .pieces, .mini, .marks`,
  zi = `.halftone`,
  Bi = [`--cyan`, `--magenta`, `--yellow`, `--ink`],
  Vi = 24,
  Hi = 64,
  Ui = 540,
  Wi = `.banner, .hed-1, .hed-2, .hed-3, .folio__name, .bill, .halftone canvas`;
function Gi(e = document) {
  let t = e.querySelector(`.sheet`);
  if (!t || !J()) return () => {};
  let n = document.documentElement,
    r = t.hasAttribute(`data-reels`),
    i = new Map(),
    a = new Set(),
    o = 0,
    s = U(`--cyan`) || `#2295b7`,
    c = U(`--magenta`) || `#c45f86`,
    l = (e) => {
      (e.removeAttribute(`data-apart`), e.style.removeProperty(`--off`));
    },
    u = (e) => {
      (i.delete(e),
        e.removeAttribute(`data-rule`),
        e.removeAttribute(`data-unprinted`),
        l(e));
    },
    d = () => {
      let e = new Set(),
        n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
      for (; n.nextNode();) {
        let r = n.currentNode;
        if (!/\S\S/.test(r.data)) continue;
        let i = r.parentElement;
        for (
          ;
          i && i !== t && getComputedStyle(i).display.startsWith(`inline`);
        )
          i = i.parentElement;
        i &&
          i !== t &&
          !e.has(i) &&
          (/flex|grid/.test(getComputedStyle(i).display) ||
            !i.closest(`.band`) ||
            i.closest(Ri) ||
            i.closest(Ii) ||
            e.add(i));
      }
      return [...e].filter(
        (t) => ![...e].some((e) => e !== t && e.contains(t)),
      );
    },
    f = t.closest(`[data-taxi-view]`),
    p = (e) => e.getBoundingClientRect().top;
  if (!r) {
    let e = window.innerHeight * 0.98,
      n = (n, r) =>
        t.querySelectorAll(n).forEach((t) => {
          p(t) < e ||
            (r === `rule` && t.setAttribute(`data-rule`, ``),
            (r === `hed` || r === `text` || r === `object`) &&
              t.setAttribute(`data-unprinted`, ``),
            i.set(t, r));
        });
    (n(`:scope > hr`, `rule`),
      n(`.band :is(${Ii})`, `hed`),
      d().forEach((t) => {
        p(t) < e || (t.setAttribute(`data-unprinted`, ``), i.set(t, `text`));
      }),
      n(`.band ${zi}`, `picture`),
      n(`.band ${Li}`, `object`));
  }
  let m = (e) => {
      e.setAttribute(`data-arriving`, ``);
      let t = window.setTimeout(() => {
        (a.delete(t), e.removeAttribute(`data-arriving`));
      }, 1300);
      a.add(t);
    },
    h = (e) => {
      let t = getComputedStyle(e).color,
        n = Math.max(2, parseFloat(getComputedStyle(e).fontSize) * 0.075),
        r = (e, t) =>
          `${(-n * t).toFixed(2)}px ${(-n * 0.5 * t).toFixed(2)}px 0 ${s}, ${(n * t).toFixed(2)}px ${(n * 0.5 * t).toFixed(2)}px 0 ${e}`;
      e.animate(
        [
          {
            color: `transparent`,
            textShadow: r(`transparent`, 1),
            easing: `steps(1, end)`,
          },
          {
            offset: 0.24,
            color: `transparent`,
            textShadow: r(c, 1),
            easing: `steps(1, end)`,
          },
          {
            offset: 0.48,
            color: t,
            textShadow: r(c, 1),
            easing: `cubic-bezier(0.2, 0.9, 0.25, 1)`,
          },
          { color: t, textShadow: r(c, 0) },
        ],
        { duration: 680 },
      );
    },
    g = (e) => {
      (e.removeAttribute(`data-inking`),
        e.querySelectorAll(`.inking`).forEach((e) => {
          (e.removeAttribute(`class`), e.removeAttribute(`style`));
        }));
    },
    _ = (e) => {
      let t = (e, t) => {
        let n = [],
          r = document.createDocumentFragment();
        for (let i of e.data.split(t)) {
          if (!i) continue;
          if (/^\s+$/.test(i)) {
            r.append(i);
            continue;
          }
          let e = document.createElement(`span`);
          ((e.className = `inking`),
            (e.textContent = i),
            r.append(e),
            n.push(e));
        }
        return (e.replaceWith(r), n);
      };
      (e.querySelectorAll(`span`).forEach((e) => {
        [...e.attributes].every((e) => e.name === `style` && !e.value.trim()) &&
          e.replaceWith(...e.childNodes);
      }),
        e.normalize());
      let n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
        r = [];
      for (; n.nextNode();) r.push(n.currentNode);
      let i = [];
      for (let e of r)
        e.data.trim() &&
          !e.parentElement?.closest(`[data-obey='caret']:not([data-obeyed])`) &&
          i.push(...t(e, /(\s+)/));
      if (
        ((i = i.flatMap((e) => {
          if (e.getClientRects().length < 2 || !(e.firstChild instanceof Text))
            return [e];
          let n = t(e.firstChild, /([^-]*-)/);
          return (e.replaceWith(...e.childNodes), n);
        })),
        i.length === 0)
      )
        return;
      let s = parseFloat(getComputedStyle(e).lineHeight) || 22,
        c = -1 / 0,
        l = -1,
        u = 0,
        d = i.map((e) => {
          let t = e.getBoundingClientRect(),
            n = (t.top + t.bottom) / 2;
          return (
            Math.abs(n - c) > s * 0.6 ? ((l += 1), (u = 0), (c = n)) : (u += 1),
            l * Hi + u * Vi
          );
        }),
        f = performance.now(),
        p = Math.min(420, Math.max(0, o - f));
      ((o = f + p + Math.max(0, l - 1) * Hi),
        i.forEach((e, t) => {
          (e.style.setProperty(`--at`, `${Math.round(p + d[t])}ms`),
            e.style.setProperty(`--plate`, `var(${Bi[t % Bi.length]})`));
        }),
        e.setAttribute(`data-inking`, ``));
      let m = window.setTimeout(
        () => {
          (a.delete(m), e.isConnected && e.hasAttribute(`data-inking`) && g(e));
        },
        p + Math.max(...d) + Ui + 80,
      );
      a.add(m);
    },
    v = t.querySelector(`:scope > .fold`),
    y = (e) =>
      v !== null &&
      (v.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
    b = new MutationObserver(() => {
      if (t.hasAttribute(`data-folded`)) return;
      let e = window.innerHeight;
      [...i.keys()].forEach((t) => t.getBoundingClientRect().top < e && u(t));
    });
  b.observe(t, { attributes: !0, attributeFilter: [`data-folded`] });
  let x = () => {
    let e = window.innerHeight * 0.98;
    [...i.keys()].forEach((t) => t.getBoundingClientRect().top < e && u(t));
  };
  n.addEventListener(`fold:landed`, x);
  let S = (e) => {
    if (!f || e.detail !== f) return;
    let t = (
        f.querySelector(`:scope > .press-margin`) ?? f
      ).getBoundingClientRect().top,
      n = t + window.innerHeight * 0.98;
    [...i.keys()].forEach((e) => {
      let r = e.getBoundingClientRect().top;
      r >= t - 1 && r < n && u(e);
    });
  };
  n.addEventListener(`fold:firstscreen`, S);
  let C = (e) => {
    let t = e.target.closest(`[data-print-again]`)?.closest(`[data-how]`);
    t &&
      (t.querySelectorAll(Ii).forEach(h),
      t.querySelectorAll(`:scope > p:not(.label):not(.jump)`).forEach((e) => {
        e.hasAttribute(`data-inking`) || (u(e), _(e));
      }));
  };
  t.addEventListener(`click`, C);
  let w = 0,
    T = window.scrollY,
    E = (e) => {
      T += e.detail;
    };
  n.addEventListener(`fold:shift`, E);
  let D = 0,
    O = !1,
    k = [...e.querySelectorAll(Wi)],
    A = new Set(),
    j = new Map(),
    M = (e) => {
      j.delete(e) &&
        (e.removeAttribute(`data-slipping`), e.style.removeProperty(`--slip`));
    },
    N = new IntersectionObserver(
      (e) => {
        for (let t of e) {
          let e = t.target;
          t.isIntersecting ? A.add(e) : (A.delete(e), M(e));
        }
      },
      { rootMargin: `15% 0px` },
    );
  k.forEach((e) => N.observe(e));
  let P = (e) => {
      if (e === null) [...j.keys()].forEach(M);
      else {
        let t = e.toFixed(2);
        for (let e of A)
          j.get(e) !== t &&
            (j.has(e) || e.setAttribute(`data-slipping`, ``),
            j.set(e, t),
            e.style.setProperty(`--slip`, t));
      }
      r && n.dispatchEvent(new CustomEvent(`fold:slip`, { detail: e }));
    },
    F = 0,
    I = () => {
      w = 0;
      let e = window.innerHeight,
        r = window.scrollY,
        a = r - T;
      T = r;
      let o = Math.abs(a) > 0.5;
      ((F += (+!!o - F) * (o ? 0.2 : 0.14)), !o && F < 0.01 && (F = 0));
      let s = n.scrollHeight - e - r,
        c = Math.min(1, Math.max(0, 1 - s / (e * 0.5))),
        d = e * (Pi + 0.38 * c),
        p = e * (Fi + 0.12 * c),
        g = t.hasAttribute(`data-folded`),
        v = f?.getBoundingClientRect(),
        b = !v || (v.bottom > -e && v.top < e * 2);
      for (let [t, n] of b ? i : []) {
        let r = t.getBoundingClientRect().top;
        if (!(r > e)) {
          if (n === `picture`) {
            let n = (r - d) / Math.max(1, e - d);
            if (n <= 0) {
              u(t);
              continue;
            }
            let i = Math.min(1, n) * F;
            i > 0.004
              ? (t.setAttribute(`data-apart`, ``),
                t.style.setProperty(`--off`, i.toFixed(3)))
              : l(t);
          } else
            r > p ||
              (g && y(t)) ||
              (u(t),
              t.getBoundingClientRect().bottom < 0 ||
                (n === `rule`
                  ? t.animate(
                      [{ transform: `scaleX(0)` }, { transform: `scaleX(1)` }],
                      {
                        duration: (W(`--t-slide`) || 320) * 1.4,
                        easing: U(`--ease-slide`) || `ease-out`,
                      },
                    )
                  : n === `hed`
                    ? h(t)
                    : n === `object`
                      ? m(t)
                      : _(t)));
        }
      }
      let x = Math.max(-5, Math.min(5, a * 0.09));
      ((D += (x - D) * 0.22),
        Math.abs(D) > 0.3 ? ((O = !0), P(D)) : O && ((O = !1), P(null)),
        (O || o || F > 0) && (w = requestAnimationFrame(I)));
    },
    L = () => {
      w ||= requestAnimationFrame(I);
    };
  return (
    window.addEventListener(`scroll`, L, { passive: !0 }),
    window.addEventListener(`resize`, L),
    L(),
    () => {
      (cancelAnimationFrame(w),
        a.forEach((e) => clearTimeout(e)),
        window.removeEventListener(`scroll`, L),
        window.removeEventListener(`resize`, L),
        b.disconnect(),
        t.removeEventListener(`click`, C),
        n.removeEventListener(`fold:landed`, x),
        n.removeEventListener(`fold:firstscreen`, S),
        n.removeEventListener(`fold:shift`, E),
        [...i.keys()].forEach(u),
        t
          .querySelectorAll(`[data-arriving]`)
          .forEach((e) => e.removeAttribute(`data-arriving`)),
        t.querySelectorAll(`[data-inking]`).forEach(g),
        N.disconnect(),
        P(null));
    }
  );
}
var Ki = 0.88,
  qi = 0.62,
  Ji = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e));
function Yi(e = document) {
  let t = e instanceof HTMLElement ? e : e.querySelector(`[data-taxi-view]`),
    n = t?.querySelector(`:scope > .cutline`),
    r = n?.querySelector(`.cutline__rule`);
  if (!t || !n || !r || !t.dataset.page?.includes(`Cut and paste`) || !J())
    return () => {};
  let i = document.createElement(`div`);
  ((i.className = `snip`), i.setAttribute(`aria-hidden`, `true`));
  let a = document.createElement(`div`);
  ((a.className = `snip__slit`),
    i.append(a),
    n.append(i),
    n.setAttribute(`data-snip`, ``));
  let o = !0,
    s = null,
    c = !1,
    l = 0,
    u = -1,
    d = () => {
      if (((l = 0), !o || n.offsetHeight === 0)) return;
      let e = r.getBoundingClientRect(),
        t = e.top + e.height / 2,
        d = Ji((window.innerHeight * Ki - t) / (window.innerHeight * 0.54));
      if (d === u) return;
      u = d;
      let f = i.getBoundingClientRect(),
        p = f.width;
      if (d <= 0 || d >= 1) {
        (s?.destroy(),
          (s = null),
          (a.style.width = d >= 1 ? `100%` : `0`),
          (a.style.top = `${t - f.top}px`));
        return;
      }
      if (
        (!s &&
          !c &&
          ((s = Ke(Ji(p * 0.26, 150, 320))),
          s
            ? ((s.canvas.className = `snip__pair`), i.append(s.canvas))
            : (c = !0)),
        !s)
      ) {
        ((a.style.width = `${d * 100}%`), (a.style.top = `${t - f.top}px`));
        return;
      }
      let m = s.long,
        h = -m * 0.75 + d * (p + m * 1.4),
        g = (h / (m * qi)) * Math.PI * 2,
        _ = 0.07 + 0.46 * (0.5 + 0.5 * Math.cos(g));
      (s.draw(_, 0.035 * Math.sin(g) - 0.02),
        (s.canvas.style.transform = `translate3d(${(h - s.screw.x).toFixed(1)}px, ${(t - f.top - s.screw.y).toFixed(1)}px, 0)`),
        (s.canvas.style.visibility = d <= 0 || d >= 1 ? `hidden` : `visible`),
        (a.style.width = `${Ji(h + m * 0.16, 0, p)}px`),
        (a.style.top = `${t - f.top}px`));
    },
    f = () => {
      !l && o && (l = requestAnimationFrame(d));
    },
    p = () => {
      ((u = -1), f());
    };
  (window.addEventListener(`scroll`, f, { passive: !0 }),
    window.addEventListener(`resize`, p));
  let m = new ResizeObserver(p);
  return (
    m.observe(n),
    f(),
    () => {
      ((o = !1),
        cancelAnimationFrame(l),
        window.removeEventListener(`scroll`, f),
        window.removeEventListener(`resize`, p),
        m.disconnect(),
        s?.destroy(),
        i.remove(),
        n.removeAttribute(`data-snip`));
    }
  );
}
function Xi(e = document) {
  if (!J()) return () => {};
  let t = [...e.querySelectorAll(`canvas[data-loop]`)].map((e) => ({
    canvas: e,
    turn: (Number(e.dataset.loop) || 6) * 1e3,
    seen: !1,
    held: !1,
  }));
  if (t.length === 0) return () => {};
  let n = 0,
    r = 0,
    i = 0,
    a = 0,
    o = (e, t) =>
      Dt(e.canvas, { turn: 0, open: (t % e.turn) / e.turn, tilt: 0 }),
    s = (e) => {
      if (((n = 0), !document.hidden && t.some((e) => e.seen))) {
        if (document.documentElement.hasAttribute(`data-turning`)) i ||= e;
        else if ((i && (a += e - i), (i = 0), e - r >= 79.33333333333333)) {
          r = e;
          for (let n of t) n.seen && !n.held && o(n, e - a);
        }
        n = requestAnimationFrame(s);
      }
    },
    c = () => {
      n ||= requestAnimationFrame(s);
    },
    l = new IntersectionObserver((e) => {
      for (let n of e) {
        let e = t.find((e) => e.canvas === n.target);
        e && (e.seen = n.isIntersecting);
      }
      c();
    }),
    u = (e) => {
      if (e.pointerType === `touch`) return;
      let n = t.find((t) => t.canvas === e.currentTarget);
      n && (n.held = e.type === `pointerenter`);
    };
  for (let e of t)
    (o(e, performance.now()),
      l.observe(e.canvas),
      e.canvas.addEventListener(`pointerenter`, u),
      e.canvas.addEventListener(`pointerleave`, u));
  return (
    document.addEventListener(`visibilitychange`, c),
    () => {
      (cancelAnimationFrame(n),
        l.disconnect(),
        document.removeEventListener(`visibilitychange`, c));
      for (let e of t)
        (e.canvas.removeEventListener(`pointerenter`, u),
          e.canvas.removeEventListener(`pointerleave`, u));
    }
  );
}
var Zi = Math.PI * 0.985,
  Qi = ge(26),
  $i = ge(9),
  ea = ge(10),
  ta = 13,
  na = 34,
  ra = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e)),
  ia = (e) => e !== `transparent` && !/,\s*0\)$/.test(e);
function aa(e = document) {
  let t = e.querySelector(`.sheet`),
    n = t?.querySelector(`:scope > .fold`),
    r = t?.closest(`[data-taxi-view]`);
  if (!t || !n || !r || !J()) return () => {};
  let i = document.documentElement,
    a = document.querySelector(`.slug`),
    o = !0,
    s = null,
    c = 0,
    l = 0,
    u = () => window.innerHeight - (a?.offsetHeight ?? 0),
    d = (e) => {
      let t = ra((u() - e) / Math.max(1, u()));
      return t * t * (3 - 2 * t);
    };
  t.toggleAttribute(`data-folded`, d(n.getBoundingClientRect().bottom) < 1);
  let f = null,
    p = 1,
    m = [],
    h = () => {
      if (!s) return;
      let { width: e, height: a, gap: o } = s;
      i.setAttribute(`data-plating`, ``);
      let c = n.getBoundingClientRect().bottom,
        l = getComputedStyle(i).getPropertyValue(`--paper`).trim() || `#eeeae3`;
      p = s.plateScale(1);
      let u = Math.round(a * p),
        d = document.createElement(`canvas`);
      ((d.width = Math.round(e * p)), (d.height = Math.round((a * 2 + o) * p)));
      let h = d.getContext(`2d`);
      ((h.fillStyle = l), h.fillRect(0, 0, d.width, d.height));
      let _ = E([r], e, a, 0, p, c - a);
      (h.drawImage(_.canvas, 0, 0), g(_.canvas));
      let v = [n];
      for (let e = n.nextElementSibling; e; e = e.nextElementSibling) v.push(e);
      let y = E(v, e, a, 0, p, c).canvas;
      (h.drawImage(y, 0, u),
        g(y),
        s.mount(d, 1),
        g(f, ...m.map((e) => e.patch)),
        (f = d),
        (m = []));
      let b = (e, t) => (t ? Math.ceil(e / 4) : Math.floor(e / 4)) * 4;
      for (let e of t.querySelectorAll(`canvas[data-halftone]`)) {
        let n = e.getBoundingClientRect();
        if (n.width <= 0 || n.bottom <= c - a || n.top >= c + a) continue;
        let r = n.top >= c - 1,
          i = r ? u : 0,
          o = n.top - (r ? c : c - a),
          s = ra(b(n.left * p, !1), 0, d.width),
          f = ra(b(i + o * p, !1), b(i, !0), i + u),
          h = ra(b(n.right * p, !0), 0, b(d.width, !1)),
          g = ra(b(i + (o + n.height) * p, !0), 0, b(i + u, !1));
        if (h - s < 4 || g - f < 4) continue;
        let _ = l;
        for (let n = e; n && n !== t; n = n.parentElement) {
          let e = getComputedStyle(n).backgroundColor;
          if (ia(e)) {
            _ = e;
            break;
          }
        }
        let v = document.createElement(`canvas`);
        ((v.width = h - s),
          (v.height = g - f),
          m.push({
            from: e,
            patch: v,
            x: s,
            y: f,
            origin: i,
            left: n.left,
            top: o,
            width: n.width,
            height: n.height,
            down: n.top - (c - a),
            ground: _,
          }));
      }
      i.removeAttribute(`data-plating`);
    },
    _ = (e) => {
      if (s && f)
        for (let t of m) {
          let n = e - s.height + t.down;
          if (n + t.height < 0 || n > window.innerHeight || t.from.width === 0)
            continue;
          let r = t.patch.getContext(`2d`),
            { width: i, height: a } = t.patch;
          (r.setTransform(1, 0, 0, 1, 0, 0),
            r.drawImage(f, t.x, t.y, i, a, 0, 0, i, a),
            r.setTransform(p, 0, 0, p, -t.x, t.origin - t.y),
            (r.fillStyle = t.ground),
            r.fillRect(t.left, t.top, t.width, t.height),
            r.drawImage(t.from, t.left, t.top, t.width, t.height),
            s.patch(t.patch, t.x, t.y));
        }
    },
    v = null,
    y = (e, t) => {
      if (!s || !v) return null;
      let n = v.camera,
        r = (e / s.width) * 2 - 1,
        i = 1 - (t / s.height) * 2,
        a = n[0] - r * n[3],
        o = n[4] - r * n[7],
        c = r * n[15] - n[12],
        l = n[1] - i * n[3],
        u = n[5] - i * n[7],
        d = i * n[15] - n[13],
        f = a * u - o * l;
      if (Math.abs(f) < 1e-9) return null;
      let p = (c * u - o * d) / f,
        m = (a * d - c * l) / f;
      return n[3] * p + n[7] * m + n[15] <= 0 ||
        Math.abs(p) > s.width / 2 ||
        m > s.height ||
        m < -s.height ||
        (m < 0 && v.fold > 0.02)
        ? null
        : { x: p + s.width / 2, y: v.line - m };
    },
    b = !1,
    x = (e) => {
      e !== b &&
        ((b = e), Bt(e && s ? { element: s.canvas, onPage: y } : null));
    },
    S = 0,
    C = 0,
    w = 0,
    T = !1,
    D = null,
    O = 0,
    k = window.scrollY,
    A = (e) => {
      if (!s) return;
      let t = s.canvas;
      if (e) {
        if (D) {
          let e = D;
          ((D = null), e.cancel());
        }
        (T || (document.body.append(t), (O = 40)),
          (t.style.pointerEvents = ``),
          (T = !0),
          x(!0));
        return;
      }
      if (!T || D) return;
      (x(!1), (t.style.pointerEvents = `none`));
      let n = t.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: W(`--t-snap`) || 120,
        easing: `linear`,
        fill: `forwards`,
      });
      ((D = n),
        n.finished.then(
          () => {
            D === n && ((D = null), (T = !1), t.remove(), n.cancel());
          },
          () => {},
        ));
    },
    j = (e, t) => {
      if (!s) return;
      let { width: n, height: r, facing: i } = s,
        a = Math.min(1, n / r),
        o = Math.sin(Math.PI * ra(S)),
        c = X(o / 0.5),
        l = t - r / 2,
        u = i * (1 + (0.16 + 0.12 * a) * o),
        d = Math.sin(e * 42e-5) * ge(0.7) * o,
        f = Qi * o + d,
        p = $i * o,
        m = [
          Math.sin(f) * Math.cos(p) * u,
          l - Math.sin(p) * u,
          Math.cos(f) * Math.cos(p) * u,
        ],
        h = X((ra(S) - 0.07) / 0.68),
        g = [0, l, 0],
        _ = 0.035 * o,
        y = s.fov + ea * o;
      ((v = {
        camera: I(s, { eye: m, target: g, roll: _, fov: y }),
        line: t,
        fold: Zi * (1 - h),
      }),
        s.render({
          eye: m,
          target: g,
          roll: _,
          fov: y,
          offset: 0,
          speed: 0,
          shutter: 0,
          ink: 1,
          flat: 1 - 0.92 * c,
          light: 1 - 0.6 * c,
          cut: 1,
          fold: Zi * (1 - h),
          focus: [0, 0, 0],
          aperture: 24 * c,
          time: e,
        }));
    },
    M = (e) => {
      if (((l = 0), !o)) return;
      let r = n.getBoundingClientRect().bottom,
        i = d(r);
      if (!s || document.querySelector(`.pressview`)) {
        ((S = i),
          (C = 0),
          (w = 0),
          s &&
            T &&
            (D?.cancel(), (D = null), (T = !1), x(!1), s.canvas.remove()),
          t.toggleAttribute(`data-folded`, i < 1));
        return;
      }
      let a = Math.min(0.05, w ? (e - w) / 1e3 : 1 / 60);
      w = e;
      let c = i <= 0 || i >= 1,
        u = c ? na : ta,
        f = S - i,
        p = Math.exp(-u * a),
        h = C + u * f;
      if (
        ((S = i + (f + h * a) * p),
        (C = (C - u * h * a) * p),
        Math.abs(S - i) < 8e-4 && Math.abs(C) < 0.01 && ((S = i), (C = 0)),
        window.scrollY !== k && ((k = window.scrollY), (O = 40)),
        c)
      ) {
        if ((t.toggleAttribute(`data-folded`, i < 1), A(!1), !T)) {
          ((S = i), (C = 0), (w = 0));
          return;
        }
      } else (A(!0), t.setAttribute(`data-folded`, ``));
      (T && !D && Ut(),
        m.some((e) => Vt(e.from)) && (O = Math.max(O, 2)),
        O > 0 && (--O, _(r)),
        j(e, r),
        (l = requestAnimationFrame(M)));
    },
    N = () => {
      o && !l && (l = requestAnimationFrame(M));
    },
    P = 0,
    F = () => {
      if (!o || s) return;
      if (
        document.querySelector(
          `canvas.press:not(.unfold__press), [data-leaving], .pressview`,
        )
      ) {
        c = window.setTimeout(F, 140);
        return;
      }
      if (
        t
          .getAnimations({ subtree: !0 })
          .some(
            (e) =>
              !(e instanceof CSSAnimation) &&
              !(e instanceof CSSTransition) &&
              e.playState === `running`,
          ) &&
        P < 14
      ) {
        ((P += 1), (c = window.setTimeout(F, 140)));
        return;
      }
      P = 0;
      let e = B(!0, st());
      e
        ? (e.canvas.classList.add(`unfold__press`),
          (s = e),
          h(),
          (S = d(n.getBoundingClientRect().bottom) < 0.5 ? 0 : 1),
          (C = 0),
          (w = 0),
          N())
        : t.removeAttribute(`data-folded`);
    },
    L = () => {
      (cancelAnimationFrame(l),
        (l = 0),
        clearTimeout(c),
        (D = null),
        (T = !1),
        (v = null),
        x(!1),
        s?.destroy(),
        (s = null),
        g(f, ...m.map((e) => e.patch)),
        (f = null),
        (m = []));
    },
    R = (e) => {
      (L(),
        J()
          ? (t.toggleAttribute(
              `data-folded`,
              d(n.getBoundingClientRect().bottom) < 1,
            ),
            (c = window.setTimeout(F, e)))
          : t.removeAttribute(`data-folded`));
    },
    z = !1,
    V = () => {
      let e = n.getBoundingClientRect().bottom;
      !z && s && e < -window.innerHeight * 2.5
        ? ((z = !0), L(), t.removeAttribute(`data-folded`))
        : z &&
          e > -window.innerHeight * 1.5 &&
          ((z = !1), J() && (c = window.setTimeout(F, 60)));
    };
  window.addEventListener(`scroll`, V, { passive: !0 });
  let H = 0,
    U = () => {
      (cancelAnimationFrame(H), (H = 0));
    },
    ee = () => {
      if (
        !o ||
        window.scrollY > 2 ||
        n.getBoundingClientRect().top > window.innerHeight
      )
        return;
      if (!s || document.querySelector(`canvas.press:not(.unfold__press)`)) {
        G = window.setTimeout(ee, 1500);
        return;
      }
      let e = performance.now(),
        t = Math.min(150, window.innerHeight * 0.17),
        r = (n) => {
          let i = (n - e) / 1300;
          if (i >= 1) {
            (window.scrollTo(0, 0), (H = 0));
            return;
          }
          let a = i < 0.4 ? 1 - (1 - i / 0.4) ** 3 : (1 - (i - 0.4) / 0.6) ** 2;
          (window.scrollTo(0, t * a), (H = requestAnimationFrame(r)));
        };
      H = requestAnimationFrame(r);
    },
    G = window.setTimeout(ee, 7e3),
    te = () => {
      (clearTimeout(G), U());
    },
    K = window.innerWidth,
    q = [
      [window, `scroll`, N],
      [
        window,
        `resize`,
        () => {
          window.innerWidth === K ? N() : ((K = window.innerWidth), R(500));
        },
      ],
      [i, `fold:proof`, () => R(300)],
      [window, `wheel`, te],
      [window, `touchstart`, te],
      [window, `keydown`, te],
      [window, `pointerdown`, te],
    ];
  return (
    q.forEach(([e, t, n]) => e.addEventListener(t, n, { passive: !0 })),
    document.fonts.ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => requestAnimationFrame(F)),
      ),
    ),
    () => {
      (window.removeEventListener(`scroll`, V),
        (o = !1),
        clearTimeout(G),
        U(),
        q.forEach(([e, t, n]) => e.removeEventListener(t, n)),
        L(),
        t.removeAttribute(`data-folded`));
    }
  );
}
var oa = document.documentElement,
  sa;
function ca() {
  let e = J();
  e && !sa
    ? (sa = new m({ autoRaf: !0, anchors: !0, lerp: 0.14 }))
    : !e && sa && (sa.destroy(), (sa = void 0));
}
function la(e) {
  (sa?.resize(),
    sa && sa.scrollTo(e, { immediate: !0, force: !0 }),
    Math.abs(window.scrollY - e) > 1 &&
      window.scrollTo({ top: e, behavior: `instant` }));
}
var ua = (e) =>
    new URLSearchParams(location.search).get(`fold`) === `plain`
      ? ct(e)
      : aa(e),
  da = new Set(),
  fa = null,
  pa = location.pathname.endsWith(`/`)
    ? location.pathname
    : `${location.pathname}/`;
function ma(e) {
  let t = [
      qt(e, !0),
      et(e),
      Ve(e),
      En(e),
      ua(e),
      wn(e),
      nn(e),
      Ye(e),
      hn(e),
      Nn(e),
      Gi(e),
      Oi(e),
      Xt(e),
      vn(e),
      Xi(e),
      pi(e),
      li(e),
      Yi(e),
      zn(e),
      sn(e),
      yi(e, ha),
    ],
    n = () => {
      da.delete(n) && t.forEach((e) => e());
    };
  return (da.add(n), n);
}
async function ha(e) {
  let t = document.querySelector(`[data-taxi]`),
    n = await fetch(e, { credentials: `same-origin` })
      .then((e) => e.text())
      .catch(() => null),
    r = n ? new DOMParser().parseFromString(n, `text/html`) : null,
    i = r?.querySelector(`[data-taxi-view]`);
  if (!t || !r || !i) return !1;
  let a = document.importNode(i, !0);
  return (
    [...da].forEach((e) => e()),
    ba?.destroy(),
    t.replaceChildren(a),
    (fa = a),
    (pa = e.endsWith(`/`) ? e : `${e}/`),
    la(0),
    history.pushState(null, ``, e),
    (document.title = r.title),
    ma(a),
    oa.dispatchEvent(new CustomEvent(`fold:page`, { detail: a })),
    !0
  );
}
(document.fonts.load(`700 12px "Britti Sans"`).then(
  () => oa.setAttribute(`data-bar`, ``),
  () => oa.setAttribute(`data-bar`, ``),
),
  ae(),
  Fe(),
  Qt(),
  ca(),
  oa.addEventListener(`fold:proof`, ca),
  matchMedia(`(prefers-reduced-motion: reduce)`).addEventListener(
    `change`,
    ca,
  ));
var ga = document.querySelector(`[data-taxi]`),
  _a = ga?.querySelector(`[data-taxi-view]`),
  va = () => {};
if (_a) {
  let e = ma(_a),
    t = xe(_a);
  ((va = () => {
    da.delete(va) && (t(), e());
  }),
    da.add(va));
}
var ya = (e) =>
    ga
      ? Ni(
          ga,
          {
            enter: ma,
            scrollTo: la,
            shift(e) {
              (oa.dispatchEvent(new CustomEvent(`fold:shift`, { detail: e })),
                la(window.scrollY + e));
            },
            resized: () => sa?.resize(),
            glide(e, t) {
              if (!sa || !J()) return (la(e), Promise.resolve());
              let n = sa;
              return (
                n.resize(),
                new Promise((r) => {
                  let i = window.setTimeout(r, t + 600);
                  n.scrollTo(e, {
                    duration: t / 1e3,
                    easing: (e) =>
                      e < 0.5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2,
                    force: !0,
                    onComplete: () => {
                      (clearTimeout(i), r());
                    },
                  });
                })
              );
            },
          },
          e,
        )
      : null,
  ba = ya(va),
  xa = [];
try {
  xa = JSON.parse(document.getElementById(`roll-pages`)?.textContent ?? `[]`);
} catch {}
var Sa = (e) => (e.endsWith(`/`) ? e : `${e}/`),
  Ca = !1;
async function wa(e, t, n, r = !1) {
  if (!ga || Ca) return;
  ((Ca = !0), oa.setAttribute(`data-turning`, ``));
  let i = r ? null : je(ga),
    a = await fetch(e, { credentials: `same-origin` })
      .then((e) => (e.ok ? e.text() : null))
      .catch(() => null),
    o = a ? new DOMParser().parseFromString(a, `text/html`) : null,
    s = o?.querySelector(`[data-taxi-view]`);
  if (!o || !s) {
    location.href = e + t;
    return;
  }
  let c = document.importNode(s, !0);
  ([...da].forEach((e) => e()),
    ba?.destroy(),
    ga.replaceChildren(c),
    (fa = null),
    (pa = e),
    n || history.pushState(null, ``, e + t),
    (document.title = o.title),
    (ba = ya(ma(c))));
  let l =
      t.length > 1
        ? document.getElementById(decodeURIComponent(t.slice(1)))
        : null,
    u = c.querySelector(`:scope > .press-margin`) ?? c;
  if (
    (la(
      l && c.contains(l)
        ? Math.round(l.getBoundingClientRect().top + window.scrollY)
        : n?.offset
          ? Math.max(
              0,
              Math.round(
                u.getBoundingClientRect().top + window.scrollY + n.offset,
              ),
            )
          : 0,
    ),
    oa.dispatchEvent(new CustomEvent(`fold:page`, { detail: c })),
    oa.dispatchEvent(new CustomEvent(`fold:landed`)),
    n?.offset)
  ) {
    let e = n.offset,
      t = performance.now() + 1500,
      r = !1,
      i = () => (r = !0),
      a = [`touchstart`, `wheel`, `keydown`, `pointerdown`];
    a.forEach((e) => window.addEventListener(e, i, { once: !0, passive: !0 }));
    let o = () => {
      if (r || performance.now() > t || !c.isConnected) {
        a.forEach((e) => window.removeEventListener(e, i));
        return;
      }
      let n = Math.max(
        0,
        Math.round(u.getBoundingClientRect().top + window.scrollY + e),
      );
      (Math.abs(window.scrollY - n) > 1 && la(n), requestAnimationFrame(o));
    };
    requestAnimationFrame(o);
  }
  try {
    await i?.to(!n);
  } finally {
    (oa.removeAttribute(`data-turning`), (Ca = !1));
  }
}
(window.addEventListener(`popstate`, (e) => {
  if (ba?.live()) return;
  let t = Sa(location.pathname);
  t !== pa &&
    (xa.includes(t)
      ? wa(t, location.hash, { offset: Number(e.state?.foldOffset) || 0 })
      : location.reload());
}),
  document.addEventListener(`click`, (e) => {
    if (
      ba?.live() ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    let t = e.target?.closest(`a[href]`);
    if (
      !t ||
      t.target ||
      t.hasAttribute(`download`) ||
      t.hasAttribute(`data-taxi-ignore`) ||
      t.getAttribute(`href`)?.startsWith(`#`)
    )
      return;
    let n = new URL(t.href, location.href);
    n.origin === location.origin &&
      !n.search &&
      xa.includes(Sa(n.pathname)) &&
      (e.preventDefault(), wa(Sa(n.pathname), n.hash));
  }),
  Zt(() => fa ?? ba?.current() ?? _a ?? null),
  document.querySelector(`.slug__home`)?.addEventListener(`click`, (e) => {
    document.querySelector(`.pressview`) ||
      (location.pathname === `/` &&
        (e.preventDefault(),
        e.stopPropagation(),
        sa
          ? sa.scrollTo(0, { duration: 1.1, force: !0 })
          : window.scrollTo(0, 0)));
  }),
  Kn((e) => (ba?.live() ? ba.jump(e) : wa(e, ``, void 0, !0))));
