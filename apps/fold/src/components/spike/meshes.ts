// The basket's meshes (bundle 9254–9366). Every vertex is position, normal and uv: 8 floats.

import { add, cross, normalize, scale, sub, type Vec3 } from "@/components/stone/maths";
import { BASKET } from "./sizes";

export type Mesh = { data: Float32Array; index: Uint16Array | null };

/** The floor: one big square under everything, drawn as a strip. */
export const FLOOR: Mesh = {
  data: new Float32Array([
    -9, 0, 9, 0, 1, 0, 0, 0, 9, 0, 9, 0, 1, 0, 0, 0, -9, 0, -9, 0, 1, 0, 0, 0, 9, 0, -9, 0, 1, 0, 0, 0,
  ]),
  index: null,
};

/**
 * The wire basket: two sets of 26 wires winding up the cone in opposite directions to make the
 * lattice, three rings (rim, foot and one between), and a solid floor.
 */
export function basketMesh(): Mesh {
  const data: number[] = [];
  const index: number[] = [];
  const vertex = (at: Vec3, normal: Vec3) => {
    data.push(at[0], at[1], at[2], normal[0], normal[1], normal[2], 0, 0);
    return data.length / 8 - 1;
  };
  const { tall, foot, rim, base } = BASKET;
  // A point on the cone at an angle round it and a share of the way up.
  const onCone = (angle: number, up: number): Vec3 => {
    const radius = foot + (rim - foot) * up;
    return [radius * Math.cos(angle), base + (tall - base) * up, radius * Math.sin(angle)];
  };
  const outward = (angle: number) =>
    normalize([Math.cos(angle) * tall, -(rim - foot), Math.sin(angle) * tall]);
  const WINDING = 1.05;

  for (const direction of [-1, 1])
    for (let wire = 0; wire < 26; wire += 1) {
      const start = (wire / 26) * Math.PI * 2;
      let previous = -1;
      for (let step = 0; step <= 18; step += 1) {
        const up = step / 18;
        const angle = start + direction * WINDING * up;
        const here = onCone(angle, up);
        const along = normalize(sub(onCone(start + direction * WINDING * (up + 0.01), up + 0.01), here));
        const normal = outward(angle);
        const half = scale(normalize(cross(normal, along)), 0.0038 / 2);
        // The two sets cross over and under each other, a hair apart.
        const lift = scale(normal, direction * 0.0012);
        const right = vertex(add(add(here, half), lift), normal);
        vertex(add(sub(here, half), lift), normal);
        if (previous >= 0) index.push(previous, previous + 1, right, previous + 1, right + 1, right);
        previous = right;
      }
    }

  const ring = (radius: number, height: number, thickness: number) => {
    const first = data.length / 8;
    for (let i = 0; i <= 56; i += 1) {
      const round = (i / 56) * Math.PI * 2;
      for (let j = 0; j <= 8; j += 1) {
        const tube = (j / 8) * Math.PI * 2;
        vertex(
          [
            (radius + thickness * Math.cos(tube)) * Math.cos(round),
            height + thickness * Math.sin(tube),
            (radius + thickness * Math.cos(tube)) * Math.sin(round),
          ],
          [Math.cos(round) * Math.cos(tube), Math.sin(tube), Math.sin(round) * Math.cos(tube)],
        );
      }
    }
    for (let i = 0; i < 56; i += 1)
      for (let j = 0; j < 8; j += 1) {
        const a = first + i * 9 + j;
        const b = a + 8 + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
  };
  ring(rim, tall, 0.0072);
  ring(foot, base, 0.006);
  ring(foot + (rim - foot) * 0.52, base + (tall - base) * 0.52, 0.0034);

  const middle = vertex([0, base, 0], [0, 1, 0]);
  for (let i = 0; i <= 40; i += 1) {
    const angle = (i / 40) * Math.PI * 2;
    const edge = vertex([foot * Math.cos(angle), base, foot * Math.sin(angle)], [0, 1, 0]);
    if (i > 0) index.push(middle, edge - 1, edge);
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

/** A sheet of paper as a grid of 35 by 47 points; the vertex shader screws it up or smooths it out. */
export function sheetMesh(): Mesh {
  const data: number[] = [];
  const index: number[] = [];
  for (let row = 0; row <= 46; row += 1)
    for (let column = 0; column <= 34; column += 1) data.push(0, 0, 0, 0, 0, 1, column / 34, row / 46);
  for (let row = 0; row < 46; row += 1)
    for (let column = 0; column < 34; column += 1) {
      const a = row * 35 + column;
      const b = a + 34 + 1;
      index.push(a, a + 1, b, a + 1, b + 1, b);
    }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}
