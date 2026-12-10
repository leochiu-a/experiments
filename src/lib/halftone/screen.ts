// The halftone screen (bundle 6170–6201, 6411): a grid of dots at the plate's angle, each dot's
// area the ink coverage of the scene under its centre.

/** A loupe: only dots inside this circle are drawn. */
export type Circle = { x: number; y: number; r: number };

/** Dot gain: ink spreads on newsprint, so mid-tones print darker than they are set. */
const gain = (coverage: number) => coverage + 1.04 * coverage * (1 - coverage);

/**
 * Screens one plate onto `ctx` in `ink`.
 * `sample` is the plate's grey scene drawn at `scale` of the picture's `width` × `height`.
 */
export function screenPlate(
  ctx: CanvasRenderingContext2D,
  sample: ImageData,
  scale: number,
  width: number,
  height: number,
  pitch: number,
  degrees: number,
  ink: string,
  withGain: boolean,
  within?: Circle,
) {
  const angle = (degrees * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const reach = Math.ceil(Math.hypot(width, height) / pitch / 2) + 1;
  const { data, width: sampleW, height: sampleH } = sample;
  const withinSq = within ? (within.r + pitch) ** 2 : 0;
  const largest = pitch * 0.72;

  ctx.fillStyle = ink;
  ctx.beginPath();
  for (let i = -reach; i <= reach; i += 1)
    for (let j = -reach; j <= reach; j += 1) {
      const x = width / 2 + (i * cos - j * sin) * pitch;
      const y = height / 2 + (i * sin + j * cos) * pitch;
      if (x < -pitch || y < -pitch || x > width + pitch || y > height + pitch) continue;
      if (within && (x - within.x) ** 2 + (y - within.y) ** 2 > withinSq) continue;
      const sx = Math.min(sampleW - 1, Math.max(0, Math.round(x * scale)));
      const sy = Math.min(sampleH - 1, Math.max(0, Math.round(y * scale)));
      let coverage = 1 - data[(sy * sampleW + sx) * 4] / 255;
      if (withGain) coverage = gain(coverage);
      if (coverage < 0.025) continue;
      const r = Math.min(largest, pitch * Math.sqrt(coverage / Math.PI));
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
  ctx.fill();
}
