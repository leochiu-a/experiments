const H = 100;
const random = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/** A stand of needles in a box of 1000 by 100: a tall row over a wave, and a shorter one that closes the
    gaps between them, so that the foot is one colour. */
export function needles({ seed, count, low }: { seed: number; count: number; low: number }) {
  const wave = (x: number) =>
    0.5 + 0.28 * Math.sin(x * 5.1 + seed * 2.3) + 0.16 * Math.sin(x * 11.7 + seed) + 0.06 * Math.sin(x * 31);
  const row = (n: number, share: number, spread: number) => {
    let d = "";
    const half = 500 / n;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n;
      const tall = (low + (1 - low) * wave(x) * share) * (1 - spread * random(i * 3 + seed));
      const y = H * (1 - Math.min(1, tall));
      const at = x * 1000;
      // Not a plain triangle: a needle is narrow for half its height and then spreads to its foot.
      const mid = y + (H - y) * 0.45;
      const points = [
        [at - half, H],
        [at - half * 0.55, mid],
        [at, y],
        [at + half * 0.55, mid],
        [at + half, H],
      ];
      d += `M${points.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}z`;
    }
    return d;
  };
  return [row(count, 1, 0.22), row(count * 2, 0.42, 0.3)];
}

/** The same as a CSS mask: needles in the top third, solid below. */
export function needleMask(seed: number) {
  const [long, short] = needles({ seed, count: 70, low: 0.3 });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="${long}${short}M0 99h1000v201H0z"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
