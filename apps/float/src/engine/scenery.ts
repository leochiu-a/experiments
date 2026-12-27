// Everything on the island that is built and stays where it is: buildings, lamps, benches, rails, pebbles.
import {
  AdditiveBlending,
  BufferGeometry,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
  type Group,
} from "three";
import { grassAt, roadAt, shoreAt } from "./land";
import { look, shared } from "./look";
import type { Physics } from "./physics";
import { box, join, limb, paint, random, rod } from "./shapes";
import { picture, plate } from "./signs";

const WOOD = "#e08a4e";
const DARK = "#5a4a86";
const STONE = "#f6e3d8";

const LAMPS: [number, number][] = [
  [-4.6, 3.4],
  [12.5, -3.5],
  [28, -10.5],
  [46.5, -7],
  [14.6, 8.6],
  [47, 24],
  [59, 24.5],
  [4.8, 23],
  [-5.6, 30],
  [-28, 37],
  [22.5, 37.6],
  [-27, -17.5],
  [-46, -14],
  [-62, 42.5],
  [31, 40.5],
  [51, 50],
];
const BENCHES: [number, number, number][] = [
  [-3.4, -4.6, 0.35],
  [15.5, -7.4, 0.2],
  [27, 21.6, 2.9],
  [-12, 37.4, 0],
  [-66, 38, 1.2],
  [-15, -8.6, 0.3],
  [56, 9.4, -0.2],
];
const FENCES: [number, number, number][] = [
  [10.2, 15.6, 0.7],
  [14.6, 19.3, 0.6],
  [-17.5, 4.6, 1.3],
  [-15.4, 10, 1.1],
  [31, 51, 0],
  [36, 52.6, 0.1],
  [47, 52, -0.2],
  [69, 24, 0.9],
  [71, 13, 2.2],
  [-34, 53.6, 0.2],
];

/** Things whose middle must stay free of trees. */
export const KEEP_CLEAR: [number, number, number][] = [
  [-38, -25, 11],
  [37, -13, 8.5],
  [4, 37.6, 6],
  [0, 9, 9],
  [37, 0, 4],
  ...LAMPS.map(([x, z]) => [x, z, 2.4] as [number, number, number]),
  ...BENCHES.map(([x, z]) => [x, z, 2.6] as [number, number, number]),
  ...Array.from({ length: 7 }, (_, i) => [20 + i * 7.6, 9, 5.4] as [number, number, number]),
];

const lampPost = () =>
  join([
    box(DARK, [0.72, 0.5, 0.72], [0, 0.25, 0], 0.08),
    rod(DARK, 0.13, 3.1, [0, 1.8, 0], {}, 0.1, 8),
    box(DARK, [0.78, 0.12, 0.78], [0, 3.32, 0], 0.04),
    rod(DARK, 0.62, 0.42, [0, 4.42, 0], { y: Math.PI / 4 }, 0.12, 4),
    ...[-0.3, 0.3].flatMap((x) => [-0.3, 0.3].map((z) => box(DARK, [0.08, 0.86, 0.08], [x, 3.8, z], 0))),
  ]);
const bench = () =>
  join([
    ...[-0.32, 0, 0.32].map((z) => box(WOOD, [2.8, 0.12, 0.27], [0, 0.72, z], 0.04)),
    ...[1.12, 1.5].map((h) => box(WOOD, [2.8, 0.28, 0.1], [0, h, -0.5 - (h - 1) * 0.18], 0.04)),
    ...[-1.15, 1.15].flatMap((x) => [
      box(DARK, [0.16, 0.72, 0.9], [x, 0.36, 0], 0.04),
      box(DARK, [0.16, 1.1, 0.12], [x, 1.15, -0.56], 0.04, { x: -0.18 }),
    ]),
  ]);
const fence = () =>
  join([
    ...[-1.9, 0, 1.9].map((x) => box(WOOD, [0.26, 1.4, 0.26], [x, 0.7, 0], 0.05)),
    box(WOOD, [4.4, 0.24, 0.12], [0, 1.08, 0.14], 0.04, { z: 0.03 }),
    box(WOOD, [4.4, 0.24, 0.12], [0, 0.58, 0.14], 0.04, { z: -0.04 }),
  ]);

