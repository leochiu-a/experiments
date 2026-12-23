// The experiment's own marks: a seal with a bottle of ink, a quill, and the brush stroke.

export function Seal() {
  const rays = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 22 : 19;
    return `M${(30 + Math.cos(a) * r).toFixed(2)} ${(30 + Math.sin(a) * r).toFixed(2)}L${(30 + Math.cos(a) * 27).toFixed(2)} ${(30 + Math.sin(a) * 27).toFixed(2)}`;
  }).join("");
  return (
    <svg className="seal" viewBox="0 0 60 60" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="30" cy="30" r="28.5" strokeWidth="1.2" />
      <path d={rays} strokeWidth=".8" />
      <path
        d="M25.5 19h9M26.5 19v4.5c-5 1-7.5 4-7.5 8.500V42h22V32c0-4.500-2.500-7.500-7.500-8.500V19"
        strokeWidth="1.2"
      />
      <path d="M19 33c3-1.500 5 1.500 8 0s5-1.500 7 0 4 1 7 0v9H19z" fill="currentColor" stroke="none" />
      <path d="M31 31c1-9 5-15 11-19-1 7-3 13-9 18" strokeWidth="1" />
    </svg>
  );
}

export function Quill({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`quill ${className}`}
      viewBox="0 0 24 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      aria-hidden="true"
    >
      <path d="M12 70 11 50M12 70l1-20" />
      <path d="M12 52C2 46 1 34 6 24 9 17 12 11 13 2c6 8 8 17 7 27-1 9-4 17-8 23Z" />
      <path d="M12 52c0-16 1-30 1-44" />
      <path d="M12 44 5.500 36M12.200 37 5.200 29M12.400 30 7 22.500M12.600 23 9.500 17.500M12.200 44l5.500-7M12.400 37l7-8M12.600 30l6.800-9M12.800 23l5-8" />
      <path d="M7 40l-3 1M18.500 33l3 1.500" />
    </svg>
  );
}

export function Flourish({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`flourish ${className}`}
      viewBox="0 0 40 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      aria-hidden="true"
    >
      <path d="M1 9c5-7 9 4 14-2 3-4 0-7-2-4-2 4 5 9 10 4s5-6 8-4-1 7-3 5 3-7 11-2" />
      <path d="M12 12c5-1 10 1 15-1" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <Seal />
      <span className="logo__word">
        Ink<span>well</span>
      </span>
    </span>
  );
}

/** Two uneven torn edges, so the black above bleeds into the red. */
export function Torn() {
  const n = (i: number, k: number) => {
    const v = Math.sin(i * 12.9898 * k + k * 4.1) * 43758.5453;
    return v - Math.floor(v);
  };
  const points = Array.from({ length: 161 }, (_, i) => {
    const slow = 9 * Math.sin(i * 0.09 + 1) + 7 * Math.sin(i * 0.23) + 4 * Math.sin(i * 0.61 + 2);
    return `${(i * 9).toFixed(0)} ${(46 + slow + (n(i, 1) - 0.5) * 11).toFixed(1)}`;
  });
  return (
    <svg className="torn" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M0 0L${points.join("L")}L1440 0Z`} fill="#121212" />
    </svg>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M2 12.400c6-.7 11-.5 17-.3-3-1.500-5-3.300-6.500-6.100 3 2.800 6 4.700 10 6.100-4 1.300-7 3.200-9.800 6.300 1.300-2.800 3.300-4.700 6.300-5.900-6 .4-11 .3-17-.1Z"
        fill="currentColor"
      />
    </svg>
  );
}
