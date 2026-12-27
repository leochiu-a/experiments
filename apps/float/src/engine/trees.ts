// Trees and bushes: balls of loose leaves on bent trunks, drawn as two instanced meshes.
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type Group,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { grassAt, roadAt, shoreAt } from "./land";
import { look } from "./look";
import type { Physics } from "./physics";
import { limb, random } from "./shapes";

const LEAVES = 430;

/** A ball of leaves, each lit as if it were a piece of the ball's surface. */
function ball() {
  const roll = random(11);
  const [places, normals, faces]: number[][] = [[], [], []];
  const [out, a, b, p] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i < LEAVES; i += 1) {
    out.set(roll() - 0.5, roll() - 0.5, roll() - 0.5).normalize();
    p.copy(out).multiplyScalar(0.72 + roll() * 0.32);
    a.set(roll() - 0.5, roll() - 0.5, roll() - 0.5)
      .cross(out)
      .normalize();
    b.crossVectors(out, a)
      .lerp(out, roll() * 0.7)
      .normalize();
    const size = 0.12 + roll() * 0.08;
    const base = places!.length / 3;
    for (const [u, v] of [
      [-1, 0],
      [0.1, 0.72],
      [1, 0],
      [0.1, -0.72],
    ] as const) {
      places!.push(
        p.x + (a.x * u + b.x * v) * size,
        p.y + (a.y * u + b.y * v) * size,
        p.z + (a.z * u + b.z * v) * size,
      );
      normals!.push(out.x, out.y, out.z);
    }
    for (let n = 1; n < 3; n += 1) faces!.push(base, base + n, base + n + 1);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(places!, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals!, 3));
  geometry.setIndex(faces!);
  return geometry;
}

const trunk = () =>
  mergeGeometries([
    limb(
      [
        [0, -0.2, 0],
        [0.1, 1.4, 0],
        [-0.05, 2.8, 0.1],
        [0.15, 4.2, 0],
      ],
      [0.3, 0.2, 0.15, 0.08],
    ),
    limb(
      [
        [0, 1.7, 0],
        [0.9, 2.7, 0.3],
        [1.3, 3.5, 0.4],
      ],
      [0.14, 0.1, 0.06],
    ),
    limb(
      [
        [0, 2.2, 0],
        [-0.8, 3, -0.3],
        [-1.2, 3.7, -0.3],
      ],
      [0.13, 0.09, 0.06],
    ),
  ]);
const CROWN: [number, number, number, number][] = [
  [0.15, 4.9, 0, 1.45],
  [1.45, 3.9, 0.45, 1.1],
  [-1.3, 4.1, -0.35, 1.15],
  [0.2, 3.9, 1.1, 0.9],
  [-0.1, 4.2, -1.2, 0.95],
];

const KINDS = [
  ["#ff8f9e", "#ffb0a8"],
  ["#ffd34f", "#ffbe3d"],
  ["#6fc08a", "#93cf7a"],
  ["#ff7b52", "#ff9a55"],
];

type Tree = { x: number; z: number; size: number; kind: number; bush?: boolean };

/** By hand where they frame something, by dice everywhere else. */
const PLANTED: Tree[] = [
  { x: -5.4, z: -4.6, size: 1.15, kind: 0 },
  { x: -8, z: 2, size: 0.95, kind: 0 },
  { x: 8, z: -8.6, size: 1.1, kind: 1 },
  { x: -12.5, z: 11.5, size: 1.1, kind: 2 },
  { x: 13, z: 5.4, size: 0.9, kind: 3, bush: true },
  { x: -5.6, z: -7, size: 1, kind: 0, bush: true },
  { x: 24, z: -17, size: 1.2, kind: 3 },
  { x: 50, z: -15, size: 1.1, kind: 1 },
  { x: 46, z: -22, size: 1.3, kind: 2 },
  { x: -64, z: 41, size: 1.1, kind: 0 },
  { x: 77, z: -35, size: 1, kind: 3 },
  { x: 71, z: 59, size: 1, kind: 1 },
  { x: 26, z: 38, size: 1, kind: 0 },
  { x: -10, z: 33, size: 1.15, kind: 1 },
];

export function plant(clear: (x: number, z: number) => boolean) {
  const roll = random(5);
  const trees = [...PLANTED];
  for (let tries = 0; tries < 2600 && trees.length < 118; tries += 1) {
    const [x, z] = [(roll() - 0.5) * 186, (roll() - 0.5) * 186];
    const bush = roll() < 0.42;
    if (grassAt(x, z) < 0.95 || shoreAt(x, z) < 3 || roadAt(x, z) < (bush ? 6.6 : 8) || !clear(x, z))
      continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < (bush || t.bush ? 3.4 : 6))) continue;
    // Neighbours tend to be the same kind.
    trees.push({
      x,
      z,
      size: 0.75 + roll() * 0.55,
      kind: Math.floor((Math.sin(x * 0.06) + Math.cos(z * 0.07) + 2 + roll()) * 1.1) % 4,
      bush,
    });
  }
  return trees;
}

export function createTrees(group: Group, physics: Physics, trees: Tree[]) {
  const roll = random(8);
  const tall = trees.filter((t) => !t.bush);
  const balls = trees.reduce((n, t) => n + (t.bush ? 2 : CROWN.length), 0);
  const sway = `
    vec3 seat = instanceMatrix[3].xyz;
    float wind = sin(uTime * 1.3 + seat.x * 0.4 + seat.z * 0.3);
    transformed.x += wind * 0.05 + sin(uTime * 4.0 + position.y * 9.0 + seat.x) * 0.02;
    transformed.y += sin(uTime * 3.1 + position.x * 8.0 + seat.z) * 0.02;`;
  const crowns = new InstancedMesh(ball(), look({ side: DoubleSide }, { leaf: true, vertex: sway }), balls);
  const trunks = new InstancedMesh(trunk(), look({ color: "#6d4a63" }), tall.length);
  const [m, q, up, colour, other] = [
    new Matrix4(),
    new Quaternion(),
    new Vector3(0, 1, 0),
    new Color(),
    new Color(),
  ];
  let at = 0;
  const put = (x: number, y: number, z: number, r: number, kind: number) => {
    const shades = KINDS[kind]!;
    m.compose(new Vector3(x, y, z), q.setFromAxisAngle(up, roll() * 6.28), new Vector3(r, r * 0.92, r));
    crowns.setMatrixAt(at, m);
    crowns.setColorAt(at, colour.set(shades[0]!).lerp(other.set(shades[1]!), roll()));
    at += 1;
  };
  for (const tree of trees) {
    const s = tree.size;
    if (tree.bush) {
      put(tree.x, 0.75 * s, tree.z, 1.25 * s, tree.kind);
      put(tree.x + 1.1 * s, 0.5 * s, tree.z + 0.5 * s, 0.85 * s, tree.kind);
      continue;
    }
    const turn = roll() * 6.28;
    const [c, n] = [Math.cos(turn), Math.sin(turn)];
    for (const [x, y, z, r] of CROWN)
      put(tree.x + (x * c + z * n) * s, y * s, tree.z + (z * c - x * n) * s, r * s, tree.kind);
    m.compose(new Vector3(tree.x, 0, tree.z), q.setFromAxisAngle(up, turn), new Vector3(s, s, s));
    trunks.setMatrixAt(tall.indexOf(tree), m);
    physics.post(tree.x, tree.z, 0.3 * s, 3);
  }
  for (const mesh of [crowns, trunks]) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  }
}
