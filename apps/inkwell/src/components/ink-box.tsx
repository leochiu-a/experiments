import type { ReactNode } from "react";

const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v) - 0.5;
};
/** A rectangle ruled by hand: each side wanders, corners overshoot a little. */
function outline(seed: number) {
  const at = (i: number) => noise(seed * 31.7 + i);
  const side = (from: [number, number], to: [number, number], k: number) =>
    [1, 2, 3, 4, 5]
      .map((i) => {
        const t = i / 5;
        const wobble = i === 5 ? 0 : 1;
        const across = from[0] === to[0];
        const x = from[0] + (to[0] - from[0]) * t + (across ? at(k + i) * 0.35 * wobble : 0);
        const y = from[1] + (to[1] - from[1]) * t + (across ? 0 : at(k + i) * 4 * wobble);
        return `L${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join("");
  const c: [number, number][] = [
    [0.4 + at(1) * 0.4, 2 + at(2) * 3],
    [99.6 + at(3) * 0.4, 2 + at(4) * 3],
    [99.6 + at(5) * 0.4, 98 + at(6) * 3],
    [0.4 + at(7) * 0.4, 98 + at(8) * 3],
  ];
  return `M${c[0].map((v) => v.toFixed(2)).join(" ")}${side(c[0], c[1], 10)}${side(c[1], c[2], 20)}${side(c[2], c[3], 30)}${side(c[3], c[0], 40)}Z`;
}

/** Three drawings of the same frame, flipped through a few times a second, like the scenes. */
export function InkBox({
  seed,
  className = "",
  children,
}: {
  seed: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={`ink-box ${className}`}>
      <svg className="ink-box__line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <path key={i} d={outline(seed + i * 0.37)} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {children}
    </span>
  );
}
