import type { Drawing } from "@/lib/drawings";

/** One view, as wide as its box. The lines stay thin at any size. */
export function View({ of, className }: { of: Drawing["front"]; className?: string }) {
  return (
    <svg className={className} viewBox={`-1 -1 ${of.w + 2} ${of.h + 2}`} aria-hidden="true">
      <path className="ink" d={of.d} />
    </svg>
  );
}

/** From above, from the front and from the side, on one scale, with what they measure in mm. */
export function Plan({ of, size, name }: { of: Drawing; size: number[]; name: string }) {
  const [width, depth, height] = size;
  const { top, front, side } = of;
  // In pixels, so the figures and the gaps do not grow with the piece.
  const [left, up, gap] = [40, 34, 60];
  const k = Math.min(400 / (width + depth), 330 / (depth + height), 2.4);
  const [w, d, h] = [width * k, depth * k, height * k];
  const total = [left + w + gap + d + 4, up + d + gap + h + 4];
  const place = (x: number, y: number) => `translate(${x} ${y}) scale(${k})`;
  const across = `M${left} ${up - 14}H${left + w}M${left} ${up - 17}v6M${left + w} ${up - 17}v6`;
  const down = (y: number, l: number) =>
    `M${left - 14} ${y}V${y + l}M${left - 17} ${y}h6M${left - 17} ${y + l}h6`;
  const y2 = up + d + gap;
  return (
    <svg
      className="plan"
      viewBox={`0 0 ${total[0]} ${total[1]}`}
      style={{ width: total[0] }}
      role="img"
      aria-label={`${name}: ${width} mm wide, ${depth} mm deep, ${height} mm high`}
    >
      <path className="plan__size" d={across + down(up, d) + down(y2, h)} />
      <text x={left + w / 2} y={up - 20}>
        {width} mm
      </text>
      <text transform={`translate(${left - 21} ${up + d / 2}) rotate(-90)`}>{depth} mm</text>
      <text transform={`translate(${left - 21} ${y2 + h / 2}) rotate(-90)`}>{height} mm</text>
      <path className="ink" d={top.d} transform={place(left, up)} />
      <path className="ink" d={front.d} transform={place(left, y2)} />
      <path className="ink" d={side.d} transform={place(left + w + gap, y2)} />
    </svg>
  );
}
