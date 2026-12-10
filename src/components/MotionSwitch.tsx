"use client";
import { keepLine } from "@/lib/keep-line";
import { setMotion, useMotion } from "@/lib/motion-store";

export function MotionSwitch() {
  const motion = useMotion();
  return (
    <button
      type="button"
      className="nav-switch"
      aria-pressed={motion}
      onClick={() => keepLine(() => setMotion(!motion))}
    >
      Motion <span>{motion ? "on" : "off"}</span>
    </button>
  );
}