function dairy() {
  const parts: BufferGeometry[] = [
    box(STONE, [14, 5.2, 7], [0, 2.6, 0], 0.12),
    box("#ffc9b8", [14.2, 0.7, 7.2], [0, 0.35, 0], 0.08),
    // Loading hatch, door, windows.
    box("#24356b", [3.6, 2.7, 0.2], [2.9, 1.9, 3.5], 0.05),
    box(WOOD, [4.2, 0.3, 1.8], [2.9, 0.62, 4.1], 0.06),
    box("#4aa3e0", [1.7, 3.1, 0.24], [-1.6, 1.6, 3.5], 0.06),
    rod("#ffd34f", 0.1, 0.1, [-1.1, 1.6, 3.68], { x: Math.PI / 2 }),
    rod("#fff3dc", 0.62, 4.4, [5.3, 6.6, -1.4], {}, 0.62, 18),
    rod("#e8412f", 0.72, 0.3, [5.3, 8.8, -1.4], {}, 0.62, 18),
  ];
  for (const x of [-5.4]) parts.push(box("#ffffff", [2, 1.9, 0.16], [x, 2.7, 3.5], 0.04));
  // Two slopes of tiles, each row a little over the next.
  const roll = random(3);
  const reds = ["#4aa3e0", "#3b8fd2", "#5bb2ea", "#4497dc"];
  for (const side of [-1, 1])
    for (let row = 0; row < 6; row += 1)
      for (let n = 0; n < 13; n += 1)
        parts.push(
          box(
            reds[Math.floor(roll() * 4)]!,
            [1.12, 0.2, 1.02],
            [
              (n - 6) * 1.13 + (row % 2) * 0.3 - 0.15,
              5.05 + row * 0.42 + roll() * 0.05,
              side * (4.15 - row * 0.72),
            ],
            0.08,
            { x: side * 0.5 },
          ),
        );
  parts.push(box("#fff3dc", [15.2, 0.4, 0.6], [0, 7.75, 0], 0.12));
  for (const x of [-6.95, 6.95])
    for (let h = 0; h < 5; h += 1)
      parts.push(box(STONE, [0.3, 0.56, 6.4 - h * 1.35], [x, 5.35 + h * 0.5, 0], 0));
  return join(parts);
}

