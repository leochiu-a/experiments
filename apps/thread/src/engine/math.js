export function mulberry32(e) {
  return function () {
    e |= 0;
    e = (e + 1831565813) | 0;
    let t = Math.imul(e ^ (e >>> 15), 1 | e);
    return ((t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t), ((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}
export function createPerlin3(e = 1) {
  let t = mulberry32(e * 9973 + 17),
    n = new Uint8Array(256);
  for (let e = 0; e < 256; e++) n[e] = e;
  for (let e = 255; e > 0; e--) {
    let r = Math.floor(t() * (e + 1)),
      i = n[e];
    n[e] = n[r];
    n[r] = i;
  }
  let r = new Uint8Array(512);
  for (let e = 0; e < 512; e++) r[e] = n[e & 255];
  let i = (e) => e * e * e * (e * (e * 6 - 15) + 10),
    a = (e, t, n) => t + e * (n - t),
    o = (e, t, n, r) => {
      let i = e & 15,
        a = i < 8 ? t : n,
        o = i < 4 ? n : i === 12 || i === 14 ? t : r;
      return (i & 1 ? -a : a) + (i & 2 ? -o : o);
    };
  return function (e, t, n) {
    let s = Math.floor(e),
      c = Math.floor(t),
      l = Math.floor(n);
    e -= s;
    t -= c;
    n -= l;
    s &= 255;
    c &= 255;
    l &= 255;
    let u = i(e),
      d = i(t),
      f = i(n),
      p = r[s] + c,
      m = r[p] + l,
      h = r[p + 1] + l,
      g = r[s + 1] + c,
      _ = r[g] + l,
      v = r[g + 1] + l;
    return a(
      f,
      a(
        d,
        a(u, o(r[m], e, t, n), o(r[_], e - 1, t, n)),
        a(u, o(r[h], e, t - 1, n), o(r[v], e - 1, t - 1, n)),
      ),
      a(
        d,
        a(u, o(r[m + 1], e, t, n - 1), o(r[_ + 1], e - 1, t, n - 1)),
        a(u, o(r[h + 1], e, t - 1, n - 1), o(r[v + 1], e - 1, t - 1, n - 1)),
      ),
    );
  };
}
export function fbmPerlin3(e, t, n, r, i = 4) {
  let a = 0.5,
    o = 0,
    s = 1;
  for (let c = 0; c < i; c++) ((o += a * e(t * s, n * s, r * s)), (s *= 2.03), (a *= 0.5));
  return o;
}
export const clamp = (e, t, n) => Math.min(n, Math.max(t, e));
export const lerp = (e, t, n) => e + (t - e) * n;
export const smoothstep = (e, t, n) => {
  let r = clamp((n - e) / (t - e), 0, 1);
  return r * r * (3 - 2 * r);
};
export const damp = (e, t, n, r) => lerp(e, t, 1 - Math.exp(-n * r));
