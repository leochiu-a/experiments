import { createElement, memo, type ReactElement } from "react";
import { FIGURES, type FigureName } from "@/figures/index.ts";
import type { Shape } from "@/figures/kit.ts";
import { THINGS, type ThingName } from "@/figures/things.ts";
import { COVERS, type CoverName } from "@/lib/copy";

export const shapes = (list: Shape[]): ReactElement[] =>
  list.map(({ tag, attrs, kids }, i) => createElement(tag, { key: i, ...attrs }, kids && shapes(kids)));

type Props = { name: FigureName; view?: readonly number[]; label?: string; className?: string };

/** A figure in its first pose. engine/players.ts finds it by `data-figure` and makes it move. */
export const Figure = memo(function Figure({ name, view, label, className }: Props) {
  const { size, draw: pose } = FIGURES[name];
  return (
    <svg
      className={className}
      viewBox={(view ?? size).join(" ")}
      data-figure={name}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {shapes(pose(0))}
    </svg>
  );
});

export const Thing = memo(function Thing({ name, className }: { name: ThingName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      {shapes(THINGS[name])}
    </svg>
  );
});

export function Cover({ name }: { name: CoverName }) {
  const { figure, view, wall } = COVERS[name];
  return (
    <span className="cover" style={{ background: wall }}>
      <Figure name={figure} view={view} />
    </span>
  );
}