export function createScenery(group: Group, physics: Physics) {
  const [m, q, one, up] = [new Matrix4(), new Quaternion(), new Vector3(1, 1, 1), new Vector3(0, 1, 0)];
  const wood = look({ vertexColors: true });
  const many = (geometry: BufferGeometry, places: [number, number, number][], material = wood) => {
    const mesh = new InstancedMesh(geometry, material, places.length);
    for (const [i, [x, z, yaw]] of places.entries())
      mesh.setMatrixAt(i, m.compose(new Vector3(x, 0, z), q.setFromAxisAngle(up, yaw), one));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const single = (geometry: BufferGeometry, x: number, z: number, yaw = 0, material = wood) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, 0, z);
    mesh.rotation.y = yaw;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const sign = (
    text: string,
    [w, h]: [number, number],
    [x, y, z]: [number, number, number],
    ground = "#1d2250",
    ink = "#fff3dc",
  ) => {
    const mesh = new Mesh(
      new PlaneGeometry(w, h),
      look({ map: picture(Math.round(w * 90), Math.round(h * 90), plate(text, ground, ink)).texture }),
    );
    mesh.position.set(x, y, z);
    group.add(mesh);
  };

  many(
    lampPost(),
    LAMPS.map(([x, z]) => [x, z, x]),
  );
  const glass = many(
    paint(new IcosahedronGeometry(0.34, 1).scale(1, 1.15, 1).translate(0, 3.8, 0), "#ffe2a0"),
    LAMPS.map(([x, z]) => [x, z, 0]),
    look({ vertexColors: true }, { glow: "outgoingLight += vec3(1.0, 0.55, 0.16) * uLamp * 1.9;" }),
  );
  glass.castShadow = false;
  const pool = new InstancedMesh(
    new PlaneGeometry(13, 13).rotateX(-Math.PI / 2).translate(0, 0.06, 0),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: shared,
      vertexShader: `varying vec2 vUv; varying vec3 vPlace;
        void main() { vUv = uv; vec4 at = modelMatrix * instanceMatrix * vec4(position, 1.0); vPlace = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vPlace; uniform float uLamp, uReveal;
        void main() {
          if (length(vPlace.xz) > uReveal) discard;
          float far = length(vUv - 0.5) * 2.0;
          gl_FragColor = vec4(vec3(1.0, 0.50, 0.17) * pow(max(0.0, 1.0 - far), 2.0) * uLamp * 0.75, 1.0);
        }`,
    }),
    LAMPS.length,
  );
  for (const [i, [x, z]] of LAMPS.entries()) {
    pool.setMatrixAt(i, m.makeTranslation(x, 0, z));
    physics.post(x, z, 0.34, 4);
  }
  pool.frustumCulled = false;
  pool.renderOrder = 2;
  group.add(pool);

  many(bench(), BENCHES);
  for (const [x, z, yaw] of BENCHES) physics.block(x, z, [2.8, 1.5, 1.1], yaw);
  many(fence(), FENCES);
  for (const [x, z, yaw] of FENCES) physics.block(x, z, [4.4, 1.4, 0.4], yaw);

  // The dairy.
  single(dairy(), -38, -25);
  physics.block(-38, -25, [14, 6, 7]);
  physics.block(-35.1, -20.9, [4.2, 0.8, 1.8]);
  sign("DAIRY", [6, 1.7], [-40.4, 5.1, -20.3]);
  single(
    join([
      box("#1d2250", [6.3, 2, 0.16], [0, 5.1, 0], 0.08),
      ...[-2.6, 2.6].map((x) => box(DARK, [0.2, 1.2, 0.2], [x, 4.6, -0.3], 0)),
    ]),
    -40.4,
    -20.42,
  );
  const window_ = new Mesh(
    new PlaneGeometry(1.6, 1.5),
    look({ color: "#4b5b9c" }, { glow: "outgoingLight += vec3(1.0, 0.6, 0.22) * uLamp;" }),
  );
  window_.position.set(-43.4, 2.7, -21.4);
  group.add(window_);

  // The noticeboard: posts, a small roof, somewhere to put the picture.
  single(
    join([
      ...[-5.5, 5.5].flatMap((x) => [
        box(WOOD, [0.7, 8.4, 0.7], [x, 4.2, 0], 0.1),
        box(DARK, [1.3, 0.9, 1.5], [x, 0.45, 0], 0.12),
      ]),
      box("#c26a3c", [10.6, 6.7, 0.36], [0, 4.45, -0.1], 0.08),
      box(WOOD, [12.6, 0.34, 1.9], [0, 8.55, 0.25], 0.1, { x: 0.16 }),
      box(WOOD, [11.6, 0.4, 0.5], [0, 1, 0.1], 0.08),
      ...[-3.4, 3.4]
        .map((x) =>
          limb(
            [
              [x, 1, -0.4],
              [x, 2.6, -1.4],
              [x, 3.4, -1.7],
            ],
            [0.1, 0.1, 0.1],
          ),
        )
        .map((g) => paint(g, DARK)),
    ]),
    37,
    -14,
  );
  physics.block(37, -14, [12.4, 8, 1.4]);

  // Skittles: two kerbs, and gutters behind them.
  for (const side of [-1, 1]) {
    single(
      join([
        box("#4aa3e0", [44, 0.5, 0.5], [0, 0.25, 0], 0.12),
        ...[-22, 22].map((x) => box("#fff3dc", [1, 1.1, 1], [x, 0.55, 0], 0.14)),
      ]),
      -3.5,
      46 + side * 6.8,
    );
    physics.block(-3.5, 46 + side * 6.8, [45, 0.9, 0.6]);
  }

  // Pebbles, nowhere in the way.
  const roll = random(21);
  const stones: Matrix4[] = [];
  while (stones.length < 170) {
    const [x, z] = [(roll() - 0.5) * 180, (roll() - 0.5) * 180];
    if (shoreAt(x, z) < -0.5 || shoreAt(x, z) > 15 || grassAt(x, z) > 0.4 || roadAt(x, z) < 5.6) continue;
    const s = 0.12 + roll() * roll() * 0.5;
    stones.push(
      new Matrix4().compose(
        new Vector3(x, s * 0.2, z),
        new Quaternion().setFromAxisAngle(up, roll() * 6),
        new Vector3(s * 1.3, s * 0.8, s),
      ),
    );
  }
  const pebbles = new InstancedMesh(
    new IcosahedronGeometry(1, 0),
    look({ color: "#ffe6e0", flatShading: true }),
    stones.length,
  );
  for (const [i, stone] of stones.entries()) pebbles.setMatrixAt(i, stone);
  pebbles.castShadow = pebbles.receiveShadow = true;
  pebbles.frustumCulled = false;
  group.add(pebbles);
}
