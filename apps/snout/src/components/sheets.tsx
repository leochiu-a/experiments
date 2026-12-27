import { useRef } from "react";
import { useScene } from "./use-scene";

/** A box's label, drawn once. */
export function Label({ index }: { index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(async () => {
    if (import.meta.env.SSR) return;
    const [{ drawCover }, { Pen }] = await Promise.all([import("@/art/covers"), import("@/art/pen")]);
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(0.6, 0, 0, 0.6, 0, 0);
    const p = new Pen(ctx);
    p.t = 1;
    drawCover(p, index);
  }, [index]);
  return <canvas ref={canvas} width={600} height={600} aria-hidden="true" />;
}

/** A page of the chapter, drawn once. */
export function Sheet({ index }: { index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(async () => {
    if (import.meta.env.SSR) return;
    const [{ paintSheet }, { Pen }] = await Promise.all([import("@/engine/sheet"), import("@/art/pen")]);
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const p = new Pen(ctx);
    p.t = 1.3;
    paintSheet(p, index);
  }, [index]);
  return <canvas ref={canvas} width={1320} height={1320} aria-hidden="true" />;
}
