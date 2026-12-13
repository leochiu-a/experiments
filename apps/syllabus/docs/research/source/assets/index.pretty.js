var e = Object.defineProperty,
  t = (t, n) => {
    let r = {};
    for (var i in t) e(r, i, { get: t[i], enumerable: !0 });
    return (n || e(r, Symbol.toStringTag, { value: `Module` }), r);
  };
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
  new MutationObserver((e) => {
    for (let t of e)
      if (t.type === `childList`)
        for (let e of t.addedNodes) e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    let t = {};
    return (
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t
    );
  }
  function n(e) {
    if (e.ep) return;
    e.ep = !0;
    let n = t(e);
    fetch(e.href, n);
  }
})();
function n(e) {
  if (e === void 0) throw ReferenceError(`this hasn't been initialised - super() hasn't been called`);
  return e;
}
function r(e, t) {
  ((e.prototype = Object.create(t.prototype)), (e.prototype.constructor = e), (e.__proto__ = t));
}
var i = { autoSleep: 120, force3D: `auto`, nullTargetWarn: 1, units: { lineHeight: `` } },
  a = { duration: 0.5, overwrite: !1, delay: 0 },
  o,
  s,
  c,
  l = 1e8,
  u = 1 / l,
  d = Math.PI * 2,
  f = d / 4,
  p = 0,
  m = Math.sqrt,
  h = Math.cos,
  g = Math.sin,
  _ = function (e) {
    return typeof e == `string`;
  },
  v = function (e) {
    return typeof e == `function`;
  },
  y = function (e) {
    return typeof e == `number`;
  },
  b = function (e) {
    return e === void 0;
  },
  x = function (e) {
    return typeof e == `object`;
  },
  S = function (e) {
    return e !== !1;
  },
  C = function () {
    return typeof window < `u`;
  },
  w = function (e) {
    return v(e) || _(e);
  },
  T = (typeof ArrayBuffer == `function` && ArrayBuffer.isView) || function () {},
  E = Array.isArray,
  D = /random\([^)]+\)/g,
  O = /,\s*/g,
  k = /(?:-?\.?\d|\.)+/gi,
  A = /[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g,
  j = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g,
  M = /[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi,
  ee = /[+-]=-?[.\d]+/,
  N = /[^,'"\[\]\s]+/gi,
  te = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i,
  P,
  ne,
  re,
  ie,
  F = {},
  ae = {},
  oe,
  se = function (e) {
    return (ae = Ne(e, F)) && Qn;
  },
  ce = function (e, t) {
    return console.warn(`Invalid property`, e, `set to`, t, `Missing plugin? gsap.registerPlugin()`);
  },
  le = function (e, t) {
    return !t && console.warn(e);
  },
  ue = function (e, t) {
    return (e && (F[e] = t) && ae && (ae[e] = t)) || F;
  },
  I = function () {
    return 0;
  },
  de = { suppressEvents: !0, isStart: !0, kill: !1 },
  fe = { suppressEvents: !0, kill: !1 },
  L = { suppressEvents: !0 },
  pe = {},
  me = [],
  he = {},
  ge,
  R = {},
  _e = {},
  ve = 30,
  ye = [],
  be = ``,
  z = function (e) {
    var t = e[0],
      n,
      r;
    if ((x(t) || v(t) || (e = [e]), !(n = (t._gsap || {}).harness))) {
      for (r = ye.length; r-- && !ye[r].targetTest(t););
      n = ye[r];
    }
    for (r = e.length; r--;) (e[r] && (e[r]._gsap || (e[r]._gsap = new cn(e[r], n)))) || e.splice(r, 1);
    return e;
  },
  xe = function (e) {
    return e._gsap || z(gt(e))[0]._gsap;
  },
  Se = function (e, t, n) {
    return (n = e[t]) && v(n) ? e[t]() : (b(n) && e.getAttribute && e.getAttribute(t)) || n;
  },
  Ce = function (e, t) {
    return (e = e.split(`,`)).forEach(t) || e;
  },
  we = function (e) {
    return Math.round(e * 1e5) / 1e5 || 0;
  },
  B = function (e) {
    return Math.round(e * 1e7) / 1e7 || 0;
  },
  Te = function (e, t) {
    var n = t.charAt(0),
      r = parseFloat(t.substr(2));
    return ((e = parseFloat(e)), n === `+` ? e + r : n === `-` ? e - r : n === `*` ? e * r : e / r);
  },
  Ee = function (e, t) {
    for (var n = t.length, r = 0; e.indexOf(t[r]) < 0 && ++r < n;);
    return r < n;
  },
  De = function () {
    var e = me.length,
      t = me.slice(0),
      n,
      r;
    for (he = {}, me.length = 0, n = 0; n < e; n++)
      ((r = t[n]), r && r._lazy && (r.render(r._lazy[0], r._lazy[1], !0)._lazy = 0));
  },
  Oe = function (e) {
    return !!(e._initted || e._startAt || e.add);
  },
  ke = function (e, t, n, r) {
    (me.length && !s && De(), e.render(t, n, r || !!(s && t < 0 && Oe(e))), me.length && !s && De());
  },
  Ae = function (e) {
    var t = parseFloat(e);
    return (t || t === 0) && (e + ``).match(N).length < 2 ? t : _(e) ? e.trim() : e;
  },
  je = function (e) {
    return e;
  },
  V = function (e, t) {
    for (var n in t) n in e || (e[n] = t[n]);
    return e;
  },
  Me = function (e) {
    return function (t, n) {
      for (var r in n) r in t || (r === `duration` && e) || r === `ease` || (t[r] = n[r]);
    };
  },
  Ne = function (e, t) {
    for (var n in t) e[n] = t[n];
    return e;
  },
  Pe = function e(t, n) {
    for (var r in n)
      r !== `__proto__` &&
        r !== `constructor` &&
        r !== `prototype` &&
        (t[r] = x(n[r]) ? e(t[r] || (t[r] = {}), n[r]) : n[r]);
    return t;
  },
  Fe = function (e, t) {
    var n = {},
      r;
    for (r in e) r in t || (n[r] = e[r]);
    return n;
  },
  Ie = function (e) {
    var t = e.parent || P,
      n = e.keyframes ? Me(E(e.keyframes)) : V;
    if (S(e.inherit)) for (; t;) (n(e, t.vars.defaults), (t = t.parent || t._dp));
    return e;
  },
  Le = function (e, t) {
    for (var n = e.length, r = n === t.length; r && n-- && e[n] === t[n];);
    return n < 0;
  },
  Re = function (e, t, n, r, i) {
    (n === void 0 && (n = `_first`), r === void 0 && (r = `_last`));
    var a = e[r],
      o;
    if (i) for (o = t[i]; a && a[i] > o;) a = a._prev;
    return (
      a ? ((t._next = a._next), (a._next = t)) : ((t._next = e[n]), (e[n] = t)),
      t._next ? (t._next._prev = t) : (e[r] = t),
      (t._prev = a),
      (t.parent = t._dp = e),
      t
    );
  },
  ze = function (e, t, n, r) {
    (n === void 0 && (n = `_first`), r === void 0 && (r = `_last`));
    var i = t._prev,
      a = t._next;
    (i ? (i._next = a) : e[n] === t && (e[n] = a),
      a ? (a._prev = i) : e[r] === t && (e[r] = i),
      (t._next = t._prev = t.parent = null));
  },
  Be = function (e, t) {
    (e.parent && (!t || e.parent.autoRemoveChildren) && e.parent.remove && e.parent.remove(e), (e._act = 0));
  },
  Ve = function (e, t) {
    if (e && (!t || t._end > e._dur || t._start < 0)) for (var n = e; n;) ((n._dirty = 1), (n = n.parent));
    return e;
  },
  He = function (e) {
    for (var t = e.parent; t && t.parent;) ((t._dirty = 1), t.totalDuration(), (t = t.parent));
    return e;
  },
  Ue = function (e, t, n, r) {
    return (
      e._startAt &&
      (s
        ? e._startAt.revert(fe)
        : (e.vars.immediateRender && !e.vars.autoRevert) || e._startAt.render(t, !0, r))
    );
  },
  We = function e(t) {
    return !t || (t._ts && e(t.parent));
  },
  Ge = function (e) {
    return e._repeat ? Ke(e._tTime, (e = e.duration() + e._rDelay)) * e : 0;
  },
  Ke = function (e, t) {
    var n = Math.floor((e = B(e / t)));
    return e && n === e ? n - 1 : n;
  },
  qe = function (e, t) {
    return (e - t._start) * t._ts + (t._ts >= 0 ? 0 : t._dirty ? t.totalDuration() : t._tDur);
  },
  Je = function (e) {
    return (e._end = B(e._start + (e._tDur / Math.abs(e._ts || e._rts || u) || 0)));
  },
  Ye = function (e, t) {
    var n = e._dp;
    return (
      n &&
        n.smoothChildTiming &&
        e._ts &&
        ((e._start = B(
          n._time - (e._ts > 0 ? t / e._ts : ((e._dirty ? e.totalDuration() : e._tDur) - t) / -e._ts),
        )),
        Je(e),
        n._dirty || Ve(n, e)),
      e
    );
  },
  Xe = function (e, t) {
    var n;
    if (
      ((t._time || (!t._dur && t._initted) || (t._start < e._time && (t._dur || !t.add))) &&
        ((n = qe(e.rawTime(), t)),
        (!t._dur || ut(0, t.totalDuration(), n) - t._tTime > u) && t.render(n, !0)),
      Ve(e, t)._dp && e._initted && e._time >= e._dur && e._ts)
    ) {
      if (e._dur < e.duration()) for (n = e; n._dp;) (n.rawTime() >= 0 && n.totalTime(n._tTime), (n = n._dp));
      e._zTime = -u;
    }
  },
  Ze = function (e, t, n, r) {
    return (
      t.parent && Be(t),
      (t._start = B((y(n) ? n : n || e !== P ? st(e, n, t) : e._time) + t._delay)),
      (t._end = B(t._start + (t.totalDuration() / Math.abs(t.timeScale()) || 0))),
      Re(e, t, `_first`, `_last`, e._sort ? `_start` : 0),
      tt(t) || (e._recent = t),
      r || Xe(e, t),
      e._ts < 0 && Ye(e, e._tTime),
      e
    );
  },
  Qe = function (e, t) {
    return (F.ScrollTrigger || ce(`scrollTrigger`, t)) && F.ScrollTrigger.create(t, e);
  },
  $e = function (e, t, n, r, i) {
    if ((_n(e, t, i), !e._initted)) return 1;
    if (!n && e._pt && !s && ((e._dur && e.vars.lazy !== !1) || (!e._dur && e.vars.lazy)) && ge !== Jt.frame)
      return (me.push(e), (e._lazy = [i, r]), 1);
  },
  et = function e(t) {
    var n = t.parent;
    return n && n._ts && n._initted && !n._lock && (n.rawTime() < 0 || e(n));
  },
  tt = function (e) {
    var t = e.data;
    return t === `isFromStart` || t === `isStart`;
  },
  nt = function (e, t, n, r) {
    var i = e.ratio,
      a =
        t < 0 ||
        (!t && ((!e._start && et(e) && (e._initted || !tt(e))) || ((e._ts < 0 || e._dp._ts < 0) && !tt(e))))
          ? 0
          : 1,
      o = e._rDelay,
      c = 0,
      l,
      d,
      f;
    if (
      (o &&
        e._repeat &&
        ((c = ut(0, e._tDur, t)),
        (d = Ke(c, o)),
        e._yoyo && d & 1 && (a = 1 - a),
        d !== Ke(e._tTime, o) && ((i = 1 - a), e.vars.repeatRefresh && e._initted && e.invalidate())),
      a !== i || s || r || e._zTime === u || (!t && e._zTime))
    ) {
      if (!e._initted && $e(e, t, r, n, c)) return;
      for (
        f = e._zTime,
          e._zTime = t || (n ? u : 0),
          n ||= t && !f,
          e.ratio = a,
          e._from && (a = 1 - a),
          e._time = 0,
          e._tTime = c,
          l = e._pt;
        l;
      )
        (l.r(a, l.d), (l = l._next));
      (t < 0 && Ue(e, t, n, !0),
        e._onUpdate && !n && Nt(e, `onUpdate`),
        c && e._repeat && !n && e.parent && Nt(e, `onRepeat`),
        (t >= e._tDur || t < 0) &&
          e.ratio === a &&
          (a && Be(e, 1),
          !n && !s && (Nt(e, a ? `onComplete` : `onReverseComplete`, !0), e._prom && e._prom())));
    } else e._zTime ||= t;
  },
  rt = function (e, t, n) {
    var r;
    if (n > t)
      for (r = e._first; r && r._start <= n;) {
        if (r.data === `isPause` && r._start > t) return r;
        r = r._next;
      }
    else
      for (r = e._last; r && r._start >= n;) {
        if (r.data === `isPause` && r._start < t) return r;
        r = r._prev;
      }
  },
  it = function (e, t, n, r) {
    var i = e._repeat,
      a = B(t) || 0,
      o = e._tTime / e._tDur;
    return (
      o && !r && (e._time *= a / e._dur),
      (e._dur = a),
      (e._tDur = i ? (i < 0 ? 1e10 : B(a * (i + 1) + e._rDelay * i)) : a),
      o > 0 && !r && Ye(e, (e._tTime = e._tDur * o)),
      e.parent && Je(e),
      n || Ve(e.parent, e),
      e
    );
  },
  at = function (e) {
    return e instanceof un ? Ve(e) : it(e, e._dur);
  },
  ot = { _start: 0, endTime: I, totalDuration: I },
  st = function e(t, n, r) {
    var i = t.labels,
      a = t._recent || ot,
      o = t.duration() >= l ? a.endTime(!1) : t._dur,
      s,
      c,
      u;
    return _(n) && (isNaN(n) || n in i)
      ? ((c = n.charAt(0)),
        (u = n.substr(-1) === `%`),
        (s = n.indexOf(`=`)),
        c === `<` || c === `>`
          ? (s >= 0 && (n = n.replace(/=/, ``)),
            (c === `<` ? a._start : a.endTime(a._repeat >= 0)) +
              (parseFloat(n.substr(1)) || 0) * (u ? (s < 0 ? a : r).totalDuration() / 100 : 1))
          : s < 0
            ? (n in i || (i[n] = o), i[n])
            : ((c = parseFloat(n.charAt(s - 1) + n.substr(s + 1))),
              u && r && (c = (c / 100) * (E(r) ? r[0] : r).totalDuration()),
              s > 1 ? e(t, n.substr(0, s - 1), r) + c : o + c))
      : n == null
        ? o
        : +n;
  },
  ct = function (e, t, n) {
    var r = y(t[1]),
      i = (r ? 2 : 1) + (e < 2 ? 0 : 1),
      a = t[i],
      o,
      s;
    if ((r && (a.duration = t[1]), (a.parent = n), e)) {
      for (o = a, s = n; s && !(`immediateRender` in o);)
        ((o = s.vars.defaults || {}), (s = S(s.vars.inherit) && s.parent));
      ((a.immediateRender = S(o.immediateRender)), e < 2 ? (a.runBackwards = 1) : (a.startAt = t[i - 1]));
    }
    return new wn(t[0], a, t[i + 1]);
  },
  lt = function (e, t) {
    return e || e === 0 ? t(e) : t;
  },
  ut = function (e, t, n) {
    return n < e ? e : n > t ? t : n;
  },
  dt = function (e, t) {
    return !_(e) || !(t = te.exec(e)) ? `` : t[1];
  },
  ft = function (e, t, n) {
    return lt(n, function (n) {
      return ut(e, t, n);
    });
  },
  pt = [].slice,
  mt = function (e, t) {
    return (
      e &&
      x(e) &&
      `length` in e &&
      ((!t && !e.length) || (e.length - 1 in e && x(e[0]))) &&
      !e.nodeType &&
      e !== ne
    );
  },
  ht = function (e, t, n) {
    return (
      n === void 0 && (n = []),
      e.forEach(function (e) {
        var r;
        return (_(e) && !t) || mt(e, 1) ? (r = n).push.apply(r, gt(e)) : n.push(e);
      }) || n
    );
  },
  gt = function (e, t, n) {
    return c && !t && c.selector
      ? c.selector(e)
      : _(e) && !n && (re || !Yt())
        ? pt.call((t || ie).querySelectorAll(e), 0)
        : E(e)
          ? ht(e, n)
          : mt(e)
            ? pt.call(e, 0)
            : e
              ? [e]
              : [];
  },
  _t = function (e) {
    return (
      (e = gt(e)[0] || le(`Invalid scope`) || {}),
      function (t) {
        var n = e.current || e.nativeElement || e;
        return gt(t, n.querySelectorAll ? n : n === e ? le(`Invalid scope`) || ie.createElement(`div`) : e);
      }
    );
  },
  vt = function (e) {
    return e.sort(function () {
      return 0.5 - Math.random();
    });
  },
  yt = function (e) {
    if (v(e)) return e;
    var t = x(e) ? e : { each: e },
      n = nn(t.ease),
      r = t.from || 0,
      i = parseFloat(t.base) || 0,
      a = {},
      o = r > 0 && r < 1,
      s = isNaN(r) || o,
      c = t.axis,
      u = r,
      d = r;
    return (
      _(r) ? (u = d = { center: 0.5, edges: 0.5, end: 1 }[r] || 0) : !o && s && ((u = r[0]), (d = r[1])),
      function (e, o, f) {
        var p = (f || t).length,
          h = a[p],
          g,
          _,
          v,
          y,
          b,
          x,
          S,
          C,
          w;
        if (!h) {
          if (((w = t.grid === `auto` ? 0 : (t.grid || [1, l])[1]), !w)) {
            for (S = -l; S < (S = f[w++].getBoundingClientRect().left) && w < p;);
            w < p && w--;
          }
          for (
            h = a[p] = [],
              g = s ? Math.min(w, p) * u - 0.5 : r % w,
              _ = w === l ? 0 : s ? (p * d) / w - 0.5 : (r / w) | 0,
              S = 0,
              C = l,
              x = 0;
            x < p;
            x++
          )
            ((v = (x % w) - g),
              (y = _ - ((x / w) | 0)),
              (h[x] = b = c ? Math.abs(c === `y` ? y : v) : m(v * v + y * y)),
              b > S && (S = b),
              b < C && (C = b));
          (r === `random` && vt(h),
            (h.max = S - C),
            (h.min = C),
            (h.v = p =
              (parseFloat(t.amount) ||
                parseFloat(t.each) * (w > p ? p - 1 : c ? (c === `y` ? p / w : w) : Math.max(w, p / w)) ||
                0) * (r === `edges` ? -1 : 1)),
            (h.b = p < 0 ? i - p : i),
            (h.u = dt(t.amount || t.each) || 0),
            (n = n && p < 0 ? tn(n) : n));
        }
        return ((p = (h[e] - h.min) / h.max || 0), B(h.b + (n ? n(p) : p) * h.v) + h.u);
      }
    );
  },
  bt = function (e) {
    var t = 10 ** ((e + ``).split(`.`)[1] || ``).length;
    return function (n) {
      var r = B(Math.round(parseFloat(n) / e) * e * t);
      return (r - (r % 1)) / t + (y(n) ? 0 : dt(n));
    };
  },
  xt = function (e, t) {
    var n = E(e),
      r,
      i;
    return (
      !n &&
        x(e) &&
        ((r = n = e.radius || l),
        e.values ? ((e = gt(e.values)), (i = !y(e[0])) && (r *= r)) : (e = bt(e.increment))),
      lt(
        t,
        n
          ? v(e)
            ? function (t) {
                return ((i = e(t)), Math.abs(i - t) <= r ? i : t);
              }
            : function (t) {
                for (
                  var n = parseFloat(i ? t.x : t),
                    a = parseFloat(i ? t.y : 0),
                    o = l,
                    s = 0,
                    c = e.length,
                    u,
                    d;
                  c--;
                )
                  (i ? ((u = e[c].x - n), (d = e[c].y - a), (u = u * u + d * d)) : (u = Math.abs(e[c] - n)),
                    u < o && ((o = u), (s = c)));
                return ((s = !r || o <= r ? e[s] : t), i || s === t || y(t) ? s : s + dt(t));
              }
          : bt(e),
      )
    );
  },
  St = function (e, t, n, r) {
    return lt(E(e) ? !t : n === !0 ? !!(n = 0) : !r, function () {
      return E(e)
        ? e[~~(Math.random() * e.length)]
        : (n ||= 1e-5) &&
            (r = n < 1 ? 10 ** ((n + ``).length - 2) : 1) &&
            Math.floor(Math.round((e - n / 2 + Math.random() * (t - e + n * 0.99)) / n) * n * r) / r;
    });
  },
  Ct = function () {
    var e = [...arguments];
    return function (t) {
      return e.reduce(function (e, t) {
        return t(e);
      }, t);
    };
  },
  wt = function (e, t) {
    return function (n) {
      return e(parseFloat(n)) + (t || dt(n));
    };
  },
  Tt = function (e, t, n) {
    return At(e, t, 0, 1, n);
  },
  Et = function (e, t, n) {
    return lt(n, function (n) {
      return e[~~t(n)];
    });
  },
  Dt = function e(t, n, r) {
    var i = n - t;
    return E(t)
      ? Et(t, e(0, t.length), n)
      : lt(r, function (e) {
          return ((i + ((e - t) % i)) % i) + t;
        });
  },
  Ot = function e(t, n, r) {
    var i = n - t,
      a = i * 2;
    return E(t)
      ? Et(t, e(0, t.length - 1), n)
      : lt(r, function (e) {
          return ((e = (a + ((e - t) % a)) % a || 0), t + (e > i ? a - e : e));
        });
  },
  kt = function (e) {
    return e.replace(D, function (e) {
      var t = e.indexOf(`[`) + 1,
        n = e.substring(t || 7, t ? e.indexOf(`]`) : e.length - 1).split(O);
      return St(t ? n : +n[0], t ? 0 : +n[1], +n[2] || 1e-5);
    });
  },
  At = function (e, t, n, r, i) {
    var a = t - e,
      o = r - n;
    return lt(i, function (t) {
      return n + (((t - e) / a) * o || 0);
    });
  },
  jt = function e(t, n, r, i) {
    var a = isNaN(t + n)
      ? 0
      : function (e) {
          return (1 - e) * t + e * n;
        };
    if (!a) {
      var o = _(t),
        s = {},
        c,
        l,
        u,
        d,
        f;
      if ((r === !0 && (i = 1) && (r = null), o)) ((t = { p: t }), (n = { p: n }));
      else if (E(t) && !E(n)) {
        for (u = [], d = t.length, f = d - 2, l = 1; l < d; l++) u.push(e(t[l - 1], t[l]));
        (d--,
          (a = function (e) {
            e *= d;
            var t = Math.min(f, ~~e);
            return u[t](e - t);
          }),
          (r = n));
      } else i || (t = Ne(E(t) ? [] : {}, t));
      if (!u) {
        for (c in n) fn.call(s, t, c, `get`, n[c]);
        a = function (e) {
          return Nn(e, s) || (o ? t.p : t);
        };
      }
    }
    return lt(r, a);
  },
  Mt = function (e, t, n) {
    var r = e.labels,
      i = l,
      a,
      o,
      s;
    for (a in r) ((o = r[a] - t), o < 0 == !!n && o && i > (o = Math.abs(o)) && ((s = a), (i = o)));
    return s;
  },
  Nt = function (e, t, n) {
    var r = e.vars,
      i = r[t],
      a = c,
      o = e._ctx,
      s,
      l,
      u;
    if (i)
      return (
        (s = r[t + `Params`]),
        (l = r.callbackScope || e),
        n && me.length && De(),
        o && (c = o),
        (u = s ? i.apply(l, s) : i.call(l)),
        (c = a),
        u
      );
  },
  Pt = function (e) {
    return (Be(e), e.scrollTrigger && e.scrollTrigger.kill(!!s), e.progress() < 1 && Nt(e, `onInterrupt`), e);
  },
  Ft,
  It = [],
  Lt = function (e) {
    if (e) {
      if (((e = (!e.name && e.default) || e), C() || e.headless)) {
        var t = e.name,
          n = v(e),
          r =
            t && !n && e.init
              ? function () {
                  this._props = [];
                }
              : e,
          i = { init: I, render: Nn, add: fn, kill: Fn, modifier: Pn, rawVars: 0 },
          a = { targetTest: 0, get: 0, getSetter: kn, aliases: {}, register: 0 };
        if ((Yt(), e !== r)) {
          if (R[t]) return;
          (V(r, V(Fe(e, i), a)),
            Ne(r.prototype, Ne(i, Fe(e, a))),
            (R[(r.prop = t)] = r),
            e.targetTest && (ye.push(r), (pe[t] = 1)),
            (t = (t === `css` ? `CSS` : t.charAt(0).toUpperCase() + t.substr(1)) + `Plugin`));
        }
        (ue(t, r), e.register && e.register(Qn, r, Rn));
      } else It.push(e);
    }
  },
  Rt = 255,
  zt = {
    aqua: [0, Rt, Rt],
    lime: [0, Rt, 0],
    silver: [192, 192, 192],
    black: [0, 0, 0],
    maroon: [128, 0, 0],
    teal: [0, 128, 128],
    blue: [0, 0, Rt],
    navy: [0, 0, 128],
    white: [Rt, Rt, Rt],
    olive: [128, 128, 0],
    yellow: [Rt, Rt, 0],
    orange: [Rt, 165, 0],
    gray: [128, 128, 128],
    purple: [128, 0, 128],
    green: [0, 128, 0],
    red: [Rt, 0, 0],
    pink: [Rt, 192, 203],
    cyan: [0, Rt, Rt],
    transparent: [Rt, Rt, Rt, 0],
  },
  Bt = function (e, t, n) {
    return (
      (e += e < 0 ? 1 : e > 1 ? -1 : 0),
      ((e * 6 < 1 ? t + (n - t) * e * 6 : e < 0.5 ? n : e * 3 < 2 ? t + (n - t) * (2 / 3 - e) * 6 : t) * Rt +
        0.5) |
        0
    );
  },
  Vt = function (e, t, n) {
    var r = e ? (y(e) ? [e >> 16, (e >> 8) & Rt, e & Rt] : 0) : zt.black,
      i,
      a,
      o,
      s,
      c,
      l,
      u,
      d,
      f,
      p;
    if (!r) {
      if ((e.substr(-1) === `,` && (e = e.substr(0, e.length - 1)), zt[e])) r = zt[e];
      else if (e.charAt(0) === `#`) {
        if (
          (e.length < 6 &&
            ((i = e.charAt(1)),
            (a = e.charAt(2)),
            (o = e.charAt(3)),
            (e = `#` + i + i + a + a + o + o + (e.length === 5 ? e.charAt(4) + e.charAt(4) : ``))),
          e.length === 9)
        )
          return (
            (r = parseInt(e.substr(1, 6), 16)),
            [r >> 16, (r >> 8) & Rt, r & Rt, parseInt(e.substr(7), 16) / 255]
          );
        ((e = parseInt(e.substr(1), 16)), (r = [e >> 16, (e >> 8) & Rt, e & Rt]));
      } else if (e.substr(0, 3) === `hsl`) {
        if (((r = p = e.match(k)), !t))
          ((s = (r[0] % 360) / 360),
            (c = r[1] / 100),
            (l = r[2] / 100),
            (a = l <= 0.5 ? l * (c + 1) : l + c - l * c),
            (i = l * 2 - a),
            r.length > 3 && (r[3] *= 1),
            (r[0] = Bt(s + 1 / 3, i, a)),
            (r[1] = Bt(s, i, a)),
            (r[2] = Bt(s - 1 / 3, i, a)));
        else if (~e.indexOf(`=`)) return ((r = e.match(A)), n && r.length < 4 && (r[3] = 1), r);
      } else r = e.match(k) || zt.transparent;
      r = r.map(Number);
    }
    return (
      t &&
        !p &&
        ((i = r[0] / Rt),
        (a = r[1] / Rt),
        (o = r[2] / Rt),
        (u = Math.max(i, a, o)),
        (d = Math.min(i, a, o)),
        (l = (u + d) / 2),
        u === d
          ? (s = c = 0)
          : ((f = u - d),
            (c = l > 0.5 ? f / (2 - u - d) : f / (u + d)),
            (s = u === i ? (a - o) / f + (a < o ? 6 : 0) : u === a ? (o - i) / f + 2 : (i - a) / f + 4),
            (s *= 60)),
        (r[0] = ~~(s + 0.5)),
        (r[1] = ~~(c * 100 + 0.5)),
        (r[2] = ~~(l * 100 + 0.5))),
      n && r.length < 4 && (r[3] = 1),
      r
    );
  },
  Ht = function (e) {
    var t = [],
      n = [],
      r = -1;
    return (
      e.split(Wt).forEach(function (e) {
        var i = e.match(j) || [];
        (t.push.apply(t, i), n.push((r += i.length + 1)));
      }),
      (t.c = n),
      t
    );
  },
  Ut = function (e, t, n) {
    var r = ``,
      i = (e + r).match(Wt),
      a = t ? `hsla(` : `rgba(`,
      o = 0,
      s,
      c,
      l,
      u;
    if (!i) return e;
    if (
      ((i = i.map(function (e) {
        return (
          (e = Vt(e, t, 1)) && a + (t ? e[0] + `,` + e[1] + `%,` + e[2] + `%,` + e[3] : e.join(`,`)) + `)`
        );
      })),
      n && ((l = Ht(e)), (s = n.c), s.join(r) !== l.c.join(r)))
    )
      for (c = e.replace(Wt, `1`).split(j), u = c.length - 1; o < u; o++)
        r += c[o] + (~s.indexOf(o) ? i.shift() || a + `0,0,0,0)` : (l.length ? l : i.length ? i : n).shift());
    if (!c) for (c = e.split(Wt), u = c.length - 1; o < u; o++) r += c[o] + i[o];
    return r + c[u];
  },
  Wt = (function () {
    var e = `(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b`,
      t;
    for (t in zt) e += `|` + t + `\\b`;
    return RegExp(e + `)`, `gi`);
  })(),
  Gt = /hsl[a]?\(/,
  Kt = function (e) {
    var t = e.join(` `),
      n;
    if (((Wt.lastIndex = 0), Wt.test(t)))
      return ((n = Gt.test(t)), (e[1] = Ut(e[1], n)), (e[0] = Ut(e[0], n, Ht(e[1]))), !0);
  },
  qt,
  Jt = (function () {
    var e = Date.now,
      t = 500,
      n = 33,
      r = e(),
      i = r,
      a = 1e3 / 240,
      o = a,
      s = [],
      c,
      l,
      u,
      d,
      f,
      p,
      m = function u(m) {
        var h = e() - i,
          g = m === !0,
          _,
          v,
          y,
          b;
        if (
          ((h > t || h < 0) && (r += h - n),
          (i += h),
          (y = i - r),
          (_ = y - o),
          (_ > 0 || g) &&
            ((b = ++d.frame),
            (f = y - d.time * 1e3),
            (d.time = y /= 1e3),
            (o += _ + (_ >= a ? 4 : a - _)),
            (v = 1)),
          g || (c = l(u)),
          v)
        )
          for (p = 0; p < s.length; p++) s[p](y, f, b, m);
      };
    return (
      (d = {
        time: 0,
        frame: 0,
        tick: function () {
          m(!0);
        },
        deltaRatio: function (e) {
          return f / (1e3 / (e || 60));
        },
        wake: function () {
          oe &&
            (!re &&
              C() &&
              ((ne = re = window),
              (ie = ne.document || {}),
              (F.gsap = Qn),
              (ne.gsapVersions || (ne.gsapVersions = [])).push(Qn.version),
              se(ae || ne.GreenSockGlobals || (!ne.gsap && ne) || {}),
              It.forEach(Lt)),
            (u = typeof requestAnimationFrame < `u` && requestAnimationFrame),
            c && d.sleep(),
            (l =
              u ||
              function (e) {
                return setTimeout(e, (o - d.time * 1e3 + 1) | 0);
              }),
            (qt = 1),
            m(2));
        },
        sleep: function () {
          ((u ? cancelAnimationFrame : clearTimeout)(c), (qt = 0), (l = I));
        },
        lagSmoothing: function (e, r) {
          ((t = e || 1 / 0), (n = Math.min(r || 33, t)));
        },
        fps: function (e) {
          ((a = 1e3 / (e || 240)), (o = d.time * 1e3 + a));
        },
        add: function (e, t, n) {
          var r = t
            ? function (t, n, i, a) {
                (e(t, n, i, a), d.remove(r));
              }
            : e;
          return (d.remove(e), s[n ? `unshift` : `push`](r), Yt(), r);
        },
        remove: function (e, t) {
          ~(t = s.indexOf(e)) && s.splice(t, 1) && p >= t && p--;
        },
        _listeners: s,
      }),
      d
    );
  })(),
  Yt = function () {
    return !qt && Jt.wake();
  },
  H = {},
  Xt = /^[\d.\-M][\d.\-,\s]/,
  Zt = /["']/g,
  Qt = function (e) {
    for (
      var t = {}, n = e.substr(1, e.length - 3).split(`:`), r = n[0], i = 1, a = n.length, o, s, c;
      i < a;
      i++
    )
      ((s = n[i]),
        (o = i === a - 1 ? s.length : s.lastIndexOf(`,`)),
        (c = s.substr(0, o)),
        (t[r] = isNaN(c) ? c.replace(Zt, ``).trim() : +c),
        (r = s.substr(o + 1).trim()));
    return t;
  },
  $t = function (e) {
    var t = e.indexOf(`(`) + 1,
      n = e.indexOf(`)`),
      r = e.indexOf(`(`, t);
    return e.substring(t, ~r && r < n ? e.indexOf(`)`, n + 1) : n);
  },
  en = function (e) {
    var t = (e + ``).split(`(`),
      n = H[t[0]];
    return n && t.length > 1 && n.config
      ? n.config.apply(null, ~e.indexOf(`{`) ? [Qt(t[1])] : $t(e).split(`,`).map(Ae))
      : H._CE && Xt.test(e)
        ? H._CE(``, e)
        : n;
  },
  tn = function (e) {
    return function (t) {
      return 1 - e(1 - t);
    };
  },
  nn = function (e, t) {
    return (e && (v(e) ? e : H[e] || en(e))) || t;
  },
  rn = function (e, t, n, r) {
    (n === void 0 &&
      (n = function (e) {
        return 1 - t(1 - e);
      }),
      r === void 0 &&
        (r = function (e) {
          return e < 0.5 ? t(e * 2) / 2 : 1 - t((1 - e) * 2) / 2;
        }));
    var i = { easeIn: t, easeOut: n, easeInOut: r },
      a;
    return (
      Ce(e, function (e) {
        for (var t in ((H[e] = F[e] = i), (H[(a = e.toLowerCase())] = n), i))
          H[a + (t === `easeIn` ? `.in` : t === `easeOut` ? `.out` : `.inOut`)] = H[e + `.` + t] = i[t];
      }),
      i
    );
  },
  an = function (e) {
    return function (t) {
      return t < 0.5 ? (1 - e(1 - t * 2)) / 2 : 0.5 + e((t - 0.5) * 2) / 2;
    };
  },
  on = function e(t, n, r) {
    var i = n >= 1 ? n : 1,
      a = (r || (t ? 0.3 : 0.45)) / (n < 1 ? n : 1),
      o = (a / d) * (Math.asin(1 / i) || 0),
      s = function (e) {
        return e === 1 ? 1 : i * 2 ** (-10 * e) * g((e - o) * a) + 1;
      },
      c =
        t === `out`
          ? s
          : t === `in`
            ? function (e) {
                return 1 - s(1 - e);
              }
            : an(s);
    return (
      (a = d / a),
      (c.config = function (n, r) {
        return e(t, n, r);
      }),
      c
    );
  },
  sn = function e(t, n) {
    n === void 0 && (n = 1.70158);
    var r = function (e) {
        return e ? --e * e * ((n + 1) * e + n) + 1 : 0;
      },
      i =
        t === `out`
          ? r
          : t === `in`
            ? function (e) {
                return 1 - r(1 - e);
              }
            : an(r);
    return (
      (i.config = function (n) {
        return e(t, n);
      }),
      i
    );
  };
(Ce(`Linear,Quad,Cubic,Quart,Quint,Strong`, function (e, t) {
  var n = t < 5 ? t + 1 : t;
  rn(
    e + `,Power` + (n - 1),
    t
      ? function (e) {
          return e ** +n;
        }
      : function (e) {
          return e;
        },
    function (e) {
      return 1 - (1 - e) ** n;
    },
    function (e) {
      return e < 0.5 ? (e * 2) ** n / 2 : 1 - ((1 - e) * 2) ** n / 2;
    },
  );
}),
  (H.Linear.easeNone = H.none = H.Linear.easeIn),
  rn(`Elastic`, on(`in`), on(`out`), on()),
  (function (e, t) {
    var n = 1 / t,
      r = 2 * n,
      i = 2.5 * n,
      a = function (a) {
        return a < n
          ? e * a * a
          : a < r
            ? e * (a - 1.5 / t) ** 2 + 0.75
            : a < i
              ? e * (a -= 2.25 / t) * a + 0.9375
              : e * (a - 2.625 / t) ** 2 + 0.984375;
      };
    rn(
      `Bounce`,
      function (e) {
        return 1 - a(1 - e);
      },
      a,
    );
  })(7.5625, 2.75),
  rn(`Expo`, function (e) {
    return 2 ** (10 * (e - 1)) * e + e * e * e * e * e * e * (1 - e);
  }),
  rn(`Circ`, function (e) {
    return -(m(1 - e * e) - 1);
  }),
  rn(`Sine`, function (e) {
    return e === 1 ? 1 : -h(e * f) + 1;
  }),
  rn(`Back`, sn(`in`), sn(`out`), sn()),
  (H.SteppedEase =
    H.steps =
    F.SteppedEase =
      {
        config: function (e, t) {
          e === void 0 && (e = 1);
          var n = 1 / e,
            r = e + +!t,
            i = +!!t,
            a = 1 - u;
          return function (e) {
            return (((r * ut(0, a, e)) | 0) + i) * n;
          };
        },
      }),
  (a.ease = H[`quad.out`]),
  Ce(`onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt`, function (e) {
    return (be += e + `,` + e + `Params,`);
  }));
var cn = function (e, t) {
    ((this.id = p++),
      (e._gsap = this),
      (this.target = e),
      (this.harness = t),
      (this.get = t ? t.get : Se),
      (this.set = t ? t.getSetter : kn));
  },
  ln = (function () {
    function e(e) {
      ((this.vars = e),
        (this._delay = +e.delay || 0),
        (this._repeat = e.repeat === 1 / 0 ? -2 : e.repeat || 0) &&
          ((this._rDelay = e.repeatDelay || 0), (this._yoyo = !!e.yoyo || !!e.yoyoEase)),
        (this._ts = 1),
        it(this, +e.duration, 1, 1),
        (this.data = e.data),
        c && ((this._ctx = c), c.data.push(this)),
        qt || Jt.wake());
    }
    var t = e.prototype;
    return (
      (t.delay = function (e) {
        return e || e === 0
          ? (this.parent && this.parent.smoothChildTiming && this.startTime(this._start + e - this._delay),
            (this._delay = e),
            this)
          : this._delay;
      }),
      (t.duration = function (e) {
        return arguments.length
          ? this.totalDuration(this._repeat > 0 ? e + (e + this._rDelay) * this._repeat : e)
          : this.totalDuration() && this._dur;
      }),
      (t.totalDuration = function (e) {
        return arguments.length
          ? ((this._dirty = 0),
            it(this, this._repeat < 0 ? e : (e - this._repeat * this._rDelay) / (this._repeat + 1)))
          : this._tDur;
      }),
      (t.totalTime = function (e, t) {
        if ((Yt(), !arguments.length)) return this._tTime;
        var n = this._dp;
        if (n && n.smoothChildTiming && this._ts) {
          for (Ye(this, e), !n._dp || n.parent || Xe(n, this); n && n.parent;)
            (n.parent._time !==
              n._start + (n._ts >= 0 ? n._tTime / n._ts : (n.totalDuration() - n._tTime) / -n._ts) &&
              n.totalTime(n._tTime, !0),
              (n = n.parent));
          !this.parent &&
            this._dp.autoRemoveChildren &&
            ((this._ts > 0 && e < this._tDur) || (this._ts < 0 && e > 0) || (!this._tDur && !e)) &&
            Ze(this._dp, this, this._start - this._delay);
        }
        return (
          (this._tTime !== e ||
            (!this._dur && !t) ||
            (this._initted && Math.abs(this._zTime) === u) ||
            (!this._initted && this._dur && e) ||
            (!e && !this._initted && (this.add || this._ptLookup))) &&
            (this._ts || (this._pTime = e), ke(this, e, t)),
          this
        );
      }),
      (t.time = function (e, t) {
        return arguments.length
          ? this.totalTime(
              Math.min(this.totalDuration(), e + Ge(this)) % (this._dur + this._rDelay) ||
                (e ? this._dur : 0),
              t,
            )
          : this._time;
      }),
      (t.totalProgress = function (e, t) {
        return arguments.length
          ? this.totalTime(this.totalDuration() * e, t)
          : this.totalDuration()
            ? Math.min(1, this._tTime / this._tDur)
            : this.rawTime() >= 0 && this._initted
              ? 1
              : 0;
      }),
      (t.progress = function (e, t) {
        return arguments.length
          ? this.totalTime(
              this.duration() * (this._yoyo && !(this.iteration() & 1) ? 1 - e : e) + Ge(this),
              t,
            )
          : this.duration()
            ? Math.min(1, this._time / this._dur)
            : +(this.rawTime() > 0);
      }),
      (t.iteration = function (e, t) {
        var n = this.duration() + this._rDelay;
        return arguments.length
          ? this.totalTime(this._time + (e - 1) * n, t)
          : this._repeat
            ? Ke(this._tTime, n) + 1
            : 1;
      }),
      (t.timeScale = function (e, t) {
        if (!arguments.length) return this._rts === -u ? 0 : this._rts;
        if (this._rts === e) return this;
        var n = this.parent && this._ts ? qe(this.parent._time, this) : this._tTime;
        return (
          (this._rts = +e || 0),
          (this._ts = this._ps || e === -u ? 0 : this._rts),
          this.totalTime(ut(-Math.abs(this._delay), this.totalDuration(), n), t !== !1),
          Je(this),
          He(this)
        );
      }),
      (t.paused = function (e) {
        return arguments.length
          ? (this._ps !== e &&
              ((this._ps = e),
              e
                ? ((this._pTime = this._tTime || Math.max(-this._delay, this.rawTime())),
                  (this._ts = this._act = 0))
                : (Yt(),
                  (this._ts = this._rts),
                  this.totalTime(
                    this.parent && !this.parent.smoothChildTiming
                      ? this.rawTime()
                      : this._tTime || this._pTime,
                    this.progress() === 1 && Math.abs(this._zTime) !== u && (this._tTime -= u),
                  ))),
            this)
          : this._ps;
      }),
      (t.startTime = function (e) {
        if (arguments.length) {
          this._start = B(e);
          var t = this.parent || this._dp;
          return (t && (t._sort || !this.parent) && Ze(t, this, this._start - this._delay), this);
        }
        return this._start;
      }),
      (t.endTime = function (e) {
        return this._start + (S(e) ? this.totalDuration() : this.duration()) / Math.abs(this._ts || 1);
      }),
      (t.rawTime = function (e) {
        var t = this.parent || this._dp;
        return t
          ? e && (!this._ts || (this._repeat && this._time && this.totalProgress() < 1))
            ? this._tTime % (this._dur + this._rDelay)
            : this._ts
              ? qe(t.rawTime(e), this)
              : this._tTime
          : this._tTime;
      }),
      (t.revert = function (e) {
        e === void 0 && (e = L);
        var t = s;
        return (
          (s = e),
          Oe(this) && (this.timeline && this.timeline.revert(e), this.totalTime(-0.01, e.suppressEvents)),
          this.data !== `nested` && e.kill !== !1 && this.kill(),
          (s = t),
          this
        );
      }),
      (t.globalTime = function (e) {
        for (var t = this, n = arguments.length ? e : t.rawTime(); t;)
          ((n = t._start + n / (Math.abs(t._ts) || 1)), (t = t._dp));
        return !this.parent && this._sat ? this._sat.globalTime(e) : n;
      }),
      (t.repeat = function (e) {
        return arguments.length
          ? ((this._repeat = e === 1 / 0 ? -2 : e), at(this))
          : this._repeat === -2
            ? 1 / 0
            : this._repeat;
      }),
      (t.repeatDelay = function (e) {
        if (arguments.length) {
          var t = this._time;
          return ((this._rDelay = e), at(this), t ? this.time(t) : this);
        }
        return this._rDelay;
      }),
      (t.yoyo = function (e) {
        return arguments.length ? ((this._yoyo = e), this) : this._yoyo;
      }),
      (t.seek = function (e, t) {
        return this.totalTime(st(this, e), S(t));
      }),
      (t.restart = function (e, t) {
        return (this.play().totalTime(e ? -this._delay : 0, S(t)), this._dur || (this._zTime = -u), this);
      }),
      (t.play = function (e, t) {
        return (e != null && this.seek(e, t), this.reversed(!1).paused(!1));
      }),
      (t.reverse = function (e, t) {
        return (e != null && this.seek(e || this.totalDuration(), t), this.reversed(!0).paused(!1));
      }),
      (t.pause = function (e, t) {
        return (e != null && this.seek(e, t), this.paused(!0));
      }),
      (t.resume = function () {
        return this.paused(!1);
      }),
      (t.reversed = function (e) {
        return arguments.length
          ? (!!e !== this.reversed() && this.timeScale(-this._rts || (e ? -u : 0)), this)
          : this._rts < 0;
      }),
      (t.invalidate = function () {
        return ((this._initted = this._act = 0), (this._zTime = -u), this);
      }),
      (t.isActive = function () {
        var e = this.parent || this._dp,
          t = this._start,
          n;
        return !!(
          !e ||
          (this._ts && this._initted && e.isActive() && (n = e.rawTime(!0)) >= t && n < this.endTime(!0) - u)
        );
      }),
      (t.eventCallback = function (e, t, n) {
        var r = this.vars;
        return arguments.length > 1
          ? (t
              ? ((r[e] = t), n && (r[e + `Params`] = n), e === `onUpdate` && (this._onUpdate = t))
              : delete r[e],
            this)
          : r[e];
      }),
      (t.then = function (e) {
        var t = this,
          n = t._prom;
        return new Promise(function (r) {
          var i = v(e) ? e : je,
            a = function () {
              var e = t.then;
              ((t.then = null),
                n && n(),
                v(i) && (i = i(t)) && (i.then || i === t) && (t.then = e),
                r(i),
                (t.then = e));
            };
          (t._initted && t.totalProgress() === 1 && t._ts >= 0) || (!t._tTime && t._ts < 0)
            ? a()
            : (t._prom = a);
        });
      }),
      (t.kill = function () {
        Pt(this);
      }),
      e
    );
  })();
V(ln.prototype, {
  _time: 0,
  _start: 0,
  _end: 0,
  _tTime: 0,
  _tDur: 0,
  _dirty: 0,
  _repeat: 0,
  _yoyo: !1,
  parent: null,
  _initted: !1,
  _rDelay: 0,
  _ts: 1,
  _dp: 0,
  ratio: 0,
  _zTime: -u,
  _prom: 0,
  _ps: !1,
  _rts: 1,
});
var un = (function (e) {
  r(t, e);
  function t(t, r) {
    var i;
    return (
      t === void 0 && (t = {}),
      (i = e.call(this, t) || this),
      (i.labels = {}),
      (i.smoothChildTiming = !!t.smoothChildTiming),
      (i.autoRemoveChildren = !!t.autoRemoveChildren),
      (i._sort = S(t.sortChildren)),
      P && Ze(t.parent || P, n(i), r),
      t.reversed && i.reverse(),
      t.paused && i.paused(!0),
      t.scrollTrigger && Qe(n(i), t.scrollTrigger),
      i
    );
  }
  var a = t.prototype;
  return (
    (a.to = function (e, t, n) {
      return (ct(0, arguments, this), this);
    }),
    (a.from = function (e, t, n) {
      return (ct(1, arguments, this), this);
    }),
    (a.fromTo = function (e, t, n, r) {
      return (ct(2, arguments, this), this);
    }),
    (a.set = function (e, t, n) {
      return (
        (t.duration = 0),
        (t.parent = this),
        Ie(t).repeatDelay || (t.repeat = 0),
        (t.immediateRender = !!t.immediateRender),
        new wn(e, t, st(this, n), 1),
        this
      );
    }),
    (a.call = function (e, t, n) {
      return Ze(this, wn.delayedCall(0, e, t), n);
    }),
    (a.staggerTo = function (e, t, n, r, i, a, o) {
      return (
        (n.duration = t),
        (n.stagger = n.stagger || r),
        (n.onComplete = a),
        (n.onCompleteParams = o),
        (n.parent = this),
        new wn(e, n, st(this, i)),
        this
      );
    }),
    (a.staggerFrom = function (e, t, n, r, i, a, o) {
      return (
        (n.runBackwards = 1),
        (Ie(n).immediateRender = S(n.immediateRender)),
        this.staggerTo(e, t, n, r, i, a, o)
      );
    }),
    (a.staggerFromTo = function (e, t, n, r, i, a, o, s) {
      return (
        (r.startAt = n),
        (Ie(r).immediateRender = S(r.immediateRender)),
        this.staggerTo(e, t, r, i, a, o, s)
      );
    }),
    (a.render = function (e, t, n) {
      var r = this._time,
        i = this._dirty ? this.totalDuration() : this._tDur,
        a = this._dur,
        o = e <= 0 ? 0 : B(e),
        c = this._zTime < 0 != e < 0 && (this._initted || !a),
        l,
        d,
        f,
        p,
        m,
        h,
        g,
        _,
        v,
        y,
        b,
        x;
      if ((this !== P && o > i && e >= 0 && (o = i), o !== this._tTime || n || c)) {
        if (
          (r !== this._time && a && ((o += this._time - r), (e += this._time - r)),
          (l = o),
          (v = this._start),
          (_ = this._ts),
          (h = !_),
          c && (a || (r = this._zTime), (e || !t) && (this._zTime = e)),
          this._repeat)
        ) {
          if (((b = this._yoyo), (m = a + this._rDelay), this._repeat < -1 && e < 0))
            return this.totalTime(m * 100 + e, t, n);
          if (
            ((l = B(o % m)),
            o === i
              ? ((p = this._repeat), (l = a))
              : ((y = B(o / m)), (p = ~~y), p && p === y && ((l = a), p--), l > a && (l = a)),
            (y = Ke(this._tTime, m)),
            !r && this._tTime && y !== p && this._tTime - y * m - this._dur <= 0 && (y = p),
            b && p & 1 && ((l = a - l), (x = 1)),
            p !== y && !this._lock)
          ) {
            var S = b && y & 1,
              C = S === (b && p & 1);
            if (
              (p < y && (S = !S),
              (r = S ? 0 : o % a ? a : o),
              (this._lock = 1),
              (this.render(r || (x ? 0 : B(p * m)), t, !a)._lock = 0),
              (this._tTime = o),
              !t && this.parent && Nt(this, `onRepeat`),
              this.vars.repeatRefresh && !x && ((this.invalidate()._lock = 1), (y = p)),
              (r && r !== this._time) ||
                h !== !this._ts ||
                (this.vars.onRepeat && !this.parent && !this._act) ||
                ((a = this._dur),
                (i = this._tDur),
                C &&
                  ((this._lock = 2),
                  (r = S ? a : -1e-4),
                  this.render(r, !0),
                  this.vars.repeatRefresh && !x && this.invalidate()),
                (this._lock = 0),
                !this._ts && !h))
            )
              return this;
          }
        }
        if (
          (this._hasPause &&
            !this._forcing &&
            this._lock < 2 &&
            ((g = rt(this, B(r), B(l))), g && (o -= l - (l = g._start))),
          (this._tTime = o),
          (this._time = l),
          (this._act = !!_),
          this._initted ||
            ((this._onUpdate = this.vars.onUpdate), (this._initted = 1), (this._zTime = e), (r = 0)),
          !r && o && a && !t && !y && (Nt(this, `onStart`), this._tTime !== o))
        )
          return this;
        if (l >= r && e >= 0)
          for (d = this._first; d;) {
            if (((f = d._next), (d._act || l >= d._start) && d._ts && g !== d)) {
              if (d.parent !== this) return this.render(e, t, n);
              if (
                (d.render(
                  d._ts > 0
                    ? (l - d._start) * d._ts
                    : (d._dirty ? d.totalDuration() : d._tDur) + (l - d._start) * d._ts,
                  t,
                  n,
                ),
                l !== this._time || (!this._ts && !h))
              ) {
                ((g = 0), f && (o += this._zTime = -u));
                break;
              }
            }
            d = f;
          }
        else {
          d = this._last;
          for (var w = e < 0 ? e : l; d;) {
            if (((f = d._prev), (d._act || w <= d._end) && d._ts && g !== d)) {
              if (d.parent !== this) return this.render(e, t, n);
              if (
                (d.render(
                  d._ts > 0
                    ? (w - d._start) * d._ts
                    : (d._dirty ? d.totalDuration() : d._tDur) + (w - d._start) * d._ts,
                  t,
                  n || (s && Oe(d)),
                ),
                l !== this._time || (!this._ts && !h))
              ) {
                ((g = 0), f && (o += this._zTime = w ? -u : u));
                break;
              }
            }
            d = f;
          }
        }
        if (g && !t && (this.pause(), (g.render(l >= r ? 0 : -u)._zTime = l >= r ? 1 : -1), this._ts))
          return ((this._start = v), Je(this), this.render(e, t, n));
        (this._onUpdate && !t && Nt(this, `onUpdate`, !0),
          ((o === i && this._tTime >= this.totalDuration()) || (!o && r)) &&
            (v === this._start || Math.abs(_) !== Math.abs(this._ts)) &&
            (this._lock ||
              ((e || !a) && ((o === i && this._ts > 0) || (!o && this._ts < 0)) && Be(this, 1),
              !t &&
                !(e < 0 && !r) &&
                (o || r || !i) &&
                (Nt(this, o === i && e >= 0 ? `onComplete` : `onReverseComplete`, !0),
                this._prom && !(o < i && this.timeScale() > 0) && this._prom()))));
      }
      return this;
    }),
    (a.add = function (e, t) {
      var n = this;
      if ((y(t) || (t = st(this, t, e)), !(e instanceof ln))) {
        if (E(e))
          return (
            e.forEach(function (e) {
              return n.add(e, t);
            }),
            this
          );
        if (_(e)) return this.addLabel(e, t);
        if (v(e)) e = wn.delayedCall(0, e);
        else return this;
      }
      return this === e ? this : Ze(this, e, t);
    }),
    (a.getChildren = function (e, t, n, r) {
      (e === void 0 && (e = !0),
        t === void 0 && (t = !0),
        n === void 0 && (n = !0),
        r === void 0 && (r = -l));
      for (var i = [], a = this._first; a;)
        (a._start >= r &&
          (a instanceof wn
            ? t && i.push(a)
            : (n && i.push(a), e && i.push.apply(i, a.getChildren(!0, t, n)))),
          (a = a._next));
      return i;
    }),
    (a.getById = function (e) {
      for (var t = this.getChildren(1, 1, 1), n = t.length; n--;) if (t[n].vars.id === e) return t[n];
    }),
    (a.remove = function (e) {
      return _(e)
        ? this.removeLabel(e)
        : v(e)
          ? this.killTweensOf(e)
          : (e.parent === this && ze(this, e), e === this._recent && (this._recent = this._last), Ve(this));
    }),
    (a.totalTime = function (t, n) {
      return arguments.length
        ? ((this._forcing = 1),
          !this._dp &&
            this._ts &&
            (this._start = B(
              Jt.time - (this._ts > 0 ? t / this._ts : (this.totalDuration() - t) / -this._ts),
            )),
          e.prototype.totalTime.call(this, t, n),
          (this._forcing = 0),
          this)
        : this._tTime;
    }),
    (a.addLabel = function (e, t) {
      return ((this.labels[e] = st(this, t)), this);
    }),
    (a.removeLabel = function (e) {
      return (delete this.labels[e], this);
    }),
    (a.addPause = function (e, t, n) {
      var r = wn.delayedCall(0, t || I, n);
      return ((r.data = `isPause`), (this._hasPause = 1), Ze(this, r, st(this, e)));
    }),
    (a.removePause = function (e) {
      var t = this._first;
      for (e = st(this, e); t;) (t._start === e && t.data === `isPause` && Be(t), (t = t._next));
    }),
    (a.killTweensOf = function (e, t, n) {
      for (var r = this.getTweensOf(e, n), i = r.length; i--;) hn !== r[i] && r[i].kill(e, t);
      return this;
    }),
    (a.getTweensOf = function (e, t) {
      for (var n = [], r = gt(e), i = this._first, a = y(t), o; i;)
        (i instanceof wn
          ? Ee(i._targets, r) &&
            (a
              ? (!hn || (i._initted && i._ts)) && i.globalTime(0) <= t && i.globalTime(i.totalDuration()) > t
              : !t || i.isActive()) &&
            n.push(i)
          : (o = i.getTweensOf(r, t)).length && n.push.apply(n, o),
          (i = i._next));
      return n;
    }),
    (a.tweenTo = function (e, t) {
      t ||= {};
      var n = this,
        r = st(n, e),
        i = t,
        a = i.startAt,
        o = i.onStart,
        s = i.onStartParams,
        c = i.immediateRender,
        l,
        d = wn.to(
          n,
          V(
            {
              ease: t.ease || `none`,
              lazy: !1,
              immediateRender: !1,
              time: r,
              overwrite: `auto`,
              duration:
                t.duration || Math.abs((r - (a && `time` in a ? a.time : n._time)) / n.timeScale()) || u,
              onStart: function () {
                if ((n.pause(), !l)) {
                  var e = t.duration || Math.abs((r - (a && `time` in a ? a.time : n._time)) / n.timeScale());
                  (d._dur !== e && it(d, e, 0, 1).render(d._time, !0, !0), (l = 1));
                }
                o && o.apply(d, s || []);
              },
            },
            t,
          ),
        );
      return c ? d.render(0) : d;
    }),
    (a.tweenFromTo = function (e, t, n) {
      return this.tweenTo(t, V({ startAt: { time: st(this, e) } }, n));
    }),
    (a.recent = function () {
      return this._recent;
    }),
    (a.nextLabel = function (e) {
      return (e === void 0 && (e = this._time), Mt(this, st(this, e)));
    }),
    (a.previousLabel = function (e) {
      return (e === void 0 && (e = this._time), Mt(this, st(this, e), 1));
    }),
    (a.currentLabel = function (e) {
      return arguments.length ? this.seek(e, !0) : this.previousLabel(this._time + u);
    }),
    (a.shiftChildren = function (e, t, n) {
      n === void 0 && (n = 0);
      var r = this._first,
        i = this.labels,
        a;
      for (e = B(e); r;) (r._start >= n && ((r._start += e), (r._end += e)), (r = r._next));
      if (t) for (a in i) i[a] >= n && (i[a] += e);
      return Ve(this);
    }),
    (a.invalidate = function (t) {
      var n = this._first;
      for (this._lock = 0; n;) (n.invalidate(t), (n = n._next));
      return e.prototype.invalidate.call(this, t);
    }),
    (a.clear = function (e) {
      e === void 0 && (e = !0);
      for (var t = this._first, n; t;) ((n = t._next), this.remove(t), (t = n));
      return (this._dp && (this._time = this._tTime = this._pTime = 0), e && (this.labels = {}), Ve(this));
    }),
    (a.totalDuration = function (e) {
      var t = 0,
        n = this,
        r = n._last,
        i = l,
        a,
        o,
        s;
      if (arguments.length)
        return n.timeScale((n._repeat < 0 ? n.duration() : n.totalDuration()) / (n.reversed() ? -e : e));
      if (n._dirty) {
        for (s = n.parent; r;)
          ((a = r._prev),
            r._dirty && r.totalDuration(),
            (o = r._start),
            o > i && n._sort && r._ts && !n._lock
              ? ((n._lock = 1), (Ze(n, r, o - r._delay, 1)._lock = 0))
              : (i = o),
            o < 0 &&
              r._ts &&
              ((t -= o),
              ((!s && !n._dp) || (s && s.smoothChildTiming)) &&
                ((n._start += B(o / n._ts)), (n._time -= o), (n._tTime -= o)),
              n.shiftChildren(-o, !1, -1 / 0),
              (i = 0)),
            r._end > t && r._ts && (t = r._end),
            (r = a));
        (it(n, n === P && n._time > t ? n._time : t, 1, 1), (n._dirty = 0));
      }
      return n._tDur;
    }),
    (t.updateRoot = function (e) {
      if ((P._ts && (ke(P, qe(e, P)), (ge = Jt.frame)), Jt.frame >= ve)) {
        ve += i.autoSleep || 120;
        var t = P._first;
        if ((!t || !t._ts) && i.autoSleep && Jt._listeners.length < 2) {
          for (; t && !t._ts;) t = t._next;
          t || Jt.sleep();
        }
      }
    }),
    t
  );
})(ln);
V(un.prototype, { _lock: 0, _hasPause: 0, _forcing: 0 });
var dn = function (e, t, n, r, i, a, o) {
    var s = new Rn(this._pt, e, t, 0, 1, Mn, null, i),
      c = 0,
      l = 0,
      u,
      d,
      f,
      p,
      m,
      h,
      g,
      _;
    for (
      s.b = n,
        s.e = r,
        n += ``,
        r += ``,
        (g = ~r.indexOf(`random(`)) && (r = kt(r)),
        a && ((_ = [n, r]), a(_, e, t), (n = _[0]), (r = _[1])),
        d = n.match(M) || [];
      (u = M.exec(r));
    )
      ((p = u[0]),
        (m = r.substring(c, u.index)),
        f ? (f = (f + 1) % 5) : m.substr(-5) === `rgba(` && (f = 1),
        p !== d[l++] &&
          ((h = parseFloat(d[l - 1]) || 0),
          (s._pt = {
            _next: s._pt,
            p: m || l === 1 ? m : `,`,
            s: h,
            c: p.charAt(1) === `=` ? Te(h, p) - h : parseFloat(p) - h,
            m: f && f < 4 ? Math.round : 0,
          }),
          (c = M.lastIndex)));
    return (
      (s.c = c < r.length ? r.substring(c, r.length) : ``),
      (s.fp = o),
      (ee.test(r) || g) && (s.e = 0),
      (this._pt = s),
      s
    );
  },
  fn = function (e, t, n, r, a, o, s, c, l, u) {
    v(r) && (r = r(a || 0, e, o));
    var d = e[t],
      f =
        n === `get`
          ? v(d)
            ? l
              ? e[t.indexOf(`set`) || !v(e[`get` + t.substr(3)]) ? t : `get` + t.substr(3)](l)
              : e[t]()
            : d
          : n,
      p = v(d) ? (l ? Dn : En) : Tn,
      m;
    if (
      (_(r) &&
        (~r.indexOf(`random(`) && (r = kt(r)),
        r.charAt(1) === `=` && ((m = Te(f, r) + (dt(f) || 0)), (m || m === 0) && (r = m))),
      !u || f !== r || gn)
    )
      return !isNaN(f * r) && r !== ``
        ? ((m = new Rn(this._pt, e, t, +f || 0, r - (f || 0), typeof d == `boolean` ? jn : An, 0, p)),
          l && (m.fp = l),
          s && m.modifier(s, this, e),
          (this._pt = m))
        : (!d && !(t in e) && ce(t, r), dn.call(this, e, t, f, r, p, c || i.stringFilter, l));
  },
  pn = function (e, t, n, r, i) {
    if ((v(e) && (e = xn(e, i, t, n, r)), !x(e) || (e.style && e.nodeType) || E(e) || T(e)))
      return _(e) ? xn(e, i, t, n, r) : e;
    var a = {},
      o;
    for (o in e) a[o] = xn(e[o], i, t, n, r);
    return a;
  },
  mn = function (e, t, n, r, i, a) {
    var o, s, c, l;
    if (
      R[e] &&
      (o = new R[e]()).init(i, o.rawVars ? t[e] : pn(t[e], r, i, a, n), n, r, a) !== !1 &&
      ((n._pt = s = new Rn(n._pt, i, e, 0, 1, o.render, o, 0, o.priority)), n !== Ft)
    )
      for (c = n._ptLookup[n._targets.indexOf(i)], l = o._props.length; l--;) c[o._props[l]] = s;
    return o;
  },
  hn,
  gn,
  _n = function e(t, n, r) {
    var i = t.vars,
      c = i.ease,
      d = i.startAt,
      f = i.immediateRender,
      p = i.lazy,
      m = i.onUpdate,
      h = i.runBackwards,
      g = i.yoyoEase,
      _ = i.keyframes,
      v = i.autoRevert,
      y = t._dur,
      b = t._startAt,
      x = t._targets,
      C = t.parent,
      w = C && C.data === `nested` ? C.vars.targets : x,
      T = t._overwrite === `auto` && !o,
      E = t.timeline,
      D = i.easeReverse || g,
      O,
      k,
      A,
      j,
      M,
      ee,
      N,
      te,
      ne,
      re,
      ie,
      F,
      ae;
    if (
      (E && (!_ || !c) && (c = `none`),
      (t._ease = nn(c, a.ease)),
      (t._rEase = D && (nn(D) || t._ease)),
      (t._from = !E && !!i.runBackwards),
      t._from && (t.ratio = 1),
      !E || (_ && !i.stagger))
    ) {
      if (
        ((te = x[0] ? xe(x[0]).harness : 0),
        (F = te && i[te.prop]),
        (O = Fe(i, pe)),
        b &&
          (b._zTime < 0 && b.progress(1),
          n < 0 && h && f && !v ? b.render(-1, !0) : b.revert(h && y ? fe : de),
          (b._lazy = 0)),
        d)
      ) {
        if (
          (Be(
            (t._startAt = wn.set(
              x,
              V(
                {
                  data: `isStart`,
                  overwrite: !1,
                  parent: C,
                  immediateRender: !0,
                  lazy: !b && S(p),
                  startAt: null,
                  delay: 0,
                  onUpdate:
                    m &&
                    function () {
                      return Nt(t, `onUpdate`);
                    },
                  stagger: 0,
                },
                d,
              ),
            )),
          ),
          (t._startAt._dp = 0),
          (t._startAt._sat = t),
          n < 0 && (s || (!f && !v)) && t._startAt.revert(fe),
          f && y && n <= 0 && r <= 0)
        ) {
          n && (t._zTime = n);
          return;
        }
      } else if (h && y && !b) {
        if (
          (n && (f = !1),
          (A = V(
            {
              overwrite: !1,
              data: `isFromStart`,
              lazy: f && !b && S(p),
              immediateRender: f,
              stagger: 0,
              parent: C,
            },
            O,
          )),
          F && (A[te.prop] = F),
          Be((t._startAt = wn.set(x, A))),
          (t._startAt._dp = 0),
          (t._startAt._sat = t),
          n < 0 && (s ? t._startAt.revert(fe) : t._startAt.render(-1, !0)),
          (t._zTime = n),
          !f)
        )
          e(t._startAt, u, u);
        else if (!n) return;
      }
      for (t._pt = t._ptCache = 0, p = (y && S(p)) || (p && !y), k = 0; k < x.length; k++) {
        if (
          ((M = x[k]),
          (N = M._gsap || z(x)[k]._gsap),
          (t._ptLookup[k] = re = {}),
          he[N.id] && me.length && De(),
          (ie = w === x ? k : w.indexOf(M)),
          te &&
            (ne = new te()).init(M, F || O, t, ie, w) !== !1 &&
            ((t._pt = j = new Rn(t._pt, M, ne.name, 0, 1, ne.render, ne, 0, ne.priority)),
            ne._props.forEach(function (e) {
              re[e] = j;
            }),
            ne.priority && (ee = 1)),
          !te || F)
        )
          for (A in O)
            R[A] && (ne = mn(A, O, t, ie, M, w))
              ? ne.priority && (ee = 1)
              : (re[A] = j = fn.call(t, M, A, `get`, O[A], ie, w, 0, i.stringFilter));
        (t._op && t._op[k] && t.kill(M, t._op[k]),
          T && t._pt && ((hn = t), P.killTweensOf(M, re, t.globalTime(n)), (ae = !t.parent), (hn = 0)),
          t._pt && p && (he[N.id] = 1));
      }
      (ee && Ln(t), t._onInit && t._onInit(t));
    }
    ((t._onUpdate = m), (t._initted = (!t._op || t._pt) && !ae), _ && n <= 0 && E.render(l, !0, !0));
  },
  vn = function (e, t, n, r, i, a, o, s) {
    var c = ((e._pt && e._ptCache) || (e._ptCache = {}))[t],
      l,
      u,
      d,
      f;
    if (!c)
      for (c = e._ptCache[t] = [], d = e._ptLookup, f = e._targets.length; f--;) {
        if (((l = d[f][t]), l && l.d && l.d._pt))
          for (l = l.d._pt; l && l.p !== t && l.fp !== t;) l = l._next;
        if (!l)
          return (
            (gn = 1),
            (e.vars[t] = `+=0`),
            _n(e, o),
            (gn = 0),
            s ? le(t + ` not eligible for reset. Try splitting into individual properties`) : 1
          );
        c.push(l);
      }
    for (f = c.length; f--;)
      ((u = c[f]),
        (l = u._pt || u),
        (l.s = (r || r === 0) && !i ? r : l.s + (r || 0) + a * l.c),
        (l.c = n - l.s),
        u.e && (u.e = we(n) + dt(u.e)),
        u.b && (u.b = l.s + dt(u.b)));
  },
  yn = function (e, t) {
    var n = e[0] ? xe(e[0]).harness : 0,
      r = n && n.aliases,
      i,
      a,
      o,
      s;
    if (!r) return t;
    for (a in ((i = Ne({}, t)), r)) if (a in i) for (s = r[a].split(`,`), o = s.length; o--;) i[s[o]] = i[a];
    return i;
  },
  bn = function (e, t, n, r) {
    var i = t.ease || r || `power1.inOut`,
      a,
      o;
    if (E(t))
      ((o = n[e] || (n[e] = [])),
        t.forEach(function (e, n) {
          return o.push({ t: (n / (t.length - 1)) * 100, v: e, e: i });
        }));
    else
      for (a in t) ((o = n[a] || (n[a] = [])), a === `ease` || o.push({ t: parseFloat(e), v: t[a], e: i }));
  },
  xn = function (e, t, n, r, i) {
    return v(e) ? e.call(t, n, r, i) : _(e) && ~e.indexOf(`random(`) ? kt(e) : e;
  },
  Sn = be + `repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert`,
  Cn = {};
Ce(Sn + `,id,stagger,delay,duration,paused,scrollTrigger`, function (e) {
  return (Cn[e] = 1);
});
var wn = (function (e) {
  r(t, e);
  function t(t, r, a, s) {
    var c;
    (typeof r == `number` && ((a.duration = r), (r = a), (a = null)),
      (c = e.call(this, s ? r : Ie(r)) || this));
    var l = c.vars,
      d = l.duration,
      f = l.delay,
      p = l.immediateRender,
      m = l.stagger,
      h = l.overwrite,
      g = l.keyframes,
      _ = l.defaults,
      v = l.scrollTrigger,
      b = r.parent || P,
      C = (E(t) || T(t) ? y(t[0]) : `length` in r) ? [t] : gt(t),
      D,
      O,
      k,
      A,
      j,
      M,
      ee,
      N;
    if (
      ((c._targets = C.length
        ? z(C)
        : le(`GSAP target ` + t + ` not found. https://gsap.com`, !i.nullTargetWarn) || []),
      (c._ptLookup = []),
      (c._overwrite = h),
      g || m || w(d) || w(f))
    ) {
      r = c.vars;
      var te = r.easeReverse || r.yoyoEase;
      if (
        ((D = c.timeline =
          new un({
            data: `nested`,
            defaults: _ || {},
            targets: b && b.data === `nested` ? b.vars.targets : C,
          })),
        D.kill(),
        (D.parent = D._dp = n(c)),
        (D._start = 0),
        m || w(d) || w(f))
      ) {
        if (((A = C.length), (ee = m && yt(m)), x(m)))
          for (j in m) ~Sn.indexOf(j) && ((N ||= {}), (N[j] = m[j]));
        for (O = 0; O < A; O++)
          ((k = Fe(r, Cn)),
            (k.stagger = 0),
            te && (k.easeReverse = te),
            N && Ne(k, N),
            (M = C[O]),
            (k.duration = +xn(d, n(c), O, M, C)),
            (k.delay = (+xn(f, n(c), O, M, C) || 0) - c._delay),
            !m && A === 1 && k.delay && ((c._delay = f = k.delay), (c._start += f), (k.delay = 0)),
            D.to(M, k, ee ? ee(O, M, C) : 0),
            (D._ease = H.none));
        D.duration() ? (d = f = 0) : (c.timeline = 0);
      } else if (g) {
        (Ie(V(D.vars.defaults, { ease: `none` })), (D._ease = nn(g.ease || r.ease || `none`)));
        var ne = 0,
          re,
          ie,
          F;
        if (E(g))
          (g.forEach(function (e) {
            return D.to(C, e, `>`);
          }),
            D.duration());
        else {
          for (j in ((k = {}), g)) j === `ease` || j === `easeEach` || bn(j, g[j], k, g.easeEach);
          for (j in k)
            for (
              re = k[j].sort(function (e, t) {
                return e.t - t.t;
              }),
                ne = 0,
                O = 0;
              O < re.length;
              O++
            )
              ((ie = re[O]),
                (F = { ease: ie.e, duration: ((ie.t - (O ? re[O - 1].t : 0)) / 100) * d }),
                (F[j] = ie.v),
                D.to(C, F, ne),
                (ne += F.duration));
          D.duration() < d && D.to({}, { duration: d - D.duration() });
        }
      }
      d || c.duration((d = D.duration()));
    } else c.timeline = 0;
    return (
      h === !0 && !o && ((hn = n(c)), P.killTweensOf(C), (hn = 0)),
      Ze(b, n(c), a),
      r.reversed && c.reverse(),
      r.paused && c.paused(!0),
      (p || (!d && !g && c._start === B(b._time) && S(p) && We(n(c)) && b.data !== `nested`)) &&
        ((c._tTime = -u), c.render(Math.max(0, -f) || 0)),
      v && Qe(n(c), v),
      c
    );
  }
  var a = t.prototype;
  return (
    (a.render = function (e, t, n) {
      var r = this._time,
        i = this._tDur,
        a = this._dur,
        o = e < 0,
        s = e > i - u && !o ? i : e < u ? 0 : e,
        c,
        l,
        d,
        f,
        p,
        m,
        h,
        g;
      if (!a) nt(this, e, t, n);
      else if (
        s !== this._tTime ||
        !e ||
        n ||
        (!this._initted && this._tTime) ||
        (this._startAt && this._zTime < 0 !== o) ||
        this._lazy
      ) {
        if (((c = s), (g = this.timeline), this._repeat)) {
          if (((f = a + this._rDelay), this._repeat < -1 && o)) return this.totalTime(f * 100 + e, t, n);
          if (
            ((c = B(s % f)),
            s === i
              ? ((d = this._repeat), (c = a))
              : ((p = B(s / f)), (d = ~~p), d && d === p ? ((c = a), d--) : c > a && (c = a)),
            (m = this._yoyo && d & 1),
            m && (c = a - c),
            (p = Ke(this._tTime, f)),
            c === r && !n && this._initted && d === p)
          )
            return ((this._tTime = s), this);
          d !== p &&
            this.vars.repeatRefresh &&
            !m &&
            !this._lock &&
            c !== f &&
            this._initted &&
            ((this._lock = n = 1), (this.render(B(f * d), !0).invalidate()._lock = 0));
        }
        if (!this._initted) {
          if ($e(this, o ? e : c, n, t, s)) return ((this._tTime = 0), this);
          if (r !== this._time && !(n && this.vars.repeatRefresh && d !== p)) return this;
          if (a !== this._dur) return this.render(e, t, n);
        }
        if (this._rEase) {
          var _ = c < r;
          if (_ !== this._inv) {
            var v = _ ? r : a - r;
            ((this._inv = _),
              this._from && (this.ratio = 1 - this.ratio),
              (this._invRatio = this.ratio),
              (this._invTime = r),
              (this._invRecip = v ? (_ ? -1 : 1) / v : 0),
              (this._invScale = _ ? -this.ratio : 1 - this.ratio),
              (this._invEase = _ ? this._rEase : this._ease));
          }
          this.ratio = h =
            this._invRatio + this._invScale * this._invEase((c - this._invTime) * this._invRecip);
        } else this.ratio = h = this._ease(c / a);
        if (
          (this._from && (this.ratio = h = 1 - h),
          (this._tTime = s),
          (this._time = c),
          !this._act && this._ts && ((this._act = 1), (this._lazy = 0)),
          !r && s && !t && !p && (Nt(this, `onStart`), this._tTime !== s))
        )
          return this;
        for (l = this._pt; l;) (l.r(h, l.d), (l = l._next));
        ((g && g.render(e < 0 ? e : g._dur * g._ease(c / this._dur), t, n)) ||
          (this._startAt && (this._zTime = e)),
          this._onUpdate && !t && (o && Ue(this, e, t, n), Nt(this, `onUpdate`)),
          this._repeat && d !== p && this.vars.onRepeat && !t && this.parent && Nt(this, `onRepeat`),
          (s === this._tDur || !s) &&
            this._tTime === s &&
            (o && !this._onUpdate && Ue(this, e, !0, !0),
            (e || !a) && ((s === this._tDur && this._ts > 0) || (!s && this._ts < 0)) && Be(this, 1),
            !t &&
              (!o || r) &&
              (s || r || m) &&
              (Nt(this, s === i ? `onComplete` : `onReverseComplete`, !0),
              this._prom && !(s < i && this.timeScale() > 0) && this._prom())));
      }
      return this;
    }),
    (a.targets = function () {
      return this._targets;
    }),
    (a.invalidate = function (t) {
      return (
        (!t || !this.vars.runBackwards) && (this._startAt = 0),
        (this._pt = this._op = this._onUpdate = this._lazy = this.ratio = 0),
        (this._ptLookup = []),
        this.timeline && this.timeline.invalidate(t),
        e.prototype.invalidate.call(this, t)
      );
    }),
    (a.resetTo = function (e, t, n, r, i) {
      (qt || Jt.wake(), this._ts || this.play());
      var a = Math.min(this._dur, (this._dp._time - this._start) * this._ts),
        o;
      return (
        this._initted || _n(this, a),
        (o = this._ease(a / this._dur)),
        vn(this, e, t, n, r, o, a, i)
          ? this.resetTo(e, t, n, r, 1)
          : (Ye(this, 0),
            this.parent || Re(this._dp, this, `_first`, `_last`, this._dp._sort ? `_start` : 0),
            this.render(0))
      );
    }),
    (a.kill = function (e, t) {
      if ((t === void 0 && (t = `all`), !e && (!t || t === `all`)))
        return (
          (this._lazy = this._pt = 0),
          this.parent ? Pt(this) : this.scrollTrigger && this.scrollTrigger.kill(!!s),
          this
        );
      if (this.timeline) {
        var n = this.timeline.totalDuration();
        return (
          this.timeline.killTweensOf(e, t, hn && hn.vars.overwrite !== !0)._first || Pt(this),
          this.parent &&
            n !== this.timeline.totalDuration() &&
            it(this, (this._dur * this.timeline._tDur) / n, 0, 1),
          this
        );
      }
      var r = this._targets,
        i = e ? gt(e) : r,
        a = this._ptLookup,
        o = this._pt,
        c,
        l,
        u,
        d,
        f,
        p,
        m;
      if ((!t || t === `all`) && Le(r, i)) return (t === `all` && (this._pt = 0), Pt(this));
      for (
        c = this._op = this._op || [],
          t !== `all` &&
            (_(t) &&
              ((f = {}),
              Ce(t, function (e) {
                return (f[e] = 1);
              }),
              (t = f)),
            (t = yn(r, t))),
          m = r.length;
        m--;
      )
        if (~i.indexOf(r[m]))
          for (f in ((l = a[m]),
          t === `all` ? ((c[m] = t), (d = l), (u = {})) : ((u = c[m] = c[m] || {}), (d = t)),
          d))
            ((p = l && l[f]),
              p && ((!(`kill` in p.d) || p.d.kill(f) === !0) && ze(this, p, `_pt`), delete l[f]),
              u !== `all` && (u[f] = 1));
      return (this._initted && !this._pt && o && Pt(this), this);
    }),
    (t.to = function (e, n) {
      return new t(e, n, arguments[2]);
    }),
    (t.from = function (e, t) {
      return ct(1, arguments);
    }),
    (t.delayedCall = function (e, n, r, i) {
      return new t(n, 0, {
        immediateRender: !1,
        lazy: !1,
        overwrite: !1,
        delay: e,
        onComplete: n,
        onReverseComplete: n,
        onCompleteParams: r,
        onReverseCompleteParams: r,
        callbackScope: i,
      });
    }),
    (t.fromTo = function (e, t, n) {
      return ct(2, arguments);
    }),
    (t.set = function (e, n) {
      return ((n.duration = 0), n.repeatDelay || (n.repeat = 0), new t(e, n));
    }),
    (t.killTweensOf = function (e, t, n) {
      return P.killTweensOf(e, t, n);
    }),
    t
  );
})(ln);
(V(wn.prototype, { _targets: [], _lazy: 0, _startAt: 0, _op: 0, _onInit: 0 }),
  Ce(`staggerTo,staggerFrom,staggerFromTo`, function (e) {
    wn[e] = function () {
      var t = new un(),
        n = pt.call(arguments, 0);
      return (n.splice(e === `staggerFromTo` ? 5 : 4, 0, 0), t[e].apply(t, n));
    };
  }));
var Tn = function (e, t, n) {
    return (e[t] = n);
  },
  En = function (e, t, n) {
    return e[t](n);
  },
  Dn = function (e, t, n, r) {
    return e[t](r.fp, n);
  },
  On = function (e, t, n) {
    return e.setAttribute(t, n);
  },
  kn = function (e, t) {
    return v(e[t]) ? En : b(e[t]) && e.setAttribute ? On : Tn;
  },
  An = function (e, t) {
    return t.set(t.t, t.p, Math.round((t.s + t.c * e) * 1e6) / 1e6, t);
  },
  jn = function (e, t) {
    return t.set(t.t, t.p, !!(t.s + t.c * e), t);
  },
  Mn = function (e, t) {
    var n = t._pt,
      r = ``;
    if (!e && t.b) r = t.b;
    else if (e === 1 && t.e) r = t.e;
    else {
      for (; n;)
        ((r = n.p + (n.m ? n.m(n.s + n.c * e) : Math.round((n.s + n.c * e) * 1e4) / 1e4) + r), (n = n._next));
      r += t.c;
    }
    t.set(t.t, t.p, r, t);
  },
  Nn = function (e, t) {
    for (var n = t._pt; n;) (n.r(e, n.d), (n = n._next));
  },
  Pn = function (e, t, n, r) {
    for (var i = this._pt, a; i;) ((a = i._next), i.p === r && i.modifier(e, t, n), (i = a));
  },
  Fn = function (e) {
    for (var t = this._pt, n, r; t;)
      ((r = t._next), (t.p === e && !t.op) || t.op === e ? ze(this, t, `_pt`) : t.dep || (n = 1), (t = r));
    return !n;
  },
  In = function (e, t, n, r) {
    r.mSet(e, t, r.m.call(r.tween, n, r.mt), r);
  },
  Ln = function (e) {
    for (var t = e._pt, n, r, i, a; t;) {
      for (n = t._next, r = i; r && r.pr > t.pr;) r = r._next;
      ((t._prev = r ? r._prev : a) ? (t._prev._next = t) : (i = t),
        (t._next = r) ? (r._prev = t) : (a = t),
        (t = n));
    }
    e._pt = i;
  },
  Rn = (function () {
    function e(e, t, n, r, i, a, o, s, c) {
      ((this.t = t),
        (this.s = r),
        (this.c = i),
        (this.p = n),
        (this.r = a || An),
        (this.d = o || this),
        (this.set = s || Tn),
        (this.pr = c || 0),
        (this._next = e),
        e && (e._prev = this));
    }
    var t = e.prototype;
    return (
      (t.modifier = function (e, t, n) {
        ((this.mSet = this.mSet || this.set), (this.set = In), (this.m = e), (this.mt = n), (this.tween = t));
      }),
      e
    );
  })();
(Ce(
  be +
    `parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse`,
  function (e) {
    return (pe[e] = 1);
  },
),
  (F.TweenMax = F.TweenLite = wn),
  (F.TimelineLite = F.TimelineMax = un),
  (P = new un({ sortChildren: !1, defaults: a, autoRemoveChildren: !0, id: `root`, smoothChildTiming: !0 })),
  (i.stringFilter = Kt));
var zn = [],
  Bn = {},
  Vn = [],
  Hn = 0,
  Un = 0,
  Wn = function (e) {
    return (Bn[e] || Vn).map(function (e) {
      return e();
    });
  },
  Gn = function () {
    var e = Date.now(),
      t = [];
    e - Hn > 2 &&
      (Wn(`matchMediaInit`),
      zn.forEach(function (e) {
        var n = e.queries,
          r = e.conditions,
          i,
          a,
          o,
          s;
        for (a in n) ((i = ne.matchMedia(n[a]).matches), i && (o = 1), i !== r[a] && ((r[a] = i), (s = 1)));
        s && (e.revert(), o && t.push(e));
      }),
      Wn(`matchMediaRevert`),
      t.forEach(function (e) {
        return e.onMatch(e, function (t) {
          return e.add(null, t);
        });
      }),
      (Hn = e),
      Wn(`matchMedia`));
  },
  Kn = (function () {
    function e(e, t) {
      ((this.selector = t && _t(t)),
        (this.data = []),
        (this._r = []),
        (this.isReverted = !1),
        (this.id = Un++),
        e && this.add(e));
    }
    var t = e.prototype;
    return (
      (t.add = function (e, t, n) {
        v(e) && ((n = t), (t = e), (e = v));
        var r = this,
          i = function () {
            var e = c,
              i = r.selector,
              a;
            return (
              e && e !== r && e.data.push(r),
              n && (r.selector = _t(n)),
              (c = r),
              (a = t.apply(r, arguments)),
              v(a) && r._r.push(a),
              (c = e),
              (r.selector = i),
              (r.isReverted = !1),
              a
            );
          };
        return (
          (r.last = i),
          e === v
            ? i(r, function (e) {
                return r.add(null, e);
              })
            : e
              ? (r[e] = i)
              : i
        );
      }),
      (t.ignore = function (e) {
        var t = c;
        ((c = null), e(this), (c = t));
      }),
      (t.getTweens = function () {
        var t = [];
        return (
          this.data.forEach(function (n) {
            return n instanceof e
              ? t.push.apply(t, n.getTweens())
              : n instanceof wn && !(n.parent && n.parent.data === `nested`) && t.push(n);
          }),
          t
        );
      }),
      (t.clear = function () {
        this._r.length = this.data.length = 0;
      }),
      (t.kill = function (e, t) {
        var n = this;
        if (
          (e
            ? (function () {
                for (var t = n.getTweens(), r = n.data.length, i; r--;)
                  ((i = n.data[r]),
                    i.data === `isFlip` &&
                      (i.revert(),
                      i.getChildren(!0, !0, !1).forEach(function (e) {
                        return t.splice(t.indexOf(e), 1);
                      })));
                for (
                  t
                    .map(function (e) {
                      return {
                        g:
                          e._dur || e._delay || (e._sat && !e._sat.vars.immediateRender)
                            ? e.globalTime(0)
                            : -1 / 0,
                        t: e,
                      };
                    })
                    .sort(function (e, t) {
                      return t.g - e.g || -1 / 0;
                    })
                    .forEach(function (t) {
                      return t.t.revert(e);
                    }),
                    r = n.data.length;
                  r--;
                )
                  ((i = n.data[r]),
                    i instanceof un
                      ? i.data !== `nested` && (i.scrollTrigger && i.scrollTrigger.revert(), i.kill())
                      : !(i instanceof wn) && i.revert && i.revert(e));
                (n._r.forEach(function (t) {
                  return t(e, n);
                }),
                  (n.isReverted = !0));
              })()
            : this.data.forEach(function (e) {
                return e.kill && e.kill();
              }),
          this.clear(),
          t)
        )
          for (var r = zn.length; r--;) zn[r].id === this.id && zn.splice(r, 1);
      }),
      (t.revert = function (e) {
        this.kill(e || {});
      }),
      e
    );
  })(),
  qn = (function () {
    function e(e) {
      ((this.contexts = []), (this.scope = e), c && c.data.push(this));
    }
    var t = e.prototype;
    return (
      (t.add = function (e, t, n) {
        x(e) || (e = { matches: e });
        var r = new Kn(0, n || this.scope),
          i = (r.conditions = {}),
          a,
          o,
          s;
        for (o in (c && !r.selector && (r.selector = c.selector),
        this.contexts.push(r),
        (t = r.add(`onMatch`, t)),
        (r.queries = e),
        e))
          o === `all`
            ? (s = 1)
            : ((a = ne.matchMedia(e[o])),
              a &&
                (zn.indexOf(r) < 0 && zn.push(r),
                (i[o] = a.matches) && (s = 1),
                a.addListener ? a.addListener(Gn) : a.addEventListener(`change`, Gn)));
        return (
          s &&
            t(r, function (e) {
              return r.add(null, e);
            }),
          this
        );
      }),
      (t.revert = function (e) {
        this.kill(e || {});
      }),
      (t.kill = function (e) {
        this.contexts.forEach(function (t) {
          return t.kill(e, !0);
        });
      }),
      e
    );
  })(),
  Jn = {
    registerPlugin: function () {
      [...arguments].forEach(function (e) {
        return Lt(e);
      });
    },
    timeline: function (e) {
      return new un(e);
    },
    getTweensOf: function (e, t) {
      return P.getTweensOf(e, t);
    },
    getProperty: function (e, t, n, r) {
      _(e) && (e = gt(e)[0]);
      var i = xe(e || {}).get,
        a = n ? je : Ae;
      return (
        n === `native` && (n = ``),
        e &&
          (t
            ? a(((R[t] && R[t].get) || i)(e, t, n, r))
            : function (t, n, r) {
                return a(((R[t] && R[t].get) || i)(e, t, n, r));
              })
      );
    },
    quickSetter: function (e, t, n) {
      if (((e = gt(e)), e.length > 1)) {
        var r = e.map(function (e) {
            return Qn.quickSetter(e, t, n);
          }),
          i = r.length;
        return function (e) {
          for (var t = i; t--;) r[t](e);
        };
      }
      e = e[0] || {};
      var a = R[t],
        o = xe(e),
        s = (o.harness && (o.harness.aliases || {})[t]) || t,
        c = a
          ? function (t) {
              var r = new a();
              ((Ft._pt = 0), r.init(e, n ? t + n : t, Ft, 0, [e]), r.render(1, r), Ft._pt && Nn(1, Ft));
            }
          : o.set(e, s);
      return a
        ? c
        : function (t) {
            return c(e, s, n ? t + n : t, o, 1);
          };
    },
    quickTo: function (e, t, n) {
      var r,
        i = Qn.to(e, V(((r = {}), (r[t] = `+=0.1`), (r.paused = !0), (r.stagger = 0), r), n || {})),
        a = function (e, n, r) {
          return i.resetTo(t, e, n, r);
        };
      return ((a.tween = i), a);
    },
    isTweening: function (e) {
      return P.getTweensOf(e, !0).length > 0;
    },
    defaults: function (e) {
      return (e && e.ease && (e.ease = nn(e.ease, a.ease)), Pe(a, e || {}));
    },
    config: function (e) {
      return Pe(i, e || {});
    },
    registerEffect: function (e) {
      var t = e.name,
        n = e.effect,
        r = e.plugins,
        i = e.defaults,
        a = e.extendTimeline;
      ((r || ``).split(`,`).forEach(function (e) {
        return e && !R[e] && !F[e] && le(t + ` effect requires ` + e + ` plugin.`);
      }),
        (_e[t] = function (e, t, r) {
          return n(gt(e), V(t || {}, i), r);
        }),
        a &&
          (un.prototype[t] = function (e, n, r) {
            return this.add(_e[t](e, x(n) ? n : (r = n) && {}, this), r);
          }));
    },
    registerEase: function (e, t) {
      H[e] = nn(t);
    },
    parseEase: function (e, t) {
      return arguments.length ? nn(e, t) : H;
    },
    getById: function (e) {
      return P.getById(e);
    },
    exportRoot: function (e, t) {
      e === void 0 && (e = {});
      var n = new un(e),
        r,
        i;
      for (
        n.smoothChildTiming = S(e.smoothChildTiming),
          P.remove(n),
          n._dp = 0,
          n._time = n._tTime = P._time,
          r = P._first;
        r;
      )
        ((i = r._next),
          (t || !(!r._dur && r instanceof wn && r.vars.onComplete === r._targets[0])) &&
            Ze(n, r, r._start - r._delay),
          (r = i));
      return (Ze(P, n, 0), n);
    },
    context: function (e, t) {
      return e ? new Kn(e, t) : c;
    },
    matchMedia: function (e) {
      return new qn(e);
    },
    matchMediaRefresh: function () {
      return (
        zn.forEach(function (e) {
          var t = e.conditions,
            n,
            r;
          for (r in t) t[r] && ((t[r] = !1), (n = 1));
          n && e.revert();
        }) || Gn()
      );
    },
    addEventListener: function (e, t) {
      var n = Bn[e] || (Bn[e] = []);
      ~n.indexOf(t) || n.push(t);
    },
    removeEventListener: function (e, t) {
      var n = Bn[e],
        r = n && n.indexOf(t);
      r >= 0 && n.splice(r, 1);
    },
    utils: {
      wrap: Dt,
      wrapYoyo: Ot,
      distribute: yt,
      random: St,
      snap: xt,
      normalize: Tt,
      getUnit: dt,
      clamp: ft,
      splitColor: Vt,
      toArray: gt,
      selector: _t,
      mapRange: At,
      pipe: Ct,
      unitize: wt,
      interpolate: jt,
      shuffle: vt,
    },
    install: se,
    effects: _e,
    ticker: Jt,
    updateRoot: un.updateRoot,
    plugins: R,
    globalTimeline: P,
    core: {
      PropTween: Rn,
      globals: ue,
      Tween: wn,
      Timeline: un,
      Animation: ln,
      getCache: xe,
      _removeLinkedListItem: ze,
      reverting: function () {
        return s;
      },
      context: function (e) {
        return (e && c && (c.data.push(e), (e._ctx = c)), c);
      },
      suppressOverwrites: function (e) {
        return (o = e);
      },
    },
  };
(Ce(`to,from,fromTo,delayedCall,set,killTweensOf`, function (e) {
  return (Jn[e] = wn[e]);
}),
  Jt.add(un.updateRoot),
  (Ft = Jn.to({}, { duration: 0 })));
var Yn = function (e, t) {
    for (var n = e._pt; n && n.p !== t && n.op !== t && n.fp !== t;) n = n._next;
    return n;
  },
  Xn = function (e, t) {
    var n = e._targets,
      r,
      i,
      a;
    for (r in t)
      for (i = n.length; i--;)
        ((a = e._ptLookup[i][r]),
          (a &&= a.d) && (a._pt && (a = Yn(a, r)), a && a.modifier && a.modifier(t[r], e, n[i], r)));
  },
  Zn = function (e, t) {
    return {
      name: e,
      headless: 1,
      rawVars: 1,
      init: function (e, n, r) {
        r._onInit = function (e) {
          var r, i;
          if (
            (_(n) &&
              ((r = {}),
              Ce(n, function (e) {
                return (r[e] = 1);
              }),
              (n = r)),
            t)
          ) {
            for (i in ((r = {}), n)) r[i] = t(n[i]);
            n = r;
          }
          Xn(e, n);
        };
      },
    };
  },
  Qn =
    Jn.registerPlugin(
      {
        name: `attr`,
        init: function (e, t, n, r, i) {
          var a, o, s;
          for (a in ((this.tween = n), t))
            ((s = e.getAttribute(a) || ``),
              (o = this.add(e, `setAttribute`, (s || 0) + ``, t[a], r, i, 0, 0, a)),
              (o.op = a),
              (o.b = s),
              this._props.push(a));
        },
        render: function (e, t) {
          for (var n = t._pt; n;) (s ? n.set(n.t, n.p, n.b, n) : n.r(e, n.d), (n = n._next));
        },
      },
      {
        name: `endArray`,
        headless: 1,
        init: function (e, t) {
          for (var n = t.length; n--;) this.add(e, n, e[n] || 0, t[n], 0, 0, 0, 0, 0, 1);
        },
      },
      Zn(`roundProps`, bt),
      Zn(`modifiers`),
      Zn(`snap`, xt),
    ) || Jn;
((wn.version = un.version = Qn.version = `3.15.0`),
  (oe = 1),
  C() && Yt(),
  H.Power0,
  H.Power1,
  H.Power2,
  H.Power3,
  H.Power4,
  H.Linear,
  H.Quad,
  H.Cubic,
  H.Quart,
  H.Quint,
  H.Strong,
  H.Elastic,
  H.Back,
  H.SteppedEase,
  H.Bounce,
  H.Sine,
  H.Expo,
  H.Circ);
var $n,
  er,
  tr,
  nr,
  rr,
  ir,
  ar,
  or = function () {
    return typeof window < `u`;
  },
  sr = {},
  cr = 180 / Math.PI,
  lr = Math.PI / 180,
  ur = Math.atan2,
  dr = 1e8,
  fr = /([A-Z])/g,
  pr = /(left|right|width|margin|padding|x)/i,
  mr = /[\s,\(]\S/,
  hr = { autoAlpha: `opacity,visibility`, scale: `scaleX,scaleY`, alpha: `opacity` },
  gr = function (e, t) {
    return t.set(t.t, t.p, Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u, t);
  },
  _r = function (e, t) {
    return t.set(t.t, t.p, e === 1 ? t.e : Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u, t);
  },
  vr = function (e, t) {
    return t.set(t.t, t.p, e ? Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u : t.b, t);
  },
  yr = function (e, t) {
    return t.set(t.t, t.p, e === 1 ? t.e : e ? Math.round((t.s + t.c * e) * 1e4) / 1e4 + t.u : t.b, t);
  },
  br = function (e, t) {
    var n = t.s + t.c * e;
    t.set(t.t, t.p, ~~(n + (n < 0 ? -0.5 : 0.5)) + t.u, t);
  },
  xr = function (e, t) {
    return t.set(t.t, t.p, e ? t.e : t.b, t);
  },
  Sr = function (e, t) {
    return t.set(t.t, t.p, e === 1 ? t.e : t.b, t);
  },
  Cr = function (e, t, n) {
    return (e.style[t] = n);
  },
  wr = function (e, t, n) {
    return e.style.setProperty(t, n);
  },
  Tr = function (e, t, n) {
    return (e._gsap[t] = n);
  },
  Er = function (e, t, n) {
    return (e._gsap.scaleX = e._gsap.scaleY = n);
  },
  Dr = function (e, t, n, r, i) {
    var a = e._gsap;
    ((a.scaleX = a.scaleY = n), a.renderTransform(i, a));
  },
  Or = function (e, t, n, r, i) {
    var a = e._gsap;
    ((a[t] = n), a.renderTransform(i, a));
  },
  kr = `transform`,
  Ar = kr + `Origin`,
  jr = function e(t, n) {
    var r = this,
      i = this.target,
      a = i.style,
      o = i._gsap;
    if (t in sr && a) {
      if (((this.tfm = this.tfm || {}), t !== `transform`))
        ((t = hr[t] || t),
          ~t.indexOf(`,`)
            ? t.split(`,`).forEach(function (e) {
                return (r.tfm[e] = Xr(i, e));
              })
            : (this.tfm[t] = o.x ? o[t] : Xr(i, t)),
          t === Ar && (this.tfm.zOrigin = o.zOrigin));
      else
        return hr.transform.split(`,`).forEach(function (t) {
          return e.call(r, t, n);
        });
      if (this.props.indexOf(kr) >= 0) return;
      (o.svg && ((this.svgo = i.getAttribute(`data-svg-origin`)), this.props.push(Ar, n, ``)), (t = kr));
    }
    (a || n) && this.props.push(t, n, a[t]);
  },
  Mr = function (e) {
    e.translate && (e.removeProperty(`translate`), e.removeProperty(`scale`), e.removeProperty(`rotate`));
  },
  Nr = function () {
    for (var e = this.props, t = this.target, n = t.style, r = t._gsap, i = 0, a; i < e.length; i += 3)
      e[i + 1]
        ? e[i + 1] === 2
          ? t[e[i]](e[i + 2])
          : (t[e[i]] = e[i + 2])
        : e[i + 2]
          ? (n[e[i]] = e[i + 2])
          : n.removeProperty(e[i].substr(0, 2) === `--` ? e[i] : e[i].replace(fr, `-$1`).toLowerCase());
    if (this.tfm) {
      for (a in this.tfm) r[a] = this.tfm[a];
      (r.svg && (r.renderTransform(), t.setAttribute(`data-svg-origin`, this.svgo || ``)),
        (i = ar()),
        (!i || !i.isStart) &&
          !n[kr] &&
          (Mr(n),
          r.zOrigin && n[Ar] && ((n[Ar] += ` ` + r.zOrigin + `px`), (r.zOrigin = 0), r.renderTransform()),
          (r.uncache = 1)));
    }
  },
  Pr = function (e, t) {
    var n = { target: e, props: [], revert: Nr, save: jr };
    return (
      e._gsap || Qn.core.getCache(e),
      t &&
        e.style &&
        e.nodeType &&
        t.split(`,`).forEach(function (e) {
          return n.save(e);
        }),
      n
    );
  },
  Fr,
  Ir = function (e, t) {
    var n = er.createElementNS
      ? er.createElementNS((t || `http://www.w3.org/1999/xhtml`).replace(/^https/, `http`), e)
      : er.createElement(e);
    return n && n.style ? n : er.createElement(e);
  },
  Lr = function e(t, n, r) {
    var i = getComputedStyle(t);
    return (
      i[n] ||
      i.getPropertyValue(n.replace(fr, `-$1`).toLowerCase()) ||
      i.getPropertyValue(n) ||
      (!r && e(t, zr(n) || n, 1)) ||
      ``
    );
  },
  Rr = `O,Moz,ms,Ms,Webkit`.split(`,`),
  zr = function (e, t, n) {
    var r = (t || rr).style,
      i = 5;
    if (e in r && !n) return e;
    for (e = e.charAt(0).toUpperCase() + e.substr(1); i-- && !(Rr[i] + e in r););
    return i < 0 ? null : (i === 3 ? `ms` : i >= 0 ? Rr[i] : ``) + e;
  },
  Br = function () {
    or() &&
      window.document &&
      (($n = window),
      (er = $n.document),
      (tr = er.documentElement),
      (rr = Ir(`div`) || { style: {} }),
      Ir(`div`),
      (kr = zr(kr)),
      (Ar = kr + `Origin`),
      (rr.style.cssText = `border-width:0;line-height:0;position:absolute;padding:0`),
      (Fr = !!zr(`perspective`)),
      (ar = Qn.core.reverting),
      (nr = 1));
  },
  Vr = function (e) {
    var t = e.ownerSVGElement,
      n = Ir(`svg`, (t && t.getAttribute(`xmlns`)) || `http://www.w3.org/2000/svg`),
      r = e.cloneNode(!0),
      i;
    ((r.style.display = `block`), n.appendChild(r), tr.appendChild(n));
    try {
      i = r.getBBox();
    } catch {}
    return (n.removeChild(r), tr.removeChild(n), i);
  },
  Hr = function (e, t) {
    for (var n = t.length; n--;) if (e.hasAttribute(t[n])) return e.getAttribute(t[n]);
  },
  Ur = function (e) {
    var t, n;
    try {
      t = e.getBBox();
    } catch {
      ((t = Vr(e)), (n = 1));
    }
    return (
      (t && (t.width || t.height)) || n || (t = Vr(e)),
      t && !t.width && !t.x && !t.y
        ? { x: +Hr(e, [`x`, `cx`, `x1`]) || 0, y: +Hr(e, [`y`, `cy`, `y1`]) || 0, width: 0, height: 0 }
        : t
    );
  },
  Wr = function (e) {
    return !(!e.getCTM || (e.parentNode && !e.ownerSVGElement) || !Ur(e));
  },
  Gr = function (e, t) {
    if (t) {
      var n = e.style,
        r;
      (t in sr && t !== Ar && (t = kr),
        n.removeProperty
          ? ((r = t.substr(0, 2)),
            (r === `ms` || t.substr(0, 6) === `webkit`) && (t = `-` + t),
            n.removeProperty(r === `--` ? t : t.replace(fr, `-$1`).toLowerCase()))
          : n.removeAttribute(t));
    }
  },
  Kr = function (e, t, n, r, i, a) {
    var o = new Rn(e._pt, t, n, 0, 1, a ? Sr : xr);
    return ((e._pt = o), (o.b = r), (o.e = i), e._props.push(n), o);
  },
  qr = { deg: 1, rad: 1, turn: 1 },
  Jr = { grid: 1, flex: 1 },
  Yr = function e(t, n, r, i) {
    var a = parseFloat(r) || 0,
      o = (r + ``).trim().substr((a + ``).length) || `px`,
      s = rr.style,
      c = pr.test(n),
      l = t.tagName.toLowerCase() === `svg`,
      u = (l ? `client` : `offset`) + (c ? `Width` : `Height`),
      d = 100,
      f = i === `px`,
      p = i === `%`,
      m,
      h,
      g,
      _;
    if (i === o || !a || qr[i] || qr[o]) return a;
    if (
      (o !== `px` && !f && (a = e(t, n, r, `px`)),
      (_ = t.getCTM && Wr(t)),
      (p || o === `%`) && (sr[n] || ~n.indexOf(`adius`)))
    )
      return ((m = _ ? t.getBBox()[c ? `width` : `height`] : t[u]), we(p ? (a / m) * d : (a / 100) * m));
    if (
      ((s[c ? `width` : `height`] = d + (f ? o : i)),
      (h = (i !== `rem` && ~n.indexOf(`adius`)) || (i === `em` && t.appendChild && !l) ? t : t.parentNode),
      _ && (h = (t.ownerSVGElement || {}).parentNode),
      (!h || h === er || !h.appendChild) && (h = er.body),
      (g = h._gsap),
      g && p && g.width && c && g.time === Jt.time && !g.uncache)
    )
      return we((a / g.width) * d);
    if (p && (n === `height` || n === `width`)) {
      var v = t.style[n];
      ((t.style[n] = d + i), (m = t[u]), v ? (t.style[n] = v) : Gr(t, n));
    } else
      ((p || o === `%`) && !Jr[Lr(h, `display`)] && (s.position = Lr(t, `position`)),
        h === t && (s.position = `static`),
        h.appendChild(rr),
        (m = rr[u]),
        h.removeChild(rr),
        (s.position = `absolute`));
    return (
      c && p && ((g = xe(h)), (g.time = Jt.time), (g.width = h[u])),
      we(f ? (m * a) / d : m && a ? (d / m) * a : 0)
    );
  },
  Xr = function (e, t, n, r) {
    var i;
    return (
      nr || Br(),
      t in hr && t !== `transform` && ((t = hr[t]), ~t.indexOf(`,`) && (t = t.split(`,`)[0])),
      sr[t] && t !== `transform`
        ? ((i = ci(e, r)),
          (i = t === `transformOrigin` ? (i.svg ? i.origin : li(Lr(e, Ar)) + ` ` + i.zOrigin + `px`) : i[t]))
        : ((i = e.style[t]),
          (!i || i === `auto` || r || ~(i + ``).indexOf(`calc(`)) &&
            (i = (ti[t] && ti[t](e, t, n)) || Lr(e, t) || Se(e, t) || +(t === `opacity`))),
      n && !~(i + ``).trim().indexOf(` `) ? Yr(e, t, i, n) + n : i
    );
  },
  Zr = function (e, t, n, r) {
    if (!n || n === `none`) {
      var a = zr(t, e, 1),
        o = a && Lr(e, a, 1);
      o && o !== n ? ((t = a), (n = o)) : t === `borderColor` && (n = Lr(e, `borderTopColor`));
    }
    var s = new Rn(this._pt, e.style, t, 0, 1, Mn),
      c = 0,
      l = 0,
      u,
      d,
      f,
      p,
      m,
      h,
      g,
      _,
      v,
      y,
      b,
      x;
    if (
      ((s.b = n),
      (s.e = r),
      (n += ``),
      (r += ``),
      r.substring(0, 6) === `var(--` && (r = Lr(e, r.substring(4, r.indexOf(`)`)))),
      r === `auto` &&
        ((h = e.style[t]), (e.style[t] = r), (r = Lr(e, t) || r), h ? (e.style[t] = h) : Gr(e, t)),
      (u = [n, r]),
      Kt(u),
      (n = u[0]),
      (r = u[1]),
      (f = n.match(j) || []),
      (x = r.match(j) || []),
      x.length)
    ) {
      for (; (d = j.exec(r));)
        ((g = d[0]),
          (v = r.substring(c, d.index)),
          m ? (m = (m + 1) % 5) : (v.substr(-5) === `rgba(` || v.substr(-5) === `hsla(`) && (m = 1),
          g !== (h = f[l++] || ``) &&
            ((p = parseFloat(h) || 0),
            (b = h.substr((p + ``).length)),
            g.charAt(1) === `=` && (g = Te(p, g) + b),
            (_ = parseFloat(g)),
            (y = g.substr((_ + ``).length)),
            (c = j.lastIndex - y.length),
            y || ((y = y || i.units[t] || b), c === r.length && ((r += y), (s.e += y))),
            b !== y && (p = Yr(e, t, h, y) || 0),
            (s._pt = {
              _next: s._pt,
              p: v || l === 1 ? v : `,`,
              s: p,
              c: _ - p,
              m: (m && m < 4) || t === `zIndex` ? Math.round : 0,
            })));
      s.c = c < r.length ? r.substring(c, r.length) : ``;
    } else s.r = t === `display` && r === `none` ? Sr : xr;
    return (ee.test(r) && (s.e = 0), (this._pt = s), s);
  },
  Qr = { top: `0%`, bottom: `100%`, left: `0%`, right: `100%`, center: `50%` },
  $r = function (e) {
    var t = e.split(` `),
      n = t[0],
      r = t[1] || `50%`;
    return (
      (n === `top` || n === `bottom` || r === `left` || r === `right`) && ((e = n), (n = r), (r = e)),
      (t[0] = Qr[n] || n),
      (t[1] = Qr[r] || r),
      t.join(` `)
    );
  },
  ei = function (e, t) {
    if (t.tween && t.tween._time === t.tween._dur) {
      var n = t.t,
        r = n.style,
        i = t.u,
        a = n._gsap,
        o,
        s,
        c;
      if (i === `all` || i === !0) ((r.cssText = ``), (s = 1));
      else
        for (i = i.split(`,`), c = i.length; --c > -1;)
          ((o = i[c]), sr[o] && ((s = 1), (o = o === `transformOrigin` ? Ar : kr)), Gr(n, o));
      s &&
        (Gr(n, kr),
        a &&
          (a.svg && n.removeAttribute(`transform`),
          (r.scale = r.rotate = r.translate = `none`),
          ci(n, 1),
          (a.uncache = 1),
          Mr(r)));
    }
  },
  ti = {
    clearProps: function (e, t, n, r, i) {
      if (i.data !== `isFromStart`) {
        var a = (e._pt = new Rn(e._pt, t, n, 0, 0, ei));
        return ((a.u = r), (a.pr = -10), (a.tween = i), e._props.push(n), 1);
      }
    },
  },
  ni = [1, 0, 0, 1, 0, 0],
  ri = {},
  ii = function (e) {
    return e === `matrix(1, 0, 0, 1, 0, 0)` || e === `none` || !e;
  },
  ai = function (e) {
    var t = Lr(e, kr);
    return ii(t) ? ni : t.substr(7).match(A).map(we);
  },
  oi = function (e, t) {
    var n = e._gsap || xe(e),
      r = e.style,
      i = ai(e),
      a,
      o,
      s,
      c;
    return n.svg && e.getAttribute(`transform`)
      ? ((s = e.transform.baseVal.consolidate().matrix),
        (i = [s.a, s.b, s.c, s.d, s.e, s.f]),
        i.join(`,`) === `1,0,0,1,0,0` ? ni : i)
      : (i === ni &&
          !e.offsetParent &&
          e !== tr &&
          !n.svg &&
          ((s = r.display),
          (r.display = `block`),
          (a = e.parentNode),
          (!a || (!e.offsetParent && !e.getBoundingClientRect().width)) &&
            ((c = 1), (o = e.nextElementSibling), tr.appendChild(e)),
          (i = ai(e)),
          s ? (r.display = s) : Gr(e, `display`),
          c && (o ? a.insertBefore(e, o) : a ? a.appendChild(e) : tr.removeChild(e))),
        t && i.length > 6 ? [i[0], i[1], i[4], i[5], i[12], i[13]] : i);
  },
  si = function (e, t, n, r, i, a) {
    var o = e._gsap,
      s = i || oi(e, !0),
      c = o.xOrigin || 0,
      l = o.yOrigin || 0,
      u = o.xOffset || 0,
      d = o.yOffset || 0,
      f = s[0],
      p = s[1],
      m = s[2],
      h = s[3],
      g = s[4],
      _ = s[5],
      v = t.split(` `),
      y = parseFloat(v[0]) || 0,
      b = parseFloat(v[1]) || 0,
      x,
      S,
      C,
      w;
    (n
      ? s !== ni &&
        (S = f * h - p * m) &&
        ((C = (h / S) * y + b * (-m / S) + (m * _ - h * g) / S),
        (w = y * (-p / S) + (f / S) * b - (f * _ - p * g) / S),
        (y = C),
        (b = w))
      : ((x = Ur(e)),
        (y = x.x + (~v[0].indexOf(`%`) ? (y / 100) * x.width : y)),
        (b = x.y + (~(v[1] || v[0]).indexOf(`%`) ? (b / 100) * x.height : b))),
      r || (r !== !1 && o.smooth)
        ? ((g = y - c),
          (_ = b - l),
          (o.xOffset = u + (g * f + _ * m) - g),
          (o.yOffset = d + (g * p + _ * h) - _))
        : (o.xOffset = o.yOffset = 0),
      (o.xOrigin = y),
      (o.yOrigin = b),
      (o.smooth = !!r),
      (o.origin = t),
      (o.originIsAbsolute = !!n),
      (e.style[Ar] = `0px 0px`),
      a &&
        (Kr(a, o, `xOrigin`, c, y),
        Kr(a, o, `yOrigin`, l, b),
        Kr(a, o, `xOffset`, u, o.xOffset),
        Kr(a, o, `yOffset`, d, o.yOffset)),
      e.setAttribute(`data-svg-origin`, y + ` ` + b));
  },
  ci = function (e, t) {
    var n = e._gsap || new cn(e);
    if (`x` in n && !t && !n.uncache) return n;
    var r = e.style,
      a = n.scaleX < 0,
      o = `px`,
      s = `deg`,
      c = getComputedStyle(e),
      l = Lr(e, Ar) || `0`,
      u = (d = f = h = g = _ = v = y = b = 0),
      d,
      f,
      p = (m = 1),
      m,
      h,
      g,
      _,
      v,
      y,
      b,
      x,
      S,
      C,
      w,
      T,
      E,
      D,
      O,
      k,
      A,
      j,
      M,
      ee,
      N,
      te,
      P,
      ne,
      re,
      ie,
      F,
      ae;
    return (
      (n.svg = !!(e.getCTM && Wr(e))),
      c.translate &&
        ((c.translate !== `none` || c.scale !== `none` || c.rotate !== `none`) &&
          (r[kr] =
            (c.translate === `none`
              ? ``
              : `translate3d(` + (c.translate + ` 0 0`).split(` `).slice(0, 3).join(`, `) + `) `) +
            (c.rotate === `none` ? `` : `rotate(` + c.rotate + `) `) +
            (c.scale === `none` ? `` : `scale(` + c.scale.split(` `).join(`,`) + `) `) +
            (c[kr] === `none` ? `` : c[kr])),
        (r.scale = r.rotate = r.translate = `none`)),
      (C = oi(e, n.svg)),
      n.svg &&
        (n.uncache
          ? ((N = e.getBBox()), (l = n.xOrigin - N.x + `px ` + (n.yOrigin - N.y) + `px`), (ee = ``))
          : (ee = !t && e.getAttribute(`data-svg-origin`)),
        si(e, ee || l, !!ee || n.originIsAbsolute, n.smooth !== !1, C)),
      (x = n.xOrigin || 0),
      (S = n.yOrigin || 0),
      C !== ni &&
        ((D = C[0]),
        (O = C[1]),
        (k = C[2]),
        (A = C[3]),
        (u = j = C[4]),
        (d = M = C[5]),
        C.length === 6
          ? ((p = Math.sqrt(D * D + O * O)),
            (m = Math.sqrt(A * A + k * k)),
            (h = D || O ? ur(O, D) * cr : 0),
            (v = k || A ? ur(k, A) * cr + h : 0),
            v && (m *= Math.abs(Math.cos(v * lr))),
            n.svg && ((u -= x - (x * D + S * k)), (d -= S - (x * O + S * A))))
          : ((ae = C[6]),
            (ie = C[7]),
            (P = C[8]),
            (ne = C[9]),
            (re = C[10]),
            (F = C[11]),
            (u = C[12]),
            (d = C[13]),
            (f = C[14]),
            (w = ur(ae, re)),
            (g = w * cr),
            w &&
              ((T = Math.cos(-w)),
              (E = Math.sin(-w)),
              (ee = j * T + P * E),
              (N = M * T + ne * E),
              (te = ae * T + re * E),
              (P = j * -E + P * T),
              (ne = M * -E + ne * T),
              (re = ae * -E + re * T),
              (F = ie * -E + F * T),
              (j = ee),
              (M = N),
              (ae = te)),
            (w = ur(-k, re)),
            (_ = w * cr),
            w &&
              ((T = Math.cos(-w)),
              (E = Math.sin(-w)),
              (ee = D * T - P * E),
              (N = O * T - ne * E),
              (te = k * T - re * E),
              (F = A * E + F * T),
              (D = ee),
              (O = N),
              (k = te)),
            (w = ur(O, D)),
            (h = w * cr),
            w &&
              ((T = Math.cos(w)),
              (E = Math.sin(w)),
              (ee = D * T + O * E),
              (N = j * T + M * E),
              (O = O * T - D * E),
              (M = M * T - j * E),
              (D = ee),
              (j = N)),
            g && Math.abs(g) + Math.abs(h) > 359.9 && ((g = h = 0), (_ = 180 - _)),
            (p = we(Math.sqrt(D * D + O * O + k * k))),
            (m = we(Math.sqrt(M * M + ae * ae))),
            (w = ur(j, M)),
            (v = Math.abs(w) > 2e-4 ? w * cr : 0),
            (b = F ? 1 / (F < 0 ? -F : F) : 0)),
        n.svg &&
          ((ee = e.getAttribute(`transform`)),
          (n.forceCSS = e.setAttribute(`transform`, ``) || !ii(Lr(e, kr))),
          ee && e.setAttribute(`transform`, ee))),
      Math.abs(v) > 90 &&
        Math.abs(v) < 270 &&
        (a
          ? ((p *= -1), (v += h <= 0 ? 180 : -180), (h += h <= 0 ? 180 : -180))
          : ((m *= -1), (v += v <= 0 ? 180 : -180))),
      (t ||= n.uncache),
      (n.x =
        u -
        ((n.xPercent =
          u && ((!t && n.xPercent) || (Math.round(e.offsetWidth / 2) === Math.round(-u) ? -50 : 0)))
          ? (e.offsetWidth * n.xPercent) / 100
          : 0) +
        o),
      (n.y =
        d -
        ((n.yPercent =
          d && ((!t && n.yPercent) || (Math.round(e.offsetHeight / 2) === Math.round(-d) ? -50 : 0)))
          ? (e.offsetHeight * n.yPercent) / 100
          : 0) +
        o),
      (n.z = f + o),
      (n.scaleX = we(p)),
      (n.scaleY = we(m)),
      (n.rotation = we(h) + s),
      (n.rotationX = we(g) + s),
      (n.rotationY = we(_) + s),
      (n.skewX = v + s),
      (n.skewY = y + s),
      (n.transformPerspective = b + o),
      (n.zOrigin = parseFloat(l.split(` `)[2]) || (!t && n.zOrigin) || 0) && (r[Ar] = li(l)),
      (n.xOffset = n.yOffset = 0),
      (n.force3D = i.force3D),
      (n.renderTransform = n.svg ? gi : Fr ? hi : di),
      (n.uncache = 0),
      n
    );
  },
  li = function (e) {
    return (e = e.split(` `))[0] + ` ` + e[1];
  },
  ui = function (e, t, n) {
    var r = dt(t);
    return we(parseFloat(t) + parseFloat(Yr(e, `x`, n + `px`, r))) + r;
  },
  di = function (e, t) {
    ((t.z = `0px`), (t.rotationY = t.rotationX = `0deg`), (t.force3D = 0), hi(e, t));
  },
  fi = `0deg`,
  pi = `0px`,
  mi = `) `,
  hi = function (e, t) {
    var n = t || this,
      r = n.xPercent,
      i = n.yPercent,
      a = n.x,
      o = n.y,
      s = n.z,
      c = n.rotation,
      l = n.rotationY,
      u = n.rotationX,
      d = n.skewX,
      f = n.skewY,
      p = n.scaleX,
      m = n.scaleY,
      h = n.transformPerspective,
      g = n.force3D,
      _ = n.target,
      v = n.zOrigin,
      y = ``,
      b = (g === `auto` && e && e !== 1) || g === !0;
    if (v && (u !== fi || l !== fi)) {
      var x = parseFloat(l) * lr,
        S = Math.sin(x),
        C = Math.cos(x),
        w;
      ((x = parseFloat(u) * lr),
        (w = Math.cos(x)),
        (a = ui(_, a, S * w * -v)),
        (o = ui(_, o, -Math.sin(x) * -v)),
        (s = ui(_, s, C * w * -v + v)));
    }
    (h !== pi && (y += `perspective(` + h + mi),
      (r || i) && (y += `translate(` + r + `%, ` + i + `%) `),
      (b || a !== pi || o !== pi || s !== pi) &&
        (y +=
          s !== pi || b ? `translate3d(` + a + `, ` + o + `, ` + s + `) ` : `translate(` + a + `, ` + o + mi),
      c !== fi && (y += `rotate(` + c + mi),
      l !== fi && (y += `rotateY(` + l + mi),
      u !== fi && (y += `rotateX(` + u + mi),
      (d !== fi || f !== fi) && (y += `skew(` + d + `, ` + f + mi),
      (p !== 1 || m !== 1) && (y += `scale(` + p + `, ` + m + mi),
      (_.style[kr] = y || `translate(0, 0)`));
  },
  gi = function (e, t) {
    var n = t || this,
      r = n.xPercent,
      i = n.yPercent,
      a = n.x,
      o = n.y,
      s = n.rotation,
      c = n.skewX,
      l = n.skewY,
      u = n.scaleX,
      d = n.scaleY,
      f = n.target,
      p = n.xOrigin,
      m = n.yOrigin,
      h = n.xOffset,
      g = n.yOffset,
      _ = n.forceCSS,
      v = parseFloat(a),
      y = parseFloat(o),
      b,
      x,
      S,
      C,
      w;
    ((s = parseFloat(s)),
      (c = parseFloat(c)),
      (l = parseFloat(l)),
      l && ((l = parseFloat(l)), (c += l), (s += l)),
      s || c
        ? ((s *= lr),
          (c *= lr),
          (b = Math.cos(s) * u),
          (x = Math.sin(s) * u),
          (S = Math.sin(s - c) * -d),
          (C = Math.cos(s - c) * d),
          c &&
            ((l *= lr),
            (w = Math.tan(c - l)),
            (w = Math.sqrt(1 + w * w)),
            (S *= w),
            (C *= w),
            l && ((w = Math.tan(l)), (w = Math.sqrt(1 + w * w)), (b *= w), (x *= w))),
          (b = we(b)),
          (x = we(x)),
          (S = we(S)),
          (C = we(C)))
        : ((b = u), (C = d), (x = S = 0)),
      ((v && !~(a + ``).indexOf(`px`)) || (y && !~(o + ``).indexOf(`px`))) &&
        ((v = Yr(f, `x`, a, `px`)), (y = Yr(f, `y`, o, `px`))),
      (p || m || h || g) && ((v = we(v + p - (p * b + m * S) + h)), (y = we(y + m - (p * x + m * C) + g))),
      (r || i) && ((w = f.getBBox()), (v = we(v + (r / 100) * w.width)), (y = we(y + (i / 100) * w.height))),
      (w = `matrix(` + b + `,` + x + `,` + S + `,` + C + `,` + v + `,` + y + `)`),
      f.setAttribute(`transform`, w),
      _ && (f.style[kr] = w));
  },
  _i = function (e, t, n, r, i) {
    var a = 360,
      o = _(i),
      s = parseFloat(i) * (o && ~i.indexOf(`rad`) ? cr : 1) - r,
      c = r + s + `deg`,
      l,
      u;
    return (
      o &&
        ((l = i.split(`_`)[1]),
        l === `short` && ((s %= a), s !== s % (a / 2) && (s += s < 0 ? a : -a)),
        l === `cw` && s < 0
          ? (s = ((s + a * dr) % a) - ~~(s / a) * a)
          : l === `ccw` && s > 0 && (s = ((s - a * dr) % a) - ~~(s / a) * a)),
      (e._pt = u = new Rn(e._pt, t, n, r, s, _r)),
      (u.e = c),
      (u.u = `deg`),
      e._props.push(n),
      u
    );
  },
  vi = function (e, t) {
    for (var n in t) e[n] = t[n];
    return e;
  },
  yi = function (e, t, n) {
    var r = vi({}, n._gsap),
      i = `perspective,force3D,transformOrigin,svgOrigin`,
      a = n.style,
      o,
      s,
      c,
      l,
      u,
      d,
      f,
      p;
    for (s in (r.svg
      ? ((c = n.getAttribute(`transform`)),
        n.setAttribute(`transform`, ``),
        (a[kr] = t),
        (o = ci(n, 1)),
        Gr(n, kr),
        n.setAttribute(`transform`, c))
      : ((c = getComputedStyle(n)[kr]), (a[kr] = t), (o = ci(n, 1)), (a[kr] = c)),
    sr))
      ((c = r[s]),
        (l = o[s]),
        c !== l &&
          i.indexOf(s) < 0 &&
          ((f = dt(c)),
          (p = dt(l)),
          (u = f === p ? parseFloat(c) : Yr(n, s, c, p)),
          (d = parseFloat(l)),
          (e._pt = new Rn(e._pt, o, s, u, d - u, gr)),
          (e._pt.u = p || 0),
          e._props.push(s)));
    vi(o, r);
  };
Ce(`padding,margin,Width,Radius`, function (e, t) {
  var n = `Top`,
    r = `Right`,
    i = `Bottom`,
    a = `Left`,
    o = (t < 3 ? [n, r, i, a] : [n + a, n + r, i + r, i + a]).map(function (n) {
      return t < 2 ? e + n : `border` + n + e;
    });
  ti[t > 1 ? `border` + e : e] = function (e, t, n, r, i) {
    var a, s;
    if (arguments.length < 4)
      return (
        (a = o.map(function (t) {
          return Xr(e, t, n);
        })),
        (s = a.join(` `)),
        s.split(a[0]).length === 5 ? a[0] : s
      );
    ((a = (r + ``).split(` `)),
      (s = {}),
      o.forEach(function (e, t) {
        return (s[e] = a[t] = a[t] || a[((t - 1) / 2) | 0]);
      }),
      e.init(t, s, i));
  };
});
var bi = {
  name: `css`,
  register: Br,
  targetTest: function (e) {
    return e.style && e.nodeType;
  },
  init: function (e, t, n, r, a) {
    var o = this._props,
      s = e.style,
      c = n.vars.startAt,
      l,
      u,
      d,
      f,
      p,
      m,
      h,
      g,
      v,
      y,
      b,
      x,
      S,
      C,
      w,
      T,
      E;
    for (h in (nr || Br(),
    (this.styles = this.styles || Pr(e)),
    (T = this.styles.props),
    (this.tween = n),
    t))
      if (h !== `autoRound` && ((u = t[h]), !(R[h] && mn(h, t, n, r, e, a)))) {
        if (
          ((p = typeof u),
          (m = ti[h]),
          p === `function` && ((u = u.call(n, r, e, a)), (p = typeof u)),
          p === `string` && ~u.indexOf(`random(`) && (u = kt(u)),
          m)
        )
          m(this, e, h, u, n) && (w = 1);
        else if (h.substr(0, 2) === `--`)
          ((l = (getComputedStyle(e).getPropertyValue(h) + ``).trim()),
            (u += ``),
            (Wt.lastIndex = 0),
            Wt.test(l) || ((g = dt(l)), (v = dt(u)), v ? g !== v && (l = Yr(e, h, l, v) + v) : g && (u += g)),
            this.add(s, `setProperty`, l, u, r, a, 0, 0, h),
            o.push(h),
            T.push(h, 0, s[h]));
        else if (p !== `undefined`) {
          if (
            (c && h in c
              ? ((l = typeof c[h] == `function` ? c[h].call(n, r, e, a) : c[h]),
                _(l) && ~l.indexOf(`random(`) && (l = kt(l)),
                dt(l + ``) || l === `auto` || (l += i.units[h] || dt(Xr(e, h)) || ``),
                (l + ``).charAt(1) === `=` && (l = Xr(e, h)))
              : (l = Xr(e, h)),
            (f = parseFloat(l)),
            (y = p === `string` && u.charAt(1) === `=` && u.substr(0, 2)),
            y && (u = u.substr(2)),
            (d = parseFloat(u)),
            h in hr &&
              (h === `autoAlpha` &&
                (f === 1 && Xr(e, `visibility`) === `hidden` && d && (f = 0),
                T.push(`visibility`, 0, s.visibility),
                Kr(this, s, `visibility`, f ? `inherit` : `hidden`, d ? `inherit` : `hidden`, !d)),
              h !== `scale` && h !== `transform` && ((h = hr[h]), ~h.indexOf(`,`) && (h = h.split(`,`)[0]))),
            (b = h in sr),
            b)
          ) {
            if ((this.styles.save(h), (E = u), p === `string` && u.substring(0, 6) === `var(--`)) {
              if (((u = Lr(e, u.substring(4, u.indexOf(`)`)))), u.substring(0, 5) === `calc(`)) {
                var D = e.style.perspective;
                ((e.style.perspective = u),
                  (u = Lr(e, `perspective`)),
                  D ? (e.style.perspective = D) : Gr(e, `perspective`));
              }
              d = parseFloat(u);
            }
            if (
              (x ||
                ((S = e._gsap),
                (S.renderTransform && !t.parseTransform) || ci(e, t.parseTransform),
                (C = t.smoothOrigin !== !1 && S.smooth),
                (x = this._pt = new Rn(this._pt, s, kr, 0, 1, S.renderTransform, S, 0, -1)),
                (x.dep = 1)),
              h === `scale`)
            )
              ((this._pt = new Rn(
                this._pt,
                S,
                `scaleY`,
                S.scaleY,
                (y ? Te(S.scaleY, y + d) : d) - S.scaleY || 0,
                gr,
              )),
                (this._pt.u = 0),
                o.push(`scaleY`, h),
                (h += `X`));
            else if (h === `transformOrigin`) {
              (T.push(Ar, 0, s[Ar]),
                (u = $r(u)),
                S.svg
                  ? si(e, u, 0, C, 0, this)
                  : ((v = parseFloat(u.split(` `)[2]) || 0),
                    v !== S.zOrigin && Kr(this, S, `zOrigin`, S.zOrigin, v),
                    Kr(this, s, h, li(l), li(u))));
              continue;
            } else if (h === `svgOrigin`) {
              si(e, u, 1, C, 0, this);
              continue;
            } else if (h in ri) {
              _i(this, S, h, f, y ? Te(f, y + u) : u);
              continue;
            } else if (h === `smoothOrigin`) {
              Kr(this, S, `smooth`, S.smooth, u);
              continue;
            } else if (h === `force3D`) {
              S[h] = u;
              continue;
            } else if (h === `transform`) {
              yi(this, u, e);
              continue;
            }
          } else h in s || (h = zr(h) || h);
          if (b || ((d || d === 0) && (f || f === 0) && !mr.test(u) && h in s))
            ((g = (l + ``).substr((f + ``).length)),
              (d ||= 0),
              (v = dt(u) || (h in i.units ? i.units[h] : g)),
              g !== v && (f = Yr(e, h, l, v)),
              (this._pt = new Rn(
                this._pt,
                b ? S : s,
                h,
                f,
                (y ? Te(f, y + d) : d) - f,
                !b && (v === `px` || h === `zIndex`) && t.autoRound !== !1 ? br : gr,
              )),
              (this._pt.u = v || 0),
              b && E !== u
                ? ((this._pt.b = l), (this._pt.e = E), (this._pt.r = yr))
                : g !== v && v !== `%` && ((this._pt.b = l), (this._pt.r = vr)));
          else if (h in s) Zr.call(this, e, h, l, y ? y + u : u);
          else if (h in e) this.add(e, h, l || e[h], y ? y + u : u, r, a);
          else if (h !== `parseTransform`) {
            ce(h, u);
            continue;
          }
          (b ||
            (h in s
              ? T.push(h, 0, s[h])
              : typeof e[h] == `function`
                ? T.push(h, 2, e[h]())
                : T.push(h, 1, l || e[h])),
            o.push(h));
        }
      }
    w && Ln(this);
  },
  render: function (e, t) {
    if (t.tween._time || !ar()) for (var n = t._pt; n;) (n.r(e, n.d), (n = n._next));
    else t.styles.revert();
  },
  get: Xr,
  aliases: hr,
  getSetter: function (e, t, n) {
    var r = hr[t];
    return (
      r && r.indexOf(`,`) < 0 && (t = r),
      t in sr && t !== Ar && (e._gsap.x || Xr(e, `x`))
        ? n && ir === n
          ? t === `scale`
            ? Er
            : Tr
          : (ir = n || {}) && (t === `scale` ? Dr : Or)
        : e.style && !b(e.style[t])
          ? Cr
          : ~t.indexOf(`-`)
            ? wr
            : kn(e, t)
    );
  },
  core: { _removeProperty: Gr, _getMatrix: oi },
};
((Qn.utils.checkPrefix = zr),
  (Qn.core.getStyleSaver = Pr),
  (function (e, t, n, r) {
    var a = Ce(e + `,` + t + `,` + n, function (e) {
      sr[e] = 1;
    });
    (Ce(t, function (e) {
      ((i.units[e] = `deg`), (ri[e] = 1));
    }),
      (hr[a[13]] = e + `,` + t),
      Ce(r, function (e) {
        var t = e.split(`:`);
        hr[t[1]] = a[t[0]];
      }));
  })(
    `x,y,z,scale,scaleX,scaleY,xPercent,yPercent`,
    `rotation,rotationX,rotationY,skewX,skewY`,
    `transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective`,
    `0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY`,
  ),
  Ce(`x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective`, function (e) {
    i.units[e] = `px`;
  }),
  Qn.registerPlugin(bi));
var U = Qn.registerPlugin(bi) || Qn;
U.core.Tween;
function xi(e, t) {
  for (var n = 0; n < t.length; n++) {
    var r = t[n];
    ((r.enumerable = r.enumerable || !1),
      (r.configurable = !0),
      `value` in r && (r.writable = !0),
      Object.defineProperty(e, r.key, r));
  }
}
function Si(e, t, n) {
  return (t && xi(e.prototype, t), n && xi(e, n), e);
}
var Ci,
  wi,
  Ti,
  Ei,
  Di,
  Oi,
  ki,
  Ai,
  ji,
  Mi,
  Ni,
  Pi,
  Fi,
  Ii = function () {
    return Ci || (typeof window < `u` && (Ci = window.gsap) && Ci.registerPlugin && Ci);
  },
  Li = 1,
  Ri = [],
  W = [],
  zi = [],
  Bi = Date.now,
  Vi = function (e, t) {
    return t;
  },
  Hi = function () {
    var e = ji.core,
      t = e.bridge || {},
      n = e._scrollers,
      r = e._proxies;
    (n.push.apply(n, W),
      r.push.apply(r, zi),
      (W = n),
      (zi = r),
      (Vi = function (e, n) {
        return t[e](n);
      }));
  },
  Ui = function (e, t) {
    return ~zi.indexOf(e) && zi[zi.indexOf(e) + 1][t];
  },
  Wi = function (e) {
    return !!~Mi.indexOf(e);
  },
  Gi = function (e, t, n, r, i) {
    return e.addEventListener(t, n, { passive: r !== !1, capture: !!i });
  },
  Ki = function (e, t, n, r) {
    return e.removeEventListener(t, n, !!r);
  },
  qi = `scrollLeft`,
  Ji = `scrollTop`,
  Yi = function () {
    return (Ni && Ni.isPressed) || W.cache++;
  },
  Xi = function (e, t) {
    var n = function n(r) {
      if (r || r === 0) {
        Li && (Ti.history.scrollRestoration = `manual`);
        var i = Ni && Ni.isPressed;
        ((r = n.v = Math.round(r) || (Ni && Ni.iOS ? 1 : 0)), e(r), (n.cacheID = W.cache), i && Vi(`ss`, r));
      } else (t || W.cache !== n.cacheID || Vi(`ref`)) && ((n.cacheID = W.cache), (n.v = e()));
      return n.v + n.offset;
    };
    return ((n.offset = 0), e && n);
  },
  Zi = {
    s: qi,
    p: `left`,
    p2: `Left`,
    os: `right`,
    os2: `Right`,
    d: `width`,
    d2: `Width`,
    a: `x`,
    sc: Xi(function (e) {
      return arguments.length ? Ti.scrollTo(e, Qi.sc()) : Ti.pageXOffset || Ei[qi] || Di[qi] || Oi[qi] || 0;
    }),
  },
  Qi = {
    s: Ji,
    p: `top`,
    p2: `Top`,
    os: `bottom`,
    os2: `Bottom`,
    d: `height`,
    d2: `Height`,
    a: `y`,
    op: Zi,
    sc: Xi(function (e) {
      return arguments.length ? Ti.scrollTo(Zi.sc(), e) : Ti.pageYOffset || Ei[Ji] || Di[Ji] || Oi[Ji] || 0;
    }),
  },
  $i = function (e, t) {
    return (
      ((t && t._ctx && t._ctx.selector) || Ci.utils.toArray)(e)[0] ||
      (typeof e == `string` && Ci.config().nullTargetWarn !== !1
        ? console.warn(`Element not found:`, e)
        : null)
    );
  },
  ea = function (e, t) {
    for (var n = t.length; n--;) if (t[n] === e || t[n].contains(e)) return !0;
    return !1;
  },
  ta = function (e, t) {
    var n = t.s,
      r = t.sc;
    Wi(e) && (e = Ei.scrollingElement || Di);
    var i = W.indexOf(e),
      a = r === Qi.sc ? 1 : 2;
    (!~i && (i = W.push(e) - 1), W[i + a] || Gi(e, `scroll`, Yi));
    var o = W[i + a],
      s =
        o ||
        (W[i + a] =
          Xi(Ui(e, n), !0) ||
          (Wi(e)
            ? r
            : Xi(function (t) {
                return arguments.length ? (e[n] = t) : e[n];
              })));
    return ((s.target = e), o || (s.smooth = Ci.getProperty(e, `scrollBehavior`) === `smooth`), s);
  },
  na = function (e, t, n) {
    var r = e,
      i = e,
      a = Bi(),
      o = a,
      s = t || 50,
      c = Math.max(500, s * 3),
      l = function (e, t) {
        var c = Bi();
        t || c - a > s
          ? ((i = r), (r = e), (o = a), (a = c))
          : n
            ? (r += e)
            : (r = i + ((e - i) / (c - o)) * (a - o));
      };
    return {
      update: l,
      reset: function () {
        ((i = r = n ? 0 : r), (o = a = 0));
      },
      getVelocity: function (e) {
        var t = o,
          s = i,
          u = Bi();
        return (
          (e || e === 0) && e !== r && l(e),
          a === o || u - o > c ? 0 : ((r + (n ? s : -s)) / ((n ? u : a) - t)) * 1e3
        );
      },
    };
  },
  ra = function (e, t) {
    return (
      t && !e._gsapAllow && e.cancelable !== !1 && e.preventDefault(),
      e.changedTouches ? e.changedTouches[0] : e
    );
  },
  ia = function (e) {
    var t = Math.max.apply(Math, e),
      n = Math.min.apply(Math, e);
    return Math.abs(t) >= Math.abs(n) ? t : n;
  },
  aa = function () {
    ((ji = Ci.core.globals().ScrollTrigger), ji && ji.core && Hi());
  },
  oa = function (e) {
    return (
      (Ci = e || Ii()),
      !wi &&
        Ci &&
        typeof document < `u` &&
        document.body &&
        ((Ti = window),
        (Ei = document),
        (Di = Ei.documentElement),
        (Oi = Ei.body),
        (Mi = [Ti, Ei, Di, Oi]),
        Ci.utils.clamp,
        (Fi = Ci.core.context || function () {}),
        (Ai = `onpointerenter` in Oi ? `pointer` : `mouse`),
        (ki = sa.isTouch =
          Ti.matchMedia && Ti.matchMedia(`(hover: none), (pointer: coarse)`).matches
            ? 1
            : `ontouchstart` in Ti || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0
              ? 2
              : 0),
        (Pi = sa.eventTypes =
          (
            `ontouchstart` in Di
              ? `touchstart,touchmove,touchcancel,touchend`
              : `onpointerdown` in Di
                ? `pointerdown,pointermove,pointercancel,pointerup`
                : `mousedown,mousemove,mouseup,mouseup`
          ).split(`,`)),
        setTimeout(function () {
          return (Li = 0);
        }, 500),
        (wi = 1)),
      ji || aa(),
      wi
    );
  };
((Zi.op = Qi), (W.cache = 0));
var sa = (function () {
  function e(e) {
    this.init(e);
  }
  var t = e.prototype;
  return (
    (t.init = function (e) {
      (wi || oa(Ci) || console.warn(`Please gsap.registerPlugin(Observer)`), ji || aa());
      var t = e.tolerance,
        n = e.dragMinimum,
        r = e.type,
        i = e.target,
        a = e.lineHeight,
        o = e.debounce,
        s = e.preventDefault,
        c = e.onStop,
        l = e.onStopDelay,
        u = e.ignore,
        d = e.wheelSpeed,
        f = e.event,
        p = e.onDragStart,
        m = e.onDragEnd,
        h = e.onDrag,
        g = e.onPress,
        _ = e.onRelease,
        v = e.onRight,
        y = e.onLeft,
        b = e.onUp,
        x = e.onDown,
        S = e.onChangeX,
        C = e.onChangeY,
        w = e.onChange,
        T = e.onToggleX,
        E = e.onToggleY,
        D = e.onHover,
        O = e.onHoverEnd,
        k = e.onMove,
        A = e.ignoreCheck,
        j = e.isNormalizer,
        M = e.onGestureStart,
        ee = e.onGestureEnd,
        N = e.onWheel,
        te = e.onEnable,
        P = e.onDisable,
        ne = e.onClick,
        re = e.scrollSpeed,
        ie = e.capture,
        F = e.allowClicks,
        ae = e.lockAxis,
        oe = e.onLockAxis;
      ((this.target = i = $i(i) || Di),
        (this.vars = e),
        (u &&= Ci.utils.toArray(u)),
        (t ||= 1e-9),
        (n ||= 0),
        (d ||= 1),
        (re ||= 1),
        (r ||= `wheel,touch,pointer`),
        (o = o !== !1),
        (a ||= parseFloat(Ti.getComputedStyle(Oi).lineHeight) || 22));
      var se,
        ce,
        le,
        ue,
        I,
        de,
        fe,
        L = this,
        pe = 0,
        me = 0,
        he = e.passive || (!s && e.passive !== !1),
        ge = ta(i, Zi),
        R = ta(i, Qi),
        _e = ge(),
        ve = R(),
        ye = ~r.indexOf(`touch`) && !~r.indexOf(`pointer`) && Pi[0] === `pointerdown`,
        be = Wi(i),
        z = i.ownerDocument || Ei,
        xe = [0, 0, 0],
        Se = [0, 0, 0],
        Ce = 0,
        we = function () {
          return (Ce = Bi());
        },
        B = function (e, t) {
          return (
            ((L.event = e) && u && ea(e.target, u)) ||
            (t && ye && e.pointerType !== `touch`) ||
            (A && A(e, t))
          );
        },
        Te = function () {
          (L._vx.reset(), L._vy.reset(), ce.pause(), c && c(L));
        },
        Ee = function () {
          var e = (L.deltaX = ia(xe)),
            n = (L.deltaY = ia(Se)),
            r = Math.abs(e) >= t,
            i = Math.abs(n) >= t;
          (w && (r || i) && w(L, e, n, xe, Se),
            r &&
              (v && L.deltaX > 0 && v(L),
              y && L.deltaX < 0 && y(L),
              S && S(L),
              T && L.deltaX < 0 != pe < 0 && T(L),
              (pe = L.deltaX),
              (xe[0] = xe[1] = xe[2] = 0)),
            i &&
              (x && L.deltaY > 0 && x(L),
              b && L.deltaY < 0 && b(L),
              C && C(L),
              E && L.deltaY < 0 != me < 0 && E(L),
              (me = L.deltaY),
              (Se[0] = Se[1] = Se[2] = 0)),
            (ue || le) && (k && k(L), (le &&= (p && le === 1 && p(L), h && h(L), 0)), (ue = !1)),
            de && !(de = !1) && oe && oe(L),
            (I &&= (N(L), !1)),
            (se = 0));
        },
        De = function (e, t, n) {
          ((xe[n] += e),
            (Se[n] += t),
            L._vx.update(e),
            L._vy.update(t),
            o ? (se ||= requestAnimationFrame(Ee)) : Ee());
        },
        Oe = function (e, t) {
          (ae && !fe && ((L.axis = fe = Math.abs(e) > Math.abs(t) ? `x` : `y`), (de = !0)),
            fe !== `y` && ((xe[2] += e), L._vx.update(e, !0)),
            fe !== `x` && ((Se[2] += t), L._vy.update(t, !0)),
            o ? (se ||= requestAnimationFrame(Ee)) : Ee());
        },
        ke = function (e) {
          if (!B(e, 1)) {
            e = ra(e, s);
            var t = e.clientX,
              r = e.clientY,
              i = t - L.x,
              a = r - L.y,
              o = L.isDragging;
            ((L.x = t),
              (L.y = r),
              (o || ((i || a) && (Math.abs(L.startX - t) >= n || Math.abs(L.startY - r) >= n))) &&
                ((le ||= o ? 2 : 1), o || (L.isDragging = !0), Oe(i, a)));
          }
        },
        Ae = (L.onPress = function (e) {
          B(e, 1) ||
            (e && e.button) ||
            ((L.axis = fe = null),
            ce.pause(),
            (L.isPressed = !0),
            (e = ra(e)),
            (pe = me = 0),
            (L.startX = L.x = e.clientX),
            (L.startY = L.y = e.clientY),
            L._vx.reset(),
            L._vy.reset(),
            Gi(j ? i : z, Pi[1], ke, he, !0),
            (L.deltaX = L.deltaY = 0),
            g && g(L));
        }),
        je = (L.onRelease = function (e) {
          if (!B(e, 1)) {
            Ki(j ? i : z, Pi[1], ke, !0);
            var t = !isNaN(L.y - L.startY),
              n = L.isDragging,
              r = n && (Math.abs(L.x - L.startX) > 3 || Math.abs(L.y - L.startY) > 3),
              a = ra(e);
            (!r &&
              t &&
              (L._vx.reset(),
              L._vy.reset(),
              s &&
                F &&
                Ci.delayedCall(0.08, function () {
                  if (Bi() - Ce > 300 && !e.defaultPrevented) {
                    if (e.target.click) e.target.click();
                    else if (z.createEvent) {
                      var t = z.createEvent(`MouseEvents`);
                      (t.initMouseEvent(
                        `click`,
                        !0,
                        !0,
                        Ti,
                        1,
                        a.screenX,
                        a.screenY,
                        a.clientX,
                        a.clientY,
                        !1,
                        !1,
                        !1,
                        !1,
                        0,
                        null,
                      ),
                        e.target.dispatchEvent(t));
                    }
                  }
                })),
              (L.isDragging = L.isGesturing = L.isPressed = !1),
              c && n && !j && ce.restart(!0),
              le && Ee(),
              m && n && m(L),
              _ && _(L, r));
          }
        }),
        V = function (e) {
          return e.touches && e.touches.length > 1 && (L.isGesturing = !0) && M(e, L.isDragging);
        },
        Me = function () {
          return (L.isGesturing = !1) || ee(L);
        },
        Ne = function (e) {
          if (!B(e)) {
            var t = ge(),
              n = R();
            (De((t - _e) * re, (n - ve) * re, 1), (_e = t), (ve = n), c && ce.restart(!0));
          }
        },
        Pe = function (e) {
          if (!B(e)) {
            ((e = ra(e, s)), N && (I = !0));
            var t = (e.deltaMode === 1 ? a : e.deltaMode === 2 ? Ti.innerHeight : 1) * d;
            (De(e.deltaX * t, e.deltaY * t, 0), c && !j && ce.restart(!0));
          }
        },
        Fe = function (e) {
          if (!B(e)) {
            var t = e.clientX,
              n = e.clientY,
              r = t - L.x,
              i = n - L.y;
            ((L.x = t), (L.y = n), (ue = !0), c && ce.restart(!0), (r || i) && Oe(r, i));
          }
        },
        Ie = function (e) {
          ((L.event = e), D(L));
        },
        Le = function (e) {
          ((L.event = e), O(L));
        },
        Re = function (e) {
          return B(e) || (ra(e, s) && ne(L));
        };
      ((ce = L._dc = Ci.delayedCall(l || 0.25, Te).pause()),
        (L.deltaX = L.deltaY = 0),
        (L._vx = na(0, 50, !0)),
        (L._vy = na(0, 50, !0)),
        (L.scrollX = ge),
        (L.scrollY = R),
        (L.isDragging = L.isGesturing = L.isPressed = !1),
        Fi(this),
        (L.enable = function (e) {
          return (
            L.isEnabled ||
              (Gi(be ? z : i, `scroll`, Yi),
              r.indexOf(`scroll`) >= 0 && Gi(be ? z : i, `scroll`, Ne, he, ie),
              r.indexOf(`wheel`) >= 0 && Gi(i, `wheel`, Pe, he, ie),
              ((r.indexOf(`touch`) >= 0 && ki) || r.indexOf(`pointer`) >= 0) &&
                (Gi(i, Pi[0], Ae, he, ie),
                Gi(z, Pi[2], je),
                Gi(z, Pi[3], je),
                F && Gi(i, `click`, we, !0, !0),
                ne && Gi(i, `click`, Re),
                M && Gi(z, `gesturestart`, V),
                ee && Gi(z, `gestureend`, Me),
                D && Gi(i, Ai + `enter`, Ie),
                O && Gi(i, Ai + `leave`, Le),
                k && Gi(i, Ai + `move`, Fe)),
              (L.isEnabled = !0),
              (L.isDragging = L.isGesturing = L.isPressed = ue = le = !1),
              L._vx.reset(),
              L._vy.reset(),
              (_e = ge()),
              (ve = R()),
              e && e.type && Ae(e),
              te && te(L)),
            L
          );
        }),
        (L.disable = function () {
          L.isEnabled &&
            (Ri.filter(function (e) {
              return e !== L && Wi(e.target);
            }).length || Ki(be ? z : i, `scroll`, Yi),
            L.isPressed && (L._vx.reset(), L._vy.reset(), Ki(j ? i : z, Pi[1], ke, !0)),
            Ki(be ? z : i, `scroll`, Ne, ie),
            Ki(i, `wheel`, Pe, ie),
            Ki(i, Pi[0], Ae, ie),
            Ki(z, Pi[2], je),
            Ki(z, Pi[3], je),
            Ki(i, `click`, we, !0),
            Ki(i, `click`, Re),
            Ki(z, `gesturestart`, V),
            Ki(z, `gestureend`, Me),
            Ki(i, Ai + `enter`, Ie),
            Ki(i, Ai + `leave`, Le),
            Ki(i, Ai + `move`, Fe),
            (L.isEnabled = L.isPressed = L.isDragging = !1),
            P && P(L));
        }),
        (L.kill = L.revert =
          function () {
            L.disable();
            var e = Ri.indexOf(L);
            (e >= 0 && Ri.splice(e, 1), Ni === L && (Ni = 0));
          }),
        Ri.push(L),
        j && Wi(i) && (Ni = L),
        L.enable(f));
    }),
    Si(e, [
      {
        key: `velocityX`,
        get: function () {
          return this._vx.getVelocity();
        },
      },
      {
        key: `velocityY`,
        get: function () {
          return this._vy.getVelocity();
        },
      },
    ]),
    e
  );
})();
((sa.version = `3.15.0`),
  (sa.create = function (e) {
    return new sa(e);
  }),
  (sa.register = oa),
  (sa.getAll = function () {
    return Ri.slice();
  }),
  (sa.getById = function (e) {
    return Ri.filter(function (t) {
      return t.vars.id === e;
    })[0];
  }),
  Ii() && Ci.registerPlugin(sa));
var G,
  ca,
  K,
  la,
  ua,
  da,
  fa,
  pa,
  ma,
  ha,
  ga,
  _a,
  va,
  ya,
  ba,
  xa,
  Sa,
  Ca,
  wa,
  Ta,
  Ea,
  Da,
  Oa,
  ka,
  Aa,
  ja,
  Ma,
  Na,
  Pa,
  Fa,
  Ia,
  La,
  Ra,
  za,
  Ba = 1,
  Va = Date.now,
  Ha = Va(),
  Ua = 0,
  Wa = 0,
  Ga = function (e, t, n) {
    var r = so(e) && (e.substr(0, 6) === `clamp(` || e.indexOf(`max`) > -1);
    return ((n[`_` + t + `Clamp`] = r), r ? e.substr(6, e.length - 7) : e);
  },
  Ka = function (e, t) {
    return t && (!so(e) || e.substr(0, 6) !== `clamp(`) ? `clamp(` + e + `)` : e;
  },
  qa = function e() {
    return Wa && requestAnimationFrame(e);
  },
  Ja = function () {
    return (ya = 1);
  },
  Ya = function () {
    return (ya = 0);
  },
  Xa = function (e) {
    return e;
  },
  Za = function (e) {
    return Math.round(e * 1e5) / 1e5 || 0;
  },
  Qa = function () {
    return typeof window < `u`;
  },
  $a = function () {
    return G || (Qa() && (G = window.gsap) && G.registerPlugin && G);
  },
  eo = function (e) {
    return !!~fa.indexOf(e);
  },
  to = function (e) {
    return (e === `Height` ? Ia : K[`inner` + e]) || ua[`client` + e] || da[`client` + e];
  },
  no = function (e) {
    return (
      Ui(e, `getBoundingClientRect`) ||
      (eo(e)
        ? function () {
            return ((ks.width = K.innerWidth), (ks.height = Ia), ks);
          }
        : function () {
            return No(e);
          })
    );
  },
  ro = function (e, t, n) {
    var r = n.d,
      i = n.d2,
      a = n.a;
    return (a = Ui(e, `getBoundingClientRect`))
      ? function () {
          return a()[r];
        }
      : function () {
          return (t ? to(i) : e[`client` + i]) || 0;
        };
  },
  io = function (e, t) {
    return !t || ~zi.indexOf(e)
      ? no(e)
      : function () {
          return ks;
        };
  },
  ao = function (e, t) {
    var n = t.s,
      r = t.d2,
      i = t.d,
      a = t.a;
    return Math.max(
      0,
      (n = `scroll` + r) && (a = Ui(e, n))
        ? a() - no(e)()[i]
        : eo(e)
          ? (ua[n] || da[n]) - to(r)
          : e[n] - e[`offset` + r],
    );
  },
  oo = function (e, t) {
    for (var n = 0; n < wa.length; n += 3) (!t || ~t.indexOf(wa[n + 1])) && e(wa[n], wa[n + 1], wa[n + 2]);
  },
  so = function (e) {
    return typeof e == `string`;
  },
  co = function (e) {
    return typeof e == `function`;
  },
  lo = function (e) {
    return typeof e == `number`;
  },
  uo = function (e) {
    return typeof e == `object`;
  },
  fo = function (e, t, n) {
    return e && e.progress(+!t) && n && e.pause();
  },
  po = function (e, t, n) {
    if (e.enabled) {
      var r = e._ctx
        ? e._ctx.add(function () {
            return t(e, n);
          })
        : t(e, n);
      r && r.totalTime && (e.callbackAnimation = r);
    }
  },
  mo = Math.abs,
  ho = `left`,
  go = `top`,
  _o = `right`,
  vo = `bottom`,
  yo = `width`,
  bo = `height`,
  xo = `Right`,
  So = `Left`,
  Co = `Top`,
  wo = `Bottom`,
  To = `padding`,
  Eo = `margin`,
  Do = `Width`,
  Oo = `Height`,
  ko = `px`,
  Ao = function (e) {
    return K.getComputedStyle(e.nodeType === Node.DOCUMENT_NODE ? e.scrollingElement : e);
  },
  jo = function (e) {
    var t = Ao(e).position;
    e.style.position = t === `absolute` || t === `fixed` ? t : `relative`;
  },
  Mo = function (e, t) {
    for (var n in t) n in e || (e[n] = t[n]);
    return e;
  },
  No = function (e, t) {
    var n =
        t &&
        Ao(e)[ba] !== `matrix(1, 0, 0, 1, 0, 0)` &&
        G.to(e, {
          x: 0,
          y: 0,
          xPercent: 0,
          yPercent: 0,
          rotation: 0,
          rotationX: 0,
          rotationY: 0,
          scale: 1,
          skewX: 0,
          skewY: 0,
        }).progress(1),
      r = e.getBoundingClientRect ? e.getBoundingClientRect() : e.scrollingElement.getBoundingClientRect();
    return (n && n.progress(0).kill(), r);
  },
  Po = function (e, t) {
    var n = t.d2;
    return e[`offset` + n] || e[`client` + n] || 0;
  },
  Fo = function (e) {
    var t = [],
      n = e.labels,
      r = e.duration(),
      i;
    for (i in n) t.push(n[i] / r);
    return t;
  },
  Io = function (e) {
    return function (t) {
      return G.utils.snap(Fo(e), t);
    };
  },
  Lo = function (e) {
    var t = G.utils.snap(e),
      n =
        Array.isArray(e) &&
        e.slice(0).sort(function (e, t) {
          return e - t;
        });
    return n
      ? function (e, r, i) {
          i === void 0 && (i = 0.001);
          var a;
          if (!r) return t(e);
          if (r > 0) {
            for (e -= i, a = 0; a < n.length; a++) if (n[a] >= e) return n[a];
            return n[a - 1];
          }
          for (a = n.length, e += i; a--;) if (n[a] <= e) return n[a];
          return n[0];
        }
      : function (n, r, i) {
          i === void 0 && (i = 0.001);
          var a = t(n);
          return !r || Math.abs(a - n) < i || a - n < 0 == r < 0 ? a : t(r < 0 ? n - e : n + e);
        };
  },
  Ro = function (e) {
    return function (t, n) {
      return Lo(Fo(e))(t, n.direction);
    };
  },
  zo = function (e, t, n, r) {
    return n.split(`,`).forEach(function (n) {
      return e(t, n, r);
    });
  },
  Bo = function (e, t, n, r, i) {
    return e.addEventListener(t, n, { passive: !r, capture: !!i });
  },
  Vo = function (e, t, n, r) {
    return e.removeEventListener(t, n, !!r);
  },
  Ho = function (e, t, n) {
    ((n &&= n.wheelHandler), n && (e(t, `wheel`, n), e(t, `touchmove`, n)));
  },
  Uo = { startColor: `green`, endColor: `red`, indent: 0, fontSize: `16px`, fontWeight: `normal` },
  Wo = { toggleActions: `play`, anticipatePin: 0 },
  Go = { top: 0, left: 0, center: 0.5, bottom: 1, right: 1 },
  Ko = function (e, t) {
    if (so(e)) {
      var n = e.indexOf(`=`),
        r = ~n ? +(e.charAt(n - 1) + 1) * parseFloat(e.substr(n + 1)) : 0;
      (~n && (e.indexOf(`%`) > n && (r *= t / 100), (e = e.substr(0, n - 1))),
        (e = r + (e in Go ? Go[e] * t : ~e.indexOf(`%`) ? (parseFloat(e) * t) / 100 : parseFloat(e) || 0)));
    }
    return e;
  },
  qo = function (e, t, n, r, i, a, o, s) {
    var c = i.startColor,
      l = i.endColor,
      u = i.fontSize,
      d = i.indent,
      f = i.fontWeight,
      p = la.createElement(`div`),
      m = eo(n) || Ui(n, `pinType`) === `fixed`,
      h = e.indexOf(`scroller`) !== -1,
      g = m ? da : n.tagName === `IFRAME` ? n.contentDocument.body : n,
      _ = e.indexOf(`start`) !== -1,
      v = _ ? c : l,
      y =
        `border-color:` +
        v +
        `;font-size:` +
        u +
        `;color:` +
        v +
        `;font-weight:` +
        f +
        `;pointer-events:none;white-space:nowrap;font-family:sans-serif,Arial;z-index:1000;padding:4px 8px;border-width:0;border-style:solid;`;
    return (
      (y += `position:` + ((h || s) && m ? `fixed;` : `absolute;`)),
      (h || s || !m) && (y += (r === Qi ? _o : vo) + `:` + (a + parseFloat(d)) + `px;`),
      o && (y += `box-sizing:border-box;text-align:left;width:` + o.offsetWidth + `px;`),
      (p._isStart = _),
      p.setAttribute(`class`, `gsap-marker-` + e + (t ? ` marker-` + t : ``)),
      (p.style.cssText = y),
      (p.innerText = t || t === 0 ? e + `-` + t : e),
      g.children[0] ? g.insertBefore(p, g.children[0]) : g.appendChild(p),
      (p._offset = p[`offset` + r.op.d2]),
      Jo(p, 0, r, _),
      p
    );
  },
  Jo = function (e, t, n, r) {
    var i = { display: `block` },
      a = n[r ? `os2` : `p2`],
      o = n[r ? `p2` : `os2`];
    ((e._isFlipped = r),
      (i[n.a + `Percent`] = r ? -100 : 0),
      (i[n.a] = r ? `1px` : 0),
      (i[`border` + a + Do] = 1),
      (i[`border` + o + Do] = 0),
      (i[n.p] = t + `px`),
      G.set(e, i));
  },
  q = [],
  Yo = {},
  Xo,
  Zo = function () {
    return Va() - Ua > 34 && (Xo ||= requestAnimationFrame(bs));
  },
  Qo = function () {
    (!Oa || !Oa.isPressed || Oa.startX > da.clientWidth) &&
      (W.cache++, Oa ? (Xo ||= requestAnimationFrame(bs)) : bs(), Ua || is(`scrollStart`), (Ua = Va()));
  },
  $o = function () {
    ((ja = K.innerWidth), (Aa = K.innerHeight));
  },
  es = function (e) {
    (W.cache++,
      (e === !0 ||
        (!va &&
          !Da &&
          !la.fullscreenElement &&
          !la.webkitFullscreenElement &&
          (!ka || ja !== K.innerWidth || Math.abs(K.innerHeight - Aa) > K.innerHeight * 0.25))) &&
        pa.restart(!0));
  },
  ts = {},
  ns = [],
  rs = function e() {
    return Vo(J, `scrollEnd`, e) || gs(!0);
  },
  is = function (e) {
    return (
      (ts[e] &&
        ts[e].map(function (e) {
          return e();
        })) ||
      ns
    );
  },
  as = [],
  os = function (e) {
    for (var t = 0; t < as.length; t += 5)
      (!e || (as[t + 4] && as[t + 4].query === e)) &&
        ((as[t].style.cssText = as[t + 1]),
        as[t].getBBox && as[t].setAttribute(`transform`, as[t + 2] || ``),
        (as[t + 3].uncache = 1));
  },
  ss = function () {
    return W.forEach(function (e) {
      return co(e) && ++e.cacheID && (e.rec = e());
    });
  },
  cs = function (e, t) {
    var n;
    for (xa = 0; xa < q.length; xa++)
      ((n = q[xa]), n && (!t || n._ctx === t) && (e ? n.kill(1) : n.revert(!0, !0)));
    ((La = !0), t && os(t), t || is(`revert`));
  },
  ls = function (e, t) {
    (W.cache++,
      (t || !us) &&
        W.forEach(function (e) {
          return co(e) && e.cacheID++ && (e.rec = 0);
        }),
      so(e) && (K.history.scrollRestoration = Pa = e));
  },
  us,
  ds = 0,
  fs,
  ps = function () {
    if (fs !== ds) {
      var e = (fs = ds);
      requestAnimationFrame(function () {
        return e === ds && gs(!0);
      });
    }
  },
  ms = function () {
    (da.appendChild(Fa), (Ia = (!Oa && Fa.offsetHeight) || K.innerHeight), da.removeChild(Fa));
  },
  hs = function (e) {
    return ma(
      `.gsap-marker-start, .gsap-marker-end, .gsap-marker-scroller-start, .gsap-marker-scroller-end`,
    ).forEach(function (t) {
      return (t.style.display = e ? `none` : `block`);
    });
  },
  gs = function (e, t) {
    if (((ua = la.documentElement), (da = la.body), (fa = [K, la, ua, da]), Ua && !e && !La)) {
      Bo(J, `scrollEnd`, rs);
      return;
    }
    (ms(), (us = J.isRefreshing = !0), La || ss());
    var n = is(`refreshInit`);
    (Ta && J.sort(),
      t || cs(),
      W.forEach(function (e) {
        co(e) && (e.smooth && (e.target.style.scrollBehavior = `auto`), e(0));
      }),
      q.slice(0).forEach(function (e) {
        return e.refresh();
      }),
      (La = !1),
      q.forEach(function (e) {
        if (e._subPinOffset && e.pin) {
          var t = e.vars.horizontal ? `offsetWidth` : `offsetHeight`,
            n = e.pin[t];
          (e.revert(!0, 1), e.adjustPinSpacing(e.pin[t] - n), e.refresh());
        }
      }),
      (Ra = 1),
      hs(!0),
      q.forEach(function (e) {
        var t = ao(e.scroller, e._dir),
          n = e.vars.end === `max` || (e._endClamp && e.end > t),
          r = e._startClamp && e.start >= t;
        (n || r) && e.setPositions(r ? t - 1 : e.start, n ? Math.max(r ? t : e.start + 1, t) : e.end, !0);
      }),
      hs(!1),
      (Ra = 0),
      n.forEach(function (e) {
        return e && e.render && e.render(-1);
      }),
      W.forEach(function (e) {
        co(e) &&
          (e.smooth &&
            requestAnimationFrame(function () {
              return (e.target.style.scrollBehavior = `smooth`);
            }),
          e.rec && e(e.rec));
      }),
      ls(Pa, 1),
      pa.pause(),
      ds++,
      (us = 2),
      bs(2),
      q.forEach(function (e) {
        return co(e.vars.onRefresh) && e.vars.onRefresh(e);
      }),
      (us = J.isRefreshing = !1),
      is(`refresh`));
  },
  _s = 0,
  vs = 1,
  ys,
  bs = function (e) {
    if (e === 2 || (!us && !La)) {
      ((J.isUpdating = !0), ys && ys.update(0));
      var t = q.length,
        n = Va(),
        r = n - Ha >= 50,
        i = t && q[0].scroll();
      if (
        ((vs = _s > i ? -1 : 1),
        us || (_s = i),
        r && (Ua && !ya && n - Ua > 200 && ((Ua = 0), is(`scrollEnd`)), (ga = Ha), (Ha = n)),
        vs < 0)
      ) {
        for (xa = t; xa-- > 0;) q[xa] && q[xa].update(0, r);
        vs = 1;
      } else for (xa = 0; xa < t; xa++) q[xa] && q[xa].update(0, r);
      J.isUpdating = !1;
    }
    Xo = 0;
  },
  xs = [
    ho,
    go,
    vo,
    _o,
    Eo + wo,
    Eo + xo,
    Eo + Co,
    Eo + So,
    `display`,
    `flexShrink`,
    `float`,
    `zIndex`,
    `gridColumnStart`,
    `gridColumnEnd`,
    `gridRowStart`,
    `gridRowEnd`,
    `gridArea`,
    `justifySelf`,
    `alignSelf`,
    `placeSelf`,
    `order`,
  ],
  Ss = xs.concat([
    yo,
    bo,
    `boxSizing`,
    `max` + Do,
    `max` + Oo,
    `position`,
    Eo,
    To,
    To + Co,
    To + xo,
    To + wo,
    To + So,
  ]),
  Cs = function (e, t, n) {
    Es(n);
    var r = e._gsap;
    if (r.spacerIsNative) Es(r.spacerState);
    else if (e._gsap.swappedIn) {
      var i = t.parentNode;
      i && (i.insertBefore(e, t), i.removeChild(t));
    }
    e._gsap.swappedIn = !1;
  },
  ws = function (e, t, n, r) {
    if (!e._gsap.swappedIn) {
      for (var i = xs.length, a = t.style, o = e.style, s; i--;) ((s = xs[i]), (a[s] = n[s]));
      ((a.position = n.position === `absolute` ? `absolute` : `relative`),
        n.display === `inline` && (a.display = `inline-block`),
        (o[vo] = o[_o] = `auto`),
        (a.flexBasis = n.flexBasis || `auto`),
        (a.overflow = `visible`),
        (a.boxSizing = `border-box`),
        (a[yo] = Po(e, Zi) + ko),
        (a[bo] = Po(e, Qi) + ko),
        (a[To] = o[Eo] = o[go] = o[ho] = `0`),
        Es(r),
        (o[yo] = o[`max` + Do] = n[yo]),
        (o[bo] = o[`max` + Oo] = n[bo]),
        (o[To] = n[To]),
        e.parentNode !== t && (e.parentNode.insertBefore(t, e), t.appendChild(e)),
        (e._gsap.swappedIn = !0));
    }
  },
  Ts = /([A-Z])/g,
  Es = function (e) {
    if (e) {
      var t = e.t.style,
        n = e.length,
        r = 0,
        i,
        a;
      for ((e.t._gsap || G.core.getCache(e.t)).uncache = 1; r < n; r += 2)
        ((a = e[r + 1]),
          (i = e[r]),
          a ? (t[i] = a) : t[i] && t.removeProperty(i.replace(Ts, `-$1`).toLowerCase()));
    }
  },
  Ds = function (e) {
    for (var t = Ss.length, n = e.style, r = [], i = 0; i < t; i++) r.push(Ss[i], n[Ss[i]]);
    return ((r.t = e), r);
  },
  Os = function (e, t, n) {
    for (var r = [], i = e.length, a = n ? 8 : 0, o; a < i; a += 2)
      ((o = e[a]), r.push(o, o in t ? t[o] : e[a + 1]));
    return ((r.t = e.t), r);
  },
  ks = { left: 0, top: 0 },
  As = function (e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
    (co(e) && (e = e(s)),
      so(e) && e.substr(0, 3) === `max` && (e = d + (e.charAt(4) === `=` ? Ko(`0` + e.substr(3), n) : 0)));
    var m = f ? f.time() : 0,
      h,
      g,
      _;
    if ((f && f.seek(0), isNaN(e) || (e = +e), lo(e)))
      (f && (e = G.utils.mapRange(f.scrollTrigger.start, f.scrollTrigger.end, 0, d, e)),
        o && Jo(o, n, r, !0));
    else {
      co(t) && (t = t(s));
      var v = (e || `0`).split(` `),
        y,
        b,
        x,
        S;
      ((_ = $i(t, s) || da),
        (y = No(_) || {}),
        (!y || (!y.left && !y.top)) &&
          Ao(_).display === `none` &&
          ((S = _.style.display),
          (_.style.display = `block`),
          (y = No(_)),
          S ? (_.style.display = S) : _.style.removeProperty(`display`)),
        (b = Ko(v[0], y[r.d])),
        (x = Ko(v[1] || `0`, n)),
        (e = y[r.p] - c[r.p] - l + b + i - x),
        o && Jo(o, x, r, n - x < 20 || (o._isStart && x > 20)),
        (n -= n - x));
    }
    if ((p && ((s[p] = e || -0.001), e < 0 && (e = 0)), a)) {
      var C = e + n,
        w = a._isStart;
      ((h = `scroll` + r.d2),
        Jo(a, C, r, (w && C > 20) || (!w && (u ? Math.max(da[h], ua[h]) : a.parentNode[h]) <= C + 1)),
        u && ((c = No(o)), u && (a.style[r.op.p] = c[r.op.p] - r.op.m - a._offset + ko)));
    }
    return (
      f &&
        _ &&
        ((h = No(_)),
        f.seek(d),
        (g = No(_)),
        (f._caScrollDist = h[r.p] - g[r.p]),
        (e = (e / f._caScrollDist) * d)),
      f && f.seek(m),
      f ? e : Math.round(e)
    );
  },
  js = /(webkit|moz|length|cssText|inset)/i,
  Ms = function (e, t, n, r) {
    if (e.parentNode !== t) {
      var i = e.style,
        a,
        o;
      if (t === da) {
        for (a in ((e._stOrig = i.cssText), (o = Ao(e)), o))
          !+a && !js.test(a) && o[a] && typeof i[a] == `string` && a !== `0` && (i[a] = o[a]);
        ((i.top = n), (i.left = r));
      } else i.cssText = e._stOrig;
      ((G.core.getCache(e).uncache = 1), t.appendChild(e));
    }
  },
  Ns = function (e, t, n) {
    var r = t,
      i = r;
    return function (t) {
      var a = Math.round(e());
      return (
        a !== r && a !== i && Math.abs(a - r) > 3 && Math.abs(a - i) > 3 && ((t = a), n && n()),
        (i = r),
        (r = Math.round(t)),
        r
      );
    };
  },
  Ps = function (e, t, n) {
    var r = {};
    ((r[t.p] = `+=` + n), G.set(e, r));
  },
  Fs = function (e, t) {
    var n = ta(e, t),
      r = `_scroll` + t.p2,
      i = function t(i, a, o, s, c) {
        var l = t.tween,
          u = a.onComplete,
          d = {};
        o ||= n();
        var f = Ns(n, o, function () {
          (l.kill(), (t.tween = 0));
        });
        return (
          (c = (s && c) || 0),
          (s ||= i - o),
          l && l.kill(),
          (a[r] = i),
          (a.inherit = !1),
          (a.modifiers = d),
          (d[r] = function () {
            return f(o + s * l.ratio + c * l.ratio * l.ratio);
          }),
          (a.onUpdate = function () {
            (W.cache++, t.tween && bs());
          }),
          (a.onComplete = function () {
            ((t.tween = 0), u && u.call(l));
          }),
          (l = t.tween = G.to(e, a)),
          l
        );
      };
    return (
      (e[r] = n),
      (n.wheelHandler = function () {
        return i.tween && i.tween.kill() && (i.tween = 0);
      }),
      Bo(e, `wheel`, n.wheelHandler),
      J.isTouch && Bo(e, `touchmove`, n.wheelHandler),
      i
    );
  },
  J = (function () {
    function e(t, n) {
      (ca || e.register(G) || console.warn(`Please gsap.registerPlugin(ScrollTrigger)`),
        Na(this),
        this.init(t, n));
    }
    var t = e.prototype;
    return (
      (t.init = function (t, n) {
        if (((this.progress = this.start = 0), this.vars && this.kill(!0, !0), !Wa)) {
          this.update = this.refresh = this.kill = Xa;
          return;
        }
        t = Mo(so(t) || lo(t) || t.nodeType ? { trigger: t } : t, Wo);
        var r = t,
          i = r.onUpdate,
          a = r.toggleClass,
          o = r.id,
          s = r.onToggle,
          c = r.onRefresh,
          l = r.scrub,
          u = r.trigger,
          d = r.pin,
          f = r.pinSpacing,
          p = r.invalidateOnRefresh,
          m = r.anticipatePin,
          h = r.onScrubComplete,
          g = r.onSnapComplete,
          _ = r.once,
          v = r.snap,
          y = r.pinReparent,
          b = r.pinSpacer,
          x = r.containerAnimation,
          S = r.fastScrollEnd,
          C = r.preventOverlaps,
          w = t.horizontal || (t.containerAnimation && t.horizontal !== !1) ? Zi : Qi,
          T = !l && l !== 0,
          E = $i(t.scroller || K),
          D = G.core.getCache(E),
          O = eo(E),
          k = (`pinType` in t ? t.pinType : Ui(E, `pinType`) || (O && `fixed`)) === `fixed`,
          A = [t.onEnter, t.onLeave, t.onEnterBack, t.onLeaveBack],
          j = T && t.toggleActions.split(` `),
          M = `markers` in t ? t.markers : Wo.markers,
          ee = O ? 0 : parseFloat(Ao(E)[`border` + w.p2 + Do]) || 0,
          N = this,
          te =
            t.onRefreshInit &&
            function () {
              return t.onRefreshInit(N);
            },
          P = ro(E, O, w),
          ne = io(E, O),
          re = 0,
          ie = 0,
          F = 0,
          ae = ta(E, w),
          oe,
          se,
          ce,
          le,
          ue,
          I,
          de,
          fe,
          L,
          pe,
          me,
          he,
          ge,
          R,
          _e,
          ve,
          ye,
          be,
          z,
          xe,
          Se,
          Ce,
          we,
          B,
          Te,
          Ee,
          De,
          Oe,
          ke,
          Ae,
          je,
          V,
          Me,
          Ne,
          Pe,
          Fe,
          Ie,
          Le,
          Re;
        if (
          ((N._startClamp = N._endClamp = !1),
          (N._dir = w),
          (m *= 45),
          (N.scroller = E),
          (N.scroll = x ? x.time.bind(x) : ae),
          (le = ae()),
          (N.vars = t),
          (n ||= t.animation),
          `refreshPriority` in t && ((Ta = 1), t.refreshPriority === -9999 && (ys = N)),
          (D.tweenScroll = D.tweenScroll || { top: Fs(E, Qi), left: Fs(E, Zi) }),
          (N.tweenTo = oe = D.tweenScroll[w.p]),
          (N.scrubDuration = function (e) {
            ((Me = lo(e) && e),
              Me
                ? V
                  ? V.duration(e)
                  : (V = G.to(n, {
                      ease: `expo`,
                      totalProgress: `+=0`,
                      inherit: !1,
                      duration: Me,
                      paused: !0,
                      onComplete: function () {
                        return h && h(N);
                      },
                    }))
                : (V && V.progress(1).kill(), (V = 0)));
          }),
          n &&
            ((n.vars.lazy = !1),
            (n._initted && !N.isReverted) ||
              (n.vars.immediateRender !== !1 &&
                t.immediateRender !== !1 &&
                n.duration() &&
                n.render(0, !0, !0)),
            (N.animation = n.pause()),
            (n.scrollTrigger = N),
            N.scrubDuration(l),
            (Ae = 0),
            (o ||= n.vars.id)),
          v &&
            ((!uo(v) || v.push) && (v = { snapTo: v }),
            `scrollBehavior` in da.style && G.set(O ? [da, ua] : E, { scrollBehavior: `auto` }),
            W.forEach(function (e) {
              return co(e) && e.target === (O ? la.scrollingElement || ua : E) && (e.smooth = !1);
            }),
            (ce = co(v.snapTo)
              ? v.snapTo
              : v.snapTo === `labels`
                ? Io(n)
                : v.snapTo === `labelsDirectional`
                  ? Ro(n)
                  : v.directional === !1
                    ? G.utils.snap(v.snapTo)
                    : function (e, t) {
                        return Lo(v.snapTo)(e, Va() - ie < 500 ? 0 : t.direction);
                      }),
            (Ne = v.duration || { min: 0.1, max: 2 }),
            (Ne = uo(Ne) ? ha(Ne.min, Ne.max) : ha(Ne, Ne)),
            (Pe = G.delayedCall(v.delay || Me / 2 || 0.1, function () {
              var e = ae(),
                t = Va() - ie < 500,
                r = oe.tween;
              if ((t || Math.abs(N.getVelocity()) < 10) && !r && !ya && re !== e) {
                var i = (e - I) / R,
                  a = n && !T ? n.totalProgress() : i,
                  o = t ? 0 : ((a - je) / (Va() - ga)) * 1e3 || 0,
                  s = G.utils.clamp(-i, 1 - i, (mo(o / 2) * o) / 0.185),
                  c = i + (v.inertia === !1 ? 0 : s),
                  l,
                  u,
                  d = v,
                  f = d.onStart,
                  p = d.onInterrupt,
                  m = d.onComplete;
                if (
                  ((l = ce(c, N)),
                  lo(l) || (l = c),
                  (u = Math.max(0, Math.round(I + l * R))),
                  e <= de && e >= I && u !== e)
                ) {
                  if (r && !r._initted && r.data <= mo(u - e)) return;
                  (v.inertia === !1 && (s = l - i),
                    oe(
                      u,
                      {
                        duration: Ne(mo((Math.max(mo(c - a), mo(l - a)) * 0.185) / o / 0.05 || 0)),
                        ease: v.ease || `power3`,
                        data: mo(u - e),
                        onInterrupt: function () {
                          return Pe.restart(!0) && p && po(N, p);
                        },
                        onComplete: function () {
                          (N.update(),
                            (re = ae()),
                            n &&
                              !T &&
                              (V ? V.resetTo(`totalProgress`, l, n._tTime / n._tDur) : n.progress(l)),
                            (Ae = je = n && !T ? n.totalProgress() : N.progress),
                            g && g(N),
                            m && po(N, m));
                        },
                      },
                      e,
                      s * R,
                      u - e - s * R,
                    ),
                    f && po(N, f, oe.tween));
                }
              } else N.isActive && re !== e && Pe.restart(!0);
            }).pause())),
          o && (Yo[o] = N),
          (u = N.trigger = $i(u || (d !== !0 && d))),
          (Re = u && u._gsap && u._gsap.stRevert),
          (Re &&= Re(N)),
          (d = d === !0 ? u : $i(d)),
          so(a) && (a = { targets: u, className: a }),
          d &&
            (f === !1 ||
              f === Eo ||
              (f = !f && d.parentNode && d.parentNode.style && Ao(d.parentNode).display === `flex` ? !1 : To),
            (N.pin = d),
            (se = G.core.getCache(d)),
            se.spacer
              ? (_e = se.pinState)
              : (b &&
                  ((b = $i(b)),
                  b && !b.nodeType && (b = b.current || b.nativeElement),
                  (se.spacerIsNative = !!b),
                  b && (se.spacerState = Ds(b))),
                (se.spacer = be = b || la.createElement(`div`)),
                be.classList.add(`pin-spacer`),
                o && be.classList.add(`pin-spacer-` + o),
                (se.pinState = _e = Ds(d))),
            t.force3D !== !1 && G.set(d, { force3D: !0 }),
            (N.spacer = be = se.spacer),
            (ke = Ao(d)),
            (B = ke[f + w.os2]),
            (xe = G.getProperty(d)),
            (Se = G.quickSetter(d, w.a, ko)),
            ws(d, be, ke),
            (ye = Ds(d))),
          M)
        ) {
          ((he = uo(M) ? Mo(M, Uo) : Uo),
            (pe = qo(`scroller-start`, o, E, w, he, 0)),
            (me = qo(`scroller-end`, o, E, w, he, 0, pe)),
            (z = pe[`offset` + w.op.d2]));
          var ze = $i(Ui(E, `content`) || E);
          ((fe = this.markerStart = qo(`start`, o, ze, w, he, z, 0, x)),
            (L = this.markerEnd = qo(`end`, o, ze, w, he, z, 0, x)),
            x && (Le = G.quickSetter([fe, L], w.a, ko)),
            !k &&
              !(zi.length && Ui(E, `fixedMarkers`) === !0) &&
              (jo(O ? da : E),
              G.set([pe, me], { force3D: !0 }),
              (Ee = G.quickSetter(pe, w.a, ko)),
              (Oe = G.quickSetter(me, w.a, ko))));
        }
        if (x) {
          var Be = x.vars.onUpdate,
            Ve = x.vars.onUpdateParams;
          x.eventCallback(`onUpdate`, function () {
            (N.update(0, 0, 1), Be && Be.apply(x, Ve || []));
          });
        }
        if (
          ((N.previous = function () {
            return q[q.indexOf(N) - 1];
          }),
          (N.next = function () {
            return q[q.indexOf(N) + 1];
          }),
          (N.revert = function (e, t) {
            if (!t) return N.kill(!0);
            var r = e !== !1 || !N.enabled,
              i = va;
            r !== N.isReverted &&
              (r && ((Fe = Math.max(ae(), N.scroll.rec || 0)), (F = N.progress), (Ie = n && n.progress())),
              fe &&
                [fe, L, pe, me].forEach(function (e) {
                  return (e.style.display = r ? `none` : `block`);
                }),
              r && ((va = N), N.update(r)),
              d && (!y || !N.isActive) && (r ? Cs(d, be, _e) : ws(d, be, Ao(d), Te)),
              r || N.update(r),
              (va = i),
              (N.isReverted = r));
          }),
          (N.refresh = function (r, i, a, o) {
            if ((!va && N.enabled) || i) {
              if (d && r && Ua) {
                Bo(e, `scrollEnd`, rs);
                return;
              }
              (!us && te && te(N),
                (va = N),
                oe.tween && !a && (oe.tween.kill(), (oe.tween = 0)),
                V && V.pause(),
                p &&
                  n &&
                  (n.revert({ kill: !1 }).invalidate(),
                  n.getChildren
                    ? n.getChildren(!0, !0, !1).forEach(function (e) {
                        return e.vars.immediateRender && e.render(0, !0, !0);
                      })
                    : n.vars.immediateRender && n.render(0, !0, !0)),
                N.isReverted || N.revert(!0, !0),
                (N._subPinOffset = !1));
              var s = P(),
                l = ne(),
                m = x ? x.duration() : ao(E, w),
                h = R <= 0.01 || !R,
                g = 0,
                _ = o || 0,
                v = uo(a) ? a.end : t.end,
                b = t.endTrigger || u,
                S = uo(a) ? a.start : t.start || (t.start === 0 || !u ? 0 : d ? `0 0` : `0 100%`),
                C = (N.pinnedContainer = t.pinnedContainer && $i(t.pinnedContainer, N)),
                D = (u && Math.max(0, q.indexOf(N))) || 0,
                A = D,
                j,
                se,
                ce,
                he,
                z,
                Se,
                B,
                Ee,
                Oe,
                ke,
                Ae,
                je,
                Me;
              for (M && uo(a) && ((je = G.getProperty(pe, w.p)), (Me = G.getProperty(me, w.p))); A-- > 0;)
                ((Se = q[A]),
                  Se.end || Se.refresh(0, 1) || (va = N),
                  (B = Se.pin),
                  B &&
                    (B === u || B === d || B === C) &&
                    !Se.isReverted &&
                    ((ke ||= []), ke.unshift(Se), Se.revert(!0, !0)),
                  Se !== q[A] && (D--, A--));
              for (
                co(S) && (S = S(N)),
                  S = Ga(S, `start`, N),
                  I =
                    As(S, u, s, w, ae(), fe, pe, N, l, ee, k, m, x, N._startClamp && `_startClamp`) ||
                    (d ? -0.001 : 0),
                  co(v) && (v = v(N)),
                  so(v) &&
                    !v.indexOf(`+=`) &&
                    (~v.indexOf(` `)
                      ? (v = (so(S) ? S.split(` `)[0] : ``) + v)
                      : ((g = Ko(v.substr(2), s)),
                        (v = so(S)
                          ? S
                          : (x
                              ? G.utils.mapRange(
                                  0,
                                  x.duration(),
                                  x.scrollTrigger.start,
                                  x.scrollTrigger.end,
                                  I,
                                )
                              : I) + g),
                        (b = u))),
                  v = Ga(v, `end`, N),
                  de =
                    Math.max(
                      I,
                      As(
                        v || (b ? `100% 0` : m),
                        b,
                        s,
                        w,
                        ae() + g,
                        L,
                        me,
                        N,
                        l,
                        ee,
                        k,
                        m,
                        x,
                        N._endClamp && `_endClamp`,
                      ),
                    ) || -0.001,
                  g = 0,
                  A = D;
                A--;
              )
                ((Se = q[A] || {}),
                  (B = Se.pin),
                  B &&
                    Se.start - Se._pinPush <= I &&
                    !x &&
                    Se.end > 0 &&
                    ((j = Se.end - (N._startClamp ? Math.max(0, Se.start) : Se.start)),
                    ((B === u && Se.start - Se._pinPush < I) || B === C) &&
                      isNaN(S) &&
                      (g += j * (1 - Se.progress)),
                    B === d && (_ += j)));
              if (
                ((I += g),
                (de += g),
                N._startClamp && (N._startClamp += g),
                N._endClamp && !us && ((N._endClamp = de || -0.001), (de = Math.min(de, ao(E, w)))),
                (R = de - I || ((I -= 0.01) && 0.001)),
                h && (F = G.utils.clamp(0, 1, G.utils.normalize(I, de, Fe))),
                (N._pinPush = _),
                fe && g && ((j = {}), (j[w.a] = `+=` + g), C && (j[w.p] = `-=` + ae()), G.set([fe, L], j)),
                d && !(Ra && N.end >= ao(E, w)))
              )
                ((j = Ao(d)),
                  (he = w === Qi),
                  (ce = ae()),
                  (Ce = parseFloat(xe(w.a)) + _),
                  !m &&
                    de > 1 &&
                    ((Ae = (O ? la.scrollingElement || ua : E).style),
                    (Ae = { style: Ae, value: Ae[`overflow` + w.a.toUpperCase()] }),
                    O &&
                      Ao(da)[`overflow` + w.a.toUpperCase()] !== `scroll` &&
                      (Ae.style[`overflow` + w.a.toUpperCase()] = `scroll`)),
                  ws(d, be, j),
                  (ye = Ds(d)),
                  (se = No(d, !0)),
                  (Ee = k && ta(E, he ? Zi : Qi)()),
                  f
                    ? ((Te = [f + w.os2, R + _ + ko]),
                      (Te.t = be),
                      (A = f === To ? Po(d, w) + R + _ : 0),
                      A &&
                        (Te.push(w.d, A + ko),
                        be.style.flexBasis !== `auto` && (be.style.flexBasis = A + ko)),
                      Es(Te),
                      C &&
                        q.forEach(function (e) {
                          e.pin === C && e.vars.pinSpacing !== !1 && (e._subPinOffset = !0);
                        }),
                      k && ae(Fe))
                    : ((A = Po(d, w)), A && be.style.flexBasis !== `auto` && (be.style.flexBasis = A + ko)),
                  k &&
                    ((z = {
                      top: se.top + (he ? ce - I : Ee) + ko,
                      left: se.left + (he ? Ee : ce - I) + ko,
                      boxSizing: `border-box`,
                      position: `fixed`,
                    }),
                    (z[yo] = z[`max` + Do] = Math.ceil(se.width) + ko),
                    (z[bo] = z[`max` + Oo] = Math.ceil(se.height) + ko),
                    (z[Eo] = z[Eo + Co] = z[Eo + xo] = z[Eo + wo] = z[Eo + So] = `0`),
                    (z[To] = j[To]),
                    (z[To + Co] = j[To + Co]),
                    (z[To + xo] = j[To + xo]),
                    (z[To + wo] = j[To + wo]),
                    (z[To + So] = j[To + So]),
                    (ve = Os(_e, z, y)),
                    us && ae(0)),
                  n
                    ? ((Oe = n._initted),
                      Ea(1),
                      n.render(n.duration(), !0, !0),
                      (we = xe(w.a) - Ce + R + _),
                      (De = Math.abs(R - we) > 1),
                      k && De && ve.splice(ve.length - 2, 2),
                      n.render(0, !0, !0),
                      Oe || n.invalidate(!0),
                      n.parent || n.totalTime(n.totalTime()),
                      Ea(0))
                    : (we = R),
                  Ae &&
                    (Ae.value
                      ? (Ae.style[`overflow` + w.a.toUpperCase()] = Ae.value)
                      : Ae.style.removeProperty(`overflow-` + w.a)));
              else if (u && ae() && !x)
                for (se = u.parentNode; se && se !== da;)
                  (se._pinOffset && ((I -= se._pinOffset), (de -= se._pinOffset)), (se = se.parentNode));
              (ke &&
                ke.forEach(function (e) {
                  return e.revert(!1, !0);
                }),
                (N.start = I),
                (N.end = de),
                (le = ue = us ? Fe : ae()),
                !x && !us && (le < Fe && ae(Fe), (N.scroll.rec = 0)),
                N.revert(!1, !0),
                (ie = Va()),
                Pe && ((re = -1), Pe.restart(!0)),
                (va = 0),
                n &&
                  T &&
                  (n._initted || Ie) &&
                  n.progress() !== Ie &&
                  n.progress(Ie || 0, !0).render(n.time(), !0, !0),
                (h || F !== N.progress || x || p || (n && !n._initted)) &&
                  (n &&
                    !T &&
                    (n._initted || F || n.vars.immediateRender !== !1) &&
                    n.totalProgress(x && I < -0.001 && !F ? G.utils.normalize(I, de, 0) : F, !0),
                  (N.progress = h || (le - I) / R === F ? 0 : F)),
                d && f && (be._pinOffset = Math.round(N.progress * we)),
                V && V.invalidate(),
                isNaN(je) ||
                  ((je -= G.getProperty(pe, w.p)),
                  (Me -= G.getProperty(me, w.p)),
                  Ps(pe, w, je),
                  Ps(fe, w, je - (o || 0)),
                  Ps(me, w, Me),
                  Ps(L, w, Me - (o || 0))),
                h && !us && N.update(),
                c && !us && !ge && ((ge = !0), c(N), (ge = !1)));
            }
          }),
          (N.getVelocity = function () {
            return ((ae() - ue) / (Va() - ga)) * 1e3 || 0;
          }),
          (N.endAnimation = function () {
            (fo(N.callbackAnimation),
              n && (V ? V.progress(1) : n.paused() ? T || fo(n, N.direction < 0, 1) : fo(n, n.reversed())));
          }),
          (N.labelToScroll = function (e) {
            return (n && n.labels && (I || N.refresh() || I) + (n.labels[e] / n.duration()) * R) || 0;
          }),
          (N.getTrailing = function (e) {
            var t = q.indexOf(N),
              n = N.direction > 0 ? q.slice(0, t).reverse() : q.slice(t + 1);
            return (
              so(e)
                ? n.filter(function (t) {
                    return t.vars.preventOverlaps === e;
                  })
                : n
            ).filter(function (e) {
              return N.direction > 0 ? e.end <= I : e.start >= de;
            });
          }),
          (N.update = function (e, t, r) {
            if (!x || r || e) {
              var o = us === !0 ? Fe : N.scroll(),
                c = e ? 0 : (o - I) / R,
                u = c < 0 ? 0 : c > 1 ? 1 : c || 0,
                p = N.progress,
                h,
                g,
                b,
                D,
                O,
                M,
                ee,
                te;
              if (
                (t &&
                  ((ue = le), (le = x ? ae() : o), v && ((je = Ae), (Ae = n && !T ? n.totalProgress() : u))),
                m &&
                  d &&
                  !va &&
                  !Ba &&
                  Ua &&
                  (!u && I < o + ((o - ue) / (Va() - ga)) * m
                    ? (u = 1e-4)
                    : u === 1 && de > o + ((o - ue) / (Va() - ga)) * m && (u = 0.9999)),
                u !== p && N.enabled)
              ) {
                if (
                  ((h = N.isActive = !!u && u < 1),
                  (g = !!p && p < 1),
                  (M = h !== g),
                  (O = M || !!u != !!p),
                  (N.direction = u > p ? 1 : -1),
                  (N.progress = u),
                  O &&
                    !va &&
                    ((b = u && !p ? 0 : u === 1 ? 1 : p === 1 ? 2 : 3),
                    T &&
                      ((D = (!M && j[b + 1] !== `none` && j[b + 1]) || j[b]),
                      (te = n && (D === `complete` || D === `reset` || D in n)))),
                  C &&
                    (M || te) &&
                    (te || l || !n) &&
                    (co(C)
                      ? C(N)
                      : N.getTrailing(C).forEach(function (e) {
                          return e.endAnimation();
                        })),
                  T ||
                    (V && !va && !Ba
                      ? (V._dp._time - V._start !== V._time && V.render(V._dp._time - V._start),
                        V.resetTo
                          ? V.resetTo(`totalProgress`, u, n._tTime / n._tDur)
                          : ((V.vars.totalProgress = u), V.invalidate().restart()))
                      : n && n.totalProgress(u, !!(va && (ie || e)))),
                  d)
                ) {
                  if ((e && f && (be.style[f + w.os2] = B), !k)) Se(Za(Ce + we * u));
                  else if (O) {
                    if (((ee = !e && u > p && de + 1 > o && o + 1 >= ao(E, w)), y)) {
                      if (!e && (h || ee)) {
                        var P = No(d, !0),
                          ne = o - I;
                        Ms(d, da, P.top + (w === Qi ? ne : 0) + ko, P.left + (w === Qi ? 0 : ne) + ko);
                      } else Ms(d, be);
                    }
                    (Es(h || ee ? ve : ye), (De && u < 1 && h) || Se(Ce + (u === 1 && !ee ? we : 0)));
                  }
                }
                (v && !oe.tween && !va && !Ba && Pe.restart(!0),
                  a &&
                    (M || (_ && u && (u < 1 || !za))) &&
                    ma(a.targets).forEach(function (e) {
                      return e.classList[h || _ ? `add` : `remove`](a.className);
                    }),
                  i && !T && !e && i(N),
                  O && !va
                    ? (T &&
                        (te &&
                          (D === `complete`
                            ? n.pause().totalProgress(1)
                            : D === `reset`
                              ? n.restart(!0).pause()
                              : D === `restart`
                                ? n.restart(!0)
                                : n[D]()),
                        i && i(N)),
                      (M || !za) &&
                        (s && M && po(N, s),
                        A[b] && po(N, A[b]),
                        _ && (u === 1 ? N.kill(!1, 1) : (A[b] = 0)),
                        M || ((b = u === 1 ? 1 : 3), A[b] && po(N, A[b]))),
                      S &&
                        !h &&
                        Math.abs(N.getVelocity()) > (lo(S) ? S : 2500) &&
                        (fo(N.callbackAnimation), V ? V.progress(1) : fo(n, D === `reverse` ? 1 : !u, 1)))
                    : T && i && !va && i(N));
              }
              if (Oe) {
                var re = x ? (o / x.duration()) * (x._caScrollDist || 0) : o;
                (Ee(re + +!!pe._isFlipped), Oe(re));
              }
              Le && Le((-o / x.duration()) * (x._caScrollDist || 0));
            }
          }),
          (N.enable = function (t, n) {
            N.enabled ||
              ((N.enabled = !0),
              Bo(E, `resize`, es),
              O || Bo(E, `scroll`, Qo),
              te && Bo(e, `refreshInit`, te),
              t !== !1 && ((N.progress = F = 0), (le = ue = re = ae())),
              n !== !1 && N.refresh());
          }),
          (N.getTween = function (e) {
            return e && oe ? oe.tween : V;
          }),
          (N.setPositions = function (e, t, n, r) {
            if (x) {
              var i = x.scrollTrigger,
                a = x.duration(),
                o = i.end - i.start;
              ((e = i.start + (o * e) / a), (t = i.start + (o * t) / a));
            }
            (N.refresh(!1, !1, { start: Ka(e, n && !!N._startClamp), end: Ka(t, n && !!N._endClamp) }, r),
              N.update());
          }),
          (N.adjustPinSpacing = function (e) {
            if (Te && e) {
              var t = Te.indexOf(w.d) + 1;
              ((Te[t] = parseFloat(Te[t]) + e + ko), (Te[1] = parseFloat(Te[1]) + e + ko), Es(Te));
            }
          }),
          (N.disable = function (t, n) {
            if (
              (t !== !1 && N.revert(!0, !0),
              N.enabled &&
                ((N.enabled = N.isActive = !1),
                n || (V && V.pause()),
                (Fe = 0),
                se && (se.uncache = 1),
                te && Vo(e, `refreshInit`, te),
                Pe && (Pe.pause(), oe.tween && oe.tween.kill() && (oe.tween = 0)),
                !O))
            ) {
              for (var r = q.length; r--;) if (q[r].scroller === E && q[r] !== N) return;
              (Vo(E, `resize`, es), O || Vo(E, `scroll`, Qo));
            }
          }),
          (N.kill = function (e, r) {
            (N.disable(e, r), V && !r && V.kill(), o && delete Yo[o]);
            var i = q.indexOf(N);
            (i >= 0 && q.splice(i, 1),
              i === xa && vs > 0 && xa--,
              (i = 0),
              q.forEach(function (e) {
                return e.scroller === N.scroller && (i = 1);
              }),
              i || us || (N.scroll.rec = 0),
              n && ((n.scrollTrigger = null), e && n.revert({ kill: !1 }), r || n.kill()),
              fe &&
                [fe, L, pe, me].forEach(function (e) {
                  return e.parentNode && e.parentNode.removeChild(e);
                }),
              ys === N && (ys = 0),
              d &&
                (se && (se.uncache = 1),
                (i = 0),
                q.forEach(function (e) {
                  return e.pin === d && i++;
                }),
                i || (se.spacer = 0)),
              t.onKill && t.onKill(N));
          }),
          q.push(N),
          N.enable(!1, !1),
          Re && Re(N),
          n && n.add && !R)
        ) {
          var He = N.update;
          ((N.update = function () {
            ((N.update = He), W.cache++, I || de || N.refresh());
          }),
            G.delayedCall(0.01, N.update),
            (R = 0.01),
            (I = de = 0));
        } else N.refresh();
        d && ps();
      }),
      (e.register = function (t) {
        return ((ca ||= ((G = t || $a()), Qa() && window.document && e.enable(), Wa)), ca);
      }),
      (e.defaults = function (e) {
        if (e) for (var t in e) Wo[t] = e[t];
        return Wo;
      }),
      (e.disable = function (e, t) {
        ((Wa = 0),
          q.forEach(function (n) {
            return n[t ? `kill` : `disable`](e);
          }),
          Vo(K, `wheel`, Qo),
          Vo(la, `scroll`, Qo),
          clearInterval(_a),
          Vo(la, `touchcancel`, Xa),
          Vo(da, `touchstart`, Xa),
          zo(Vo, la, `pointerdown,touchstart,mousedown`, Ja),
          zo(Vo, la, `pointerup,touchend,mouseup`, Ya),
          pa.kill(),
          oo(Vo));
        for (var n = 0; n < W.length; n += 3) (Ho(Vo, W[n], W[n + 1]), Ho(Vo, W[n], W[n + 2]));
      }),
      (e.enable = function () {
        if (((K = window), (la = document), (ua = la.documentElement), (da = la.body), G)) {
          if (
            ((ma = G.utils.toArray),
            (ha = G.utils.clamp),
            (Na = G.core.context || Xa),
            (Ea = G.core.suppressOverwrites || Xa),
            (Pa = K.history.scrollRestoration || `auto`),
            (_s = K.pageYOffset || 0),
            G.core.globals(`ScrollTrigger`, e),
            da)
          ) {
            ((Wa = 1),
              (Fa = document.createElement(`div`)),
              (Fa.style.height = `100vh`),
              (Fa.style.position = `absolute`),
              ms(),
              qa(),
              sa.register(G),
              (e.isTouch = sa.isTouch),
              (Ma = sa.isTouch && /(iPad|iPhone|iPod|Mac)/g.test(navigator.userAgent)),
              (ka = sa.isTouch === 1),
              Bo(K, `wheel`, Qo),
              (fa = [K, la, ua, da]),
              G.matchMedia
                ? ((e.matchMedia = function (e) {
                    var t = G.matchMedia(),
                      n;
                    for (n in e) t.add(n, e[n]);
                    return t;
                  }),
                  G.addEventListener(`matchMediaInit`, function () {
                    (ss(), cs());
                  }),
                  G.addEventListener(`matchMediaRevert`, function () {
                    return os();
                  }),
                  G.addEventListener(`matchMedia`, function () {
                    (gs(0, 1), is(`matchMedia`));
                  }),
                  G.matchMedia().add(`(orientation: portrait)`, function () {
                    return ($o(), $o);
                  }))
                : console.warn(`Requires GSAP 3.11.0 or later`),
              $o(),
              Bo(la, `scroll`, Qo));
            var t = da.hasAttribute(`style`),
              n = da.style,
              r = n.borderTopStyle,
              i = G.core.Animation.prototype,
              a,
              o;
            for (
              i.revert ||
                Object.defineProperty(i, "revert", {
                  value: function () {
                    return this.time(-0.01, !0);
                  },
                }),
                n.borderTopStyle = `solid`,
                a = No(da),
                Qi.m = Math.round(a.top + Qi.sc()) || 0,
                Zi.m = Math.round(a.left + Zi.sc()) || 0,
                r ? (n.borderTopStyle = r) : n.removeProperty(`border-top-style`),
                t || (da.setAttribute(`style`, ``), da.removeAttribute(`style`)),
                _a = setInterval(Zo, 250),
                G.delayedCall(0.5, function () {
                  return (Ba = 0);
                }),
                Bo(la, `touchcancel`, Xa),
                Bo(da, `touchstart`, Xa),
                zo(Bo, la, `pointerdown,touchstart,mousedown`, Ja),
                zo(Bo, la, `pointerup,touchend,mouseup`, Ya),
                ba = G.utils.checkPrefix(`transform`),
                Ss.push(ba),
                ca = Va(),
                pa = G.delayedCall(0.2, gs).pause(),
                wa = [
                  la,
                  `visibilitychange`,
                  function () {
                    var e = K.innerWidth,
                      t = K.innerHeight;
                    la.hidden ? ((Sa = e), (Ca = t)) : (Sa !== e || Ca !== t) && es();
                  },
                  la,
                  `DOMContentLoaded`,
                  gs,
                  K,
                  `load`,
                  gs,
                  K,
                  `resize`,
                  es,
                ],
                oo(Bo),
                q.forEach(function (e) {
                  return e.enable(0, 1);
                }),
                o = 0;
              o < W.length;
              o += 3
            )
              (Ho(Vo, W[o], W[o + 1]), Ho(Vo, W[o], W[o + 2]));
          } else
            la &&
              la.addEventListener(`DOMContentLoaded`, function t() {
                (e.enable(), la.removeEventListener(`DOMContentLoaded`, t));
              });
        }
      }),
      (e.config = function (t) {
        `limitCallbacks` in t && (za = !!t.limitCallbacks);
        var n = t.syncInterval;
        ((n && clearInterval(_a)) || ((_a = n) && setInterval(Zo, n)),
          `ignoreMobileResize` in t && (ka = e.isTouch === 1 && t.ignoreMobileResize),
          `autoRefreshEvents` in t &&
            (oo(Vo) || oo(Bo, t.autoRefreshEvents || `none`),
            (Da = (t.autoRefreshEvents + ``).indexOf(`resize`) === -1)));
      }),
      (e.scrollerProxy = function (e, t) {
        var n = $i(e),
          r = W.indexOf(n),
          i = eo(n);
        (~r && W.splice(r, i ? 6 : 2), t && (i ? zi.unshift(K, t, da, t, ua, t) : zi.unshift(n, t)));
      }),
      (e.clearMatchMedia = function (e) {
        q.forEach(function (t) {
          return t._ctx && t._ctx.query === e && t._ctx.kill(!0, !0);
        });
      }),
      (e.isInViewport = function (e, t, n) {
        var r = (so(e) ? $i(e) : e).getBoundingClientRect(),
          i = r[n ? yo : bo] * t || 0;
        return n
          ? r.right - i > 0 && r.left + i < K.innerWidth
          : r.bottom - i > 0 && r.top + i < K.innerHeight;
      }),
      (e.positionInViewport = function (e, t, n) {
        so(e) && (e = $i(e));
        var r = e.getBoundingClientRect(),
          i = r[n ? yo : bo],
          a =
            t == null
              ? i / 2
              : t in Go
                ? Go[t] * i
                : ~t.indexOf(`%`)
                  ? (parseFloat(t) * i) / 100
                  : parseFloat(t) || 0;
        return n ? (r.left + a) / K.innerWidth : (r.top + a) / K.innerHeight;
      }),
      (e.killAll = function (e) {
        if (
          (q.slice(0).forEach(function (e) {
            return e.vars.id !== `ScrollSmoother` && e.kill();
          }),
          e !== !0)
        ) {
          var t = ts.killAll || [];
          ((ts = {}),
            t.forEach(function (e) {
              return e();
            }));
        }
      }),
      e
    );
  })();
((J.version = `3.15.0`),
  (J.saveStyles = function (e) {
    return e
      ? ma(e).forEach(function (e) {
          if (e && e.style) {
            var t = as.indexOf(e);
            (t >= 0 && as.splice(t, 5),
              as.push(
                e,
                e.style.cssText,
                e.getBBox && e.getAttribute(`transform`),
                G.core.getCache(e),
                Na(),
              ));
          }
        })
      : as;
  }),
  (J.revert = function (e, t) {
    return cs(!e, t);
  }),
  (J.create = function (e, t) {
    return new J(e, t);
  }),
  (J.refresh = function (e) {
    return e ? es(!0) : (ca || J.register()) && gs(!0);
  }),
  (J.update = function (e) {
    return ++W.cache && bs(e === !0 ? 2 : 0);
  }),
  (J.clearScrollMemory = ls),
  (J.maxScroll = function (e, t) {
    return ao(e, t ? Zi : Qi);
  }),
  (J.getScrollFunc = function (e, t) {
    return ta($i(e), t ? Zi : Qi);
  }),
  (J.getById = function (e) {
    return Yo[e];
  }),
  (J.getAll = function () {
    return q.filter(function (e) {
      return e.vars.id !== `ScrollSmoother`;
    });
  }),
  (J.isScrolling = function () {
    return !!Ua;
  }),
  (J.snapDirectional = Lo),
  (J.addEventListener = function (e, t) {
    var n = ts[e] || (ts[e] = []);
    ~n.indexOf(t) || n.push(t);
  }),
  (J.removeEventListener = function (e, t) {
    var n = ts[e],
      r = n && n.indexOf(t);
    r >= 0 && n.splice(r, 1);
  }),
  (J.batch = function (e, t) {
    var n = [],
      r = {},
      i = t.interval || 0.016,
      a = t.batchMax || 1e9,
      o = function (e, t) {
        var n = [],
          r = [],
          o = G.delayedCall(i, function () {
            (t(n, r), (n = []), (r = []));
          }).pause();
        return function (e) {
          (n.length || o.restart(!0), n.push(e.trigger), r.push(e), a <= n.length && o.progress(1));
        };
      },
      s;
    for (s in t) r[s] = s.substr(0, 2) === `on` && co(t[s]) && s !== `onRefreshInit` ? o(s, t[s]) : t[s];
    return (
      co(a) &&
        ((a = a()),
        Bo(J, `refresh`, function () {
          return (a = t.batchMax());
        })),
      ma(e).forEach(function (e) {
        var t = {};
        for (s in r) t[s] = r[s];
        ((t.trigger = e), n.push(J.create(t)));
      }),
      n
    );
  }));
var Is = function (e, t, n, r) {
    return (t > r ? e(r) : t < 0 && e(0), n > r ? (r - t) / (n - t) : n < 0 ? t / (t - n) : 1);
  },
  Ls = function e(t, n) {
    (n === !0
      ? t.style.removeProperty(`touch-action`)
      : (t.style.touchAction =
          n === !0 ? `auto` : n ? `pan-` + n + (sa.isTouch ? ` pinch-zoom` : ``) : `none`),
      t === ua && e(da, n));
  },
  Rs = { auto: 1, scroll: 1 },
  zs = function (e) {
    var t = e.event,
      n = e.target,
      r = e.axis,
      i = (t.changedTouches ? t.changedTouches[0] : t).target,
      a = i._gsap || G.core.getCache(i),
      o = Va(),
      s;
    if (!a._isScrollT || o - a._isScrollT > 2e3) {
      for (
        ;
        i &&
        i !== da &&
        ((i.scrollHeight <= i.clientHeight && i.scrollWidth <= i.clientWidth) ||
          !(Rs[(s = Ao(i)).overflowY] || Rs[s.overflowX]));
      )
        i = i.parentNode;
      ((a._isScroll = i && i !== n && !eo(i) && (Rs[(s = Ao(i)).overflowY] || Rs[s.overflowX])),
        (a._isScrollT = o));
    }
    (a._isScroll || r === `x`) && (t.stopPropagation(), (t._gsapAllow = !0));
  },
  Bs = function (e, t, n, r) {
    return sa.create({
      target: e,
      capture: !0,
      debounce: !1,
      lockAxis: !0,
      type: t,
      onWheel: (r &&= zs),
      onPress: r,
      onDrag: r,
      onScroll: r,
      onEnable: function () {
        return n && Bo(la, sa.eventTypes[0], Us, !1, !0);
      },
      onDisable: function () {
        return Vo(la, sa.eventTypes[0], Us, !0);
      },
    });
  },
  Vs = /(input|label|select|textarea)/i,
  Hs,
  Us = function (e) {
    var t = Vs.test(e.target.tagName);
    (t || Hs) && ((e._gsapAllow = !0), (Hs = t));
  },
  Ws = function (e) {
    (uo(e) || (e = {}),
      (e.preventDefault = e.isNormalizer = e.allowClicks = !0),
      e.type || (e.type = `wheel,touch`),
      (e.debounce = !!e.debounce),
      (e.id = e.id || `normalizer`));
    var t = e,
      n = t.normalizeScrollX,
      r = t.momentum,
      i = t.allowNestedScroll,
      a = t.onRelease,
      o,
      s,
      c = $i(e.target) || ua,
      l = G.core.globals().ScrollSmoother,
      u = l && l.get(),
      d = Ma && ((e.content && $i(e.content)) || (u && e.content !== !1 && !u.smooth() && u.content())),
      f = ta(c, Qi),
      p = ta(c, Zi),
      m = 1,
      h =
        (sa.isTouch && K.visualViewport ? K.visualViewport.scale * K.visualViewport.width : K.outerWidth) /
        K.innerWidth,
      g = 0,
      _ = co(r)
        ? function () {
            return r(o);
          }
        : function () {
            return r || 2.8;
          },
      v,
      y,
      b = Bs(c, e.type, !0, i),
      x = function () {
        return (y = !1);
      },
      S = Xa,
      C = Xa,
      w = function () {
        ((s = ao(c, Qi)), (C = ha(+!!Ma, s)), n && (S = ha(0, ao(c, Zi))), (v = ds));
      },
      T = function () {
        ((d._gsap.y = Za(parseFloat(d._gsap.y) + f.offset) + `px`),
          (d.style.transform =
            `matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, ` + parseFloat(d._gsap.y) + `, 0, 1)`),
          (f.offset = f.cacheID = 0));
      },
      E = function () {
        if (y) {
          requestAnimationFrame(x);
          var e = Za(o.deltaY / 2),
            t = C(f.v - e);
          if (d && t !== f.v + f.offset) {
            f.offset = t - f.v;
            var n = Za((parseFloat(d && d._gsap.y) || 0) - f.offset);
            ((d.style.transform = `matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, ` + n + `, 0, 1)`),
              (d._gsap.y = n + `px`),
              (f.cacheID = W.cache),
              bs());
          }
          return !0;
        }
        (f.offset && T(), (y = !0));
      },
      D,
      O,
      k,
      A,
      j = function () {
        (w(),
          D.isActive() && D.vars.scrollY > s && (f() > s ? D.progress(1) && f(s) : D.resetTo(`scrollY`, s)));
      };
    return (
      d && G.set(d, { y: `+=0` }),
      (e.ignoreCheck = function (e) {
        return (
          (Ma && e.type === `touchmove` && E(e)) ||
          (m > 1.05 && e.type !== `touchstart`) ||
          o.isGesturing ||
          (e.touches && e.touches.length > 1)
        );
      }),
      (e.onPress = function () {
        y = !1;
        var e = m;
        ((m = Za(((K.visualViewport && K.visualViewport.scale) || 1) / h)),
          D.pause(),
          e !== m && Ls(c, m > 1.01 || (!n && `x`)),
          (O = p()),
          (k = f()),
          w(),
          (v = ds));
      }),
      (e.onRelease = e.onGestureStart =
        function (e, t) {
          if ((f.offset && T(), !t)) A.restart(!0);
          else {
            W.cache++;
            var r = _(),
              i,
              o;
            (n &&
              ((i = p()),
              (o = i + (r * 0.05 * -e.velocityX) / 0.227),
              (r *= Is(p, i, o, ao(c, Zi))),
              (D.vars.scrollX = S(o))),
              (i = f()),
              (o = i + (r * 0.05 * -e.velocityY) / 0.227),
              (r *= Is(f, i, o, ao(c, Qi))),
              (D.vars.scrollY = C(o)),
              D.invalidate().duration(r).play(0.01),
              ((Ma && D.vars.scrollY >= s) || i >= s - 1) && G.to({}, { onUpdate: j, duration: r }));
          }
          a && a(e);
        }),
      (e.onWheel = function () {
        (D._ts && D.pause(), Va() - g > 1e3 && ((v = 0), (g = Va())));
      }),
      (e.onChange = function (e, t, r, i, a) {
        if ((ds !== v && w(), t && n && p(S(i[2] === t ? O + (e.startX - e.x) : p() + t - i[1])), r)) {
          f.offset && T();
          var o = a[2] === r,
            s = o ? k + e.startY - e.y : f() + r - a[1],
            c = C(s);
          (o && s !== c && (k += c - s), f(c));
        }
        (r || t) && bs();
      }),
      (e.onEnable = function () {
        (Ls(c, !n && `x`),
          J.addEventListener(`refresh`, j),
          Bo(K, `resize`, j),
          (f.smooth &&= ((f.target.style.scrollBehavior = `auto`), (p.smooth = !1))),
          b.enable());
      }),
      (e.onDisable = function () {
        (Ls(c, !0), Vo(K, `resize`, j), J.removeEventListener(`refresh`, j), b.kill());
      }),
      (e.lockAxis = e.lockAxis !== !1),
      (o = new sa(e)),
      (o.iOS = Ma),
      Ma && !f() && f(1),
      Ma && G.ticker.add(Xa),
      (A = o._dc),
      (D = G.to(o, {
        ease: `power4`,
        paused: !0,
        inherit: !1,
        scrollX: n ? `+=0.1` : `+=0`,
        scrollY: `+=0.1`,
        modifiers: {
          scrollY: Ns(f, f(), function () {
            return D.pause();
          }),
        },
        onUpdate: bs,
        onComplete: A.vars.onComplete,
      })),
      o
    );
  };
((J.sort = function (e) {
  if (co(e)) return q.sort(e);
  var t = K.pageYOffset || 0;
  return (
    J.getAll().forEach(function (e) {
      return (e._sortY = e.trigger ? t + e.trigger.getBoundingClientRect().top : e.start + K.innerHeight);
    }),
    q.sort(
      e ||
        function (e, t) {
          return (
            (e.vars.refreshPriority || 0) * -1e6 +
            (e.vars.containerAnimation ? 1e6 : e._sortY) -
            ((t.vars.containerAnimation ? 1e6 : t._sortY) + (t.vars.refreshPriority || 0) * -1e6)
          );
        },
    )
  );
}),
  (J.observe = function (e) {
    return new sa(e);
  }),
  (J.normalizeScroll = function (e) {
    if (e === void 0) return Oa;
    if (e === !0 && Oa) return Oa.enable();
    if (e === !1) {
      (Oa && Oa.kill(), (Oa = e));
      return;
    }
    var t = e instanceof sa ? e : Ws(e);
    return (Oa && Oa.target === t.target && Oa.kill(), eo(t.target) && (Oa = t), t);
  }),
  (J.core = {
    _getVelocityProp: na,
    _inputObserver: Bs,
    _scrollers: W,
    _proxies: zi,
    bridge: {
      ss: function () {
        (Ua || is(`scrollStart`), (Ua = Va()));
      },
      ref: function () {
        return va;
      },
    },
  }),
  $a() && G.registerPlugin(J));
var Gs = 1440,
  Ks = new Set(),
  qs = () => document.documentElement.clientWidth || window.innerWidth,
  Y = {
    width: qs(),
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    scale: qs() / Gs,
  };
function Js(e) {
  return (Ks.add(e), () => Ks.delete(e));
}
function Ys() {
  ((Y.width = qs()),
    (Y.height = window.innerHeight),
    (Y.dpr = Math.min(window.devicePixelRatio || 1, 2)),
    (Y.scale = Y.width / Gs),
    document.documentElement.style.setProperty(`--vw`, `${Y.width}px`),
    document.documentElement.style.setProperty(`--vh`, `${Y.height}px`));
}
function Xs() {
  Ys();
  let e,
    t = () => {
      (clearTimeout(e),
        (e = setTimeout(() => {
          (Y.width !== qs() || Y.height !== window.innerHeight) && (Ys(), Ks.forEach((e) => e(Y)));
        }, 100)));
    };
  (window.addEventListener(`resize`, t), new ResizeObserver(t).observe(document.documentElement));
}
var Zs = `1.3.26`;
function Qs(e, t, n) {
  return Math.max(e, Math.min(t, n));
}
function $s(e, t, n) {
  return (1 - n) * e + n * t;
}
function ec(e, t, n, r) {
  return $s(e, t, 1 - Math.exp(-n * r));
}
function tc(e, t) {
  return ((e % t) + t) % t;
}
var nc = class {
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
    let t = !1;
    if (this.duration && this.easing) {
      this.currentTime += e;
      let n = Qs(0, this.currentTime / this.duration, 1);
      t = n >= 1;
      let r = t ? 1 : this.easing(n);
      this.value = this.from + (this.to - this.from) * r;
    } else
      this.lerp
        ? ((this.value = ec(this.value, this.to, this.lerp * 60, e)),
          Math.round(this.value) === Math.round(this.to) && ((this.value = this.to), (t = !0)))
        : ((this.value = this.to), (t = !0));
    (t && this.stop(), this.onUpdate?.(this.value, t));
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
function rc(e, t) {
  let n;
  return function (...r) {
    (clearTimeout(n),
      (n = setTimeout(() => {
        ((n = void 0), e.apply(this, r));
      }, t)));
  };
}
var ic = class {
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
          ((this.debouncedResize = rc(this.resize, r)),
          this.wrapper instanceof Window
            ? window.addEventListener(`resize`, this.debouncedResize)
            : ((this.wrapperResizeObserver = new ResizeObserver(this.debouncedResize)),
              this.wrapperResizeObserver.observe(this.wrapper)),
          (this.contentResizeObserver = new ResizeObserver(this.debouncedResize)),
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
        : ((this.width = this.wrapper.clientWidth), (this.height = this.wrapper.clientHeight));
    };
    onContentResize = () => {
      this.wrapper instanceof Window
        ? ((this.scrollHeight = this.content.scrollHeight), (this.scrollWidth = this.content.scrollWidth))
        : ((this.scrollHeight = this.wrapper.scrollHeight), (this.scrollWidth = this.wrapper.scrollWidth));
    };
    get limit() {
      return { x: this.scrollWidth - this.width, y: this.scrollHeight - this.height };
    }
  },
  ac = class {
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
  oc = 100 / 6,
  sc = { passive: !1 };
function cc(e, t) {
  return e === 1 ? oc : e === 2 ? t : 1;
}
var lc = class {
    touchStart = { x: 0, y: 0 };
    lastDelta = { x: 0, y: 0 };
    window = { width: 0, height: 0 };
    emitter = new ac();
    constructor(e, t = { wheelMultiplier: 1, touchMultiplier: 1 }) {
      ((this.element = e),
        (this.options = t),
        window.addEventListener(`resize`, this.onWindowResize),
        this.onWindowResize(),
        this.element.addEventListener(`wheel`, this.onWheel, sc),
        this.element.addEventListener(`touchstart`, this.onTouchStart, sc),
        this.element.addEventListener(`touchmove`, this.onTouchMove, sc),
        this.element.addEventListener(`touchend`, this.onTouchEnd, sc));
    }
    on(e, t) {
      return this.emitter.on(e, t);
    }
    destroy() {
      (this.emitter.destroy(),
        window.removeEventListener(`resize`, this.onWindowResize),
        this.element.removeEventListener(`wheel`, this.onWheel, sc),
        this.element.removeEventListener(`touchstart`, this.onTouchStart, sc),
        this.element.removeEventListener(`touchmove`, this.onTouchMove, sc),
        this.element.removeEventListener(`touchend`, this.onTouchEnd, sc));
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
      this.emitter.emit(`scroll`, { deltaX: this.lastDelta.x, deltaY: this.lastDelta.y, event: e });
    };
    onWheel = (e) => {
      let { deltaX: t, deltaY: n, deltaMode: r } = e,
        i = cc(r, this.window.width),
        a = cc(r, this.window.height);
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
  uc = (e) => Math.min(1, 1.001 - 2 ** (-10 * e)),
  dc = class {
    _isScrolling = !1;
    _isStopped = !1;
    _isLocked = !1;
    _preventNextNativeScrollEvent = !1;
    _resetVelocityTimeout = null;
    _rafId = null;
    _isDraggingSelection = !1;
    reducedMotionMediaQuery = window.matchMedia(`(prefers-reduced-motion: reduce)`);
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
    animate = new nc();
    emitter = new ac();
    dimensions;
    virtualScroll;
    constructor({
      wrapper: e = window,
      content: t = document.documentElement,
      eventsTarget: n = e,
      smoothWheel: r = !0,
      syncTouch: i = !1,
      syncTouchLerp: a = 0.075,
      touchInertiaExponent: o = 1.7,
      duration: s,
      easing: c,
      lerp: l = 0.1,
      infinite: u = !1,
      orientation: d = `vertical`,
      gestureOrientation: f = d === `horizontal` ? `both` : `vertical`,
      touchMultiplier: p = 1,
      wheelMultiplier: m = 1,
      autoResize: h = !0,
      prevent: g,
      virtualScroll: _,
      overscroll: v = !0,
      autoRaf: y = !1,
      anchors: b = !1,
      autoToggle: x = !1,
      allowNestedScroll: S = !1,
      __experimental__naiveDimensions: C = !1,
      naiveDimensions: w = C,
      stopInertiaOnNavigate: T = !1,
      respectReducedMotion: E = !0,
    } = {}) {
      ((window.lenisVersion = Zs),
        window.lenis || (window.lenis = {}),
        (window.lenis.version = Zs),
        d === `horizontal` && (window.lenis.horizontal = !0),
        i === !0 && (window.lenis.touch = !0),
        (this.isIos = /(iPad|iPhone|iPod)/g.test(navigator.userAgent)),
        (!e || e === document.documentElement) && (e = window),
        typeof s == `number` && typeof c != `function`
          ? (c = uc)
          : typeof c == `function` && typeof s != `number` && (s = 1),
        (this.options = {
          wrapper: e,
          content: t,
          eventsTarget: n,
          smoothWheel: r,
          syncTouch: i,
          syncTouchLerp: a,
          touchInertiaExponent: o,
          duration: s,
          easing: c,
          lerp: l,
          infinite: u,
          gestureOrientation: f,
          orientation: d,
          touchMultiplier: p,
          wheelMultiplier: m,
          autoResize: h,
          prevent: g,
          virtualScroll: _,
          overscroll: v,
          autoRaf: y,
          anchors: b,
          autoToggle: x,
          allowNestedScroll: S,
          naiveDimensions: w,
          stopInertiaOnNavigate: T,
          respectReducedMotion: E,
        }),
        (this.dimensions = new ic(e, t, { autoResize: h })),
        this.updateClassName(),
        (this.targetScroll = this.animatedScroll = this.actualScroll),
        this.options.wrapper.addEventListener(`scroll`, this.onNativeScroll),
        this.options.wrapper.addEventListener(`scrollend`, this.onScrollEnd, { capture: !0 }),
        (this.options.anchors || this.options.stopInertiaOnNavigate) &&
          this.options.wrapper.addEventListener(`click`, this.onClick),
        this.options.wrapper.addEventListener(`pointerdown`, this.onPointerDown),
        (this.virtualScroll = new lc(n, { touchMultiplier: p, wheelMultiplier: m })),
        this.virtualScroll.on(`scroll`, this.onVirtualScroll),
        this.options.autoToggle &&
          (this.checkOverflow(), this.rootElement.addEventListener(`transitionend`, this.onTransitionEnd)),
        this.options.autoRaf && (this._rafId = requestAnimationFrame(this.raf)));
    }
    destroy() {
      (this.emitter.destroy(),
        this.options.wrapper.removeEventListener(`scroll`, this.onNativeScroll),
        this.options.wrapper.removeEventListener(`scrollend`, this.onScrollEnd, { capture: !0 }),
        this.options.wrapper.removeEventListener(`pointerdown`, this.onPointerDown),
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
        ((this.isScrolling === `smooth` || this.isScrolling === !1) && e.stopPropagation());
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
      [`hidden`, `clip`].includes(this.overflow) ? this.internalStop() : this.internalStart();
    }
    onTransitionEnd = (e) => {
      e.propertyName?.includes(`overflow`) && e.target === this.rootElement && this.checkOverflow();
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
        let e = t.find((e) => n.host === e.host && n.pathname === e.pathname && e.hash);
        if (e) {
          let t =
              typeof this.options.anchors == `object` && this.options.anchors ? this.options.anchors : void 0,
            n = decodeURIComponent(e.hash);
          this.scrollTo(n, t);
          return;
        }
      }
      if (
        this.options.stopInertiaOnNavigate &&
        t.some((e) => n.host === e.host && n.pathname !== e.pathname)
      ) {
        this.reset();
        return;
      }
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
      if (typeof this.options.virtualScroll == `function` && this.options.virtualScroll(e) === !1) return;
      let { deltaX: t, deltaY: n, event: r } = e;
      if (
        (this.emitter.emit(`virtual-scroll`, { deltaX: t, deltaY: n, event: r }),
        r.ctrlKey || r.lenisStopPropagation)
      )
        return;
      let i = r.type.includes(`touch`),
        a = r.type.includes(`wheel`);
      if (
        i &&
        this.isIos &&
        (r.type === `touchstart` && (this._isDraggingSelection = this.isTouchOnSelectionHandle(r)),
        this._isDraggingSelection)
      ) {
        r.type === `touchend` && (this._isDraggingSelection = !1);
        return;
      }
      this.isTouching = r.type === `touchstart` || r.type === `touchmove`;
      let o = t === 0 && n === 0;
      if (this.options.syncTouch && i && r.type === `touchstart` && o && !this.isStopped && !this.isLocked) {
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
              (u === `vertical` && e.hasAttribute?.(`data-lenis-prevent-vertical`)) ||
              (u === `horizontal` && e.hasAttribute?.(`data-lenis-prevent-horizontal`)) ||
              (i && e.hasAttribute?.(`data-lenis-prevent-touch`)) ||
              (a && e.hasAttribute?.(`data-lenis-prevent-wheel`)) ||
              (this.options.allowNestedScroll && this.hasNestedScroll(e, { deltaX: t, deltaY: n }))),
        )
      )
        return;
      if (this.isStopped || this.isLocked) {
        r.cancelable && r.preventDefault();
        return;
      }
      if (!((this.options.syncTouch && i) || (this.options.smoothWheel && a))) {
        ((this.isScrolling = `native`), this.animate.stop(), (r.lenisStopPropagation = !0));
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
      (p && (d = Math.sign(d) * Math.abs(this.velocity) ** this.options.touchInertiaExponent),
        this.scrollTo(this.targetScroll + d, {
          programmatic: !1,
          ...(f
            ? { lerp: p ? this.options.syncTouchLerp : 1 }
            : { lerp: this.options.lerp, duration: this.options.duration, easing: this.options.easing }),
        }));
    };
    resize() {
      (this.dimensions.resize(), (this.animatedScroll = this.targetScroll = this.actualScroll), this.emit());
    }
    emit() {
      this.emitter.emit(`scroll`, this);
    }
    onNativeScroll = () => {
      if (
        (this._resetVelocityTimeout !== null &&
          (clearTimeout(this._resetVelocityTimeout), (this._resetVelocityTimeout = null)),
        this._preventNextNativeScrollEvent)
      ) {
        this._preventNextNativeScrollEvent = !1;
        return;
      }
      if (this.isScrolling === !1 || this.isScrolling === `native`) {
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
      if (this.isStopped) {
        if (this.options.autoToggle) {
          this.rootElement.style.removeProperty(`overflow`);
          return;
        }
        this.internalStart();
      }
    }
    internalStart() {
      this.isStopped && (this.reset(), (this.isStopped = !1), this.emit());
    }
    stop() {
      if (!this.isStopped) {
        if (this.options.autoToggle) {
          this.rootElement.style.setProperty(`overflow`, `clip`);
          return;
        }
        this.internalStop();
      }
    }
    internalStop() {
      this.isStopped || (this.reset(), (this.isStopped = !0), this.emit());
    }
    raf = (e) => {
      let t = e - (this.time || e);
      ((this.time = e),
        this.animate.advance(t * 0.001),
        this.options.autoRaf && (this._rafId = requestAnimationFrame(this.raf)));
    };
    scrollTo(
      e,
      {
        offset: t = 0,
        immediate: n = !1,
        lock: r = !1,
        programmatic: i = !0,
        lerp: a = i ? this.options.lerp : void 0,
        duration: o = i ? this.options.duration : void 0,
        easing: s = i ? this.options.easing : void 0,
        onStart: c,
        onComplete: l,
        force: u = !1,
        userData: d,
      } = {},
    ) {
      if (
        (this.prefersReducedMotion && (i ? (n = !0) : ((a = 1), (o = void 0), (s = void 0))),
        (this.isStopped || this.isLocked) && !u)
      )
        return;
      let f = e,
        p = t;
      if (typeof f == `string` && [`top`, `left`, `start`, `#`].includes(f)) f = 0;
      else if (typeof f == `string` && [`bottom`, `right`, `end`].includes(f)) f = this.limit;
      else {
        let e = null;
        if (
          (typeof f == `string`
            ? ((e = f.startsWith(`#`) ? document.getElementById(f.slice(1)) : document.querySelector(f)),
              e || (f === `#top` ? (f = 0) : console.warn(`Lenis: Target not found`, f)))
            : f instanceof HTMLElement && f?.nodeType && (e = f),
          e)
        ) {
          if (this.options.wrapper !== window) {
            let e = this.rootElement.getBoundingClientRect();
            p -= this.isHorizontal ? e.left : e.top;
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
          f =
            (this.isHorizontal ? t.left : t.top) +
            this.animatedScroll -
            (Number.isNaN(r) ? 0 : r) -
            (Number.isNaN(a) ? 0 : a);
        }
      }
      if (typeof f == `number`) {
        if (((f += p), this.options.infinite)) {
          if (i) {
            this.targetScroll = this.animatedScroll = this.scroll;
            let e = f - this.animatedScroll;
            e > this.limit / 2 ? (f -= this.limit) : e < -this.limit / 2 && (f += this.limit);
          }
        } else f = Qs(0, f, this.limit);
        if (f === this.targetScroll) {
          (c?.(this), l?.(this));
          return;
        }
        if (((this.userData = d ?? {}), n)) {
          ((this.animatedScroll = this.targetScroll = f),
            this.setScroll(this.scroll),
            this.reset(),
            this.preventNextNativeScrollEvent(),
            this.emit(),
            l?.(this),
            (this.userData = {}),
            requestAnimationFrame(() => {
              this.dispatchScrollendEvent();
            }));
          return;
        }
        (i || (this.targetScroll = f),
          typeof o == `number` && typeof s != `function`
            ? (s = uc)
            : typeof s == `function` && typeof o != `number` && (o = 1),
          this.animate.fromTo(this.animatedScroll, f, {
            duration: o,
            easing: s,
            lerp: a,
            onStart: () => {
              (r && (this.isLocked = !0), (this.isScrolling = `smooth`), c?.(this));
            },
            onUpdate: (e, t) => {
              ((this.isScrolling = `smooth`),
                (this.lastVelocity = this.velocity),
                (this.velocity = e - this.animatedScroll),
                (this.direction = Math.sign(this.velocity)),
                (this.animatedScroll = e),
                this.setScroll(this.scroll),
                i && (this.targetScroll = e),
                t || this.emit(),
                t &&
                  (this.reset(),
                  this.emit(),
                  l?.(this),
                  (this.userData = {}),
                  requestAnimationFrame(() => {
                    this.dispatchScrollendEvent();
                  }),
                  this.preventNextNativeScrollEvent()));
            },
          }));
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
        ((g = Math.round(e.scrollLeft)), (_ = d - p), (v = t), (y = a), (b = s), (x = l));
      else if (h === `vertical`)
        ((g = Math.round(e.scrollTop)), (_ = f - m), (v = n), (y = o), (b = c), (x = u));
      else return !1;
      return (!x && (g >= _ || g <= 0)) || ((v > 0 ? g < _ : g > 0) && y && b);
    }
    get rootElement() {
      return this.options.wrapper === window ? document.documentElement : this.options.wrapper;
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
      return this.isHorizontal ? (e.scrollX ?? e.scrollLeft) : (e.scrollY ?? e.scrollTop);
    }
    get scroll() {
      return this.options.infinite ? tc(this.animatedScroll, this.limit) : this.animatedScroll;
    }
    get progress() {
      return this.limit === 0 ? 1 : this.scroll / this.limit;
    }
    get isScrolling() {
      return this._isScrolling;
    }
    set isScrolling(e) {
      this._isScrolling !== e && ((this._isScrolling = e), this.updateClassName());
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
      return this.options.respectReducedMotion && this.reducedMotionMediaQuery.matches;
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
        (e === `lenis` || e.startsWith(`lenis-`)) && this.rootElement.classList.remove(e);
    }
  };
U.registerPlugin(J);
var fc = 0.1,
  pc = 1,
  mc = { y: 0, velocity: 0, lenis: null };
function hc() {
  let e = new dc({ lerp: fc, wheelMultiplier: pc, smoothWheel: !0, autoRaf: !1 });
  return (
    (mc.lenis = e),
    e.on(`scroll`, (e) => {
      ((mc.y = e.scroll), (mc.velocity = U.utils.clamp(-1, 1, e.velocity / 60)), J.update());
    }),
    U.ticker.add((t) => e.raf(t * 1e3)),
    U.ticker.lagSmoothing(0),
    e
  );
}
function gc() {
  mc.lenis?.stop();
}
function _c() {
  mc.lenis?.start();
}
function vc(e) {
  let t = e[0],
    n = e[1],
    r = e[2];
  return Math.sqrt(t * t + n * n + r * r);
}
function yc(e, t) {
  return ((e[0] = t[0]), (e[1] = t[1]), (e[2] = t[2]), e);
}
function bc(e, t, n, r) {
  return ((e[0] = t), (e[1] = n), (e[2] = r), e);
}
function xc(e, t, n) {
  return ((e[0] = t[0] + n[0]), (e[1] = t[1] + n[1]), (e[2] = t[2] + n[2]), e);
}
function Sc(e, t, n) {
  return ((e[0] = t[0] - n[0]), (e[1] = t[1] - n[1]), (e[2] = t[2] - n[2]), e);
}
function Cc(e, t, n) {
  return ((e[0] = t[0] * n[0]), (e[1] = t[1] * n[1]), (e[2] = t[2] * n[2]), e);
}
function wc(e, t, n) {
  return ((e[0] = t[0] / n[0]), (e[1] = t[1] / n[1]), (e[2] = t[2] / n[2]), e);
}
function Tc(e, t, n) {
  return ((e[0] = t[0] * n), (e[1] = t[1] * n), (e[2] = t[2] * n), e);
}
function Ec(e, t) {
  let n = t[0] - e[0],
    r = t[1] - e[1],
    i = t[2] - e[2];
  return Math.sqrt(n * n + r * r + i * i);
}
function Dc(e, t) {
  let n = t[0] - e[0],
    r = t[1] - e[1],
    i = t[2] - e[2];
  return n * n + r * r + i * i;
}
function Oc(e) {
  let t = e[0],
    n = e[1],
    r = e[2];
  return t * t + n * n + r * r;
}
function kc(e, t) {
  return ((e[0] = -t[0]), (e[1] = -t[1]), (e[2] = -t[2]), e);
}
function Ac(e, t) {
  return ((e[0] = 1 / t[0]), (e[1] = 1 / t[1]), (e[2] = 1 / t[2]), e);
}
function jc(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = n * n + r * r + i * i;
  return (a > 0 && (a = 1 / Math.sqrt(a)), (e[0] = t[0] * a), (e[1] = t[1] * a), (e[2] = t[2] * a), e);
}
function Mc(e, t) {
  return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Nc(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = n[0],
    s = n[1],
    c = n[2];
  return ((e[0] = i * c - a * s), (e[1] = a * o - r * c), (e[2] = r * s - i * o), e);
}
function Pc(e, t, n, r) {
  let i = t[0],
    a = t[1],
    o = t[2];
  return ((e[0] = i + r * (n[0] - i)), (e[1] = a + r * (n[1] - a)), (e[2] = o + r * (n[2] - o)), e);
}
function Fc(e, t, n, r, i) {
  let a = Math.exp(-r * i),
    o = t[0],
    s = t[1],
    c = t[2];
  return ((e[0] = n[0] + (o - n[0]) * a), (e[1] = n[1] + (s - n[1]) * a), (e[2] = n[2] + (c - n[2]) * a), e);
}
function Ic(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = n[3] * r + n[7] * i + n[11] * a + n[15];
  return (
    (o ||= 1),
    (e[0] = (n[0] * r + n[4] * i + n[8] * a + n[12]) / o),
    (e[1] = (n[1] * r + n[5] * i + n[9] * a + n[13]) / o),
    (e[2] = (n[2] * r + n[6] * i + n[10] * a + n[14]) / o),
    e
  );
}
function Lc(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = n[3] * r + n[7] * i + n[11] * a + n[15];
  return (
    (o ||= 1),
    (e[0] = (n[0] * r + n[4] * i + n[8] * a) / o),
    (e[1] = (n[1] * r + n[5] * i + n[9] * a) / o),
    (e[2] = (n[2] * r + n[6] * i + n[10] * a) / o),
    e
  );
}
function Rc(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2];
  return (
    (e[0] = r * n[0] + i * n[3] + a * n[6]),
    (e[1] = r * n[1] + i * n[4] + a * n[7]),
    (e[2] = r * n[2] + i * n[5] + a * n[8]),
    e
  );
}
function zc(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = n[0],
    s = n[1],
    c = n[2],
    l = n[3],
    u = s * a - c * i,
    d = c * r - o * a,
    f = o * i - s * r,
    p = s * f - c * d,
    m = c * u - o * f,
    h = o * d - s * u,
    g = l * 2;
  return (
    (u *= g),
    (d *= g),
    (f *= g),
    (p *= 2),
    (m *= 2),
    (h *= 2),
    (e[0] = r + u + p),
    (e[1] = i + d + m),
    (e[2] = a + f + h),
    e
  );
}
var Bc = (function () {
  let e = [0, 0, 0],
    t = [0, 0, 0];
  return function (n, r) {
    (yc(e, n), yc(t, r), jc(e, e), jc(t, t));
    let i = Mc(e, t);
    return i > 1 ? 0 : i < -1 ? Math.PI : Math.acos(i);
  };
})();
function Vc(e, t) {
  return e[0] === t[0] && e[1] === t[1] && e[2] === t[2];
}
var Hc = class e extends Array {
    constructor(e = 0, t = e, n = e) {
      return (super(e, t, n), this);
    }
    get x() {
      return this[0];
    }
    get y() {
      return this[1];
    }
    get z() {
      return this[2];
    }
    set x(e) {
      this[0] = e;
    }
    set y(e) {
      this[1] = e;
    }
    set z(e) {
      this[2] = e;
    }
    set(e, t = e, n = e) {
      return e.length ? this.copy(e) : (bc(this, e, t, n), this);
    }
    copy(e) {
      return (yc(this, e), this);
    }
    add(e, t) {
      return (t ? xc(this, e, t) : xc(this, this, e), this);
    }
    sub(e, t) {
      return (t ? Sc(this, e, t) : Sc(this, this, e), this);
    }
    multiply(e) {
      return (e.length ? Cc(this, this, e) : Tc(this, this, e), this);
    }
    divide(e) {
      return (e.length ? wc(this, this, e) : Tc(this, this, 1 / e), this);
    }
    inverse(e = this) {
      return (Ac(this, e), this);
    }
    len() {
      return vc(this);
    }
    distance(e) {
      return e ? Ec(this, e) : vc(this);
    }
    squaredLen() {
      return Oc(this);
    }
    squaredDistance(e) {
      return e ? Dc(this, e) : Oc(this);
    }
    negate(e = this) {
      return (kc(this, e), this);
    }
    cross(e, t) {
      return (t ? Nc(this, e, t) : Nc(this, this, e), this);
    }
    scale(e) {
      return (Tc(this, this, e), this);
    }
    normalize() {
      return (jc(this, this), this);
    }
    dot(e) {
      return Mc(this, e);
    }
    equals(e) {
      return Vc(this, e);
    }
    applyMatrix3(e) {
      return (Rc(this, this, e), this);
    }
    applyMatrix4(e) {
      return (Ic(this, this, e), this);
    }
    scaleRotateMatrix4(e) {
      return (Lc(this, this, e), this);
    }
    applyQuaternion(e) {
      return (zc(this, this, e), this);
    }
    angle(e) {
      return Bc(this, e);
    }
    lerp(e, t) {
      return (Pc(this, this, e, t), this);
    }
    smoothLerp(e, t, n) {
      return (Fc(this, this, e, t, n), this);
    }
    clone() {
      return new e(this[0], this[1], this[2]);
    }
    fromArray(e, t = 0) {
      return ((this[0] = e[t]), (this[1] = e[t + 1]), (this[2] = e[t + 2]), this);
    }
    toArray(e = [], t = 0) {
      return ((e[t] = this[0]), (e[t + 1] = this[1]), (e[t + 2] = this[2]), e);
    }
    transformDirection(e) {
      let t = this[0],
        n = this[1],
        r = this[2];
      return (
        (this[0] = e[0] * t + e[4] * n + e[8] * r),
        (this[1] = e[1] * t + e[5] * n + e[9] * r),
        (this[2] = e[2] * t + e[6] * n + e[10] * r),
        this.normalize()
      );
    }
  },
  Uc = new Hc(),
  Wc = 1,
  Gc = 1,
  Kc = !1,
  qc = class {
    constructor(e, t = {}) {
      (e.canvas || console.error(`gl not passed as first argument to Geometry`),
        (this.gl = e),
        (this.attributes = t),
        (this.id = Wc++),
        (this.VAOs = {}),
        (this.drawRange = { start: 0, count: 0 }),
        (this.instancedCount = 0),
        this.gl.renderer.bindVertexArray(null),
        (this.gl.renderer.currentGeometry = null),
        (this.glState = this.gl.renderer.state));
      for (let e in t) this.addAttribute(e, t[e]);
    }
    addAttribute(e, t) {
      if (
        ((this.attributes[e] = t),
        (t.id = Gc++),
        (t.size = t.size || 1),
        (t.type =
          t.type ||
          (t.data.constructor === Float32Array
            ? this.gl.FLOAT
            : t.data.constructor === Uint16Array
              ? this.gl.UNSIGNED_SHORT
              : this.gl.UNSIGNED_INT)),
        (t.target = e === `index` ? this.gl.ELEMENT_ARRAY_BUFFER : this.gl.ARRAY_BUFFER),
        (t.normalized = t.normalized || !1),
        (t.stride = t.stride || 0),
        (t.offset = t.offset || 0),
        (t.count = t.count || (t.stride ? t.data.byteLength / t.stride : t.data.length / t.size)),
        (t.divisor = t.instanced || 0),
        (t.needsUpdate = !1),
        (t.usage = t.usage || this.gl.STATIC_DRAW),
        t.buffer || this.updateAttribute(t),
        t.divisor)
      ) {
        if (((this.isInstanced = !0), this.instancedCount && this.instancedCount !== t.count * t.divisor))
          return (
            console.warn(`geometry has multiple instanced buffers of different length`),
            (this.instancedCount = Math.min(this.instancedCount, t.count * t.divisor))
          );
        this.instancedCount = t.count * t.divisor;
      } else
        e === `index`
          ? (this.drawRange.count = t.count)
          : this.attributes.index || (this.drawRange.count = Math.max(this.drawRange.count, t.count));
    }
    updateAttribute(e) {
      let t = !e.buffer;
      (t && (e.buffer = this.gl.createBuffer()),
        this.glState.boundBuffer !== e.buffer &&
          (this.gl.bindBuffer(e.target, e.buffer), (this.glState.boundBuffer = e.buffer)),
        t ? this.gl.bufferData(e.target, e.data, e.usage) : this.gl.bufferSubData(e.target, 0, e.data),
        (e.needsUpdate = !1));
    }
    setIndex(e) {
      this.addAttribute(`index`, e);
    }
    setDrawRange(e, t) {
      ((this.drawRange.start = e), (this.drawRange.count = t));
    }
    setInstancedCount(e) {
      this.instancedCount = e;
    }
    createVAO(e) {
      ((this.VAOs[e.attributeOrder] = this.gl.renderer.createVertexArray()),
        this.gl.renderer.bindVertexArray(this.VAOs[e.attributeOrder]),
        this.bindAttributes(e));
    }
    bindAttributes(e) {
      (e.attributeLocations.forEach((e, { name: t, type: n }) => {
        if (!this.attributes[t]) {
          console.warn(`active attribute ${t} not being supplied`);
          return;
        }
        let r = this.attributes[t];
        (this.gl.bindBuffer(r.target, r.buffer), (this.glState.boundBuffer = r.buffer));
        let i = 1;
        (n === 35674 && (i = 2), n === 35675 && (i = 3), n === 35676 && (i = 4));
        let a = r.size / i,
          o = i === 1 ? 0 : i * i * 4,
          s = i === 1 ? 0 : i * 4;
        for (let t = 0; t < i; t++)
          (this.gl.vertexAttribPointer(e + t, a, r.type, r.normalized, r.stride + o, r.offset + t * s),
            this.gl.enableVertexAttribArray(e + t),
            this.gl.renderer.vertexAttribDivisor(e + t, r.divisor));
      }),
        this.attributes.index &&
          this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.attributes.index.buffer));
    }
    draw({ program: e, mode: t = this.gl.TRIANGLES }) {
      (this.gl.renderer.currentGeometry !== `${this.id}_${e.attributeOrder}` &&
        (this.VAOs[e.attributeOrder] || this.createVAO(e),
        this.gl.renderer.bindVertexArray(this.VAOs[e.attributeOrder]),
        (this.gl.renderer.currentGeometry = `${this.id}_${e.attributeOrder}`)),
        e.attributeLocations.forEach((e, { name: t }) => {
          let n = this.attributes[t];
          n.needsUpdate && this.updateAttribute(n);
        }));
      let n = 2;
      (this.attributes.index?.type === this.gl.UNSIGNED_INT && (n = 4),
        this.isInstanced
          ? this.attributes.index
            ? this.gl.renderer.drawElementsInstanced(
                t,
                this.drawRange.count,
                this.attributes.index.type,
                this.attributes.index.offset + this.drawRange.start * n,
                this.instancedCount,
              )
            : this.gl.renderer.drawArraysInstanced(
                t,
                this.drawRange.start,
                this.drawRange.count,
                this.instancedCount,
              )
          : this.attributes.index
            ? this.gl.drawElements(
                t,
                this.drawRange.count,
                this.attributes.index.type,
                this.attributes.index.offset + this.drawRange.start * n,
              )
            : this.gl.drawArrays(t, this.drawRange.start, this.drawRange.count));
    }
    getPosition() {
      let e = this.attributes.position;
      if (e.data) return e;
      if (!Kc) return (console.warn(`No position buffer data found to compute bounds`), (Kc = !0));
    }
    computeBoundingBox(e) {
      e ||= this.getPosition();
      let t = e.data,
        n = e.size;
      this.bounds ||= { min: new Hc(), max: new Hc(), center: new Hc(), scale: new Hc(), radius: 1 / 0 };
      let r = this.bounds.min,
        i = this.bounds.max,
        a = this.bounds.center,
        o = this.bounds.scale;
      (r.set(1 / 0), i.set(-1 / 0));
      for (let e = 0, a = t.length; e < a; e += n) {
        let n = t[e],
          a = t[e + 1],
          o = t[e + 2];
        ((r.x = Math.min(n, r.x)),
          (r.y = Math.min(a, r.y)),
          (r.z = Math.min(o, r.z)),
          (i.x = Math.max(n, i.x)),
          (i.y = Math.max(a, i.y)),
          (i.z = Math.max(o, i.z)));
      }
      (o.sub(i, r), a.add(r, i).divide(2));
    }
    computeBoundingSphere(e) {
      e ||= this.getPosition();
      let t = e.data,
        n = e.size;
      this.bounds || this.computeBoundingBox(e);
      let r = 0;
      for (let e = 0, i = t.length; e < i; e += n)
        (Uc.fromArray(t, e), (r = Math.max(r, this.bounds.center.squaredDistance(Uc))));
      this.bounds.radius = Math.sqrt(r);
    }
    remove() {
      for (let e in this.VAOs) (this.gl.renderer.deleteVertexArray(this.VAOs[e]), delete this.VAOs[e]);
      for (let e in this.attributes)
        (this.gl.deleteBuffer(this.attributes[e].buffer), delete this.attributes[e]);
    }
  },
  Jc = 1,
  Yc = {},
  Xc = class {
    constructor(
      e,
      {
        vertex: t,
        fragment: n,
        uniforms: r = {},
        transparent: i = !1,
        cullFace: a = e.BACK,
        frontFace: o = e.CCW,
        depthTest: s = !0,
        depthWrite: c = !0,
        depthFunc: l = e.LEQUAL,
      } = {},
    ) {
      (e.canvas || console.error(`gl not passed as first argument to Program`),
        (this.gl = e),
        (this.uniforms = r),
        (this.id = Jc++),
        t || console.warn(`vertex shader not supplied`),
        n || console.warn(`fragment shader not supplied`),
        (this.transparent = i),
        (this.cullFace = a),
        (this.frontFace = o),
        (this.depthTest = s),
        (this.depthWrite = c),
        (this.depthFunc = l),
        (this.blendFunc = {}),
        (this.blendEquation = {}),
        (this.stencilFunc = {}),
        (this.stencilOp = {}),
        this.transparent &&
          !this.blendFunc.src &&
          (this.gl.renderer.premultipliedAlpha
            ? this.setBlendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA)
            : this.setBlendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA)),
        (this.vertexShader = e.createShader(e.VERTEX_SHADER)),
        (this.fragmentShader = e.createShader(e.FRAGMENT_SHADER)),
        (this.program = e.createProgram()),
        e.attachShader(this.program, this.vertexShader),
        e.attachShader(this.program, this.fragmentShader),
        this.setShaders({ vertex: t, fragment: n }));
    }
    setShaders({ vertex: e, fragment: t }) {
      if (
        (e &&
          (this.gl.shaderSource(this.vertexShader, e),
          this.gl.compileShader(this.vertexShader),
          this.gl.getShaderInfoLog(this.vertexShader) !== `` &&
            console.warn(`${this.gl.getShaderInfoLog(this.vertexShader)}\nVertex Shader\n${Qc(e)}`)),
        t &&
          (this.gl.shaderSource(this.fragmentShader, t),
          this.gl.compileShader(this.fragmentShader),
          this.gl.getShaderInfoLog(this.fragmentShader) !== `` &&
            console.warn(`${this.gl.getShaderInfoLog(this.fragmentShader)}\nFragment Shader\n${Qc(t)}`)),
        this.gl.linkProgram(this.program),
        !this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS))
      )
        return console.warn(this.gl.getProgramInfoLog(this.program));
      this.uniformLocations = new Map();
      let n = this.gl.getProgramParameter(this.program, this.gl.ACTIVE_UNIFORMS);
      for (let e = 0; e < n; e++) {
        let t = this.gl.getActiveUniform(this.program, e);
        this.uniformLocations.set(t, this.gl.getUniformLocation(this.program, t.name));
        let n = t.name.match(/(\w+)/g);
        ((t.uniformName = n[0]), (t.nameComponents = n.slice(1)));
      }
      this.attributeLocations = new Map();
      let r = [],
        i = this.gl.getProgramParameter(this.program, this.gl.ACTIVE_ATTRIBUTES);
      for (let e = 0; e < i; e++) {
        let t = this.gl.getActiveAttrib(this.program, e),
          n = this.gl.getAttribLocation(this.program, t.name);
        n !== -1 && ((r[n] = t.name), this.attributeLocations.set(t, n));
      }
      this.attributeOrder = r.join(``);
    }
    setBlendFunc(e, t, n, r) {
      ((this.blendFunc.src = e),
        (this.blendFunc.dst = t),
        (this.blendFunc.srcAlpha = n),
        (this.blendFunc.dstAlpha = r),
        e && (this.transparent = !0));
    }
    setBlendEquation(e, t) {
      ((this.blendEquation.modeRGB = e), (this.blendEquation.modeAlpha = t));
    }
    setStencilFunc(e, t, n) {
      ((this.stencilRef = t),
        (this.stencilFunc.func = e),
        (this.stencilFunc.ref = t),
        (this.stencilFunc.mask = n));
    }
    setStencilOp(e, t, n) {
      ((this.stencilOp.stencilFail = e), (this.stencilOp.depthFail = t), (this.stencilOp.depthPass = n));
    }
    applyState() {
      (this.depthTest
        ? this.gl.renderer.enable(this.gl.DEPTH_TEST)
        : this.gl.renderer.disable(this.gl.DEPTH_TEST),
        this.cullFace
          ? this.gl.renderer.enable(this.gl.CULL_FACE)
          : this.gl.renderer.disable(this.gl.CULL_FACE),
        this.blendFunc.src ? this.gl.renderer.enable(this.gl.BLEND) : this.gl.renderer.disable(this.gl.BLEND),
        this.cullFace && this.gl.renderer.setCullFace(this.cullFace),
        this.gl.renderer.setFrontFace(this.frontFace),
        this.gl.renderer.setDepthMask(this.depthWrite),
        this.gl.renderer.setDepthFunc(this.depthFunc),
        this.blendFunc.src &&
          this.gl.renderer.setBlendFunc(
            this.blendFunc.src,
            this.blendFunc.dst,
            this.blendFunc.srcAlpha,
            this.blendFunc.dstAlpha,
          ),
        this.gl.renderer.setBlendEquation(this.blendEquation.modeRGB, this.blendEquation.modeAlpha),
        this.stencilFunc.func || this.stencilOp.stencilFail
          ? this.gl.renderer.enable(this.gl.STENCIL_TEST)
          : this.gl.renderer.disable(this.gl.STENCIL_TEST),
        this.gl.renderer.setStencilFunc(this.stencilFunc.func, this.stencilFunc.ref, this.stencilFunc.mask),
        this.gl.renderer.setStencilOp(
          this.stencilOp.stencilFail,
          this.stencilOp.depthFail,
          this.stencilOp.depthPass,
        ));
    }
    use({ flipFaces: e = !1 } = {}) {
      let t = -1;
      (this.gl.renderer.state.currentProgram !== this.id &&
        (this.gl.useProgram(this.program), (this.gl.renderer.state.currentProgram = this.id)),
        this.uniformLocations.forEach((e, n) => {
          let r = this.uniforms[n.uniformName];
          for (let e of n.nameComponents) {
            if (!r) break;
            if (e in r) r = r[e];
            else if (Array.isArray(r.value)) break;
            else {
              r = void 0;
              break;
            }
          }
          if (!r) return rl(`Active uniform ${n.name} has not been supplied`);
          if (r && r.value === void 0) return rl(`${n.name} uniform is missing a value parameter`);
          if (r.value.texture) return ((t += 1), r.value.update(t), Zc(this.gl, n.type, e, t));
          if (r.value.length && r.value[0].texture) {
            let i = [];
            return (
              r.value.forEach((e) => {
                ((t += 1), e.update(t), i.push(t));
              }),
              Zc(this.gl, n.type, e, i)
            );
          }
          Zc(this.gl, n.type, e, r.value);
        }),
        this.applyState(),
        e && this.gl.renderer.setFrontFace(this.frontFace === this.gl.CCW ? this.gl.CW : this.gl.CCW));
    }
    remove() {
      this.gl.deleteProgram(this.program);
    }
  };
function Zc(e, t, n, r) {
  r = r.length ? $c(r) : r;
  let i = e.renderer.state.uniformLocations.get(n);
  if (r.length) {
    if (i === void 0 || i.length !== r.length) e.renderer.state.uniformLocations.set(n, r.slice(0));
    else {
      if (el(i, r)) return;
      (i.set ? i.set(r) : tl(i, r), e.renderer.state.uniformLocations.set(n, i));
    }
  } else {
    if (i === r) return;
    e.renderer.state.uniformLocations.set(n, r);
  }
  switch (t) {
    case 5126:
      return r.length ? e.uniform1fv(n, r) : e.uniform1f(n, r);
    case 35664:
      return e.uniform2fv(n, r);
    case 35665:
      return e.uniform3fv(n, r);
    case 35666:
      return e.uniform4fv(n, r);
    case 35670:
    case 5124:
    case 35678:
    case 36306:
    case 35680:
    case 36289:
      return r.length ? e.uniform1iv(n, r) : e.uniform1i(n, r);
    case 35671:
    case 35667:
      return e.uniform2iv(n, r);
    case 35672:
    case 35668:
      return e.uniform3iv(n, r);
    case 35673:
    case 35669:
      return e.uniform4iv(n, r);
    case 35674:
      return e.uniformMatrix2fv(n, !1, r);
    case 35675:
      return e.uniformMatrix3fv(n, !1, r);
    case 35676:
      return e.uniformMatrix4fv(n, !1, r);
  }
}
function Qc(e) {
  let t = e.split(`
`);
  for (let e = 0; e < t.length; e++) t[e] = e + 1 + `: ` + t[e];
  return t.join(`
`);
}
function $c(e) {
  let t = e.length,
    n = e[0].length;
  if (n === void 0) return e;
  let r = t * n,
    i = Yc[r];
  i || (Yc[r] = i = new Float32Array(r));
  for (let r = 0; r < t; r++) i.set(e[r], r * n);
  return i;
}
function el(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0, r = e.length; n < r; n++) if (e[n] !== t[n]) return !1;
  return !0;
}
function tl(e, t) {
  for (let n = 0, r = e.length; n < r; n++) e[n] = t[n];
}
var nl = 0;
function rl(e) {
  nl > 100 ||
    (console.warn(e), nl++, nl > 100 && console.warn(`More than 100 program warnings - stopping logs.`));
}
var il = new Hc(),
  al = 1,
  ol = class {
    constructor({
      canvas: e = document.createElement(`canvas`),
      width: t = 300,
      height: n = 150,
      dpr: r = 1,
      alpha: i = !1,
      depth: a = !0,
      stencil: o = !1,
      antialias: s = !1,
      premultipliedAlpha: c = !1,
      preserveDrawingBuffer: l = !1,
      powerPreference: u = `default`,
      autoClear: d = !0,
      webgl: f = 2,
    } = {}) {
      let p = {
        alpha: i,
        depth: a,
        stencil: o,
        antialias: s,
        premultipliedAlpha: c,
        preserveDrawingBuffer: l,
        powerPreference: u,
      };
      ((this.dpr = r),
        (this.alpha = i),
        (this.color = !0),
        (this.depth = a),
        (this.stencil = o),
        (this.premultipliedAlpha = c),
        (this.autoClear = d),
        (this.id = al++),
        f === 2 && (this.gl = e.getContext(`webgl2`, p)),
        (this.isWebgl2 = !!this.gl),
        (this.gl ||= e.getContext(`webgl`, p)),
        this.gl || console.error(`unable to create webgl context`),
        (this.gl.renderer = this),
        this.setSize(t, n),
        (this.state = {}),
        (this.state.blendFunc = { src: this.gl.ONE, dst: this.gl.ZERO }),
        (this.state.blendEquation = { modeRGB: this.gl.FUNC_ADD }),
        (this.state.cullFace = !1),
        (this.state.frontFace = this.gl.CCW),
        (this.state.depthMask = !0),
        (this.state.depthFunc = this.gl.LEQUAL),
        (this.state.premultiplyAlpha = !1),
        (this.state.flipY = !1),
        (this.state.unpackAlignment = 4),
        (this.state.framebuffer = null),
        (this.state.viewport = { x: 0, y: 0, width: null, height: null }),
        (this.state.textureUnits = []),
        (this.state.activeTextureUnit = 0),
        (this.state.boundBuffer = null),
        (this.state.uniformLocations = new Map()),
        (this.state.currentProgram = null),
        (this.extensions = {}),
        this.isWebgl2
          ? (this.getExtension(`EXT_color_buffer_float`), this.getExtension(`OES_texture_float_linear`))
          : (this.getExtension(`OES_texture_float`),
            this.getExtension(`OES_texture_float_linear`),
            this.getExtension(`OES_texture_half_float`),
            this.getExtension(`OES_texture_half_float_linear`),
            this.getExtension(`OES_element_index_uint`),
            this.getExtension(`OES_standard_derivatives`),
            this.getExtension(`EXT_sRGB`),
            this.getExtension(`WEBGL_depth_texture`),
            this.getExtension(`WEBGL_draw_buffers`)),
        this.getExtension(`WEBGL_compressed_texture_astc`),
        this.getExtension(`EXT_texture_compression_bptc`),
        this.getExtension(`WEBGL_compressed_texture_s3tc`),
        this.getExtension(`WEBGL_compressed_texture_etc1`),
        this.getExtension(`WEBGL_compressed_texture_pvrtc`),
        this.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`),
        (this.vertexAttribDivisor = this.getExtension(
          `ANGLE_instanced_arrays`,
          `vertexAttribDivisor`,
          `vertexAttribDivisorANGLE`,
        )),
        (this.drawArraysInstanced = this.getExtension(
          `ANGLE_instanced_arrays`,
          `drawArraysInstanced`,
          `drawArraysInstancedANGLE`,
        )),
        (this.drawElementsInstanced = this.getExtension(
          `ANGLE_instanced_arrays`,
          `drawElementsInstanced`,
          `drawElementsInstancedANGLE`,
        )),
        (this.createVertexArray = this.getExtension(
          `OES_vertex_array_object`,
          `createVertexArray`,
          `createVertexArrayOES`,
        )),
        (this.bindVertexArray = this.getExtension(
          `OES_vertex_array_object`,
          `bindVertexArray`,
          `bindVertexArrayOES`,
        )),
        (this.deleteVertexArray = this.getExtension(
          `OES_vertex_array_object`,
          `deleteVertexArray`,
          `deleteVertexArrayOES`,
        )),
        (this.drawBuffers = this.getExtension(`WEBGL_draw_buffers`, `drawBuffers`, `drawBuffersWEBGL`)),
        (this.parameters = {}),
        (this.parameters.maxTextureUnits = this.gl.getParameter(this.gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)),
        (this.parameters.maxAnisotropy = this.getExtension(`EXT_texture_filter_anisotropic`)
          ? this.gl.getParameter(
              this.getExtension(`EXT_texture_filter_anisotropic`).MAX_TEXTURE_MAX_ANISOTROPY_EXT,
            )
          : 0));
    }
    setSize(e, t) {
      ((this.width = e),
        (this.height = t),
        (this.gl.canvas.width = e * this.dpr),
        (this.gl.canvas.height = t * this.dpr),
        this.gl.canvas.style && Object.assign(this.gl.canvas.style, { width: e + `px`, height: t + `px` }));
    }
    setViewport(e, t, n = 0, r = 0) {
      (this.state.viewport.width !== e || this.state.viewport.height !== t) &&
        ((this.state.viewport.width = e),
        (this.state.viewport.height = t),
        (this.state.viewport.x = n),
        (this.state.viewport.y = r),
        this.gl.viewport(n, r, e, t));
    }
    setScissor(e, t, n = 0, r = 0) {
      this.gl.scissor(n, r, e, t);
    }
    enable(e) {
      this.state[e] !== !0 && (this.gl.enable(e), (this.state[e] = !0));
    }
    disable(e) {
      this.state[e] !== !1 && (this.gl.disable(e), (this.state[e] = !1));
    }
    setBlendFunc(e, t, n, r) {
      (this.state.blendFunc.src !== e ||
        this.state.blendFunc.dst !== t ||
        this.state.blendFunc.srcAlpha !== n ||
        this.state.blendFunc.dstAlpha !== r) &&
        ((this.state.blendFunc.src = e),
        (this.state.blendFunc.dst = t),
        (this.state.blendFunc.srcAlpha = n),
        (this.state.blendFunc.dstAlpha = r),
        n === void 0 ? this.gl.blendFunc(e, t) : this.gl.blendFuncSeparate(e, t, n, r));
    }
    setBlendEquation(e, t) {
      ((e ||= this.gl.FUNC_ADD),
        (this.state.blendEquation.modeRGB !== e || this.state.blendEquation.modeAlpha !== t) &&
          ((this.state.blendEquation.modeRGB = e),
          (this.state.blendEquation.modeAlpha = t),
          t === void 0 ? this.gl.blendEquation(e) : this.gl.blendEquationSeparate(e, t)));
    }
    setCullFace(e) {
      this.state.cullFace !== e && ((this.state.cullFace = e), this.gl.cullFace(e));
    }
    setFrontFace(e) {
      this.state.frontFace !== e && ((this.state.frontFace = e), this.gl.frontFace(e));
    }
    setDepthMask(e) {
      this.state.depthMask !== e && ((this.state.depthMask = e), this.gl.depthMask(e));
    }
    setDepthFunc(e) {
      this.state.depthFunc !== e && ((this.state.depthFunc = e), this.gl.depthFunc(e));
    }
    setStencilMask(e) {
      this.state.stencilMask !== e && ((this.state.stencilMask = e), this.gl.stencilMask(e));
    }
    setStencilFunc(e, t, n) {
      (this.state.stencilFunc !== e || this.state.stencilRef !== t || this.state.stencilFuncMask !== n) &&
        ((this.state.stencilFunc = e || this.gl.ALWAYS),
        (this.state.stencilRef = t || 0),
        (this.state.stencilFuncMask = n || 0),
        this.gl.stencilFunc(e || this.gl.ALWAYS, t || 0, n || 0));
    }
    setStencilOp(e, t, n) {
      (this.state.stencilFail !== e ||
        this.state.stencilDepthFail !== t ||
        this.state.stencilDepthPass !== n) &&
        ((this.state.stencilFail = e),
        (this.state.stencilDepthFail = t),
        (this.state.stencilDepthPass = n),
        this.gl.stencilOp(e, t, n));
    }
    activeTexture(e) {
      this.state.activeTextureUnit !== e &&
        ((this.state.activeTextureUnit = e), this.gl.activeTexture(this.gl.TEXTURE0 + e));
    }
    bindFramebuffer({ target: e = this.gl.FRAMEBUFFER, buffer: t = null } = {}) {
      this.state.framebuffer !== t && ((this.state.framebuffer = t), this.gl.bindFramebuffer(e, t));
    }
    getExtension(e, t, n) {
      return t && this.gl[t]
        ? this.gl[t].bind(this.gl)
        : (this.extensions[e] || (this.extensions[e] = this.gl.getExtension(e)),
          t
            ? this.extensions[e]
              ? this.extensions[e][n].bind(this.extensions[e])
              : null
            : this.extensions[e]);
    }
    sortOpaque(e, t) {
      return e.renderOrder === t.renderOrder
        ? e.program.id === t.program.id
          ? e.zDepth === t.zDepth
            ? t.id - e.id
            : e.zDepth - t.zDepth
          : e.program.id - t.program.id
        : e.renderOrder - t.renderOrder;
    }
    sortTransparent(e, t) {
      return e.renderOrder === t.renderOrder
        ? e.zDepth === t.zDepth
          ? t.id - e.id
          : t.zDepth - e.zDepth
        : e.renderOrder - t.renderOrder;
    }
    sortUI(e, t) {
      return e.renderOrder === t.renderOrder
        ? e.program.id === t.program.id
          ? t.id - e.id
          : e.program.id - t.program.id
        : e.renderOrder - t.renderOrder;
    }
    getRenderList({ scene: e, camera: t, frustumCull: n, sort: r }) {
      let i = [];
      if (
        (t && n && t.updateFrustum(),
        e.traverse((e) => {
          if (!e.visible) return !0;
          e.draw && ((n && e.frustumCulled && t && !t.frustumIntersectsMesh(e)) || i.push(e));
        }),
        r)
      ) {
        let e = [],
          n = [],
          r = [];
        (i.forEach((i) => {
          (i.program.transparent ? (i.program.depthTest ? n.push(i) : r.push(i)) : e.push(i),
            (i.zDepth = 0),
            i.renderOrder === 0 &&
              i.program.depthTest &&
              t &&
              (i.worldMatrix.getTranslation(il), il.applyMatrix4(t.projectionViewMatrix), (i.zDepth = il.z)));
        }),
          e.sort(this.sortOpaque),
          n.sort(this.sortTransparent),
          r.sort(this.sortUI),
          (i = e.concat(n, r)));
      }
      return i;
    }
    render({
      scene: e,
      camera: t,
      target: n = null,
      update: r = !0,
      sort: i = !0,
      frustumCull: a = !0,
      clear: o,
    }) {
      (n === null
        ? (this.bindFramebuffer(), this.setViewport(this.width * this.dpr, this.height * this.dpr))
        : (this.bindFramebuffer(n), this.setViewport(n.width, n.height)),
        (o || (this.autoClear && o !== !1)) &&
          (this.depth && (!n || n.depth) && (this.enable(this.gl.DEPTH_TEST), this.setDepthMask(!0)),
          (this.stencil || !n || n.stencil) && (this.enable(this.gl.STENCIL_TEST), this.setStencilMask(255)),
          this.gl.clear(
            (this.color ? this.gl.COLOR_BUFFER_BIT : 0) |
              (this.depth ? this.gl.DEPTH_BUFFER_BIT : 0) |
              (this.stencil ? this.gl.STENCIL_BUFFER_BIT : 0),
          )),
        r && e.updateMatrixWorld(),
        t && t.updateMatrixWorld(),
        this.getRenderList({ scene: e, camera: t, frustumCull: a, sort: i }).forEach((e) => {
          e.draw({ camera: t });
        }));
    }
  };
function sl(e, t) {
  return ((e[0] = t[0]), (e[1] = t[1]), (e[2] = t[2]), (e[3] = t[3]), e);
}
function cl(e, t, n, r, i) {
  return ((e[0] = t), (e[1] = n), (e[2] = r), (e[3] = i), e);
}
function ll(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = t[3],
    o = n * n + r * r + i * i + a * a;
  return (o > 0 && (o = 1 / Math.sqrt(o)), (e[0] = n * o), (e[1] = r * o), (e[2] = i * o), (e[3] = a * o), e);
}
function ul(e, t) {
  return e[0] * t[0] + e[1] * t[1] + e[2] * t[2] + e[3] * t[3];
}
function dl(e) {
  return ((e[0] = 0), (e[1] = 0), (e[2] = 0), (e[3] = 1), e);
}
function fl(e, t, n) {
  n *= 0.5;
  let r = Math.sin(n);
  return ((e[0] = r * t[0]), (e[1] = r * t[1]), (e[2] = r * t[2]), (e[3] = Math.cos(n)), e);
}
function pl(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = t[3],
    s = n[0],
    c = n[1],
    l = n[2],
    u = n[3];
  return (
    (e[0] = r * u + o * s + i * l - a * c),
    (e[1] = i * u + o * c + a * s - r * l),
    (e[2] = a * u + o * l + r * c - i * s),
    (e[3] = o * u - r * s - i * c - a * l),
    e
  );
}
function ml(e, t, n) {
  n *= 0.5;
  let r = t[0],
    i = t[1],
    a = t[2],
    o = t[3],
    s = Math.sin(n),
    c = Math.cos(n);
  return ((e[0] = r * c + o * s), (e[1] = i * c + a * s), (e[2] = a * c - i * s), (e[3] = o * c - r * s), e);
}
function hl(e, t, n) {
  n *= 0.5;
  let r = t[0],
    i = t[1],
    a = t[2],
    o = t[3],
    s = Math.sin(n),
    c = Math.cos(n);
  return ((e[0] = r * c - a * s), (e[1] = i * c + o * s), (e[2] = a * c + r * s), (e[3] = o * c - i * s), e);
}
function gl(e, t, n) {
  n *= 0.5;
  let r = t[0],
    i = t[1],
    a = t[2],
    o = t[3],
    s = Math.sin(n),
    c = Math.cos(n);
  return ((e[0] = r * c + i * s), (e[1] = i * c - r * s), (e[2] = a * c + o * s), (e[3] = o * c - a * s), e);
}
function _l(e, t, n, r) {
  let i = t[0],
    a = t[1],
    o = t[2],
    s = t[3],
    c = n[0],
    l = n[1],
    u = n[2],
    d = n[3],
    f,
    p,
    m,
    h,
    g;
  return (
    (p = i * c + a * l + o * u + s * d),
    p < 0 && ((p = -p), (c = -c), (l = -l), (u = -u), (d = -d)),
    1 - p > 1e-6
      ? ((f = Math.acos(p)), (m = Math.sin(f)), (h = Math.sin((1 - r) * f) / m), (g = Math.sin(r * f) / m))
      : ((h = 1 - r), (g = r)),
    (e[0] = h * i + g * c),
    (e[1] = h * a + g * l),
    (e[2] = h * o + g * u),
    (e[3] = h * s + g * d),
    e
  );
}
function vl(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = t[3],
    o = n * n + r * r + i * i + a * a,
    s = o ? 1 / o : 0;
  return ((e[0] = -n * s), (e[1] = -r * s), (e[2] = -i * s), (e[3] = a * s), e);
}
function yl(e, t) {
  return ((e[0] = -t[0]), (e[1] = -t[1]), (e[2] = -t[2]), (e[3] = t[3]), e);
}
function bl(e, t) {
  let n = t[0] + t[4] + t[8],
    r;
  if (n > 0)
    ((r = Math.sqrt(n + 1)),
      (e[3] = 0.5 * r),
      (r = 0.5 / r),
      (e[0] = (t[5] - t[7]) * r),
      (e[1] = (t[6] - t[2]) * r),
      (e[2] = (t[1] - t[3]) * r));
  else {
    let n = 0;
    (t[4] > t[0] && (n = 1), t[8] > t[n * 3 + n] && (n = 2));
    let i = (n + 1) % 3,
      a = (n + 2) % 3;
    ((r = Math.sqrt(t[n * 3 + n] - t[i * 3 + i] - t[a * 3 + a] + 1)),
      (e[n] = 0.5 * r),
      (r = 0.5 / r),
      (e[3] = (t[i * 3 + a] - t[a * 3 + i]) * r),
      (e[i] = (t[i * 3 + n] + t[n * 3 + i]) * r),
      (e[a] = (t[a * 3 + n] + t[n * 3 + a]) * r));
  }
  return e;
}
function xl(e, t, n = `YXZ`) {
  let r = Math.sin(t[0] * 0.5),
    i = Math.cos(t[0] * 0.5),
    a = Math.sin(t[1] * 0.5),
    o = Math.cos(t[1] * 0.5),
    s = Math.sin(t[2] * 0.5),
    c = Math.cos(t[2] * 0.5);
  return (
    n === `XYZ`
      ? ((e[0] = r * o * c + i * a * s),
        (e[1] = i * a * c - r * o * s),
        (e[2] = i * o * s + r * a * c),
        (e[3] = i * o * c - r * a * s))
      : n === `YXZ`
        ? ((e[0] = r * o * c + i * a * s),
          (e[1] = i * a * c - r * o * s),
          (e[2] = i * o * s - r * a * c),
          (e[3] = i * o * c + r * a * s))
        : n === `ZXY`
          ? ((e[0] = r * o * c - i * a * s),
            (e[1] = i * a * c + r * o * s),
            (e[2] = i * o * s + r * a * c),
            (e[3] = i * o * c - r * a * s))
          : n === `ZYX`
            ? ((e[0] = r * o * c - i * a * s),
              (e[1] = i * a * c + r * o * s),
              (e[2] = i * o * s - r * a * c),
              (e[3] = i * o * c + r * a * s))
            : n === `YZX`
              ? ((e[0] = r * o * c + i * a * s),
                (e[1] = i * a * c + r * o * s),
                (e[2] = i * o * s - r * a * c),
                (e[3] = i * o * c - r * a * s))
              : n === `XZY` &&
                ((e[0] = r * o * c - i * a * s),
                (e[1] = i * a * c - r * o * s),
                (e[2] = i * o * s + r * a * c),
                (e[3] = i * o * c + r * a * s)),
    e
  );
}
var Sl = sl,
  Cl = cl,
  wl = ul,
  Tl = ll,
  El = class extends Array {
    constructor(e = 0, t = 0, n = 0, r = 1) {
      (super(e, t, n, r), (this.onChange = () => {}), (this._target = this));
      let i = [`0`, `1`, `2`, `3`];
      return new Proxy(this, {
        set(e, t) {
          let n = Reflect.set(...arguments);
          return (n && i.includes(t) && e.onChange(), n);
        },
      });
    }
    get x() {
      return this[0];
    }
    get y() {
      return this[1];
    }
    get z() {
      return this[2];
    }
    get w() {
      return this[3];
    }
    set x(e) {
      ((this._target[0] = e), this.onChange());
    }
    set y(e) {
      ((this._target[1] = e), this.onChange());
    }
    set z(e) {
      ((this._target[2] = e), this.onChange());
    }
    set w(e) {
      ((this._target[3] = e), this.onChange());
    }
    identity() {
      return (dl(this._target), this.onChange(), this);
    }
    set(e, t, n, r) {
      return e.length ? this.copy(e) : (Cl(this._target, e, t, n, r), this.onChange(), this);
    }
    rotateX(e) {
      return (ml(this._target, this._target, e), this.onChange(), this);
    }
    rotateY(e) {
      return (hl(this._target, this._target, e), this.onChange(), this);
    }
    rotateZ(e) {
      return (gl(this._target, this._target, e), this.onChange(), this);
    }
    inverse(e = this._target) {
      return (vl(this._target, e), this.onChange(), this);
    }
    conjugate(e = this._target) {
      return (yl(this._target, e), this.onChange(), this);
    }
    copy(e) {
      return (Sl(this._target, e), this.onChange(), this);
    }
    normalize(e = this._target) {
      return (Tl(this._target, e), this.onChange(), this);
    }
    multiply(e, t) {
      return (t ? pl(this._target, e, t) : pl(this._target, this._target, e), this.onChange(), this);
    }
    dot(e) {
      return wl(this._target, e);
    }
    fromMatrix3(e) {
      return (bl(this._target, e), this.onChange(), this);
    }
    fromEuler(e, t) {
      return (xl(this._target, e, e.order), t || this.onChange(), this);
    }
    fromAxisAngle(e, t) {
      return (fl(this._target, e, t), this.onChange(), this);
    }
    slerp(e, t) {
      return (_l(this._target, this._target, e, t), this.onChange(), this);
    }
    fromArray(e, t = 0) {
      return (
        (this._target[0] = e[t]),
        (this._target[1] = e[t + 1]),
        (this._target[2] = e[t + 2]),
        (this._target[3] = e[t + 3]),
        this.onChange(),
        this
      );
    }
    toArray(e = [], t = 0) {
      return ((e[t] = this[0]), (e[t + 1] = this[1]), (e[t + 2] = this[2]), (e[t + 3] = this[3]), e);
    }
  },
  Dl = 1e-6;
function Ol(e, t) {
  return (
    (e[0] = t[0]),
    (e[1] = t[1]),
    (e[2] = t[2]),
    (e[3] = t[3]),
    (e[4] = t[4]),
    (e[5] = t[5]),
    (e[6] = t[6]),
    (e[7] = t[7]),
    (e[8] = t[8]),
    (e[9] = t[9]),
    (e[10] = t[10]),
    (e[11] = t[11]),
    (e[12] = t[12]),
    (e[13] = t[13]),
    (e[14] = t[14]),
    (e[15] = t[15]),
    e
  );
}
function kl(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
  return (
    (e[0] = t),
    (e[1] = n),
    (e[2] = r),
    (e[3] = i),
    (e[4] = a),
    (e[5] = o),
    (e[6] = s),
    (e[7] = c),
    (e[8] = l),
    (e[9] = u),
    (e[10] = d),
    (e[11] = f),
    (e[12] = p),
    (e[13] = m),
    (e[14] = h),
    (e[15] = g),
    e
  );
}
function Al(e) {
  return (
    (e[0] = 1),
    (e[1] = 0),
    (e[2] = 0),
    (e[3] = 0),
    (e[4] = 0),
    (e[5] = 1),
    (e[6] = 0),
    (e[7] = 0),
    (e[8] = 0),
    (e[9] = 0),
    (e[10] = 1),
    (e[11] = 0),
    (e[12] = 0),
    (e[13] = 0),
    (e[14] = 0),
    (e[15] = 1),
    e
  );
}
function jl(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = t[3],
    o = t[4],
    s = t[5],
    c = t[6],
    l = t[7],
    u = t[8],
    d = t[9],
    f = t[10],
    p = t[11],
    m = t[12],
    h = t[13],
    g = t[14],
    _ = t[15],
    v = n * s - r * o,
    y = n * c - i * o,
    b = n * l - a * o,
    x = r * c - i * s,
    S = r * l - a * s,
    C = i * l - a * c,
    w = u * h - d * m,
    T = u * g - f * m,
    E = u * _ - p * m,
    D = d * g - f * h,
    O = d * _ - p * h,
    k = f * _ - p * g,
    A = v * k - y * O + b * D + x * E - S * T + C * w;
  return A
    ? ((A = 1 / A),
      (e[0] = (s * k - c * O + l * D) * A),
      (e[1] = (i * O - r * k - a * D) * A),
      (e[2] = (h * C - g * S + _ * x) * A),
      (e[3] = (f * S - d * C - p * x) * A),
      (e[4] = (c * E - o * k - l * T) * A),
      (e[5] = (n * k - i * E + a * T) * A),
      (e[6] = (g * b - m * C - _ * y) * A),
      (e[7] = (u * C - f * b + p * y) * A),
      (e[8] = (o * O - s * E + l * w) * A),
      (e[9] = (r * E - n * O - a * w) * A),
      (e[10] = (m * S - h * b + _ * v) * A),
      (e[11] = (d * b - u * S - p * v) * A),
      (e[12] = (s * T - o * D - c * w) * A),
      (e[13] = (n * D - r * T + i * w) * A),
      (e[14] = (h * y - m * x - g * v) * A),
      (e[15] = (u * x - d * y + f * v) * A),
      e)
    : null;
}
function Ml(e) {
  let t = e[0],
    n = e[1],
    r = e[2],
    i = e[3],
    a = e[4],
    o = e[5],
    s = e[6],
    c = e[7],
    l = e[8],
    u = e[9],
    d = e[10],
    f = e[11],
    p = e[12],
    m = e[13],
    h = e[14],
    g = e[15],
    _ = t * o - n * a,
    v = t * s - r * a,
    y = t * c - i * a,
    b = n * s - r * o,
    x = n * c - i * o,
    S = r * c - i * s,
    C = l * m - u * p,
    w = l * h - d * p,
    T = l * g - f * p,
    E = u * h - d * m,
    D = u * g - f * m;
  return _ * (d * g - f * h) - v * D + y * E + b * T - x * w + S * C;
}
function Nl(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = t[3],
    s = t[4],
    c = t[5],
    l = t[6],
    u = t[7],
    d = t[8],
    f = t[9],
    p = t[10],
    m = t[11],
    h = t[12],
    g = t[13],
    _ = t[14],
    v = t[15],
    y = n[0],
    b = n[1],
    x = n[2],
    S = n[3];
  return (
    (e[0] = y * r + b * s + x * d + S * h),
    (e[1] = y * i + b * c + x * f + S * g),
    (e[2] = y * a + b * l + x * p + S * _),
    (e[3] = y * o + b * u + x * m + S * v),
    (y = n[4]),
    (b = n[5]),
    (x = n[6]),
    (S = n[7]),
    (e[4] = y * r + b * s + x * d + S * h),
    (e[5] = y * i + b * c + x * f + S * g),
    (e[6] = y * a + b * l + x * p + S * _),
    (e[7] = y * o + b * u + x * m + S * v),
    (y = n[8]),
    (b = n[9]),
    (x = n[10]),
    (S = n[11]),
    (e[8] = y * r + b * s + x * d + S * h),
    (e[9] = y * i + b * c + x * f + S * g),
    (e[10] = y * a + b * l + x * p + S * _),
    (e[11] = y * o + b * u + x * m + S * v),
    (y = n[12]),
    (b = n[13]),
    (x = n[14]),
    (S = n[15]),
    (e[12] = y * r + b * s + x * d + S * h),
    (e[13] = y * i + b * c + x * f + S * g),
    (e[14] = y * a + b * l + x * p + S * _),
    (e[15] = y * o + b * u + x * m + S * v),
    e
  );
}
function Pl(e, t, n) {
  let r = n[0],
    i = n[1],
    a = n[2],
    o,
    s,
    c,
    l,
    u,
    d,
    f,
    p,
    m,
    h,
    g,
    _;
  return (
    t === e
      ? ((e[12] = t[0] * r + t[4] * i + t[8] * a + t[12]),
        (e[13] = t[1] * r + t[5] * i + t[9] * a + t[13]),
        (e[14] = t[2] * r + t[6] * i + t[10] * a + t[14]),
        (e[15] = t[3] * r + t[7] * i + t[11] * a + t[15]))
      : ((o = t[0]),
        (s = t[1]),
        (c = t[2]),
        (l = t[3]),
        (u = t[4]),
        (d = t[5]),
        (f = t[6]),
        (p = t[7]),
        (m = t[8]),
        (h = t[9]),
        (g = t[10]),
        (_ = t[11]),
        (e[0] = o),
        (e[1] = s),
        (e[2] = c),
        (e[3] = l),
        (e[4] = u),
        (e[5] = d),
        (e[6] = f),
        (e[7] = p),
        (e[8] = m),
        (e[9] = h),
        (e[10] = g),
        (e[11] = _),
        (e[12] = o * r + u * i + m * a + t[12]),
        (e[13] = s * r + d * i + h * a + t[13]),
        (e[14] = c * r + f * i + g * a + t[14]),
        (e[15] = l * r + p * i + _ * a + t[15])),
    e
  );
}
function Fl(e, t, n) {
  let r = n[0],
    i = n[1],
    a = n[2];
  return (
    (e[0] = t[0] * r),
    (e[1] = t[1] * r),
    (e[2] = t[2] * r),
    (e[3] = t[3] * r),
    (e[4] = t[4] * i),
    (e[5] = t[5] * i),
    (e[6] = t[6] * i),
    (e[7] = t[7] * i),
    (e[8] = t[8] * a),
    (e[9] = t[9] * a),
    (e[10] = t[10] * a),
    (e[11] = t[11] * a),
    (e[12] = t[12]),
    (e[13] = t[13]),
    (e[14] = t[14]),
    (e[15] = t[15]),
    e
  );
}
function Il(e, t, n, r) {
  let i = r[0],
    a = r[1],
    o = r[2],
    s = Math.hypot(i, a, o),
    c,
    l,
    u,
    d,
    f,
    p,
    m,
    h,
    g,
    _,
    v,
    y,
    b,
    x,
    S,
    C,
    w,
    T,
    E,
    D,
    O,
    k,
    A,
    j;
  return Math.abs(s) < Dl
    ? null
    : ((s = 1 / s),
      (i *= s),
      (a *= s),
      (o *= s),
      (c = Math.sin(n)),
      (l = Math.cos(n)),
      (u = 1 - l),
      (d = t[0]),
      (f = t[1]),
      (p = t[2]),
      (m = t[3]),
      (h = t[4]),
      (g = t[5]),
      (_ = t[6]),
      (v = t[7]),
      (y = t[8]),
      (b = t[9]),
      (x = t[10]),
      (S = t[11]),
      (C = i * i * u + l),
      (w = a * i * u + o * c),
      (T = o * i * u - a * c),
      (E = i * a * u - o * c),
      (D = a * a * u + l),
      (O = o * a * u + i * c),
      (k = i * o * u + a * c),
      (A = a * o * u - i * c),
      (j = o * o * u + l),
      (e[0] = d * C + h * w + y * T),
      (e[1] = f * C + g * w + b * T),
      (e[2] = p * C + _ * w + x * T),
      (e[3] = m * C + v * w + S * T),
      (e[4] = d * E + h * D + y * O),
      (e[5] = f * E + g * D + b * O),
      (e[6] = p * E + _ * D + x * O),
      (e[7] = m * E + v * D + S * O),
      (e[8] = d * k + h * A + y * j),
      (e[9] = f * k + g * A + b * j),
      (e[10] = p * k + _ * A + x * j),
      (e[11] = m * k + v * A + S * j),
      t !== e && ((e[12] = t[12]), (e[13] = t[13]), (e[14] = t[14]), (e[15] = t[15])),
      e);
}
function Ll(e, t) {
  return ((e[0] = t[12]), (e[1] = t[13]), (e[2] = t[14]), e);
}
function Rl(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = t[4],
    o = t[5],
    s = t[6],
    c = t[8],
    l = t[9],
    u = t[10];
  return ((e[0] = Math.hypot(n, r, i)), (e[1] = Math.hypot(a, o, s)), (e[2] = Math.hypot(c, l, u)), e);
}
function zl(e) {
  let t = e[0],
    n = e[1],
    r = e[2],
    i = e[4],
    a = e[5],
    o = e[6],
    s = e[8],
    c = e[9],
    l = e[10],
    u = t * t + n * n + r * r,
    d = i * i + a * a + o * o,
    f = s * s + c * c + l * l;
  return Math.sqrt(Math.max(u, d, f));
}
var Bl = (function () {
  let e = [1, 1, 1];
  return function (t, n) {
    let r = e;
    Rl(r, n);
    let i = 1 / r[0],
      a = 1 / r[1],
      o = 1 / r[2],
      s = n[0] * i,
      c = n[1] * a,
      l = n[2] * o,
      u = n[4] * i,
      d = n[5] * a,
      f = n[6] * o,
      p = n[8] * i,
      m = n[9] * a,
      h = n[10] * o,
      g = s + d + h,
      _ = 0;
    return (
      g > 0
        ? ((_ = Math.sqrt(g + 1) * 2),
          (t[3] = 0.25 * _),
          (t[0] = (f - m) / _),
          (t[1] = (p - l) / _),
          (t[2] = (c - u) / _))
        : s > d && s > h
          ? ((_ = Math.sqrt(1 + s - d - h) * 2),
            (t[3] = (f - m) / _),
            (t[0] = 0.25 * _),
            (t[1] = (c + u) / _),
            (t[2] = (p + l) / _))
          : d > h
            ? ((_ = Math.sqrt(1 + d - s - h) * 2),
              (t[3] = (p - l) / _),
              (t[0] = (c + u) / _),
              (t[1] = 0.25 * _),
              (t[2] = (f + m) / _))
            : ((_ = Math.sqrt(1 + h - s - d) * 2),
              (t[3] = (c - u) / _),
              (t[0] = (p + l) / _),
              (t[1] = (f + m) / _),
              (t[2] = 0.25 * _)),
      t
    );
  };
})();
function Vl(e, t, n, r) {
  let i = vc([e[0], e[1], e[2]]),
    a = vc([e[4], e[5], e[6]]),
    o = vc([e[8], e[9], e[10]]);
  (Ml(e) < 0 && (i = -i), (n[0] = e[12]), (n[1] = e[13]), (n[2] = e[14]));
  let s = e.slice(),
    c = 1 / i,
    l = 1 / a,
    u = 1 / o;
  ((s[0] *= c),
    (s[1] *= c),
    (s[2] *= c),
    (s[4] *= l),
    (s[5] *= l),
    (s[6] *= l),
    (s[8] *= u),
    (s[9] *= u),
    (s[10] *= u),
    Bl(t, s),
    (r[0] = i),
    (r[1] = a),
    (r[2] = o));
}
function Hl(e, t, n, r) {
  let i = e,
    a = t[0],
    o = t[1],
    s = t[2],
    c = t[3],
    l = a + a,
    u = o + o,
    d = s + s,
    f = a * l,
    p = a * u,
    m = a * d,
    h = o * u,
    g = o * d,
    _ = s * d,
    v = c * l,
    y = c * u,
    b = c * d,
    x = r[0],
    S = r[1],
    C = r[2];
  return (
    (i[0] = (1 - (h + _)) * x),
    (i[1] = (p + b) * x),
    (i[2] = (m - y) * x),
    (i[3] = 0),
    (i[4] = (p - b) * S),
    (i[5] = (1 - (f + _)) * S),
    (i[6] = (g + v) * S),
    (i[7] = 0),
    (i[8] = (m + y) * C),
    (i[9] = (g - v) * C),
    (i[10] = (1 - (f + h)) * C),
    (i[11] = 0),
    (i[12] = n[0]),
    (i[13] = n[1]),
    (i[14] = n[2]),
    (i[15] = 1),
    i
  );
}
function Ul(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = t[3],
    o = n + n,
    s = r + r,
    c = i + i,
    l = n * o,
    u = r * o,
    d = r * s,
    f = i * o,
    p = i * s,
    m = i * c,
    h = a * o,
    g = a * s,
    _ = a * c;
  return (
    (e[0] = 1 - d - m),
    (e[1] = u + _),
    (e[2] = f - g),
    (e[3] = 0),
    (e[4] = u - _),
    (e[5] = 1 - l - m),
    (e[6] = p + h),
    (e[7] = 0),
    (e[8] = f + g),
    (e[9] = p - h),
    (e[10] = 1 - l - d),
    (e[11] = 0),
    (e[12] = 0),
    (e[13] = 0),
    (e[14] = 0),
    (e[15] = 1),
    e
  );
}
function Wl(e, t, n, r, i) {
  let a = 1 / Math.tan(t / 2),
    o = 1 / (r - i);
  return (
    (e[0] = a / n),
    (e[1] = 0),
    (e[2] = 0),
    (e[3] = 0),
    (e[4] = 0),
    (e[5] = a),
    (e[6] = 0),
    (e[7] = 0),
    (e[8] = 0),
    (e[9] = 0),
    (e[10] = (i + r) * o),
    (e[11] = -1),
    (e[12] = 0),
    (e[13] = 0),
    (e[14] = 2 * i * r * o),
    (e[15] = 0),
    e
  );
}
function Gl(e, t, n, r, i, a, o) {
  let s = 1 / (t - n),
    c = 1 / (r - i),
    l = 1 / (a - o);
  return (
    (e[0] = -2 * s),
    (e[1] = 0),
    (e[2] = 0),
    (e[3] = 0),
    (e[4] = 0),
    (e[5] = -2 * c),
    (e[6] = 0),
    (e[7] = 0),
    (e[8] = 0),
    (e[9] = 0),
    (e[10] = 2 * l),
    (e[11] = 0),
    (e[12] = (t + n) * s),
    (e[13] = (i + r) * c),
    (e[14] = (o + a) * l),
    (e[15] = 1),
    e
  );
}
function Kl(e, t, n, r) {
  let i = t[0],
    a = t[1],
    o = t[2],
    s = r[0],
    c = r[1],
    l = r[2],
    u = i - n[0],
    d = a - n[1],
    f = o - n[2],
    p = u * u + d * d + f * f;
  p === 0 ? (f = 1) : ((p = 1 / Math.sqrt(p)), (u *= p), (d *= p), (f *= p));
  let m = c * f - l * d,
    h = l * u - s * f,
    g = s * d - c * u;
  return (
    (p = m * m + h * h + g * g),
    p === 0 &&
      (l ? (s += 1e-6) : c ? (l += 1e-6) : (c += 1e-6),
      (m = c * f - l * d),
      (h = l * u - s * f),
      (g = s * d - c * u),
      (p = m * m + h * h + g * g)),
    (p = 1 / Math.sqrt(p)),
    (m *= p),
    (h *= p),
    (g *= p),
    (e[0] = m),
    (e[1] = h),
    (e[2] = g),
    (e[3] = 0),
    (e[4] = d * g - f * h),
    (e[5] = f * m - u * g),
    (e[6] = u * h - d * m),
    (e[7] = 0),
    (e[8] = u),
    (e[9] = d),
    (e[10] = f),
    (e[11] = 0),
    (e[12] = i),
    (e[13] = a),
    (e[14] = o),
    (e[15] = 1),
    e
  );
}
function ql(e, t, n) {
  return (
    (e[0] = t[0] + n[0]),
    (e[1] = t[1] + n[1]),
    (e[2] = t[2] + n[2]),
    (e[3] = t[3] + n[3]),
    (e[4] = t[4] + n[4]),
    (e[5] = t[5] + n[5]),
    (e[6] = t[6] + n[6]),
    (e[7] = t[7] + n[7]),
    (e[8] = t[8] + n[8]),
    (e[9] = t[9] + n[9]),
    (e[10] = t[10] + n[10]),
    (e[11] = t[11] + n[11]),
    (e[12] = t[12] + n[12]),
    (e[13] = t[13] + n[13]),
    (e[14] = t[14] + n[14]),
    (e[15] = t[15] + n[15]),
    e
  );
}
function Jl(e, t, n) {
  return (
    (e[0] = t[0] - n[0]),
    (e[1] = t[1] - n[1]),
    (e[2] = t[2] - n[2]),
    (e[3] = t[3] - n[3]),
    (e[4] = t[4] - n[4]),
    (e[5] = t[5] - n[5]),
    (e[6] = t[6] - n[6]),
    (e[7] = t[7] - n[7]),
    (e[8] = t[8] - n[8]),
    (e[9] = t[9] - n[9]),
    (e[10] = t[10] - n[10]),
    (e[11] = t[11] - n[11]),
    (e[12] = t[12] - n[12]),
    (e[13] = t[13] - n[13]),
    (e[14] = t[14] - n[14]),
    (e[15] = t[15] - n[15]),
    e
  );
}
function Yl(e, t, n) {
  return (
    (e[0] = t[0] * n),
    (e[1] = t[1] * n),
    (e[2] = t[2] * n),
    (e[3] = t[3] * n),
    (e[4] = t[4] * n),
    (e[5] = t[5] * n),
    (e[6] = t[6] * n),
    (e[7] = t[7] * n),
    (e[8] = t[8] * n),
    (e[9] = t[9] * n),
    (e[10] = t[10] * n),
    (e[11] = t[11] * n),
    (e[12] = t[12] * n),
    (e[13] = t[13] * n),
    (e[14] = t[14] * n),
    (e[15] = t[15] * n),
    e
  );
}
var Xl = class extends Array {
  constructor(
    e = 1,
    t = 0,
    n = 0,
    r = 0,
    i = 0,
    a = 1,
    o = 0,
    s = 0,
    c = 0,
    l = 0,
    u = 1,
    d = 0,
    f = 0,
    p = 0,
    m = 0,
    h = 1,
  ) {
    return (super(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h), this);
  }
  get x() {
    return this[12];
  }
  get y() {
    return this[13];
  }
  get z() {
    return this[14];
  }
  get w() {
    return this[15];
  }
  set x(e) {
    this[12] = e;
  }
  set y(e) {
    this[13] = e;
  }
  set z(e) {
    this[14] = e;
  }
  set w(e) {
    this[15] = e;
  }
  set(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
    return e.length ? this.copy(e) : (kl(this, e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h), this);
  }
  translate(e, t = this) {
    return (Pl(this, t, e), this);
  }
  rotate(e, t, n = this) {
    return (Il(this, n, e, t), this);
  }
  scale(e, t = this) {
    return (Fl(this, t, typeof e == `number` ? [e, e, e] : e), this);
  }
  add(e, t) {
    return (t ? ql(this, e, t) : ql(this, this, e), this);
  }
  sub(e, t) {
    return (t ? Jl(this, e, t) : Jl(this, this, e), this);
  }
  multiply(e, t) {
    return (e.length ? (t ? Nl(this, e, t) : Nl(this, this, e)) : Yl(this, this, e), this);
  }
  identity() {
    return (Al(this), this);
  }
  copy(e) {
    return (Ol(this, e), this);
  }
  fromPerspective({ fov: e, aspect: t, near: n, far: r } = {}) {
    return (Wl(this, e, t, n, r), this);
  }
  fromOrthogonal({ left: e, right: t, bottom: n, top: r, near: i, far: a }) {
    return (Gl(this, e, t, n, r, i, a), this);
  }
  fromQuaternion(e) {
    return (Ul(this, e), this);
  }
  setPosition(e) {
    return ((this.x = e[0]), (this.y = e[1]), (this.z = e[2]), this);
  }
  inverse(e = this) {
    return (jl(this, e), this);
  }
  compose(e, t, n) {
    return (Hl(this, e, t, n), this);
  }
  decompose(e, t, n) {
    return (Vl(this, e, t, n), this);
  }
  getRotation(e) {
    return (Bl(e, this), this);
  }
  getTranslation(e) {
    return (Ll(e, this), this);
  }
  getScaling(e) {
    return (Rl(e, this), this);
  }
  getMaxScaleOnAxis() {
    return zl(this);
  }
  lookAt(e, t, n) {
    return (Kl(this, e, t, n), this);
  }
  determinant() {
    return Ml(this);
  }
  fromArray(e, t = 0) {
    return (
      (this[0] = e[t]),
      (this[1] = e[t + 1]),
      (this[2] = e[t + 2]),
      (this[3] = e[t + 3]),
      (this[4] = e[t + 4]),
      (this[5] = e[t + 5]),
      (this[6] = e[t + 6]),
      (this[7] = e[t + 7]),
      (this[8] = e[t + 8]),
      (this[9] = e[t + 9]),
      (this[10] = e[t + 10]),
      (this[11] = e[t + 11]),
      (this[12] = e[t + 12]),
      (this[13] = e[t + 13]),
      (this[14] = e[t + 14]),
      (this[15] = e[t + 15]),
      this
    );
  }
  toArray(e = [], t = 0) {
    return (
      (e[t] = this[0]),
      (e[t + 1] = this[1]),
      (e[t + 2] = this[2]),
      (e[t + 3] = this[3]),
      (e[t + 4] = this[4]),
      (e[t + 5] = this[5]),
      (e[t + 6] = this[6]),
      (e[t + 7] = this[7]),
      (e[t + 8] = this[8]),
      (e[t + 9] = this[9]),
      (e[t + 10] = this[10]),
      (e[t + 11] = this[11]),
      (e[t + 12] = this[12]),
      (e[t + 13] = this[13]),
      (e[t + 14] = this[14]),
      (e[t + 15] = this[15]),
      e
    );
  }
};
function Zl(e, t, n = `YXZ`) {
  return (
    n === `XYZ`
      ? ((e[1] = Math.asin(Math.min(Math.max(t[8], -1), 1))),
        Math.abs(t[8]) < 0.99999
          ? ((e[0] = Math.atan2(-t[9], t[10])), (e[2] = Math.atan2(-t[4], t[0])))
          : ((e[0] = Math.atan2(t[6], t[5])), (e[2] = 0)))
      : n === `YXZ`
        ? ((e[0] = Math.asin(-Math.min(Math.max(t[9], -1), 1))),
          Math.abs(t[9]) < 0.99999
            ? ((e[1] = Math.atan2(t[8], t[10])), (e[2] = Math.atan2(t[1], t[5])))
            : ((e[1] = Math.atan2(-t[2], t[0])), (e[2] = 0)))
        : n === `ZXY`
          ? ((e[0] = Math.asin(Math.min(Math.max(t[6], -1), 1))),
            Math.abs(t[6]) < 0.99999
              ? ((e[1] = Math.atan2(-t[2], t[10])), (e[2] = Math.atan2(-t[4], t[5])))
              : ((e[1] = 0), (e[2] = Math.atan2(t[1], t[0]))))
          : n === `ZYX`
            ? ((e[1] = Math.asin(-Math.min(Math.max(t[2], -1), 1))),
              Math.abs(t[2]) < 0.99999
                ? ((e[0] = Math.atan2(t[6], t[10])), (e[2] = Math.atan2(t[1], t[0])))
                : ((e[0] = 0), (e[2] = Math.atan2(-t[4], t[5]))))
            : n === `YZX`
              ? ((e[2] = Math.asin(Math.min(Math.max(t[1], -1), 1))),
                Math.abs(t[1]) < 0.99999
                  ? ((e[0] = Math.atan2(-t[9], t[5])), (e[1] = Math.atan2(-t[2], t[0])))
                  : ((e[0] = 0), (e[1] = Math.atan2(t[8], t[10]))))
              : n === `XZY` &&
                ((e[2] = Math.asin(-Math.min(Math.max(t[4], -1), 1))),
                Math.abs(t[4]) < 0.99999
                  ? ((e[0] = Math.atan2(t[6], t[5])), (e[1] = Math.atan2(t[8], t[0])))
                  : ((e[0] = Math.atan2(-t[9], t[10])), (e[1] = 0))),
    e
  );
}
var Ql = new Xl(),
  $l = class extends Array {
    constructor(e = 0, t = e, n = e, r = `YXZ`) {
      (super(e, t, n), (this.order = r), (this.onChange = () => {}), (this._target = this));
      let i = [`0`, `1`, `2`];
      return new Proxy(this, {
        set(e, t) {
          let n = Reflect.set(...arguments);
          return (n && i.includes(t) && e.onChange(), n);
        },
      });
    }
    get x() {
      return this[0];
    }
    get y() {
      return this[1];
    }
    get z() {
      return this[2];
    }
    set x(e) {
      ((this._target[0] = e), this.onChange());
    }
    set y(e) {
      ((this._target[1] = e), this.onChange());
    }
    set z(e) {
      ((this._target[2] = e), this.onChange());
    }
    set(e, t = e, n = e) {
      return e.length
        ? this.copy(e)
        : ((this._target[0] = e), (this._target[1] = t), (this._target[2] = n), this.onChange(), this);
    }
    copy(e) {
      return (
        (this._target[0] = e[0]),
        (this._target[1] = e[1]),
        (this._target[2] = e[2]),
        this.onChange(),
        this
      );
    }
    reorder(e) {
      return ((this._target.order = e), this.onChange(), this);
    }
    fromRotationMatrix(e, t = this.order) {
      return (Zl(this._target, e, t), this.onChange(), this);
    }
    fromQuaternion(e, t = this.order, n) {
      return (Ql.fromQuaternion(e), this._target.fromRotationMatrix(Ql, t), n || this.onChange(), this);
    }
    fromArray(e, t = 0) {
      return ((this._target[0] = e[t]), (this._target[1] = e[t + 1]), (this._target[2] = e[t + 2]), this);
    }
    toArray(e = [], t = 0) {
      return ((e[t] = this[0]), (e[t + 1] = this[1]), (e[t + 2] = this[2]), e);
    }
  },
  eu = class {
    constructor() {
      ((this.parent = null),
        (this.children = []),
        (this.visible = !0),
        (this.matrix = new Xl()),
        (this.worldMatrix = new Xl()),
        (this.matrixAutoUpdate = !0),
        (this.worldMatrixNeedsUpdate = !1),
        (this.position = new Hc()),
        (this.quaternion = new El()),
        (this.scale = new Hc(1)),
        (this.rotation = new $l()),
        (this.up = new Hc(0, 1, 0)),
        (this.rotation._target.onChange = () => this.quaternion.fromEuler(this.rotation, !0)),
        (this.quaternion._target.onChange = () => this.rotation.fromQuaternion(this.quaternion, void 0, !0)));
    }
    setParent(e, t = !0) {
      (this.parent && e !== this.parent && this.parent.removeChild(this, !1),
        (this.parent = e),
        t && e && e.addChild(this, !1));
    }
    addChild(e, t = !0) {
      (~this.children.indexOf(e) || this.children.push(e), t && e.setParent(this, !1));
    }
    removeChild(e, t = !0) {
      (~this.children.indexOf(e) && this.children.splice(this.children.indexOf(e), 1),
        t && e.setParent(null, !1));
    }
    updateMatrixWorld(e) {
      (this.matrixAutoUpdate && this.updateMatrix(),
        (this.worldMatrixNeedsUpdate || e) &&
          (this.parent === null
            ? this.worldMatrix.copy(this.matrix)
            : this.worldMatrix.multiply(this.parent.worldMatrix, this.matrix),
          (this.worldMatrixNeedsUpdate = !1),
          (e = !0)));
      for (let t = 0, n = this.children.length; t < n; t++) this.children[t].updateMatrixWorld(e);
    }
    updateMatrix() {
      (this.matrix.compose(this.quaternion, this.position, this.scale), (this.worldMatrixNeedsUpdate = !0));
    }
    traverse(e) {
      if (!e(this)) for (let t = 0, n = this.children.length; t < n; t++) this.children[t].traverse(e);
    }
    decompose() {
      (this.matrix.decompose(this.quaternion._target, this.position, this.scale),
        this.rotation.fromQuaternion(this.quaternion));
    }
    lookAt(e, t = !1) {
      (t ? this.matrix.lookAt(this.position, e, this.up) : this.matrix.lookAt(e, this.position, this.up),
        this.matrix.getRotation(this.quaternion._target),
        this.rotation.fromQuaternion(this.quaternion));
    }
  },
  tu = new Xl(),
  nu = new Hc(),
  ru = new Hc(),
  iu = class extends eu {
    constructor(
      e,
      {
        near: t = 0.1,
        far: n = 100,
        fov: r = 45,
        aspect: i = 1,
        left: a,
        right: o,
        bottom: s,
        top: c,
        zoom: l = 1,
      } = {},
    ) {
      (super(),
        Object.assign(this, {
          near: t,
          far: n,
          fov: r,
          aspect: i,
          left: a,
          right: o,
          bottom: s,
          top: c,
          zoom: l,
        }),
        (this.projectionMatrix = new Xl()),
        (this.viewMatrix = new Xl()),
        (this.projectionViewMatrix = new Xl()),
        (this.worldPosition = new Hc()),
        (this.type = a || o ? `orthographic` : `perspective`),
        this.type === `orthographic` ? this.orthographic() : this.perspective());
    }
    perspective({ near: e = this.near, far: t = this.far, fov: n = this.fov, aspect: r = this.aspect } = {}) {
      return (
        Object.assign(this, { near: e, far: t, fov: n, aspect: r }),
        this.projectionMatrix.fromPerspective({ fov: (Math.PI / 180) * n, aspect: r, near: e, far: t }),
        (this.type = `perspective`),
        this
      );
    }
    orthographic({
      near: e = this.near,
      far: t = this.far,
      left: n = this.left || -1,
      right: r = this.right || 1,
      bottom: i = this.bottom || -1,
      top: a = this.top || 1,
      zoom: o = this.zoom,
    } = {}) {
      return (
        Object.assign(this, { near: e, far: t, left: n, right: r, bottom: i, top: a, zoom: o }),
        (n /= o),
        (r /= o),
        (i /= o),
        (a /= o),
        this.projectionMatrix.fromOrthogonal({ left: n, right: r, bottom: i, top: a, near: e, far: t }),
        (this.type = `orthographic`),
        this
      );
    }
    updateMatrixWorld() {
      return (
        super.updateMatrixWorld(),
        this.viewMatrix.inverse(this.worldMatrix),
        this.worldMatrix.getTranslation(this.worldPosition),
        this.projectionViewMatrix.multiply(this.projectionMatrix, this.viewMatrix),
        this
      );
    }
    updateProjectionMatrix() {
      return this.type === `perspective` ? this.perspective() : this.orthographic();
    }
    lookAt(e) {
      return (super.lookAt(e, !0), this);
    }
    project(e) {
      return (e.applyMatrix4(this.viewMatrix), e.applyMatrix4(this.projectionMatrix), this);
    }
    unproject(e) {
      return (e.applyMatrix4(tu.inverse(this.projectionMatrix)), e.applyMatrix4(this.worldMatrix), this);
    }
    updateFrustum() {
      this.frustum ||= [new Hc(), new Hc(), new Hc(), new Hc(), new Hc(), new Hc()];
      let e = this.projectionViewMatrix;
      ((this.frustum[0].set(e[3] - e[0], e[7] - e[4], e[11] - e[8]).constant = e[15] - e[12]),
        (this.frustum[1].set(e[3] + e[0], e[7] + e[4], e[11] + e[8]).constant = e[15] + e[12]),
        (this.frustum[2].set(e[3] + e[1], e[7] + e[5], e[11] + e[9]).constant = e[15] + e[13]),
        (this.frustum[3].set(e[3] - e[1], e[7] - e[5], e[11] - e[9]).constant = e[15] - e[13]),
        (this.frustum[4].set(e[3] - e[2], e[7] - e[6], e[11] - e[10]).constant = e[15] - e[14]),
        (this.frustum[5].set(e[3] + e[2], e[7] + e[6], e[11] + e[10]).constant = e[15] + e[14]));
      for (let e = 0; e < 6; e++) {
        let t = 1 / this.frustum[e].distance();
        (this.frustum[e].multiply(t), (this.frustum[e].constant *= t));
      }
    }
    frustumIntersectsMesh(e, t = e.worldMatrix) {
      if (
        !e.geometry.attributes.position ||
        ((!e.geometry.bounds || e.geometry.bounds.radius === 1 / 0) && e.geometry.computeBoundingSphere(),
        !e.geometry.bounds)
      )
        return !0;
      let n = nu;
      (n.copy(e.geometry.bounds.center), n.applyMatrix4(t));
      let r = e.geometry.bounds.radius * t.getMaxScaleOnAxis();
      return this.frustumIntersectsSphere(n, r);
    }
    frustumIntersectsSphere(e, t) {
      let n = ru;
      for (let r = 0; r < 6; r++) {
        let i = this.frustum[r];
        if (n.copy(i).dot(e) + i.constant < -t) return !1;
      }
      return !0;
    }
  };
function au(e, t) {
  return (
    (e[0] = t[0]),
    (e[1] = t[1]),
    (e[2] = t[2]),
    (e[3] = t[4]),
    (e[4] = t[5]),
    (e[5] = t[6]),
    (e[6] = t[8]),
    (e[7] = t[9]),
    (e[8] = t[10]),
    e
  );
}
function ou(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = t[3],
    o = n + n,
    s = r + r,
    c = i + i,
    l = n * o,
    u = r * o,
    d = r * s,
    f = i * o,
    p = i * s,
    m = i * c,
    h = a * o,
    g = a * s,
    _ = a * c;
  return (
    (e[0] = 1 - d - m),
    (e[3] = u - _),
    (e[6] = f + g),
    (e[1] = u + _),
    (e[4] = 1 - l - m),
    (e[7] = p - h),
    (e[2] = f - g),
    (e[5] = p + h),
    (e[8] = 1 - l - d),
    e
  );
}
function su(e, t) {
  return (
    (e[0] = t[0]),
    (e[1] = t[1]),
    (e[2] = t[2]),
    (e[3] = t[3]),
    (e[4] = t[4]),
    (e[5] = t[5]),
    (e[6] = t[6]),
    (e[7] = t[7]),
    (e[8] = t[8]),
    e
  );
}
function cu(e, t, n, r, i, a, o, s, c, l) {
  return (
    (e[0] = t),
    (e[1] = n),
    (e[2] = r),
    (e[3] = i),
    (e[4] = a),
    (e[5] = o),
    (e[6] = s),
    (e[7] = c),
    (e[8] = l),
    e
  );
}
function lu(e) {
  return (
    (e[0] = 1),
    (e[1] = 0),
    (e[2] = 0),
    (e[3] = 0),
    (e[4] = 1),
    (e[5] = 0),
    (e[6] = 0),
    (e[7] = 0),
    (e[8] = 1),
    e
  );
}
function uu(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = t[3],
    o = t[4],
    s = t[5],
    c = t[6],
    l = t[7],
    u = t[8],
    d = u * o - s * l,
    f = -u * a + s * c,
    p = l * a - o * c,
    m = n * d + r * f + i * p;
  return m
    ? ((m = 1 / m),
      (e[0] = d * m),
      (e[1] = (-u * r + i * l) * m),
      (e[2] = (s * r - i * o) * m),
      (e[3] = f * m),
      (e[4] = (u * n - i * c) * m),
      (e[5] = (-s * n + i * a) * m),
      (e[6] = p * m),
      (e[7] = (-l * n + r * c) * m),
      (e[8] = (o * n - r * a) * m),
      e)
    : null;
}
function du(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = t[3],
    s = t[4],
    c = t[5],
    l = t[6],
    u = t[7],
    d = t[8],
    f = n[0],
    p = n[1],
    m = n[2],
    h = n[3],
    g = n[4],
    _ = n[5],
    v = n[6],
    y = n[7],
    b = n[8];
  return (
    (e[0] = f * r + p * o + m * l),
    (e[1] = f * i + p * s + m * u),
    (e[2] = f * a + p * c + m * d),
    (e[3] = h * r + g * o + _ * l),
    (e[4] = h * i + g * s + _ * u),
    (e[5] = h * a + g * c + _ * d),
    (e[6] = v * r + y * o + b * l),
    (e[7] = v * i + y * s + b * u),
    (e[8] = v * a + y * c + b * d),
    e
  );
}
function fu(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = t[3],
    s = t[4],
    c = t[5],
    l = t[6],
    u = t[7],
    d = t[8],
    f = n[0],
    p = n[1];
  return (
    (e[0] = r),
    (e[1] = i),
    (e[2] = a),
    (e[3] = o),
    (e[4] = s),
    (e[5] = c),
    (e[6] = f * r + p * o + l),
    (e[7] = f * i + p * s + u),
    (e[8] = f * a + p * c + d),
    e
  );
}
function pu(e, t, n) {
  let r = t[0],
    i = t[1],
    a = t[2],
    o = t[3],
    s = t[4],
    c = t[5],
    l = t[6],
    u = t[7],
    d = t[8],
    f = Math.sin(n),
    p = Math.cos(n);
  return (
    (e[0] = p * r + f * o),
    (e[1] = p * i + f * s),
    (e[2] = p * a + f * c),
    (e[3] = p * o - f * r),
    (e[4] = p * s - f * i),
    (e[5] = p * c - f * a),
    (e[6] = l),
    (e[7] = u),
    (e[8] = d),
    e
  );
}
function mu(e, t, n) {
  let r = n[0],
    i = n[1];
  return (
    (e[0] = r * t[0]),
    (e[1] = r * t[1]),
    (e[2] = r * t[2]),
    (e[3] = i * t[3]),
    (e[4] = i * t[4]),
    (e[5] = i * t[5]),
    (e[6] = t[6]),
    (e[7] = t[7]),
    (e[8] = t[8]),
    e
  );
}
function hu(e, t) {
  let n = t[0],
    r = t[1],
    i = t[2],
    a = t[3],
    o = t[4],
    s = t[5],
    c = t[6],
    l = t[7],
    u = t[8],
    d = t[9],
    f = t[10],
    p = t[11],
    m = t[12],
    h = t[13],
    g = t[14],
    _ = t[15],
    v = n * s - r * o,
    y = n * c - i * o,
    b = n * l - a * o,
    x = r * c - i * s,
    S = r * l - a * s,
    C = i * l - a * c,
    w = u * h - d * m,
    T = u * g - f * m,
    E = u * _ - p * m,
    D = d * g - f * h,
    O = d * _ - p * h,
    k = f * _ - p * g,
    A = v * k - y * O + b * D + x * E - S * T + C * w;
  return A
    ? ((A = 1 / A),
      (e[0] = (s * k - c * O + l * D) * A),
      (e[1] = (c * E - o * k - l * T) * A),
      (e[2] = (o * O - s * E + l * w) * A),
      (e[3] = (i * O - r * k - a * D) * A),
      (e[4] = (n * k - i * E + a * T) * A),
      (e[5] = (r * E - n * O - a * w) * A),
      (e[6] = (h * C - g * S + _ * x) * A),
      (e[7] = (g * b - m * C - _ * y) * A),
      (e[8] = (m * S - h * b + _ * v) * A),
      e)
    : null;
}
var gu = class extends Array {
    constructor(e = 1, t = 0, n = 0, r = 0, i = 1, a = 0, o = 0, s = 0, c = 1) {
      return (super(e, t, n, r, i, a, o, s, c), this);
    }
    set(e, t, n, r, i, a, o, s, c) {
      return e.length ? this.copy(e) : (cu(this, e, t, n, r, i, a, o, s, c), this);
    }
    translate(e, t = this) {
      return (fu(this, t, e), this);
    }
    rotate(e, t = this) {
      return (pu(this, t, e), this);
    }
    scale(e, t = this) {
      return (mu(this, t, e), this);
    }
    multiply(e, t) {
      return (t ? du(this, e, t) : du(this, this, e), this);
    }
    identity() {
      return (lu(this), this);
    }
    copy(e) {
      return (su(this, e), this);
    }
    fromMatrix4(e) {
      return (au(this, e), this);
    }
    fromQuaternion(e) {
      return (ou(this, e), this);
    }
    fromBasis(e, t, n) {
      return (this.set(e[0], e[1], e[2], t[0], t[1], t[2], n[0], n[1], n[2]), this);
    }
    inverse(e = this) {
      return (uu(this, e), this);
    }
    getNormalMatrix(e) {
      return (hu(this, e), this);
    }
  },
  _u = 0,
  vu = class extends eu {
    constructor(
      e,
      { geometry: t, program: n, mode: r = e.TRIANGLES, frustumCulled: i = !0, renderOrder: a = 0 } = {},
    ) {
      (super(),
        e.canvas || console.error(`gl not passed as first argument to Mesh`),
        (this.gl = e),
        (this.id = _u++),
        (this.geometry = t),
        (this.program = n),
        (this.mode = r),
        (this.frustumCulled = i),
        (this.renderOrder = a),
        (this.modelViewMatrix = new Xl()),
        (this.normalMatrix = new gu()),
        (this.beforeRenderCallbacks = []),
        (this.afterRenderCallbacks = []));
    }
    onBeforeRender(e) {
      return (this.beforeRenderCallbacks.push(e), this);
    }
    onAfterRender(e) {
      return (this.afterRenderCallbacks.push(e), this);
    }
    draw({ camera: e } = {}) {
      (e &&
        (this.program.uniforms.modelMatrix ||
          Object.assign(this.program.uniforms, {
            modelMatrix: { value: null },
            viewMatrix: { value: null },
            modelViewMatrix: { value: null },
            normalMatrix: { value: null },
            projectionMatrix: { value: null },
            cameraPosition: { value: null },
          }),
        (this.program.uniforms.projectionMatrix.value = e.projectionMatrix),
        (this.program.uniforms.cameraPosition.value = e.worldPosition),
        (this.program.uniforms.viewMatrix.value = e.viewMatrix),
        this.modelViewMatrix.multiply(e.viewMatrix, this.worldMatrix),
        this.normalMatrix.getNormalMatrix(this.modelViewMatrix),
        (this.program.uniforms.modelMatrix.value = this.worldMatrix),
        (this.program.uniforms.modelViewMatrix.value = this.modelViewMatrix),
        (this.program.uniforms.normalMatrix.value = this.normalMatrix)),
        this.beforeRenderCallbacks.forEach((t) => t && t({ mesh: this, camera: e })));
      let t = this.program.cullFace && this.worldMatrix.determinant() < 0;
      (this.program.use({ flipFaces: t }),
        this.geometry.draw({ mode: this.mode, program: this.program }),
        this.afterRenderCallbacks.forEach((t) => t && t({ mesh: this, camera: e })));
    }
  },
  yu = new Uint8Array(4);
function bu(e) {
  return !(e & (e - 1));
}
var xu = 1,
  Su = class {
    constructor(
      e,
      {
        image: t,
        target: n = e.TEXTURE_2D,
        type: r = e.UNSIGNED_BYTE,
        format: i = e.RGBA,
        internalFormat: a = i,
        wrapS: o = e.CLAMP_TO_EDGE,
        wrapT: s = e.CLAMP_TO_EDGE,
        wrapR: c = e.CLAMP_TO_EDGE,
        generateMipmaps: l = n === (e.TEXTURE_2D || e.TEXTURE_CUBE_MAP),
        minFilter: u = l ? e.NEAREST_MIPMAP_LINEAR : e.LINEAR,
        magFilter: d = e.LINEAR,
        premultiplyAlpha: f = !1,
        unpackAlignment: p = 4,
        flipY: m = n == (e.TEXTURE_2D || e.TEXTURE_3D),
        anisotropy: h = 0,
        level: g = 0,
        width: _,
        height: v = _,
        length: y = 1,
      } = {},
    ) {
      ((this.gl = e),
        (this.id = xu++),
        (this.image = t),
        (this.target = n),
        (this.type = r),
        (this.format = i),
        (this.internalFormat = a),
        (this.minFilter = u),
        (this.magFilter = d),
        (this.wrapS = o),
        (this.wrapT = s),
        (this.wrapR = c),
        (this.generateMipmaps = l),
        (this.premultiplyAlpha = f),
        (this.unpackAlignment = p),
        (this.flipY = m),
        (this.anisotropy = Math.min(h, this.gl.renderer.parameters.maxAnisotropy)),
        (this.level = g),
        (this.width = _),
        (this.height = v),
        (this.length = y),
        (this.texture = this.gl.createTexture()),
        (this.store = { image: null }),
        (this.glState = this.gl.renderer.state),
        (this.state = {}),
        (this.state.minFilter = this.gl.NEAREST_MIPMAP_LINEAR),
        (this.state.magFilter = this.gl.LINEAR),
        (this.state.wrapS = this.gl.REPEAT),
        (this.state.wrapT = this.gl.REPEAT),
        (this.state.anisotropy = 0));
    }
    bind() {
      this.glState.textureUnits[this.glState.activeTextureUnit] !== this.id &&
        (this.gl.bindTexture(this.target, this.texture),
        (this.glState.textureUnits[this.glState.activeTextureUnit] = this.id));
    }
    update(e = 0) {
      let t = !(this.image === this.store.image && !this.needsUpdate);
      if (
        ((t || this.glState.textureUnits[e] !== this.id) && (this.gl.renderer.activeTexture(e), this.bind()),
        t)
      ) {
        if (
          ((this.needsUpdate = !1),
          this.flipY !== this.glState.flipY &&
            (this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, this.flipY), (this.glState.flipY = this.flipY)),
          this.premultiplyAlpha !== this.glState.premultiplyAlpha &&
            (this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, this.premultiplyAlpha),
            (this.glState.premultiplyAlpha = this.premultiplyAlpha)),
          this.unpackAlignment !== this.glState.unpackAlignment &&
            (this.gl.pixelStorei(this.gl.UNPACK_ALIGNMENT, this.unpackAlignment),
            (this.glState.unpackAlignment = this.unpackAlignment)),
          this.minFilter !== this.state.minFilter &&
            (this.gl.texParameteri(this.target, this.gl.TEXTURE_MIN_FILTER, this.minFilter),
            (this.state.minFilter = this.minFilter)),
          this.magFilter !== this.state.magFilter &&
            (this.gl.texParameteri(this.target, this.gl.TEXTURE_MAG_FILTER, this.magFilter),
            (this.state.magFilter = this.magFilter)),
          this.wrapS !== this.state.wrapS &&
            (this.gl.texParameteri(this.target, this.gl.TEXTURE_WRAP_S, this.wrapS),
            (this.state.wrapS = this.wrapS)),
          this.wrapT !== this.state.wrapT &&
            (this.gl.texParameteri(this.target, this.gl.TEXTURE_WRAP_T, this.wrapT),
            (this.state.wrapT = this.wrapT)),
          this.wrapR !== this.state.wrapR &&
            (this.gl.texParameteri(this.target, this.gl.TEXTURE_WRAP_R, this.wrapR),
            (this.state.wrapR = this.wrapR)),
          this.anisotropy &&
            this.anisotropy !== this.state.anisotropy &&
            (this.gl.texParameterf(
              this.target,
              this.gl.renderer.getExtension(`EXT_texture_filter_anisotropic`).TEXTURE_MAX_ANISOTROPY_EXT,
              this.anisotropy,
            ),
            (this.state.anisotropy = this.anisotropy)),
          this.image)
        ) {
          if (
            (this.image.width && ((this.width = this.image.width), (this.height = this.image.height)),
            this.target === this.gl.TEXTURE_CUBE_MAP)
          )
            for (let e = 0; e < 6; e++)
              this.gl.texImage2D(
                this.gl.TEXTURE_CUBE_MAP_POSITIVE_X + e,
                this.level,
                this.internalFormat,
                this.format,
                this.type,
                this.image[e],
              );
          else if (ArrayBuffer.isView(this.image))
            this.target === this.gl.TEXTURE_2D
              ? this.gl.texImage2D(
                  this.target,
                  this.level,
                  this.internalFormat,
                  this.width,
                  this.height,
                  0,
                  this.format,
                  this.type,
                  this.image,
                )
              : (this.target === this.gl.TEXTURE_2D_ARRAY || this.target === this.gl.TEXTURE_3D) &&
                this.gl.texImage3D(
                  this.target,
                  this.level,
                  this.internalFormat,
                  this.width,
                  this.height,
                  this.length,
                  0,
                  this.format,
                  this.type,
                  this.image,
                );
          else if (this.image.isCompressedTexture)
            for (let e = 0; e < this.image.length; e++)
              this.gl.compressedTexImage2D(
                this.target,
                e,
                this.internalFormat,
                this.image[e].width,
                this.image[e].height,
                0,
                this.image[e].data,
              );
          else
            this.target === this.gl.TEXTURE_2D
              ? this.gl.texImage2D(
                  this.target,
                  this.level,
                  this.internalFormat,
                  this.format,
                  this.type,
                  this.image,
                )
              : this.gl.texImage3D(
                  this.target,
                  this.level,
                  this.internalFormat,
                  this.width,
                  this.height,
                  this.length,
                  0,
                  this.format,
                  this.type,
                  this.image,
                );
          (this.generateMipmaps &&
            (!this.gl.renderer.isWebgl2 && (!bu(this.image.width) || !bu(this.image.height))
              ? ((this.generateMipmaps = !1),
                (this.wrapS = this.wrapT = this.gl.CLAMP_TO_EDGE),
                (this.minFilter = this.gl.LINEAR))
              : this.gl.generateMipmap(this.target)),
            this.onUpdate && this.onUpdate());
        } else if (this.target === this.gl.TEXTURE_CUBE_MAP)
          for (let e = 0; e < 6; e++)
            this.gl.texImage2D(
              this.gl.TEXTURE_CUBE_MAP_POSITIVE_X + e,
              0,
              this.gl.RGBA,
              1,
              1,
              0,
              this.gl.RGBA,
              this.gl.UNSIGNED_BYTE,
              yu,
            );
        else
          this.width
            ? this.target === this.gl.TEXTURE_2D
              ? this.gl.texImage2D(
                  this.target,
                  this.level,
                  this.internalFormat,
                  this.width,
                  this.height,
                  0,
                  this.format,
                  this.type,
                  null,
                )
              : this.gl.texImage3D(
                  this.target,
                  this.level,
                  this.internalFormat,
                  this.width,
                  this.height,
                  this.length,
                  0,
                  this.format,
                  this.type,
                  null,
                )
            : this.gl.texImage2D(
                this.target,
                0,
                this.gl.RGBA,
                1,
                1,
                0,
                this.gl.RGBA,
                this.gl.UNSIGNED_BYTE,
                yu,
              );
        this.store.image = this.image;
      }
    }
  },
  Cu = class e extends qc {
    constructor(
      t,
      { width: n = 1, height: r = 1, widthSegments: i = 1, heightSegments: a = 1, attributes: o = {} } = {},
    ) {
      let s = i,
        c = a,
        l = (s + 1) * (c + 1),
        u = s * c * 6,
        d = new Float32Array(l * 3),
        f = new Float32Array(l * 3),
        p = new Float32Array(l * 2),
        m = u > 65536 ? new Uint32Array(u) : new Uint16Array(u);
      (e.buildPlane(d, f, p, m, n, r, 0, s, c),
        Object.assign(o, {
          position: { size: 3, data: d },
          normal: { size: 3, data: f },
          uv: { size: 2, data: p },
          index: { data: m },
        }),
        super(t, o));
    }
    static buildPlane(e, t, n, r, i, a, o, s, c, l = 0, u = 1, d = 2, f = 1, p = -1, m = 0, h = 0) {
      let g = m,
        _ = i / s,
        v = a / c;
      for (let y = 0; y <= c; y++) {
        let b = y * v - a / 2;
        for (let a = 0; a <= s; a++, m++) {
          let v = a * _ - i / 2;
          if (
            ((e[m * 3 + l] = v * f),
            (e[m * 3 + u] = b * p),
            (e[m * 3 + d] = o / 2),
            (t[m * 3 + l] = 0),
            (t[m * 3 + u] = 0),
            (t[m * 3 + d] = o >= 0 ? 1 : -1),
            (n[m * 2] = a / s),
            (n[m * 2 + 1] = 1 - y / c),
            y === c || a === s)
          )
            continue;
          let x = g + a + y * (s + 1),
            S = g + a + (y + 1) * (s + 1),
            C = g + a + (y + 1) * (s + 1) + 1,
            w = g + a + y * (s + 1) + 1;
          ((r[h * 6] = x),
            (r[h * 6 + 1] = S),
            (r[h * 6 + 2] = w),
            (r[h * 6 + 3] = S),
            (r[h * 6 + 4] = C),
            (r[h * 6 + 5] = w),
            h++);
        }
      }
    }
  },
  wu = { gl: null, renderer: null, camera: null, scene: null, items: new Set(), supported: !1 };
function Tu() {
  if (wu.renderer || document.documentElement.classList.contains(`no-gl`)) return wu;
  let e;
  try {
    e = new ol({ alpha: !0, antialias: !1, dpr: Y.dpr, powerPreference: `high-performance` });
  } catch {
    return (document.documentElement.classList.add(`no-gl`), wu);
  }
  let t = e.gl;
  (t.canvas.classList.add(`stage`), (document.querySelector(`.page`) ?? document.body).prepend(t.canvas));
  let n = new iu(t, { near: -1e3, far: 1e3 }),
    r = new eu();
  return (
    Object.assign(wu, { gl: t, renderer: e, camera: n, scene: r, supported: !0 }),
    document.documentElement.classList.add(`has-gl`),
    Eu(),
    Js(Eu),
    U.ticker.add(Du),
    wu
  );
}
function Eu() {
  let { renderer: e, camera: t } = wu;
  e &&
    ((e.dpr = Y.dpr),
    e.setSize(Y.width, Y.height),
    t.orthographic({ left: -Y.width / 2, right: Y.width / 2, top: Y.height / 2, bottom: -Y.height / 2 }),
    wu.items.forEach((e) => e.resize?.()));
}
function Du(e) {
  let { renderer: t, scene: n, camera: r, items: i } = wu;
  (i.forEach((t) => t.update(e)), t.render({ scene: n, camera: r }));
}
function Ou(e) {
  return (wu.items.add(e), () => wu.items.delete(e));
}
var ku = `
precision highp float;

attribute vec3 position;
attribute vec2 uv;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,
  Au = `
precision highp float;

const int DROPS = 16;

uniform sampler2D uTexture;
uniform vec2 uPlaneSize;
uniform vec2 uPicOffset;
uniform vec2 uPicSize;

uniform vec4 uDrops[DROPS];
uniform float uNow;
uniform float uHover;
uniform float uOpen;

uniform vec4 uRing;

uniform float uRise;
uniform float uBend;

uniform float uSwell;
uniform float uSink;
uniform float uEdge;
uniform float uWobble;
uniform float uWobbleSize;
uniform float uWobbleSpeed;

uniform float uCell;
uniform float uLine;
uniform vec3 uSheet;
uniform vec3 uRule;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

vec2 intoPicture(vec2 framePx) {
  vec2 uv = (framePx - uPicOffset) / uPicSize;
  return vec2(uv.x, 1.0 - uv.y);
}

void main() {

  vec2 dom = vec2(vUv.x, 1.0 - vUv.y);

  if (dom.x < uOpen || dom.x > 1.0 - uOpen || dom.y < uOpen || dom.y > 1.0 - uOpen) {
    discard;
  }

  vec2 px = dom * uPlaneSize;

  if (uHover <= 0.001) {
    gl_FragColor = vec4(texture2D(uTexture, intoPicture(px)).rgb, 1.0);
    return;
  }

  vec2 cells = max(vec2(1.0), floor(uPlaneSize / uCell + 0.5));
  vec2 cell = uPlaneSize / cells;

  vec2 onto = mod(px, cell);
  float ruled = max(
    max(step(onto.x, uLine), step(onto.y, uLine)),
    max(step(uPlaneSize.x - uLine, px.x), step(uPlaneSize.y - uLine, px.y))
  );
  vec3 sheet = mix(uSheet, uRule, ruled);

  vec2 n = px / uWobbleSize;
  vec2 drift = vec2(
    noise(n + vec2(uNow * uWobbleSpeed, uNow * uWobbleSpeed * 0.7)),
    noise(n + vec2(4.7, 8.3) - vec2(uNow * uWobbleSpeed * 0.8, uNow * uWobbleSpeed * 0.5))
  ) - 0.5;
  drift += (vec2(
    noise(n * 2.4 - vec2(uNow * uWobbleSpeed * 1.3, 0.0)),
    noise(n * 2.4 + vec2(9.1, 2.2) + vec2(0.0, uNow * uWobbleSpeed * 1.1))
  ) - 0.5) * 0.5;

  vec2 at = px + drift * uWobble;

  float field = 0.0;
  vec2 slope = vec2(0.0);

  for (int i = 0; i < DROPS; i++) {
    vec4 drop = uDrops[i];
    float age = uNow - drop.z;
    if (drop.w <= 0.0 || age < 0.0) continue;

    vec2 away = at - drop.xy;
    float d = length(away);

    if (i == 0) {

      field += (drop.w * drop.w) / max(dot(away, away), 1.0);
    } else if (age < uSink) {
      float swell = min(1.0, age / uSwell);
      float sink = 1.0 - age / uSink;
      float r = drop.w * swell * sink * sink;
      field += (r * r) / max(dot(away, away), 1.0);
    }

    if (i > 0 && d > 0.001 && age < 4.0) {
      float ring = age * uRing.x;
      float off = d - ring;
      float bell = exp(-(off * off) / (uRing.z * uRing.z));
      float life = (1.0 - exp(-age / uRise)) * exp(-age * uRing.w);

      float turns = 6.2831853 / uRing.y;
      float dh = (turns * cos(off * turns)
        - sin(off * turns) * 2.0 * off / (uRing.z * uRing.z)) * bell;

      slope += (away / d) * dh * life * uBend;
    }
  }

  float inside = smoothstep(1.0 - uEdge, 1.0 + uEdge, field) * uHover;

  vec3 photograph = texture2D(uTexture, intoPicture(px + slope * uHover)).rgb;

  gl_FragColor = vec4(mix(photograph, sheet, inside), 1.0);
}
`,
  ju = {
    cell: 20,
    line: 1,
    size: 96,
    hold: 0.62,
    every: 10,
    glide: 0.17,
    swell: 0.22,
    sink: 1.5,
    edge: 0.035,
    ringSpeed: 300,
    ringWave: 105,
    ringWidth: 75,
    ringFade: 1.15,
    ringRise: 0.1,
    bend: 26,
    wobble: 44,
    wobbleSize: 105,
    wobbleSpeed: 0.5,
    wake: 0.3,
    sleep: 0.55,
  },
  Mu = null;
function Nu() {
  if (!Mu) {
    let e = getComputedStyle(document.documentElement),
      t = (t, n) => {
        let r = (e.getPropertyValue(t).trim() || n).replace(`#`, ``),
          i = parseInt(r.length === 3 ? r.replace(/./g, `$&$&`) : r, 16);
        return [((i >> 16) & 255) / 255, ((i >> 8) & 255) / 255, (i & 255) / 255];
      };
    Mu = { bg: t(`--color-bg`, `ffffff`), rule: t(`--color-rule`, `e1e1e1`) };
  }
  return Mu;
}
var Pu = 16,
  Fu = class {
    constructor(e) {
      ((this.element = e),
        (this.image = e.querySelector(`img`)),
        (this.bounds = null),
        (this.picture = { left: 0, top: 0, width: 1, height: 1 }),
        (this.here = null),
        (this.glide = null),
        (this.last = null),
        (this.drops = []),
        (this.now = Math.random() * 90),
        this.build(),
        this.measure(),
        this.listen(),
        (this.detach = Ou(this)));
    }
    build() {
      let { gl: e, scene: t } = wu,
        n = new Su(e, { generateMipmaps: !1 }),
        r = new Image();
      ((r.crossOrigin = `anonymous`),
        (r.src = this.image.currentSrc || this.image.src),
        r.decode?.().catch(() => {}),
        (r.onload = () => {
          ((n.image = r), n.update(), this.element.classList.add(`is-loaded`));
        }),
        (this.program = new Xc(e, {
          vertex: ku,
          fragment: Au,
          transparent: !0,
          uniforms: {
            uTexture: { value: n },
            uPlaneSize: { value: [1, 1] },
            uPicOffset: { value: [0, 0] },
            uPicSize: { value: [1, 1] },
            uDrops: { value: Array.from({ length: Pu }, () => [0, 0, -99, 0]) },
            uNow: { value: 0 },
            uHover: { value: 0 },
            uOpen: { value: 0 },
            uRing: { value: [1, 1, 1, 1] },
            uRise: { value: 1 },
            uBend: { value: 1 },
            uSwell: { value: 1 },
            uSink: { value: 1 },
            uEdge: { value: 1 },
            uWobble: { value: 1 },
            uWobbleSize: { value: 1 },
            uWobbleSpeed: { value: 1 },
            uCell: { value: 1 },
            uLine: { value: 1 },
            uSheet: { value: [1, 1, 1] },
            uRule: { value: [1, 1, 1] },
          },
        })),
        (this.mesh = new vu(e, { geometry: new Cu(e), program: this.program })),
        this.mesh.setParent(t));
    }
    measure() {
      let e = this.element.getBoundingClientRect();
      this.bounds = { width: e.width, height: e.height, left: e.left + window.scrollX, top: e.top + mc.y };
      let t = this.image;
      ((this.picture = {
        left: t.offsetLeft,
        top: t.offsetTop,
        width: t.offsetWidth,
        height: t.offsetHeight,
      }),
        this.mesh.scale.set(e.width, e.height, 1));
      let { uniforms: n } = this.program;
      ((n.uPlaneSize.value = [e.width, e.height]),
        (n.uPicSize.value = [this.picture.width, this.picture.height]));
    }
    resize() {
      this.measure();
    }
    drop(e, t, n) {
      (this.drops.push({ x: e, y: t, at: this.now, force: n }), this.drops.length > 15 && this.drops.shift());
    }
    listen() {
      (this.element.addEventListener(`pointerenter`, () => this.wake(1)),
        this.element.addEventListener(`pointerleave`, () => {
          ((this.here = null), (this.glide = null), (this.last = null), this.wake(0));
        }),
        this.element.addEventListener(`pointermove`, (e) => {
          let t = this.element.getBoundingClientRect(),
            n = { x: e.clientX - t.left, y: e.clientY - t.top };
          if (((this.here = n), !this.last)) {
            this.last = n;
            return;
          }
          let r = ju.every * Y.scale;
          Math.hypot(n.x - this.last.x, n.y - this.last.y) < r ||
            (this.drop(n.x, n.y, ju.size * Y.scale), (this.last = n));
        }));
    }
    wake(e) {
      U.to(this.program.uniforms.uHover, {
        value: e,
        duration: e ? ju.wake : ju.sleep,
        ease: e ? `power2.out` : `power2.inOut`,
        overwrite: !0,
      });
    }
    update() {
      let { bounds: e, mesh: t, program: n } = this,
        r = e.left + e.width / 2 - Y.width / 2,
        i = -(e.top - mc.y + e.height / 2 - Y.height / 2);
      ((t.position.x = r), (t.position.y = i));
      let a = e.height / 2 + Y.height / 2;
      if (((t.visible = Math.abs(i) < a + 100), !t.visible)) return;
      let o = Number(U.getProperty(this.image, `y`)) || 0,
        s = Number(this.element.dataset.open || 0) / 100;
      this.now += 1 / 60;
      let { uniforms: c } = n,
        l = Y.scale;
      ((c.uPicOffset.value = [this.picture.left, this.picture.top + o]),
        (c.uOpen.value = s),
        (c.uNow.value = this.now),
        (c.uRing.value = [ju.ringSpeed * l, ju.ringWave * l, ju.ringWidth * l, ju.ringFade]),
        (c.uRise.value = ju.ringRise),
        (c.uBend.value = ju.bend * l),
        (c.uSwell.value = ju.swell),
        (c.uSink.value = ju.sink),
        (c.uEdge.value = ju.edge),
        (c.uWobble.value = ju.wobble * l),
        (c.uWobbleSize.value = ju.wobbleSize * l),
        (c.uWobbleSpeed.value = ju.wobbleSpeed),
        (c.uCell.value = Math.max(2, Math.round(ju.cell * l))),
        (c.uLine.value = ju.line),
        (c.uSheet.value = Nu().bg),
        (c.uRule.value = Nu().rule),
        this.here &&
          ((this.glide ||= { ...this.here }),
          (this.glide.x += (this.here.x - this.glide.x) * ju.glide),
          (this.glide.y += (this.here.y - this.glide.y) * ju.glide)));
      let u = c.uDrops.value;
      u[0] = this.glide ? [this.glide.x, this.glide.y, this.now, ju.size * ju.hold * l] : [0, 0, -99, 0];
      for (let e = 1; e < Pu; e++) {
        let t = this.drops[e - 1];
        u[e] = t ? [t.x, t.y, t.at, t.force] : [0, 0, -99, 0];
      }
    }
    destroy() {
      (this.detach(), this.mesh.setParent(null));
    }
  };
function Iu(e = document) {
  let t = [...e.querySelectorAll(`[data-media]`)];
  if (!t.length || (Tu(), !wu.supported)) return [];
  let n = t.map((e) => new Fu(e));
  return (n.forEach(({ image: e }) => e.removeAttribute(`src`)), n);
}
var Lu = { width: 1296, height: 273 },
  Ru = [`G`, `R`, `I`, `D`, `S`],
  zu = [
    { id: `13:388`, letter: `G`, x: 43, y: 0, w: 187, h: 43 },
    { id: `13:389`, letter: `G`, x: 0, y: 43, w: 273, h: 49 },
    { id: `13:390`, letter: `G`, x: 0, y: 43, w: 92, h: 230 },
    { id: `13:392`, letter: `G`, x: 181, y: 138, w: 92, h: 135 },
    { id: `13:391`, letter: `G`, x: 92, y: 181, w: 181, h: 92 },
    { id: `13:401`, letter: `R`, x: 301, y: 0, w: 230, h: 43 },
    { id: `13:402`, letter: `R`, x: 301, y: 43, w: 273, h: 49 },
    { id: `13:406`, letter: `R`, x: 482, y: 43, w: 92, h: 95 },
    { id: `13:403`, letter: `R`, x: 301, y: 92, w: 92, h: 46 },
    { id: `13:405`, letter: `R`, x: 301, y: 138, w: 92, h: 135 },
    { id: `13:404`, letter: `R`, x: 393, y: 138, w: 89, h: 43 },
    { id: `13:407`, letter: `R`, x: 482, y: 181, w: 92, h: 92 },
    { id: `13:399`, letter: `I`, x: 602, y: 0, w: 92, h: 273 },
    { id: `13:396`, letter: `D`, x: 722, y: 0, w: 92, h: 273 },
    { id: `13:394`, letter: `D`, x: 765, y: 0, w: 187, h: 43 },
    { id: `13:395`, letter: `D`, x: 722, y: 43, w: 273, h: 49 },
    { id: `13:398`, letter: `D`, x: 952, y: 43, w: 43, h: 230 },
    { id: `13:397`, letter: `D`, x: 722, y: 181, w: 273, h: 92 },
    { id: `13:409`, letter: `S`, x: 1069, y: 0, w: 227, h: 92 },
    { id: `13:411`, letter: `S`, x: 1023, y: 43, w: 89, h: 69 },
    { id: `13:412`, letter: `S`, x: 1112, y: 112, w: 95, h: 49 },
    { id: `13:415`, letter: `S`, x: 1207, y: 161, w: 89, h: 69 },
    { id: `13:413`, letter: `S`, x: 1023, y: 181, w: 227, h: 92 },
  ];
function Bu(e, t) {
  let n = e / Lu.width,
    r = t / Lu.height;
  return zu.map((e) => {
    let t = Math.round(e.x * n),
      i = Math.round((e.x + e.w) * n),
      a = Math.round(e.y * r),
      o = Math.round((e.y + e.h) * r);
    return { x: t, y: a, w: i - t, h: o - a };
  });
}
var Vu = Ru.map((e) => {
    let t = zu.filter((t) => t.letter === e),
      n = Math.min(...t.map((e) => e.x)),
      r = Math.max(...t.map((e) => e.x + e.w));
    return { letter: e, left: n / Lu.width, right: r / Lu.width };
  }),
  Hu = () =>
    Ru.map((e) => ({
      letter: e,
      modules: zu.map((e, t) => ({ ...e, index: t })).filter((t) => t.letter === e),
    }));
function Uu(e, t, n, r, i = Math.round) {
  let a = Vu.find((e) => e.letter === t),
    o = a.left * Lu.width,
    s = (a.right - a.left) * Lu.width,
    c = r ?? ((e) => e);
  return e.map((e) => {
    let t = i(n.x + ((e.x - o) / s) * n.w),
      r = i(n.x + ((e.x + e.w - o) / s) * n.w),
      a = i(n.y + c(e.y / Lu.height) * n.h),
      l = i(n.y + c((e.y + e.h) / Lu.height) * n.h);
    return { x: t, y: a, w: r - t, h: l - a };
  });
}
function Wu(e, t) {
  if (!t) return (e) => e;
  let n = 1 / (1 + t),
    r = Math.min(0.999, Math.max(0.001, e));
  return (e) => (e <= r ? r * (e / r) ** n : r + (1 - r) * (1 - ((1 - e) / (1 - r)) ** n));
}
function Gu(e, t, n, r, i = !0) {
  let a = i ? 1 : 1 / (window.devicePixelRatio || 1),
    o = (e) => Math.round(e / a) * a,
    s = Vu,
    c = s.map((e) => ({ x: (e.left + e.right) / 2, y: 0.5 })).map((e) => Math.hypot(e.x - t.x, e.y - t.y)),
    l = c.reduce((e, t) => e + t, 0) / c.length,
    u = (e, t) => Math.max(0.15, 1 + t * (e - l)),
    d = s.map((e, t) => (t < s.length - 1 ? s[t + 1].left - e.right : 0)),
    f = s.map((e, t) => (e.right - e.left) * u(c[t], n)),
    p = d.map((e, t) => e * u(c[t], n)),
    m = f.reduce((e, t) => e + t, 0) + p.reduce((e, t) => e + t, 0),
    h = [],
    g = 0;
  f.forEach((t, n) => {
    (h.push(g), (g += (t / m) * e.w), h.push(g), (g += (p[n] / m) * e.w));
  });
  let _ = h.map((t) => o(e.x + t)),
    v = Wu(t.y, r),
    y = o(e.y),
    b = o(e.y + e.h) - y,
    x = [];
  return (
    Ku.forEach(({ letter: e, modules: t }, n) => {
      let r = _[n * 2],
        i = _[n * 2 + 1] - r;
      Uu(t, e, { x: r, y, w: i, h: b }, v, o).forEach((e, n) => {
        x.push({ index: t[n].index, ...e });
      });
    }),
    x
  );
}
var Ku = Hu(),
  qu = t({ groundPass: () => bd, groundStartsAt: () => xd, initPreloader: () => Cd, logoParts: () => Sd }),
  Ju = 1440,
  Yu = 121,
  Xu = 0.35,
  Zu = 1.1,
  Qu = `power2.out`,
  $u = `power3.inOut`,
  ed = [
    { x: 0.02, y: 0.02, spread: 1 },
    { x: 0.98, y: 0.02, spread: 1 },
    { x: 0.02, y: 0.98, spread: 1 },
  ],
  td = 0.12,
  nd = 0.7,
  rd = 0.28,
  id = 1.2,
  ad = `power3.inOut`,
  od = 1.6,
  sd = 1.4,
  cd = [],
  ld = null,
  ud = null,
  dd = () => Math.round((Y.width * Yu) / Ju),
  fd = () => Y.height;
function pd(e) {
  let t = document.createElement(`div`);
  ((t.className = `preloader__word`),
    (cd = Hu().map(({ letter: e, modules: n }) => ({
      letter: e,
      modules: n,
      els: n.map(() => {
        let n = document.createElement(`i`);
        return ((n.className = `preloader__module`), (n.dataset.letter = e), t.appendChild(n), n);
      }),
      top: 0,
      bottom: 0,
    }))),
    e.appendChild(t));
}
var md = { x: 0.5, y: 0.5, spread: 0, height: 0, top: 0, on: !1 },
  hd = (e, t) => {
    ((e.style.left = `${t.x}px`),
      (e.style.top = `${t.y}px`),
      (e.style.width = `${t.w}px`),
      (e.style.height = `${t.h}px`));
  };
function gd() {
  _d();
}
function _d() {
  let e = Y.width,
    t = Vu,
    n = t.map((e) => ({ x: (e.left + e.right) / 2, y: 0.5 })).map((e) => Math.hypot(e.x - md.x, e.y - md.y)),
    r = n.reduce((e, t) => e + t, 0) / n.length,
    i = (e, t) => Math.max(0.15, 1 + t * md.spread * (e - r)),
    a = t.map((e, n) => (n < t.length - 1 ? t[n + 1].left - e.right : 0)),
    o = t.map((e, t) => (e.right - e.left) * i(n[t], od)),
    s = a.map((e, t) => e * i(n[t], od)),
    c = o.reduce((e, t) => e + t, 0) + s.reduce((e, t) => e + t, 0),
    l = [0],
    u = 0;
  o.forEach((t, n) => {
    ((u += (t / c) * e), l.push(u), (u += (s[n] / c) * e), l.push(u));
  });
  let d = l.map((e) => Math.round(e)),
    f = Wu(md.y, sd * md.spread);
  cd.forEach(({ modules: e, els: t, letter: n, top: r, bottom: i }, a) => {
    let o = d[a * 2],
      s = d[a * 2 + 1] - o;
    Uu(e, n, { x: o, y: Math.round(r), w: s, h: Math.round(i - r) }, f).forEach((e, n) => hd(t[n], e));
  });
}
function vd() {
  let e = fd();
  (cd.forEach((t) => {
    ((t.top = e), (t.bottom = e));
  }),
    gd(),
    U.set(ld, { y: 0 }));
}
var yd = { at: 0, duration: 0, from: 0, to: 0 };
function bd(e) {
  let { duration: t, from: n, to: r } = yd;
  if (!t || e >= n) return 0;
  if (e <= r) return t;
  let i = (n - e) / (n - r),
    a = U.parseEase($u),
    o = 0,
    s = 1;
  for (let e = 0; e < 24; e += 1) {
    let e = (o + s) / 2;
    a(e) < i ? (o = e) : (s = e);
  }
  return ((o + s) / 2) * t;
}
var xd = () => yd.at,
  Sd = () => ({ ground: ld, modules: cd.flatMap((e) => e.els.map((e) => ({ el: e }))) });
function Cd() {
  let e = document.querySelector(`[data-preloader]`);
  if (!e) return U.timeline();
  ((ld = e.querySelector(`[data-ground]`)),
    (ud = e.querySelector(`[data-bar]`)),
    ud && (ud.style.display = `none`),
    pd(e),
    vd());
  let t = !0;
  Js(() => {
    t ||
      (cd.forEach((e) => {
        ((e.top = 0), (e.bottom = dd()));
      }),
      gd(),
      U.set(ld, { y: -(Y.height - dd()) }));
  });
  let n = U.timeline({
      onUpdate: gd,
      onComplete: () => {
        t = !1;
      },
    }),
    r = dd(),
    i = 0;
  (cd.forEach((e) => {
    e.bottom = Y.height;
  }),
    cd.forEach((e, t) => {
      let r = Xu + t * 0;
      (n.to(e, { top: 0, duration: Zu, ease: Qu }, r), (i = Math.max(i, r + Zu)));
    }),
    Object.assign(md, { x: 0.5, y: 0.5, spread: 0 }),
    (md.on = !0),
    n.to(md, { ...ed[0], duration: Zu, ease: Qu }, Xu));
  let a = i + td,
    o = { x: md.x, y: md.y, spread: md.spread };
  return (
    ed.slice(1).forEach((e, t) => {
      let r = (e, t) => (e + t) / 2 + (0.5 - (e + t) / 2) * rd * 2,
        i = { x: r(o.x, e.x), y: r(o.y, e.y) },
        s = nd / 2;
      (n
        .to(
          md,
          {
            x: i.x,
            y: i.y,
            spread: o.spread + (e.spread - o.spread) / 2,
            duration: s,
            ease: t === 0 ? `power2.out` : `power1.in`,
          },
          a,
        )
        .to(md, { x: e.x, y: e.y, spread: e.spread, duration: s, ease: `power1.out` }, a + s),
        (o = e),
        (a += 0.84));
    }),
    n.to(md, { x: 0.5, y: 0.5, spread: 0, duration: id, ease: ad }, a),
    cd.forEach((e) => {
      n.to(e, { bottom: r, duration: id, ease: ad }, a);
    }),
    n.to(ld, { y: -(Y.height - r), duration: id, ease: ad }, a),
    Object.assign(yd, { at: a, duration: id, from: Y.height, to: r }),
    n
  );
}
var wd = { title: [`Trailer:`, `About Grids, Season`, `and Contents...`], time: `01:59` },
  Td = [
    { title: [`Introduction:`, `About Grids, Season`, `and Contents...`], time: `03:35` },
    { title: [`Composition pt. 1:`, `Basics of Composition,`, `Form, Format...`], time: `09:50` },
    { title: [`Composition pt. 2:`, `Balance, Hierarchy,`, `Consistency...`], time: `14:52` },
    { title: [`Composition pt. 3:`, `Types of Composition,`, `Rhythm, Contrast...`], time: `13:01` },
    { title: [`Gestalt Principles:`, `Enclosure, Connection,`, `Proximity, Closure...`], time: `12:17` },
    { title: [`Leading Lines:`, `Phychology of Grid,`, `Theory of Lines...`], time: `22:46` },
    { title: [`Visual Tension:`, `Theory of Visual Tension`, `with Examples...`], time: `08:12` },
    { title: [`Grid:`, `What Grids Are, How`, `They Work, Layouts...`], time: `10:19` },
    { title: [`Types of Grids:`, `Column, Modular and`, `Other Grid Systems...`], time: `22:16` },
    { title: [`Trends and Inspiration:`, `Grid Systems Masters,`, `Trends and Evolution...`], time: `05:49` },
    { title: [`Books and Sources:`, `Essential Books and`, `Useful Tools for Grids...`], time: `05:11` },
    { title: [`Grid Mistakes:`, `Common Grid Mistakes`, `and How to Avoid...`], time: `07:15` },
    { title: [`Secret Techniques:`, `Our Secret Sauce`, `for Better Design...`], time: `26:08` },
    { title: [`Works Deconstruction:`, `Project Breakdowns,`, `Grids & Composition...`], time: `34:51` },
    { title: [`Working on Project pt.1:`, `Behind the Scenes`, `of This Project...`], time: `31:02` },
    { title: [`Working on Project pt.2:`, `Behind the Scenes`, `of This Project...`], time: `34:03` },
    { title: [`Homework Assignment:`, `Grid & Composition`, `Assignments...`], time: `02:08` },
    {
      title: [`Working on Project pt.3:`, `Behind the Scenes`, `of This Project (Coming...)`],
      time: `~30:00`,
    },
  ],
  Ed = [wd, ...Td.slice(0, 17)],
  Dd = () => 0,
  Od = (e) => {
    Dd = e.groundPass;
  },
  kd = 770,
  Ad = 128,
  jd = 375,
  Md = `https://des.obys.agency/grids/`,
  Nd = `Scroll to Explore`,
  Pd = 0.3,
  Fd = 0.42,
  Id = 0.62,
  Ld = 0.028,
  Rd = 3.4,
  zd = 0.15,
  Bd = 143,
  Vd = 14,
  Hd = 56,
  Ud = 493,
  Wd = 749,
  Gd = 90,
  Kd = 10,
  qd = Td.length,
  Jd = 8,
  Yd = 0.125,
  Xd = 0.1,
  Zd = 0.55,
  Qd = `power2.out`,
  $d = 0.8,
  ef = 0.04,
  tf = `power3.out`,
  nf = 0.9,
  rf = 0.86,
  af = 0.05,
  of = `power3.out`,
  sf = Td.map((e, t) => ({ ...e, n: String(t + 1).padStart(2, `0`), indent: t % 2 == 0 ? 40 : 81 })),
  cf = () => Math.max(1, Math.round(Vd * Y.scale)),
  lf = (e) => Math.round(e * Y.scale);
function uf(e) {
  let t = Math.ceil((Ad + qd * Hd - Bd) / Vd) + Jd,
    n = document.createElement(`div`);
  n.className = `intro__rules`;
  let r = Array.from({ length: t }, () => {
    let e = document.createElement(`i`);
    return ((e.className = `intro__rule`), n.appendChild(e), e);
  });
  return (e.appendChild(n), { field: n, rules: r });
}
function df(e, t) {
  let n = document.createElement(`span`);
  n.className = e ? `intro__mask-line ${e}` : `intro__mask-line`;
  let r = document.createElement(`i`);
  return ((r.textContent = t), n.appendChild(r), n);
}
function ff(e) {
  let t = document.createElement(`div`);
  t.className = `intro__list`;
  let n = sf.map((e, n) => {
    let r = document.createElement(`div`);
    r.className = `intro__entry`;
    let i = df(`intro__n`, e.n),
      a = document.createElement(`div`);
    a.className = `intro__title-lines`;
    let o = e.title.map((e) => {
        let t = df(``, e);
        return (a.appendChild(t), t);
      }),
      s = df(`intro__time`, e.time);
    return (
      r.append(i, a, s),
      t.appendChild(r),
      { row: r, title: a, indent: e.indent, parts: [i, ...o, s].map((e) => e.firstChild) }
    );
  });
  return (e.appendChild(t), { list: t, entries: n });
}
function pf(e) {
  let t = document.createElement(`h1`);
  t.className = `intro__title`;
  let n = (e, n) => {
      let r = document.createElement(`span`);
      ((r.className = `intro__word`), (r.dataset.left = n));
      let i = [...e].map((e) => {
        let t = document.createElement(`span`);
        t.className = `intro__mask`;
        let n = document.createElement(`i`);
        return ((n.textContent = e), t.appendChild(n), r.appendChild(t), n);
      });
      return (t.appendChild(r), i);
    },
    r = [...n(`Grids`, Ud), ...n(`S03`, Wd)];
  return (e.appendChild(t), { title: t, letters: r });
}
function mf(e) {
  let t = cf(),
    n = t * 4,
    r = lf(Ad),
    i = lf(kd),
    a = lf(1419) - i;
  (Object.assign(e.series.style, { left: `${lf(19)}px`, top: `${r}px`, lineHeight: `${t}px` }),
    Object.assign(e.about.style, { left: `${lf(jd)}px`, top: `${r}px`, lineHeight: `${t}px` }));
  let o = e.hint.getBoundingClientRect().height,
    s = (mf.canvas ??= document.createElement(`canvas`).getContext(`2d`));
  s.font = getComputedStyle(e.hint).font;
  let c = s.measureText(Nd),
    l =
      (o - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 +
      c.fontBoundingBoxDescent -
      c.actualBoundingBoxDescent;
  (Object.assign(e.hint.style, { left: `${lf(19)}px`, top: `${Math.round(Y.height - lf(10) - o + l)}px` }),
    Object.assign(e.field.style, { left: `${i}px`, top: `${r + t}px`, width: `${a}px` }),
    e.rules.forEach((e, n) => {
      e.style.top = `${n * t}px`;
    }));
  let u = r + t + (e.rules.length - 1) * t;
  ((e.root.style.height = `${u + 1}px`),
    Object.assign(e.list.style, { left: `${i}px`, top: `${r}px`, width: `${a}px`, lineHeight: `${t}px` }),
    e.entries.forEach((e, t) => {
      ((e.row.style.top = `${t * n}px`), (e.title.style.left = `${lf(e.indent)}px`));
    }),
    [...e.title.querySelectorAll(`.intro__word`)].forEach((e) => {
      e.style.left = `${lf(Number(e.dataset.left))}px`;
    }));
  let d = Math.ceil(Gd * 1.2 * Y.scale);
  e.title.querySelectorAll(`.intro__mask`).forEach((e) => {
    e.style.height = `${d}px`;
  });
  let f = e.title.querySelector(`.intro__mask i`);
  if (f) {
    let t = (mf.canvas ??= document.createElement(`canvas`).getContext(`2d`));
    t.font = getComputedStyle(f).font;
    let n = t.measureText(`GRIDS`),
      r =
        (d - (n.fontBoundingBoxAscent + n.fontBoundingBoxDescent)) / 2 +
        n.fontBoundingBoxAscent +
        n.actualBoundingBoxDescent;
    e.title.style.bottom = `${Math.round(Kd * Y.scale) - (d - r)}px`;
  }
}
function hf(e) {
  let t = document.createElement(`p`);
  t.className = `intro__hint`;
  let n = [...Nd].map((e) => {
    let n = document.createElement(`span`);
    n.className = `intro__hint-mask`;
    let r = document.createElement(`i`);
    return ((r.textContent = e === ` ` ? `\xA0` : e), n.appendChild(r), t.appendChild(n), r);
  });
  return (e.appendChild(t), { hint: t, hintLetters: n });
}
function gf(e) {
  let t = U.timeline({ repeat: -1, repeatDelay: Rd });
  return (
    t.to(e, { yPercent: 100, duration: Fd, ease: `power2.in`, stagger: Ld }),
    t.set(e, { yPercent: -100 }),
    t.to(e, { yPercent: 0, duration: Id, ease: `power3.out`, stagger: Ld }),
    t
  );
}
function _f(e) {
  U.to(e, {
    opacity: 0,
    ease: `none`,
    scrollTrigger: {
      trigger: document.body,
      start: `top top`,
      end: () => `+=${Math.round(Y.height * zd)}`,
      scrub: !0,
    },
  });
}
function vf() {
  let e = document.querySelector(`[data-intro]`);
  if (!e) return null;
  let t = e.querySelector(`[data-series]`),
    n = e.querySelector(`[data-about]`),
    r = e.querySelector(`[data-season]`);
  (r && !r.querySelector(`u`) && r.appendChild(document.createElement(`u`)),
    r && Md && ((r.href = Md), (r.target = `_blank`), (r.rel = `noreferrer`)));
  let { field: i, rules: a } = uf(e),
    { list: o, entries: s } = ff(e),
    { title: c, letters: l } = pf(e),
    { hint: u, hintLetters: d } = hf(e),
    f = { root: e, series: t, about: n, hint: u, field: i, rules: a, list: o, entries: s, title: c };
  (mf(f), Js(() => mf(f)));
  let p = U.timeline({ paused: !0 }),
    m = (e) => Dd(e.getBoundingClientRect().top) + Xd,
    h = m(c);
  (l.forEach((e, t) => {
    p.fromTo(e, { yPercent: nf * 100 }, { yPercent: 0, duration: rf, ease: of }, h + t * af);
  }),
    a.forEach((e) => {
      p.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: Zd, ease: Qd }, m(e));
    }));
  let g = { yPercent: 100, y: 0 };
  return (
    s.forEach((e) => {
      let t = m(e.row);
      e.parts.forEach((e, n) => {
        p.fromTo(e, g, { yPercent: 0, duration: $d, ease: tf }, t + n * ef);
      });
    }),
    p.fromTo(t.firstElementChild, g, { yPercent: 0, duration: $d, ease: tf }, m(t)),
    [...n.children].forEach((e, t) => {
      p.fromTo(e.firstElementChild, g, { yPercent: 0, duration: $d, ease: tf }, m(n) + t * ef);
    }),
    p.fromTo(f.hint, { opacity: 0 }, { opacity: Pd, duration: $d, ease: tf }, m(f.hint)),
    p.call(
      () => {
        (gf(d), _f(f.hint));
      },
      null,
      `>`,
    ),
    p
  );
}
var yf = 110,
  bf = 406,
  xf = 770,
  Sf = 1420,
  Cf = 421,
  wf = 15,
  Tf = 14,
  Ef = [406, 462, 518, 574],
  Df = 770,
  Of = [687, 730, 773],
  kf = 787,
  Af = 810,
  jf = 110,
  Mf = 12,
  Nf = 1.2,
  Pf = Ef.map((e) => Math.ceil((e + Mf * Nf - Cf) / Tf)),
  Ff = [
    `Grids began as the Obys project in 2021 and has since`,
    `been visited by more than 600,000 designers. It later`,
    `became part of Design Education Series, with Season`,
    `03 focused on grids, composition, visual tension, and`,
    `other key design principles.`,
    ``,
    `This website celebrates the release of Season 03`,
    `through an experimental and interactive experience,`,
    `continuing the original Grids idea: visually showing`,
    `how grids work and sharing Obys experience.`,
  ],
  If = { word: `Grids`, href: `https://grids.obys.agency/` },
  Lf = [
    {
      n: `01`,
      at: 810,
      wide: 133,
      lines: [`Grids S03:`, `17 lectures and 4+ hours`, `of content about grids.`],
      say: `More About Season`,
      href: `https://des.obys.agency/grids/`,
    },
    {
      n: `02`,
      at: 851,
      wide: 111,
      lines: [`All Season Pass:`, `Three DES Seasons`, `at a better price.`],
      say: `Enroll Now`,
      href: `https://des.obys.agency/grids/#cta`,
    },
    {
      n: `03`,
      at: 810,
      wide: 141,
      lines: [`Free Education:`, `A community for sharing`, `design experience.`],
      say: `Learn for Free`,
      href: `https://www.instagram.com/design_education_series/`,
    },
    {
      n: `04`,
      at: 851,
      wide: 164,
      lines: [`Creative Web Design Practice:`, `10 weeks, personalized`, `feedback and live sessions.`],
      say: `Enroll Now`,
      href: `https://des.obys.agency/creative-web-design-practice/`,
    },
  ],
  Rf = [
    [`Idea:`, `Olha Olianishyna`],
    [`Design:`, `Viacheslav Olianishyn`],
    [`Typography:`, `OTF Obys NG by Obys`],
  ],
  zf = `All rights reserved. ©2026 `,
  Bf = { word: `Obys`, href: `https://obys.agency/` },
  Vf = 0.7,
  Hf = 0.035,
  Uf = `power3.out`,
  Wf = `About`,
  Gf = 0.55,
  Kf = 150,
  qf = (e) => Math.round(e * Y.scale),
  Jf = () => 8.600000000000023,
  Yf = (e) => Y.height - qf(Af - e),
  X = null,
  Xf = null;
function Zf(e, t) {
  let n = document.createElement(`span`);
  n.className = t ? `about__line about__line--quiet` : `about__line`;
  let r = document.createElement(`i`);
  return ((r.textContent = e), n.appendChild(r), n);
}
function Qf({ say: e, href: t }, n) {
  let r = document.createElement(`a`);
  ((r.className = n ? `about__link about__link--ruled` : `about__link`),
    (r.href = t),
    (r.target = `_blank`),
    (r.rel = `noreferrer`));
  let i = document.createElement(`i`);
  i.textContent = e;
  let a = document.createElement(`u`);
  if (n) {
    let e = document.createElement(`span`);
    ((e.className = `about__line`), e.appendChild(i), r.append(e, a));
  } else r.append(i, a);
  return r;
}
function $f() {
  let e = document.querySelector(`.intro__title`);
  if (!e) return null;
  let t = e.querySelector(`.intro__word`);
  if (!t) return null;
  let n = document.createElement(`span`);
  return (
    (n.className = `intro__mask about__about`),
    {
      word: n,
      grids: t,
      letters: [...`${Wf} `].map((e) => {
        let t = document.createElement(`span`);
        t.className = `intro__mask`;
        let r = document.createElement(`i`);
        return ((r.textContent = e === ` ` ? `\xA0` : e), t.appendChild(r), n.appendChild(t), r);
      }),
      placed: !1,
    }
  );
}
function ep(e) {
  let t = document.createElement(`section`);
  t.className = `about`;
  let n = document.createElement(`div`);
  n.className = `about__stage`;
  let r = document.createElement(`div`);
  ((r.className = `about__copy`), r.appendChild(Zf(`About Project:`, !0)));
  let i = [];
  (Ff.forEach((e, t) => {
    if (e === ``) {
      let e = document.createElement(`span`);
      ((e.className = `about__line about__gap`), r.appendChild(e));
      return;
    }
    let n = Zf(e);
    if (t === 0) {
      let t = n.firstElementChild;
      ((t.textContent = e.slice(If.word.length)), t.prepend(Qf({ say: If.word, href: If.href })));
    }
    (r.appendChild(n), i.push(n.firstElementChild));
  }),
    n.appendChild(r));
  let a = document.createElement(`div`);
  a.className = `about__rules`;
  for (let e = 0; e < wf; e++) a.appendChild(document.createElement(`i`));
  n.appendChild(a);
  let o = document.createElement(`div`);
  o.className = `about__table`;
  let s = Lf.map((e) => {
    let t = document.createElement(`div`);
    ((t.className = `about__row`), (t.dataset.n = e.n));
    let n = document.createElement(`span`);
    ((n.className = `about__n`), n.appendChild(Zf(e.n)));
    let r = document.createElement(`div`);
    r.className = `about__said`;
    let i = e.lines.map((e) => {
        let t = Zf(e);
        return (r.appendChild(t), t.firstElementChild);
      }),
      a = document.createElement(`span`);
    ((a.className = `about__to`), a.appendChild(Qf(e, !0)));
    let s = document.createElement(`a`);
    return (
      (s.className = `about__hit`),
      (s.href = e.href),
      (s.target = `_blank`),
      (s.rel = `noreferrer`),
      s.setAttribute(`aria-label`, e.say),
      t.append(n, r, a, s),
      o.appendChild(t),
      { el: t, n, said: r, to: a, hit: s, lines: i }
    );
  });
  n.appendChild(o);
  let c = document.createElement(`div`);
  c.className = `about__credits`;
  let l = Rf.map(([e, t]) => {
    let n = document.createElement(`div`);
    n.className = `about__credit`;
    let r = Zf(e, !0),
      i = Zf(t);
    return (n.append(r, i), c.appendChild(n), [r.firstElementChild, i.firstElementChild]);
  });
  n.appendChild(c);
  let u = document.createElement(`div`);
  u.className = `about__rights`;
  let d = Zf(zf);
  (d.firstElementChild.appendChild(Qf({ say: Bf.word, href: Bf.href })),
    u.appendChild(d),
    n.appendChild(u),
    t.appendChild(n),
    e.appendChild(t),
    (X = {
      section: t,
      stage: n,
      copy: r,
      rules: a,
      table: o,
      rows: s,
      credits: c,
      rights: u,
      header: $f(),
      climbers: [
        r.firstElementChild.firstElementChild,
        ...i,
        ...s.flatMap((e) => [e.n.firstElementChild.firstElementChild, ...e.lines, e.to.querySelector(`i`)]),
        ...l.flat(),
        d.firstElementChild,
      ],
    }));
}
function tp() {
  let e = Y.height;
  ((X.section.style.height = `${e + qf(jf)}px`), (X.stage.style.height = `${e}px`));
  let t = Mf * Y.scale;
  (X.stage.style.setProperty(`--about-size`, `${t}px`),
    X.stage.style.setProperty(`--about-line`, `${t * Nf}px`),
    Object.assign(X.copy.style, { left: `${qf(yf)}px`, top: `${Yf(bf)}px`, width: `${qf(279)}px` }));
  let n = qf(xf);
  if (
    (Object.assign(X.rules.style, { left: `${n}px`, top: `${Yf(Cf)}px`, width: `${qf(1419) - n}px` }),
    X.rules.querySelectorAll(`i`).forEach((e, t) => {
      e.style.top = `${qf(t * Tf)}px`;
    }),
    X.rows.forEach(({ el: e, n: t, said: n, to: r }, i) => {
      ((e.style.top = `${Yf(Ef[i])}px`),
        (t.style.left = `${qf(xf)}px`),
        Object.assign(n.style, { left: `${qf(Lf[i].at)}px`, width: `${qf(Lf[i].wide)}px` }),
        (r.style.right = `${Y.width - qf(Sf)}px`));
      let a = r.querySelector(`u`),
        o = Yf(Ef[i]),
        s = Yf(Cf) + qf(Pf[i] * Tf);
      ((a.style.top = `${s - o}px`),
        Object.assign(X.rows[i].hit.style, {
          left: `${qf(xf)}px`,
          right: `${Y.width - qf(Sf)}px`,
          top: `0px`,
          height: `${Yf(Cf) + qf((Pf[i] + 2) * Tf) - o}px`,
        }));
    }),
    Object.assign(X.credits.style, { left: `${qf(Df)}px`, top: `${Yf(0)}px` }),
    [...X.credits.children].forEach((e, t) => {
      e.style.top = `${Yf(Of[t]) - Yf(0)}px`;
    }),
    Object.assign(X.rights.style, { right: `${Y.width - qf(Sf)}px`, top: `${Yf(kf)}px` }),
    X.header?.placed && ((X.push = rp(X.header.word)), Xf))
  ) {
    let e = Xf.progress();
    (Xf.invalidate(), Xf.progress(e));
  }
}
var np = { yPercent: 100, y: 0 };
function rp(e) {
  let t = e.style.width;
  e.style.width = `auto`;
  let n = e.getBoundingClientRect().width;
  return ((e.style.width = t || `0px`), n);
}
function ip() {
  (U.set(X.climbers, np),
    X.header &&
      (U.set(X.header.letters, np),
      (X.header.word.style.width = `0px`),
      (X.header.word.style.marginRight = `0px`)));
}
function ap() {
  let e = X.header;
  e &&
    !e.placed &&
    (e.grids.insertBefore(e.word, e.grids.firstChild), (e.placed = !0), (X.push = rp(e.word)));
}
function op() {
  ap();
  let e = U.timeline({ paused: !0 });
  return (
    e.fromTo(X.climbers, np, { yPercent: 0, duration: Vf, ease: Uf, stagger: Hf }, 0),
    X.header &&
      e
        .fromTo(
          X.header.word,
          { width: 0, marginRight: 0 },
          { width: () => X.push, marginRight: `-0.06em`, duration: Gf, ease: `power2.inOut` },
          0,
        )
        .fromTo(X.header.letters, np, { yPercent: 0, duration: Vf, ease: Uf, stagger: Hf }, Gf),
    e
  );
}
function sp() {
  ((Xf ||= op()), Xf.play());
}
function cp() {
  Xf && Xf.reverse();
}
function lp() {
  X.rows.forEach((e) => {
    let t = e.el.dataset.n;
    (e.hit.addEventListener(`mouseenter`, () => {
      X.stage.dataset.lit = t;
    }),
      e.hit.addEventListener(`mouseleave`, () => {
        delete X.stage.dataset.lit;
      }));
  });
}
function up(e) {
  (ep(e),
    tp(),
    ip(),
    lp(),
    Js(() => {
      (tp(), J.refresh());
    }));
  let t = J.create({ trigger: X.copy, start: `top 92%`, invalidateOnRefresh: !0, onEnter: sp }),
    n = J.create({
      trigger: X.copy,
      start: `top 85%`,
      invalidateOnRefresh: !0,
      onEnter: sp,
      onLeaveBack: cp,
    }),
    r = document.querySelector(`.intro__title`),
    i =
      r &&
      J.create({
        trigger: X.section,
        start: () => `bottom bottom-=${qf(Kf)}`,
        end: `max`,
        invalidateOnRefresh: !0,
        onUpdate: (e) => U.set(r, { y: Math.min(0, e.start - e.scroll()) }),
        onLeaveBack: () => U.set(r, { y: 0 }),
      });
  return { root: X.section, arriving: t, leaving: n, riding: i };
}
var dp = 10,
  fp = 90,
  pp = 1.6,
  mp = 1.4,
  hp = (e) => Math.round(e * Y.scale),
  gp = null,
  _p = null,
  vp = 0,
  yp = null,
  bp = { x: 0.5, y: 0.5 },
  xp = { x: 0.5, y: 0.5 },
  Sp = !1,
  Cp = (e, t) => {
    ((e.style.left = `${t.x}px`),
      (e.style.top = `${t.y}px`),
      (e.style.width = `${t.w}px`),
      (e.style.height = `${t.h}px`));
  };
function wp() {
  let e = hp(fp),
    t = Math.round(e + (Y.width - e) * vp),
    n = Y.height;
  (vp > 0 && yp === null && (yp = U.getProperty(gp.ground, `y`)),
    vp > 0 ? U.set(gp.ground, { y: 0 }) : yp !== null && (U.set(gp.ground, { y: yp }), (yp = null)),
    (gp.ground.style.width = `${t}px`),
    (gp.ground.style.height = `${n}px`),
    Gu({ x: 0, y: 0, w: t, h: n }, xp, pp * vp, mp * vp).forEach((e) => Cp(gp.modules[e.index].el, e)));
}
function Tp() {
  let e = 1 - 0.88 ** U.ticker.deltaRatio(),
    t = bp.x - xp.x,
    n = bp.y - xp.y;
  (Math.abs(t) < 5e-4 && Math.abs(n) < 5e-4) || ((xp.x += t * e), (xp.y += n * e), wp());
}
function Ep(e) {
  e !== Sp && ((Sp = e), e ? U.ticker.add(Tp) : U.ticker.remove(Tp));
}
var Dp = () => vp > 0;
function Op(e) {
  let t = vp;
  if (((vp = e), Ep(e > 0), e === 0)) {
    t > 0 && (wp(), $p());
    return;
  }
  wp();
}
function kp(e) {
  if (((gp = Sd()), !gp?.ground)) return null;
  ((_p = document.createElement(`section`)), (_p.className = `finale`), e.appendChild(_p));
  let t = () => {
    ((_p.style.marginTop = `${hp(dp - Jf())}px`), (_p.style.height = `${Y.height * 2}px`));
  };
  return (
    t(),
    window.addEventListener(
      `pointermove`,
      (e) => {
        ((bp.x = e.clientX / Y.width), (bp.y = e.clientY / Y.height));
      },
      { passive: !0 },
    ),
    Js(() => {
      (t(), vp > 0 && wp(), J.refresh());
    }),
    J.create({
      trigger: _p,
      start: `top top`,
      end: () => `+=${Y.height}`,
      invalidateOnRefresh: !0,
      onUpdate: (e) => Op(e.progress),
      onLeaveBack: () => Op(0),
      onLeave: () => Op(1),
      onRefresh: (e) => {
        e.progress > 0 && Op(e.progress);
      },
    })
  );
}
var Ap = null,
  jp = null,
  Mp = (e) => {
    Ap = e;
  },
  Np = 90,
  Pp = 10,
  Fp = 1024,
  Ip = 0.6,
  Lp = 0.5,
  Rp = 0.5,
  zp = 0.09,
  Bp = `power2.out`,
  Vp = `power2.in`,
  Hp = null,
  Up = null,
  Wp = null;
function Gp() {
  let e = Up.title.querySelector(`.intro__mask i`),
    t = document.createElement(`canvas`).getContext(`2d`);
  t.font = getComputedStyle(e).font;
  let n = t.measureText(`GRIDS`),
    r = e.closest(`.intro__mask`).getBoundingClientRect().top;
  return e.getBoundingClientRect().top + n.fontBoundingBoxAscent - n.actualBoundingBoxAscent - r;
}
function Kp() {
  let e = document.querySelectorAll(`.intro__entry`),
    t = e[16] ?? e[e.length - 1];
  return t ? t.getBoundingClientRect().top + window.scrollY : Fp * Y.scale;
}
function qp(e, t = 0) {
  let n = e.getBoundingClientRect(),
    r = Number(U.getProperty(e, `x`)) || 0,
    i = Number(U.getProperty(e, `y`)) || 0;
  return { left: n.left - r, right: n.right - r, top: n.top - i - t, width: n.width };
}
function Jp() {
  let e = Y.scale,
    t = Number(U.getProperty(Up.title, `y`)) || 0,
    n = qp(Up.grids, t),
    r = qp(Up.s03, t),
    i = qp(Up.title),
    a = Math.round(Pp * e) - Gp();
  Wp = {
    band: {
      fromWidth: Y.width,
      toWidth: Math.round(Np * e),
      fromHeight: Math.round((Y.width * 121) / 1440),
      toHeight: Y.height,
    },
    grids: { dx: Math.round(Np * e) + Math.round(18 * e) - n.left, dy: a - i.top },
    s03: { dx: Y.width - Math.round(18 * e) - r.right, dy: a - i.top },
    run: Math.max(1, Math.round(Kp())),
  };
}
var Yp = U.parseEase(Bp),
  Xp = U.parseEase(Vp);
function Zp(e, t) {
  if (!Dp()) {
    let { band: t } = Wp,
      n = t.fromWidth + (t.toWidth - t.fromWidth) * Yp(e),
      r = t.fromHeight + (t.toHeight - t.fromHeight) * Xp(e);
    ((Hp.ground.style.width = `${n}px`),
      (Hp.ground.style.height = `${r}px`),
      Bu(n, r).forEach((e, t) => {
        let n = Hp.modules[t].el;
        ((n.style.left = `${e.x}px`),
          (n.style.top = `${e.y}px`),
          (n.style.width = `${e.w}px`),
          (n.style.height = `${e.h}px`));
      }));
  }
  let n = U.utils.clamp(0, 1, e / Lp),
    r = U.utils.clamp(0, 1, (e - Rp) / 0.5),
    i = t * zp * (1 - n);
  (U.set(Up.grids, { x: Wp.grids.dx * r, y: Wp.grids.dy * n + i }),
    U.set(Up.s03, { x: Wp.s03.dx * r, y: Wp.s03.dy * n + i }));
}
function Qp() {
  let e = document.querySelector(`.intro__title`);
  if (!e) return null;
  let [t, n] = e.querySelectorAll(`.intro__word`);
  return (
    (Up = { title: e, grids: t, s03: n }),
    (Hp = Ap.logoParts()),
    Hp.ground
      ? (U.set(Hp.ground, { y: 0, width: Y.width, height: (Y.width * 121) / 1440 }),
        Jp(),
        Js(() => {
          (Jp(), J.refresh());
        }),
        (jp = J.create({
          trigger: document.body,
          start: 0,
          end: () => Wp.run,
          scrub: Ip,
          onUpdate: (e) => Zp(e.progress, e.scroll()),
          invalidateOnRefresh: !0,
        })),
        jp)
      : null
  );
}
function $p() {
  jp && Wp && Zp(jp.progress, jp.scroll());
}
var em = 20,
  tm = 28,
  nm = 293,
  rm = 2430,
  Z = { 1: 110, 2: 440, 3: 770, 4: 1100 },
  im = { 1: 430, 2: 760, 3: 1090, 4: 1420 },
  am = [
    {
      bar: [Z[3], 293, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 403, 320, 192],
      src: `/pictures/image-4196.webp`,
      crop: [331, 221, 10, 28],
      trailer: !0,
    },
    {
      bar: [Z[1], 605, 1310],
      title: Z[3],
      timeRight: im[4],
      image: [Z[3], 715, 650, 432],
      src: `/pictures/image-106.webp`,
      crop: [678, 847, 2, 216],
    },
    {
      bar: [Z[1], 1157, 650],
      title: Z[2],
      timeRight: im[2],
      image: [Z[2], 1267, 320, 601],
      src: `/pictures/image-63.webp`,
      crop: [397, 707, 46, 94],
    },
    {
      bar: [Z[3], 1157, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[3], 1267, 650, 117],
      src: `/pictures/image-110.webp`,
      crop: [674, 337, 15, 170],
    },
    {
      bar: [Z[3], 1394, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 1504, 320, 364],
      src: `/pictures/image-108.webp`,
      crop: [324, 405, 3, 3],
    },
    {
      bar: [Z[1], 1878, 1310],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 1988, 320, 432],
      src: `/pictures/image-104.webp`,
      crop: [335, 419, 7, -13],
    },
  ].map((e, t) => ({ ...e, n: String(t).padStart(2, `0`) })),
  om = { COLUMN: Z, RIGHT: im, BAR_HEIGHT: em, TEXT_TOP: tm },
  sm = Ed.slice(0, 6),
  cm = Ed.slice(6, 12),
  lm = Ed.slice(12, 18),
  um = `/pictures/image-118.webp`,
  dm = `/pictures/image-123.webp`,
  fm = `/pictures/image-122.webp`,
  pm = `/pictures/image-119.webp`,
  mm = `/pictures/image-121.webp`,
  hm = `/pictures/image-114.webp`,
  gm = 0,
  _m = 2377,
  vm = [
    {
      bar: [Z[1], 0, 1310],
      title: Z[3],
      timeRight: im[4],
      image: [Z[3], 110, 650, 432],
      src: um,
      crop: [654, 818, 2, 252],
    },
    {
      bar: [Z[1], 552, 650],
      title: Z[2],
      timeRight: im[2],
      image: [Z[1], 662, 650, 364],
      src: dm,
      crop: [654, 818, 2, 227],
    },
    {
      bar: [Z[3], 552, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 662, 320, 364],
      src: fm,
      crop: [335, 418, 10, 2],
    },
    {
      bar: [Z[1], 1036, 1310],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 1146, 320, 432],
      src: pm,
      crop: [437, 546, 45, 57],
    },
    {
      bar: [Z[1], 1588, 1310],
      title: Z[3],
      timeRight: im[4],
      image: [Z[3], 1698, 650, 432],
      src: mm,
      crop: [656, 722, 3, 236],
    },
    {
      bar: [Z[3], 2140, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[3], 2250, 650, 117],
      src: hm,
      crop: [900, 1125, 125, 235],
    },
  ].map((e, t) => ({ ...e, n: String(t + 6).padStart(2, `0`) })),
  ym = `/pictures/image-666.webp`,
  bm = `/pictures/image-667.webp`,
  xm = `/pictures/image-668.webp`,
  Sm = `/pictures/image-669.webp`,
  Cm = `/pictures/image-670.webp`,
  wm = `/pictures/image-671.webp`,
  Tm = 30,
  Em = 2072,
  Dm = [
    {
      bar: [Z[1], 0, 1310],
      title: Z[3],
      timeRight: im[4],
      image: [Z[3], 110, 650, 432],
      src: ym,
      crop: [658, 526, 4, 47],
    },
    {
      bar: [Z[1], 552, 650],
      title: Z[2],
      timeRight: im[2],
      image: [Z[1], 662, 650, 364],
      src: xm,
      crop: [660, 825, 5, 100],
    },
    {
      bar: [Z[3], 552, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 662, 320, 364],
      src: Cm,
      crop: [328, 410, 4, 23],
    },
    {
      bar: [Z[1], 1036, 1310],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 1146, 320, 432],
      src: bm,
      crop: [342, 454, 2, 11],
    },
    {
      bar: [Z[1], 1588, 650],
      title: Z[2],
      timeRight: im[2],
      image: [Z[2], 1698, 320, 364],
      src: wm,
      crop: [324, 394, 2, 0],
    },
    {
      bar: [Z[3], 1588, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[3], 1698, 650, 364],
      src: Sm,
      crop: [668, 629, 9, 235],
    },
  ].map((e, t) => ({ ...e, n: String(t + 12).padStart(2, `0`) })),
  Om = 0.14,
  km = 0.5,
  Am = 0.6,
  jm = 22,
  Mm = 2.2,
  Nm = `expo.out`,
  Pm = `top 97%`,
  Fm = {
    one: { entries: am, cards: sm, firstBar: nm, lastBar: rm },
    two: { entries: vm, cards: cm, firstBar: gm, lastBar: _m, closes: !1 },
    three: { entries: Dm, cards: lm, firstBar: Tm, lastBar: Em, opens: !1, closes: !0 },
  },
  Im = (e) => Math.round(e * Y.scale);
function Lm(e, t) {
  let n = document.createElement(`section`);
  n.className = `grid-block`;
  let r = t.entries.map((e, r) => {
      let i = document.createElement(`div`);
      i.className = `grid-entry`;
      let a = null;
      (r !== 0 || t.opens !== !1) && ((a = document.createElement(`i`)), (a.className = `grid-entry__bar`));
      let o = document.createElement(`span`);
      ((o.className = `grid-entry__n`), (o.textContent = e.n));
      let s = document.createElement(`div`);
      ((s.className = `grid-entry__title`),
        t.cards[r].title.forEach((e) => {
          let t = document.createElement(`span`);
          ((t.textContent = e), s.appendChild(t));
        }));
      let c = document.createElement(`span`);
      ((c.className = `grid-entry__time`), (c.textContent = t.cards[r].time));
      let l = document.createElement(`div`);
      ((l.className = `grid-entry__frame`),
        e.src && (l.dataset.media = ``),
        e.trailer && (l.dataset.trailer = ``));
      let u = document.createElement(`img`);
      return (
        (u.className = `grid-entry__picture`),
        (u.alt = ``),
        e.src && ((u.src = e.src), (u.loading = r > 1 ? `lazy` : `eager`), l.appendChild(u)),
        i.append(...[a, o, s, c, l].filter(Boolean)),
        n.appendChild(i),
        { row: i, bar: a, n: o, title: s, time: c, frame: l, picture: u, entry: e }
      );
    }),
    i = null;
  return (
    t.closes && ((i = document.createElement(`i`)), (i.className = `grid-entry__bar`), n.appendChild(i)),
    e.appendChild(n),
    { root: n, items: r, closing: i }
  );
}
function Rm({ root: e, items: t, closing: n, firstBar: r, lastBar: i }) {
  ((e.style.height = `${Im(i - r)}px`),
    n &&
      Object.assign(n.style, {
        left: `${Im(Z[1])}px`,
        top: `${Im(i - r)}px`,
        width: `${Im(im[4]) - Im(Z[1])}px`,
        height: `${Im(em)}px`,
      }),
    t.forEach(({ bar: e, n: t, title: n, time: i, frame: a, picture: o, entry: s }) => {
      let [c, l, u] = s.bar,
        [d, f, p, m] = s.image,
        h = (e) => Im(e - r);
      (e &&
        Object.assign(e.style, {
          left: `${Im(c)}px`,
          top: `${h(l)}px`,
          width: `${Im(c + u) - Im(c)}px`,
          height: `${Im(em)}px`,
        }),
        Object.assign(t.style, { left: `${Im(c)}px`, top: `${h(l + tm)}px` }),
        Object.assign(n.style, { left: `${Im(s.title)}px`, top: `${h(l + tm)}px` }),
        Object.assign(i.style, {
          left: `auto`,
          right: `${Y.width - Im(s.timeRight)}px`,
          top: `${h(l + tm)}px`,
        }));
      let g = Im(f + m) - Im(f);
      Object.assign(a.style, {
        left: `${Im(d)}px`,
        top: `${h(f)}px`,
        width: `${Im(d + p) - Im(d)}px`,
        height: `${g}px`,
      });
      let _ = Math.round(g * Om * km),
        v,
        y;
      if (s.crop) {
        let [e, t, n, r] = s.crop,
          i = m + 20;
        if (t < i) {
          let a = i / t,
            o = (n + p / 2) / e;
          ((e *= a), (t *= a), (n = o * e - p / 2), (r = (t - m) / 2));
        }
        let a = Im(d - n) - Im(d),
          c = Im(d - n + e) - Im(d - n),
          l = Im(f - r) - Im(f),
          u = Im(f - r + t) - Im(f - r);
        ((u < g || l > 0) && ((l = 0), (u = Math.max(u, g))),
          l + u < g && (u = g - l),
          Object.assign(o.style, { left: `${a}px`, width: `${c}px`, top: `${l}px`, height: `${u}px` }),
          (v = Math.min(_, -l)),
          (y = Math.min(_, l + u - g)));
      } else {
        let e = Math.round(g * Om);
        (Object.assign(o.style, { left: `0px`, width: `100%`, height: `${g + e * 2}px`, top: `${-e}px` }),
          (v = _),
          (y = _));
      }
      ((o.dataset.up = v), (o.dataset.down = y));
    }));
}
function zm(e, t) {
  let { root: n, items: r, closing: i } = Lm(e, t),
    a = { ...t, root: n, items: r, closing: i };
  return (
    Rm(a),
    Js(() => {
      (Rm(a), J.refresh());
    }),
    r.forEach(({ frame: e, picture: t }) => {
      let n = { at: jm },
        r = () => {
          ((e.style.clipPath = `inset(${n.at}% ${n.at}% ${n.at}% ${n.at}%)`), (e.dataset.open = n.at));
        };
      (r(),
        U.to(n, {
          at: 0,
          duration: Mm,
          ease: Nm,
          onUpdate: r,
          scrollTrigger: { trigger: e, start: Pm, once: !0 },
        }));
      let i = Number(t.dataset.up),
        a = Number(t.dataset.down);
      i + a < 1 ||
        U.fromTo(
          t,
          { y: i },
          {
            y: -a,
            ease: `none`,
            scrollTrigger: { trigger: e, start: `top bottom`, end: `bottom top`, scrub: Am },
          },
        );
    }),
    { root: n, items: r }
  );
}
function Bm(e) {
  return zm(e, Fm.one);
}
function Vm(e) {
  return zm(e, Fm.two);
}
function Hm(e) {
  return zm(e, Fm.three);
}
var Um = null;
function Wm() {
  let e = [1, 2, 3, 4].flatMap((e) => [
    [om.COLUMN[e], 0],
    [om.RIGHT[e], -1],
  ]);
  [...Um.children].forEach((t, n) => {
    let [r, i] = e[n];
    t.style.left = `${Math.round(r * Y.scale) + i}px`;
  });
}
function Gm(e, { from: t, until: n }) {
  ((Um = document.createElement(`div`)), (Um.className = `grid-lines`));
  for (let e = 0; e < 8; e++) Um.appendChild(document.createElement(`i`));
  (e.prepend(Um),
    Wm(),
    Js(() => {
      (Wm(), J.refresh());
    }));
  let r = (e) => Um.classList.toggle(`is-on`, e.scroll() >= e.start);
  return (
    J.create({ trigger: t, start: `top top`, end: `max`, onToggle: r, onUpdate: r, onRefresh: r }),
    U.to(Um, {
      opacity: 0,
      ease: `none`,
      scrollTrigger: { trigger: n, start: `bottom bottom`, end: `bottom top`, scrub: !0 },
    }),
    Um
  );
}
var Km = 20,
  qm = 320,
  Jm = 10,
  Ym = 20,
  Xm = 10,
  Zm = 90,
  Qm = 90,
  $m = 12,
  eh = 0.3,
  th = [`Set Up Columns`, `Choose Gutter`, `Add Margin`],
  nh = [
    [`4-Column`, `Grid`],
    [`10 px`, `Gutter`],
    [`20 px`, `Margin`],
  ],
  rh = 1.6,
  ih = 1.6,
  ah = 1.15,
  oh = 4.35,
  sh = { one: [0, rh / oh], two: [rh / oh, 3.2 / oh], three: [3.2 / oh, 1] },
  ch = { window: [0, 0.12], stagger: 0, grow: [0.06, 1], growStagger: 0.07 },
  lh = [0.16, 0.61],
  uh = 0.05,
  dh = [0.43, 0.7],
  fh = [0.49, 0.85],
  ph = 0.05,
  mh = [0, 0.26],
  hh = [0.62, 0.88],
  gh = 0.06,
  _h = [0.06, 0.26],
  vh = [0.24, 0.54],
  yh = [0.06, 0.26],
  bh = [0.24, 0.54],
  xh = 20,
  Sh = `power1.inOut`,
  Ch = `power2.inOut`,
  wh = `power2.inOut`,
  Th = `power3.out`,
  Eh = `power2.in`,
  Dh = `power2.inOut`,
  Oh = [0.2, 0.55],
  kh = 7,
  Ah = 0.5,
  jh = 10,
  Mh = 0.3,
  Nh = 0.7,
  Ph = `power2.inOut`,
  Q = null,
  Fh = (e) => Math.round(e * Y.scale),
  Ih = null;
function Lh() {
  if (!Ih) {
    let e = getComputedStyle(document.documentElement);
    Ih = {
      ink: e.getPropertyValue(`--color-ink`).trim() || `#000000`,
      ground: e.getPropertyValue(`--color-ground`).trim() || `#dedfd9`,
    };
  }
  return Ih;
}
var Rh = (e, t) => U.utils.clamp(0, 1, (t - e[0]) / (e[1] - e[0]));
function zh(e) {
  let t = document.createElement(`section`);
  t.className = `story`;
  let n = document.createElement(`div`);
  n.className = `story__stage`;
  let r = Array.from({ length: 4 }, () => {
      let e = document.createElement(`i`);
      e.className = `story__col`;
      let t = document.createElement(`i`);
      return ((t.className = `story__fill`), e.appendChild(t), n.appendChild(e), { col: e, fill: t });
    }),
    i = (e) => {
      let t = document.createElement(`i`);
      return ((t.className = `story__band story__band--${e}`), n.appendChild(t), t);
    },
    a = Array.from({ length: 3 }, () => i(`gutter`)),
    o = Array.from({ length: 2 }, () => i(`margin`)),
    s = (e) => {
      let t = document.createElement(`span`);
      t.className = `story__num`;
      let r = document.createElement(`i`);
      return ((r.textContent = e), t.appendChild(r), n.appendChild(t), { mask: t, inner: r });
    },
    c = [0, 1, 2, 3].map((e) => s(String(e + 1).padStart(2, `0`))),
    l = [0, 1, 2].map(() => s(String(Jm))),
    u = [0, 1].map(() => {
      let e = s(String(xh));
      return (e.mask.classList.add(`story__num--edge`), e);
    }),
    d = document.createElement(`div`);
  d.className = `story__steps`;
  let f = document.createElement(`i`);
  ((f.className = `story__dot`), d.appendChild(f));
  let p = th.map((e) => {
    let t = document.createElement(`span`);
    t.className = `story__step`;
    let n = document.createElement(`i`);
    return ((n.textContent = e), t.appendChild(n), d.appendChild(t), { line: t, inner: n });
  });
  n.appendChild(d);
  let m = (e, t) => {
      let r = document.createElement(`h2`);
      r.className = `story__caption story__caption--${t}`;
      let i = [...e].map((e) => {
        let t = document.createElement(`span`);
        t.className = `story__mask`;
        let n = document.createElement(`i`);
        return ((n.textContent = e === ` ` ? `\xA0` : e), t.appendChild(n), r.appendChild(t), n);
      });
      return (n.appendChild(r), { el: r, letters: i });
    },
    h = nh.map(([e, t]) => {
      let n = m(e, `left`),
        r = m(t, `right`);
      return { left: n, right: r, letters: [...n.letters, ...r.letters] };
    });
  (t.appendChild(n),
    e.appendChild(t),
    (Q = {
      section: t,
      stage: n,
      columns: r,
      gutters: a,
      margins: o,
      numbers: c,
      gutterNumbers: l,
      marginNumbers: u,
      steps: d,
      dot: f,
      stepLines: p,
      captions: h,
    }));
}
function Bh() {
  let e = (e) => Math.round(e * Y.scale),
    t = [0, 1, 2, 3].map((t) => e(110 + t * 330)),
    n = [0, 1, 2, 3].map((t) => e(110 + t * 330 + qm)),
    r = 1310;
  return {
    left: t,
    right: n,
    frameLeft: e(Zm),
    frameRight: e(1440),
    together: [0, 1, 2, 3].map((t) => e(110 + (t * r) / 4)),
    togetherEnd: [0, 1, 2, 3].map((t) => e(110 + ((t + 1) * r) / 4)),
  };
}
function Vh() {
  let e = Bh(),
    t = Y.height;
  ((Q.section.style.height = `${Math.round(t * 5.35)}px`), (Q.stage.style.height = `${t}px`));
  let n = Fh($m) * 1.2,
    r = Math.ceil(n);
  ((Q.lineBox = r),
    (Q.pitch = n),
    [...Q.numbers, ...Q.gutterNumbers, ...Q.marginNumbers].forEach(({ mask: e }) => {
      ((e.style.top = `${Math.round(t / 2)}px`), (e.style.height = `${r}px`));
    }),
    Object.assign(Q.steps.style, { left: `${e.left[2]}px`, top: `${Fh(Ym)}px` }),
    Object.assign(Q.dot.style, { width: `${Fh(kh)}px`, height: `${Fh(kh)}px` }),
    Q.stage.style.setProperty(`--caption-size`, `${Fh(Qm)}px`),
    Q.stage.style.setProperty(`--small-size`, `${Fh($m)}px`),
    Q.stage.style.setProperty(`--edge`, `${Fh(18)}px`),
    Q.stage.style.setProperty(`--logo-edge`, `${Fh(Zm) + Fh(18)}px`));
  let i = Math.ceil(Fh(Qm) * 1.2);
  Q.stage.querySelectorAll(`.story__mask`).forEach((e) => {
    e.style.height = `${i}px`;
  });
  let a = Q.stage.querySelector(`.story__mask i`);
  if (a) {
    let e = (Vh.canvas ??= document.createElement(`canvas`).getContext(`2d`));
    e.font = getComputedStyle(a).font;
    let t = e.measureText(`GRIDCOLUMN`),
      n =
        (i - (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent)) / 2 +
        t.fontBoundingBoxAscent +
        t.actualBoundingBoxDescent,
      o = Math.round(Fh(Xm) - (i - n));
    Q.captions.forEach(({ left: e, right: t }) => {
      ((e.el.style.bottom = `${o}px`), (t.el.style.bottom = `${o}px`));
    });
    let s = (Vh.canvasSmall ??= document.createElement(`canvas`).getContext(`2d`));
    s.font = getComputedStyle(Q.stepLines[0].inner).font;
    let c = s.measureText(`Set Up Columns`),
      l =
        (r - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 +
        c.fontBoundingBoxAscent -
        c.actualBoundingBoxAscent;
    Q.steps.style.top = `${Math.round(Fh(Xm) - l)}px`;
    let u = (r - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 + c.fontBoundingBoxAscent,
      d = s.measureText(`H`).actualBoundingBoxAscent;
    Q.dot.style.top = `${u - d / 2 - Fh(kh) / 2 + Ah}px`;
  }
}
function Hh(e, t, n) {
  let r = Bh(),
    i = Fh(Km),
    a = Math.max(0, Q.stage.getBoundingClientRect().top),
    o = Y.height - a;
  r.left.forEach((a, s) => {
    let c = Math.round(i + (o - i) * t[s]),
      l = e[s],
      u = Math.round(r.together[s] + (r.left[s] - r.together[s]) * l),
      d = Math.round(r.togetherEnd[s] + (r.right[s] - r.togetherEnd[s]) * l),
      { col: f, fill: p } = Q.columns[s];
    ((p.style.background = n),
      (f.style.left = `${u}px`),
      (f.style.width = `${d - u}px`),
      (f.style.top = `0px`),
      (f.style.height = `${c}px`));
  });
}
function Uh(e) {
  let t = e.scroll(),
    n = t >= e.start && t < e.end,
    r = t >= e.end;
  (Q.stage.classList.toggle(`is-held`, n), Q.stage.classList.toggle(`is-done`, r));
}
function Wh(e) {
  let t = ch.window[1] - ch.window[0] - 3 * ch.stagger,
    n = Q.columns.map((n, r) => {
      let i = ch.window[0] + r * ch.stagger;
      return U.parseEase(Sh)(U.utils.clamp(0, 1, (e - i) / t));
    }),
    r = ch.growStagger ?? 0,
    i = Q.columns.map((t, n) => U.parseEase(Ch)(Rh([ch.grow[0] + n * r, ch.grow[1]], e))),
    { ink: a, ground: o } = Lh();
  Hh(n, i, U.utils.interpolate(a, o, U.parseEase(`power1.inOut`)(Rh(Oh, e))));
}
var Gh = { at: 0 },
  Kh = 0;
function qh() {
  let e = Gh.at;
  (Q.stepLines.forEach(({ line: t, inner: n }, r) => {
    let i = U.utils.clamp(0, 1, 1 - Math.abs(r - e));
    ((t.style.opacity = `${eh + 0.7 * i}`), U.set(n, { x: Fh(jh) * i }));
  }),
    U.set(Q.dot, { y: e * Q.pitch }));
}
function Jh(e) {
  Kh !== e &&
    ((Kh = e), U.to(Gh, { at: e, duration: Nh, ease: Ph, overwrite: !0, onUpdate: qh, onComplete: qh }));
}
function Yh(e, t, n) {
  let r = (e, t) => U.utils.clamp(0, 1, (e - t) / (1 - t));
  e.forEach((i, a) => {
    let o = (a * ph) / (e.length * ph + 1),
      s = U.parseEase(Th)(r(t, o)),
      c = U.parseEase(Eh)(r(n, o));
    U.set(i, { yPercent: (1 - s) * 100 - c * 100 });
  });
}
function Xh(e) {
  let t = Bh(),
    n = Y.height,
    r = Rh(sh.one, e),
    i = Rh(sh.two, e),
    a = Rh(sh.three, e) * (ah / ih);
  Hh([1, 1, 1, 1], [1, 1, 1, 1], Lh().ground);
  let o = Q.columns.map(({ fill: e }, t) => {
    let n = U.utils.clamp(0, 1, (r - (lh[0] + t * uh)) / (lh[1] - lh[0] - 3 * uh)),
      i = U.parseEase(wh)(n);
    return ((e.style.clipPath = `inset(0 0 0 ${i * 100}%)`), i);
  });
  Q.steps.style.opacity = `${U.parseEase(Th)(Rh(dh, r))}`;
  let s = (e, t, r, i = !0) => {
    e.forEach((e, a) => {
      let o = a * gh,
        s = U.parseEase(Dh)(Rh([mh[0] + o, mh[1]], t)),
        c = i ? U.parseEase(Dh)(Rh([hh[0] + o, hh[1]], t)) : 0,
        l = Math.round(n * c),
        u = Math.round(n * s),
        [d, f] = r(a);
      ((e.style.left = `${d}px`),
        (e.style.width = `${f - d}px`),
        (e.style.top = `${l}px`),
        (e.style.height = `${Math.max(0, u - l)}px`));
    });
  };
  (s(Q.gutters, i, (e) => [t.right[e], t.left[e + 1]]),
    s(Q.margins, a, (e) => (e === 0 ? [t.frameLeft, t.left[0]] : [t.right[3], t.frameRight]), !1));
  let c = Rh(yh, i);
  Q.numbers.forEach(({ mask: e, inner: n }, r) => {
    ((e.style.left = `${Math.round((t.left[r] + t.right[r]) / 2)}px`),
      (e.style.opacity = `${eh * o[r]}`),
      U.set(n, { yPercent: -U.parseEase(Eh)(c) * 100 }));
  });
  let l = U.parseEase(Th)(Rh(bh, i)),
    u = U.parseEase(Eh)(Rh(yh, a));
  Q.gutterNumbers.forEach(({ mask: e, inner: n }, r) => {
    ((e.style.left = `${Math.round((t.right[r] + t.left[r + 1]) / 2)}px`),
      (e.style.opacity = `${eh}`),
      U.set(n, { yPercent: (1 - l) * 100 - u * 100 }));
  });
  let d = U.parseEase(Th)(Rh(bh, a));
  (Q.marginNumbers.forEach(({ mask: e, inner: n }, r) => {
    (r === 0
      ? ((e.style.left = `auto`), (e.style.right = `${Y.width - (t.left[0] + 1)}px`))
      : (e.style.left = `${t.right[3] - 1}px`),
      (e.style.opacity = `${eh}`),
      U.set(n, { yPercent: (1 - d) * 100 }));
  }),
    Jh(a >= Mh ? 2 : +(i >= Mh)),
    Yh(Q.captions[0].letters, Rh(fh, r), Rh(_h, i)),
    Yh(Q.captions[1].letters, Rh(vh, i), Rh(_h, a)),
    Yh(Q.captions[2].letters, Rh(vh, a), 0));
}
function Zh(e) {
  (zh(e),
    Vh(),
    Xh(0),
    Wh(0),
    qh(),
    Js(() => {
      (Vh(), J.refresh());
    }));
  let t = J.create({
      trigger: Q.section,
      start: () => `top 80%`,
      end: `top top`,
      scrub: !0,
      invalidateOnRefresh: !0,
      onUpdate: (e) => Wh(e.progress),
    }),
    n = J.create({
      trigger: Q.section,
      start: `top top`,
      end: () => `+=${Math.round(Y.height * oh)}`,
      scrub: 0.6,
      invalidateOnRefresh: !0,
      onToggle: Uh,
      onRefresh: Uh,
      onUpdate: (e) => {
        (Uh(e), Xh(e.progress));
      },
    });
  return (J.addEventListener(`scrollEnd`, () => Uh(n)), { opening: t, telling: n });
}
var Qh = 765,
  $h = 20,
  eg = `GRIDS`,
  tg = `ARE`,
  ng = `JUST`,
  rg = `TOOLS`,
  ig = `POWERFUL`,
  ag = 1,
  og = 100,
  sg = 30,
  cg = 80,
  lg = 80,
  ug = 659,
  dg = 21,
  fg = 14,
  pg = 266,
  mg = [
    { x: 0, rule: 1, say: `...but` },
    { x: 297, rule: 10, say: `these tools` },
    { right: 0, rule: 19, say: `are...` },
  ],
  hg = 2,
  gg = 326,
  _g = 378,
  vg = -0.06,
  yg = 266,
  bg = 10,
  xg = 10,
  Sg = 40,
  Cg = 40,
  wg = 1,
  Tg = 1.15,
  Eg = 7.95,
  Dg = { one: [0, Tg / Eg], two: [(Tg / Eg) * 0.65, 2.95 / Eg] },
  Og = [0.516, 1],
  kg = 0.1,
  Ag = 0.16,
  jg = `none`,
  Mg = [0, 0.243],
  Ng = `power1.inOut`,
  Pg = [0, 0.65],
  Fg = `sine.inOut`,
  Ig = 0.19,
  Lg = 0.43,
  Rg = 0.06,
  zg = 110,
  Bg = 1470,
  Vg = 0.42,
  Hg = 640,
  Ug = 1350,
  Wg = [85, 92, 88],
  Gg = 0.07,
  Kg = 30,
  qg = 900,
  Jg = 140,
  Yg = 0.3,
  Xg = 0.04,
  Zg = [
    { vx: -140, vy: 560, spin: -40, at: 3.2 },
    { vx: -90, vy: 640, spin: 34, at: 2.2 },
    { vx: -40, vy: 700, spin: -28, at: 1.2 },
    { vx: 60, vy: 780, spin: 38, at: 0 },
    { vx: 120, vy: 860, spin: -46, at: 0 },
  ],
  Qg = 30,
  $g = 200,
  e_ = 0.06,
  t_ = 0.05,
  n_ = 90,
  r_ = 180,
  i_ = 0.06,
  a_ = 0.12,
  o_ = 0.8,
  s_ = 430,
  c_ = 520,
  l_ = 80,
  u_ = 1,
  d_ = 1440,
  f_ = 1.6,
  p_ = [
    { vx: -760, vy: 200, spin: -95, at: 2 },
    { vx: -900, vy: -1250, spin: -58, at: 1 },
    { vx: -80, vy: 240, spin: 36, at: 0 },
    { vx: 930, vy: -1200, spin: 72, at: 1 },
    { vx: 810, vy: 160, spin: 120, at: 2 },
  ],
  m_ = (e) => Math.round(e * Y.scale),
  h_ = (e, t) => U.utils.clamp(0, 1, (t - e[0]) / (e[1] - e[0])),
  g_ = (e, t) => U.parseEase(e)(t),
  __ = (e, t, n) => e + (t - e) * n,
  $ = null;
function v_(e) {
  let t = document.createElement(`section`);
  t.className = `interlude`;
  let n = document.createElement(`div`);
  n.className = `interlude__stage`;
  let r = (e, t) => {
      let n = document.createElement(`div`);
      return (
        (n.className = t),
        {
          root: n,
          letters: [...e].map((e) => {
            let t = document.createElement(`span`);
            t.className = `interlude__letter`;
            let r = document.createElement(`i`);
            return ((r.textContent = e), t.appendChild(r), n.appendChild(t), { glyph: e, flight: t, ink: r });
          }),
        }
      );
    },
    i = r(eg, `interlude__word`),
    a = r(tg, `interlude__word interlude__word--are`),
    o = r(ng, `interlude__word interlude__word--are`),
    s = r(rg, `interlude__word interlude__word--are`),
    c = r(ig, `interlude__word interlude__word--are`),
    l = document.createElement(`i`);
  l.className = `interlude__rule`;
  let u = document.createElement(`div`);
  u.className = `interlude__band`;
  for (let e = 0; e < dg; e++) u.appendChild(document.createElement(`i`));
  mg.forEach(({ say: e }) => {
    let t = document.createElement(`span`);
    ((t.textContent = e), u.appendChild(t));
  });
  let d = i.root,
    f = i.letters,
    p = document.createElement(`i`);
  ((p.className = `interlude__block`),
    n.append(d, a.root, o.root, s.root, c.root, l, u, p),
    t.appendChild(n),
    e.appendChild(t),
    ($ = {
      section: t,
      stage: n,
      word: d,
      letters: f,
      block: p,
      rule: l,
      are: a.root,
      areLetters: a.letters,
      just: o.root,
      justLetters: o.letters,
      tools: s.root,
      toolsLetters: s.letters,
      power: c.root,
      powerLetters: c.letters,
      band: u,
    }));
}
function y_(e, t, n) {
  let r = (y_.ctx ??= document.createElement(`canvas`).getContext(`2d`));
  r.font = getComputedStyle(e[0].ink).font;
  let i = 0,
    a = e.map(({ glyph: e }) => {
      let t = i;
      return ((i += r.measureText(e).width + n), t);
    }),
    o = e.map(({ glyph: e }, t) => a[t] - r.measureText(e).actualBoundingBoxLeft),
    s = r.measureText(e[0].glyph),
    c = r.measureText(e[e.length - 1].glyph),
    l = a[0] - s.actualBoundingBoxLeft,
    u = a[a.length - 1] + c.actualBoundingBoxRight,
    d = r.measureText(`H`);
  return {
    pens: a,
    inks: o,
    inkLeft: l,
    inkRight: u,
    baseline: (t - (d.fontBoundingBoxAscent + d.fontBoundingBoxDescent)) / 2 + d.fontBoundingBoxAscent,
  };
}
var b_ = (e) => Math.round((Qh + e) * Y.scale) - Math.round((Qh - e) * Y.scale);
function x_() {
  let e = Y.height,
    t = _g * Y.scale,
    n = m_(xg);
  (($.stage.style.height = `${e}px`), $.stage.style.setProperty(`--size`, `${t}px`));
  let r = m_(306),
    i = m_(Cg);
  (Object.assign($.word.style, { top: `${e - r}px`, height: `${r + i}px` }), ($.box = r + i));
  let { pens: a, inkLeft: o, inkRight: s, baseline: c } = y_($.letters, t, vg * t),
    l = Math.round(Qh * Y.scale - (o + s) / 2),
    u = Math.round(r - n - c);
  $.letters.forEach(({ flight: e }, t) => {
    Object.assign(e.style, { left: `${Math.round(l + a[t])}px`, top: `${u}px` });
  });
  let d = y_($.areLetters, t, vg * t);
  (Object.assign($.are.style, { top: `${e - r}px`, height: `${r}px` }),
    ($.areInk = d.inks.map((e) => (e - d.inkLeft) / Y.scale)),
    $.areLetters.forEach(({ flight: e }, t) => {
      Object.assign(e.style, {
        left: `${Math.round(Bg * Y.scale - d.inkLeft + d.pens[t])}px`,
        top: `${u}px`,
      });
    }));
  let f = (d.inkRight - d.inkLeft) / Y.scale;
  $.ruleAt = f + og;
  let p = $.ruleAt + yg + sg,
    m = (n, i, a) => {
      let o = y_(n, t, vg * t);
      return (
        Object.assign(i.style, { top: `${e - r}px`, height: `${r}px` }),
        n.forEach(({ flight: e }, t) => {
          Object.assign(e.style, {
            left: `${Math.round((Bg + a) * Y.scale - o.inkLeft + o.pens[t])}px`,
            top: `${u}px`,
          });
        }),
        { wide: (o.inkRight - o.inkLeft) / Y.scale, inks: o.inks.map((e) => (e - o.inkLeft) / Y.scale) }
      );
    },
    h = p + m($.justLetters, $.just, p).wide + cg,
    g = h + m($.toolsLetters, $.tools, h).wide + lg,
    _ = Math.round((Bg + g) * Y.scale);
  (Object.assign($.band.style, {
    left: `${_}px`,
    top: `${e - n - m_(pg)}px`,
    width: `${Math.round((Bg + g + ug) * Y.scale) - _}px`,
    height: `${m_(280)}px`,
  }),
    $.band.querySelectorAll(`i`).forEach((e, t) => {
      e.style.top = `${m_(t * fg)}px`;
    }));
  let v = $.band.querySelectorAll(`span`);
  if (v.length) {
    let e = (y_.ctx ??= document.createElement(`canvas`).getContext(`2d`)),
      t = getComputedStyle(v[0]);
    e.font = t.font;
    let n = e.measureText(`H`),
      r =
        (parseFloat(t.lineHeight) - (n.fontBoundingBoxAscent + n.fontBoundingBoxDescent)) / 2 +
        n.fontBoundingBoxAscent;
    v.forEach((e, t) => {
      let { x: n, right: i, rule: a } = mg[t];
      Object.assign(e.style, {
        left: i === void 0 ? `${m_(n)}px` : `auto`,
        right: i === void 0 ? `auto` : `${m_(i)}px`,
        top: `${Math.round(m_(a * fg - hg) - r)}px`,
      });
    });
  }
  (($.powerAt = g + ug + gg),
    ($.powerInk = m($.powerLetters, $.power, $.powerAt).inks),
    ($.landAt = g - Kg - yg),
    ($.restAt = g + ug + Kg),
    ($.bandTop = m_(pg)));
  let y = Math.round((Bg + $.ruleAt) * Y.scale);
  (($.ruleFoot = e - n),
    Object.assign($.rule.style, {
      left: `${y}px`,
      width: `${Math.round((Bg + $.ruleAt + yg) * Y.scale) - y}px`,
    }));
  let b = b_(yg / 2);
  (($.side = b),
    ($.line = m_($h)),
    ($.floor = e - n),
    ($.capTop = $.floor - b),
    ($.pin = Math.max(n, Math.min(m_(bg), $.capTop - m_(Sg) - b))),
    ($.waitBottom = $.pin + b),
    ($.section.style.height = `${Math.round(e * 8.95) - $.pin}px`),
    ($.catchFrom = e * wg),
    ($.contact = Pg[1]));
  let x = $.floor - $.waitBottom;
  for (let e = 0; e <= 400; e++) {
    let t = __(Pg[0], Pg[1], e / 400);
    if ($.waitBottom + x * g_(Fg, h_(Pg, t)) >= $.capTop) {
      $.contact = t;
      break;
    }
  }
  (($.throwSpan = U.utils.clamp(Ig, Lg, 1 - $.contact - 2 * Rg)),
    ($.spellTo = Math.max(0.16, $.contact - kg)),
    ($.blockLanded = Qh - yg / 2),
    ($.pickUp = 928),
    ($.wallRight = 376),
    ($.areSpan = Bg - (zg - $.ruleAt)),
    ($.landTwo = (Bg + $.landAt - qg) / $.areSpan));
  let S = $.floor + m_(Jg),
    C = m_(yg);
  (($.riseTwo = (Bg + $.landAt - $g) / $.areSpan), ($.stopTwo = (Bg + $.restAt - zg) / $.areSpan));
  let w = 1044,
    T = $.powerInk[$.powerInk.length - 1] - $.powerInk[0];
  (($.growTwo = Math.max($.stopTwo + i_, (Bg + $.powerAt + $.powerInk[0] - zg - yg) / $.areSpan)),
    ($.pushFor = Math.max(0.2, (T - o_ * w) / ($.areSpan * o_))),
    ($.powerHit = $.powerInk.map(
      (e) => (Bg + $.powerAt + e - zg - yg + (w * $.growTwo) / $.pushFor) / (w / $.pushFor + $.areSpan),
    )),
    ($.dropTwo = (Bg + $.restAt - 400) / $.areSpan),
    ($.touchTwo = $.landTwo));
  for (let e = 500; e >= 250; e--) {
    let t = e / 500;
    if (S * Math.sin(t * Math.PI) >= C + m_(Qg)) {
      $.touchTwo = 1 + t * ($.landTwo - 1);
      break;
    }
  }
  $.areStruck = $.areInk.map((e) => (Bg - ($.wallRight - e)) / $.areSpan);
  let E = (1 - Og[0]) * ($.catchFrom - $.pin),
    D = $.spellTo * e * Tg;
  $.spellLead = E / Math.max(1, E + D);
}
function S_(e) {
  let t = Ag,
    n = 1 - t * ($.letters.length - 1);
  ($.letters.forEach(({ ink: r }, i) => {
    let a = g_(jg, U.utils.clamp(0, 1, (e - i * t) / n));
    r.style.transform = `translateY(${(1 - a) * $.box}px)`;
  }),
    $.word.classList.toggle(`is-open`, e >= 1));
}
function C_(e, t, n, r = 0, i = 0, a = 0, o = 0) {
  let s = Math.round((Qh - e) * Y.scale),
    c = Math.round((Qh + e) * Y.scale);
  (Object.assign($.block.style, {
    left: `${s}px`,
    top: `${Math.round(n)}px`,
    width: `${c - s}px`,
    height: `${Math.round(t)}px`,
  }),
    ($.block.style.transform = `translate(${m_(i) + a}px, ${r}px) rotate(${o.toFixed(2)}deg)`));
}
function w_(e) {
  let t = __($.catchFrom, $.pin, e),
    n = $.stage.classList.contains(`is-held`) ? 0 : t;
  (C_(655, $.line, t - n),
    ($.word.style.transform = `translateY(${-n}px)`),
    S_($.spellLead * h_(Og, e)),
    $.letters.forEach(({ flight: e }) => {
      e.style.transform = `translate(0px, 0px) rotate(0deg)`;
    }),
    E_(0, Bg, 0));
}
function T_(e) {
  let t = h_(Dg.one, e),
    n = Math.max(0, (e - Dg.two[0]) / (Dg.two[1] - Dg.two[0])),
    r = g_(Ng, h_(Mg, t)),
    i = g_(Fg, h_(Pg, t)),
    a = $.stage.classList,
    o = a.contains(`is-held`) || a.contains(`is-done`) ? 0 : $.pin,
    s = Bg - $.areSpan * n,
    c = Math.sin(U.utils.clamp(0, 1, (n - 1) / Gg) * Math.PI),
    l = U.utils.clamp(0, 1, (n - 1) / ($.landTwo - 1)),
    u = Math.max(zg, Math.min($.blockLanded, $.blockLanded - ($.pickUp - s))),
    d = h_([$.riseTwo, $.riseTwo + e_], n),
    f = h_([$.dropTwo, $.dropTwo + t_], n),
    p =
      n <= 1
        ? u
        : n < $.landTwo
          ? __(zg, qg, l)
          : n < $.riseTwo
            ? s + $.landAt
            : n < $.dropTwo
              ? __($g, 400, h_([$.riseTwo, $.dropTwo], n))
              : Math.max(zg, s + $.restAt),
    m = $.bandTop * (d - f);
  h_([$.stopTwo, $.stopTwo + i_], n);
  let h = h_([$.growTwo, $.growTwo + $.pushFor], n),
    g = h_([$.growTwo + $.pushFor, $.growTwo + $.pushFor + a_], n),
    _ = __(yg, 1310, h),
    v = __($.side, $.line, g),
    y = p + _,
    b = ($.floor + m_(Jg)) * Math.sin(l * Math.PI),
    x = n >= $.stopTwo,
    S = x ? v : __($.line, $.side, r);
  (C_(
    x ? _ / 2 : __(655, yg / 2, r),
    S,
    $.pin - o,
    x ? $.floor - $.pin - S : ($.floor - $.waitBottom) * i - b - m,
    x ? p + _ / 2 - Qh : p - $.blockLanded,
    0,
    r_ * l + n_ * (d + f),
  ),
    $.powerLetters.forEach(({ flight: e }, t) => {
      let r = s + $.powerAt + $.powerInk[t],
        i = Math.max(0, (y - r) / s_),
        a = i > 0 ? $.areSpan * (n - $.powerHit[t]) : 0;
      e.style.transform = `translate(${((a + c_ * i) * Y.scale).toFixed(2)}px, ${(-1150 * i * Y.scale).toFixed(2)}px) rotate(${(l_ * i).toFixed(2)}deg)`;
    }),
    $.toolsLetters.forEach(({ flight: e }, t) => {
      let r = Zg[t] ?? Zg[Zg.length - 1],
        i = $.touchTwo + r.at * Xg,
        a = Math.max(0, (n - i) / Yg),
        o = r.vx * (1 - (1 - Math.min(1, a)) ** f_),
        s = r.vy * a + d_ * a * a * 0.5;
      e.style.transform = `translate(${(o * Y.scale).toFixed(2)}px, ${(s * Y.scale).toFixed(2)}px) rotate(${(r.spin * a).toFixed(2)}deg)`;
    }),
    ($.word.style.transform = `translateY(${-o}px)`),
    S_($.spellLead + (1 - $.spellLead) * h_([0, $.spellTo], t)),
    $.letters.forEach(({ flight: e }, n) => {
      let r = p_[n] ?? p_[p_.length - 1],
        i = $.contact + r.at * Rg,
        a = h_([i, i + $.throwSpan], t),
        o = r.vx * (1 - (1 - a) ** f_),
        s = r.vy * a + d_ * a * a * 0.5,
        c = (o * Y.scale).toFixed(2),
        l = (s * Y.scale).toFixed(2);
      e.style.transform = `translate(${c}px, ${l}px) rotate(${(r.spin * a).toFixed(2)}deg)`;
    }),
    E_(n, s, c));
}
function E_(e, t, n = 0) {
  $.areLetters.forEach(({ flight: n }, r) => {
    let i = Math.max(0, (e - $.areStruck[r]) / Vg),
      a = i > 0 ? Bg - $.areSpan * $.areStruck[r] : t,
      o = Hg * i,
      s = Ug * i,
      c = (a - Bg + o) * Y.scale,
      l = -s * Y.scale;
    n.style.transform = `translate(${c.toFixed(2)}px, ${l.toFixed(2)}px) rotate(${(Wg[r] * i ** u_).toFixed(2)}deg)`;
  });
  let r = `translateX(${((t - Bg) * Y.scale).toFixed(2)}px)`,
    i = Math.max(1, Math.round((ag + 25 * n) * Y.scale));
  (($.rule.style.height = `${i}px`),
    ($.rule.style.top = `${$.ruleFoot - i}px`),
    ($.rule.style.transform = r),
    ($.just.style.transform = r),
    ($.tools.style.transform = r),
    ($.band.style.transform = r),
    ($.power.style.transform = r));
}
function D_(e) {
  let t = e.scroll(),
    n = t >= e.start && t < e.end,
    r = t >= e.end;
  ($.stage.classList.toggle(`is-held`, n),
    $.stage.classList.toggle(`is-done`, r),
    (n || r) && T_(e.progress));
}
function O_(e) {
  (v_(e),
    x_(),
    w_(0),
    Js(() => {
      (x_(), w_(0), J.refresh());
    }));
  let t = J.create({
      trigger: $.section,
      start: () => `top 100%`,
      end: () => `top ${$.pin}px`,
      scrub: !0,
      invalidateOnRefresh: !0,
      onUpdate: (e) => w_(e.progress),
    }),
    n = J.create({
      trigger: $.section,
      start: () => `top ${$.pin}px`,
      end: () => `+=${Math.round(Y.height * Eg)}`,
      scrub: !0,
      invalidateOnRefresh: !0,
      onToggle: D_,
      onRefresh: D_,
      onUpdate: D_,
    });
  return (J.addEventListener(`scrollEnd`, () => D_(n)), { root: $.section, catching: t, holding: n });
}
var k_ = 1200,
  A_ = `(hover: none) and (pointer: coarse)`,
  j_ = 1.6,
  M_ = 1.4,
  N_ = [
    { x: 0.02, y: 0.02 },
    { x: 0.98, y: 0.02 },
    { x: 0.98, y: 0.98 },
    { x: 0.02, y: 0.98 },
  ],
  P_ = 0.7,
  F_ = [
    `Sorry, this experience is designed for desktop.`,
    { turn: !0 },
    `Meanwhile visit `,
    { word: `DES`, href: `https://des.obys.agency/grids/` },
    ` and `,
    { word: `Obys`, href: `https://obys.agency/` },
    `.`,
  ],
  I_ = () =>
    window.matchMedia(A_).matches || (document.documentElement.clientWidth || window.innerWidth) < k_,
  L_ = null,
  R_ = !1,
  z_ = null,
  B_ = { ...N_[0] };
function V_() {
  let e = document.createElement(`div`);
  e.className = `stub`;
  let t = document.createElement(`div`);
  t.className = `stub__word`;
  let n = zu.map(() => {
      let e = document.createElement(`i`);
      return (t.appendChild(e), e);
    }),
    r = document.createElement(`p`);
  ((r.className = `stub__note`),
    F_.forEach((e) => {
      if (typeof e == `string`) {
        r.appendChild(document.createTextNode(e));
        return;
      }
      if (e.turn) {
        r.appendChild(document.createElement(`br`));
        return;
      }
      let t = document.createElement(`a`);
      ((t.href = e.href),
        (t.target = `_blank`),
        (t.rel = `noreferrer`),
        (t.textContent = e.word),
        r.appendChild(t));
    }),
    e.append(t, r),
    document.body.appendChild(e),
    (L_ = { root: e, word: t, els: n }));
}
function H_() {
  let e = L_.root.getBoundingClientRect();
  Gu({ x: 0, y: 0, w: Math.round(e.width), h: Math.round(e.height) }, B_, j_, M_, !1).forEach(
    ({ index: e, x: t, y: n, w: r, h: i }) => {
      let a = L_.els[e];
      ((a.style.left = `${t}px`),
        (a.style.top = `${n}px`),
        (a.style.width = `${r}px`),
        (a.style.height = `${i}px`));
    },
  );
}
function U_() {
  let e = U.timeline({ repeat: -1 });
  return (
    [...N_.slice(1), N_[0]].forEach((t) => {
      e.to(B_, { x: t.x, y: t.y, duration: P_, ease: `none` });
    }),
    e
  );
}
function W_(e) {
  e !== R_ &&
    ((R_ = e), (z_ ||= U_()), e ? (U.ticker.add(H_), z_.play()) : (U.ticker.remove(H_), z_.pause()));
}
function G_() {
  (L_ || V_(),
    document.documentElement.classList.add(`is-stub`, `is-up`),
    (L_.root.hidden = !1),
    W_(!0),
    H_());
}
function K_() {
  L_ && (document.documentElement.classList.remove(`is-stub`), (L_.root.hidden = !0), W_(!1));
}
function q_(e, t) {
  let n = !1,
    r = () => {
      let r = I_();
      r !== n && ((n = r), r ? (G_(), e?.()) : (K_(), t?.()));
    };
  (window.addEventListener(`resize`, r, { passive: !0 }), r());
}
function J_() {
  (G_(),
    window.addEventListener(`resize`, H_, { passive: !0 }),
    window.visualViewport?.addEventListener(`resize`, H_, { passive: !0 }));
}
var Y_ = `/video/trailer.mp4`,
  X_ = 0.7,
  Z_ = `power3.inOut`,
  Q_ = 14,
  $_ = 10,
  ev = null,
  tv = !1;
function nv() {
  let e = document.createElement(`div`);
  ((e.className = `trailer`), (e.hidden = !0));
  let t = document.createElement(`video`);
  ((t.className = `trailer__film`),
    (t.src = Y_),
    (t.playsInline = !0),
    (t.preload = `none`),
    e.appendChild(t));
  let n = document.createElement(`span`);
  ((n.className = `trailer__cursor`),
    (n.hidden = !0),
    document.body.append(e, n),
    (ev = { stage: e, film: t, word: n }));
}
function rv(e) {
  U.set(ev.word, { x: e.clientX + Q_, y: e.clientY + $_ });
}
function iv(e, t) {
  ((ev.word.textContent = e), ev.word.classList.toggle(`trailer__cursor--white`, !!t));
}
function av(e) {
  ((ev.word.hidden = !e),
    e ? window.addEventListener(`pointermove`, rv) : window.removeEventListener(`pointermove`, rv));
}
function ov() {
  tv ||
    ((tv = !0),
    (ev.stage.hidden = !1),
    gc(),
    (ev.film.currentTime = 0),
    (ev.film.muted = !1),
    ev.film.play().catch(() => {}),
    iv(`(Close)`, !0),
    U.fromTo(ev.stage, { yPercent: -100, y: 0 }, { yPercent: 0, duration: X_, ease: Z_ }));
}
function sv() {
  tv &&
    ((tv = !1),
    ev.film.pause(),
    iv(`(Play)`, !1),
    U.to(ev.stage, {
      yPercent: -100,
      duration: X_,
      ease: Z_,
      onComplete: () => {
        ((ev.stage.hidden = !0), (ev.film.currentTime = 0), _c(), ev.over || av(!1));
      },
    }));
}
function cv() {
  let e = document.querySelector(`[data-trailer]`);
  return e
    ? (nv(),
      e.addEventListener(`pointerenter`, () => {
        ((ev.over = !0), !tv && (iv(`(Play)`, !1), av(!0)));
      }),
      e.addEventListener(`pointerleave`, () => {
        ((ev.over = !1), tv || av(!1));
      }),
      e.addEventListener(`click`, ov),
      ev.stage.addEventListener(`click`, (e) => {
        if (e.target === ev.film) {
          (ev.film.paused ? ev.film.play().catch(() => {}) : ev.film.pause(),
            iv(ev.film.paused ? `(Play)` : `(Pause)`, !0));
          return;
        }
        sv();
      }),
      ev.film.addEventListener(`pointerenter`, () => {
        tv && iv(ev.film.paused ? `(Play)` : `(Pause)`, !0);
      }),
      ev.film.addEventListener(`pointerleave`, () => {
        tv && iv(`(Close)`, !0);
      }),
      window.addEventListener(`keydown`, (e) => {
        e.key === `Escape` && sv();
      }),
      { stage: ev.stage })
    : null;
}
(Mp(qu),
  Od(qu),
  `scrollRestoration` in history && J.clearScrollMemory(`manual`),
  window.scrollTo(0, 0),
  Xs(),
  I_() ? J_() : lv());
function lv() {
  (hc(),
    document.fonts.ready.then(() => {
      (window.scrollTo(0, 0), mc.lenis?.scrollTo(0, { immediate: !0 }), gc());
      let e = Cd(),
        t = vf();
      (t && e.add(t.paused(!1), xd() + Yd),
        document.documentElement.classList.add(`is-up`),
        performance.mark?.(`grids:up`));
      let n = document.querySelector(`.page`);
      Bm(n);
      let r = Zh(n),
        i = Vm(n);
      (O_(n),
        Hm(n),
        up(n),
        kp(n),
        J.refresh(),
        Iu(),
        cv(),
        Gm(n, { from: r.telling.trigger, until: i.root }),
        e.then(() => {
          (Qp(), _c(), q_(gc, _c));
        }));
    }));
}
