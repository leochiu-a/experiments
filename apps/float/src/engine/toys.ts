// What can be knocked about: the name at the gate, crates, ten bottles, a cheese, and churns of cream that has turned.
import {
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { mark } from "@/lib/book";
import letters from "./letters.json";
import { look } from "./look";
import { asInstance, asObject, type Loose, type Physics, Shape } from "./physics";
import { box, join, lathe, paint, pint, rod } from "./shapes";
import { picture } from "./signs";
import type { Sound } from "./sound";

const TALL = 2.6;

function name(group: Group, physics: Physics) {
  const word = new Group();
  group.add(word);
  const loader = new SVGLoader();
  const scale = TALL / 72;
  const material = look({ color: "#fff6e6" });
  let x = -6;
  for (const letter of "FLOAT") {
    const { d, advance } = letters[letter as keyof typeof letters];
    const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
    const geometry = new ExtrudeGeometry(
      paths.flatMap((p) => p.toShapes()),
      {
        depth: 20,
        bevelEnabled: true,
        bevelSize: 1.4,
        bevelThickness: 2,
        bevelSegments: 2,
        curveSegments: 6,
      },
    );
    // Outlines run downwards, the world upwards: turned over about x, which keeps the faces the right way out.
    geometry.rotateX(Math.PI).scale(scale, scale, scale);
    geometry.computeBoundingBox();
    const size = geometry.boundingBox!.getSize(new Vector3());
    geometry.center();
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    word.add(mesh);
    const wide = advance * scale;
    const home = new Vector3(x + wide / 2, size.y / 2 + 0.02, 6.2 + x * 0.12);
    physics.add(
      Shape.cuboid(size.x / 2, size.y / 2, size.z / 2),
      1.3,
      "letter",
      home,
      -0.12,
      asObject(mesh),
      0.6,
    );
    x += wide + 0.12;
  }
  return word;
}

function crates(group: Group, physics: Physics) {
  const crate = join([
    ...[-0.68, 0.68].flatMap((x) =>
      [0.2, 0.62, 1.04].map((y) => box("#ff7a4d", [0.1, 0.3, 1.4], [x, y - 0.65, 0], 0.03)),
    ),
    ...[-0.68, 0.68].flatMap((z) =>
      [0.2, 0.62, 1.04].map((y) => box("#ff7a4d", [1.4, 0.3, 0.1], [0, y - 0.65, z], 0.03)),
    ),
    ...[-0.64, 0.64].flatMap((x) =>
      [-0.64, 0.64].map((z) => box("#fff3dc", [0.18, 1.3, 0.18], [x, 0, z], 0.03)),
    ),
    box("#c9553a", [1.3, 0.1, 1.3], [0, -0.58, 0], 0),
    ...[-0.38, 0, 0.38].flatMap((x) =>
      [-0.38, 0, 0.38].map((z) => pint("#ffd34f").scale(0.5, 0.78, 0.5).translate(x, -0.5, z)),
    ),
  ]);
  const places: [number, number, number][] = [
    [9.4, 0.65, 3.4],
    [11, 0.65, 3.8],
    [10.2, 1.97, 3.6],
    [-29.6, 0.65, -18.6],
    [-28, 0.65, -18.9],
    [-28.8, 1.97, -18.7],
    [45.5, 0.65, -11],
    [46.9, 0.65, -10.6],
    [32, 0.65, 45],
    [32.2, 0.65, 47],
    [32.1, 1.97, 46],
    [-10.6, 0.65, -1.6],
  ];
  const mesh = new InstancedMesh(crate, look({ vertexColors: true }), places.length);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  group.add(mesh);
  for (const [i, [x, y, z]] of places.entries())
    physics.add(
      Shape.cuboid(0.72, 0.65, 0.72),
      0.7,
      "wood",
      new Vector3(x, y, z),
      i * 0.4 * (y > 1 ? 1 : 0.3),
      asInstance(mesh, i),
    );
}

/** Where the skittles stand, apex towards the cheese. */
const PINS = [0, 1, 2, 3].flatMap((row) =>
  Array.from({ length: row + 1 }, (_, n) => [10 + row * 1.75, 46 + (n - row / 2) * 1.95] as const),
);

function skittles(group: Group, physics: Physics, sound: Sound) {
  const mesh = new InstancedMesh(
    pint("#4aa3e0").scale(1.6, 1.6, 1.6).translate(0, -1.2, 0),
    look({ vertexColors: true }),
    PINS.length,
  );
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const pins = PINS.map(([x, z], i) =>
    physics.add(
      Shape.cylinder(1.18, 0.5),
      0.45,
      "glass",
      new Vector3(x, 1.2, z),
      0,
      asInstance(mesh, i),
      0.7,
    ),
  );
  const cheese = new Mesh(
    join([
      paint(new SphereGeometry(1.35, 30, 20), "#e8412f"),
      lathe(
        "#ffd34f",
        [
          [0, 1.36],
          [0.5, 1.29],
          [0.52, 1.24],
        ],
        24,
      ),
    ]),
    look({ vertexColors: true }),
  );
  cheese.castShadow = cheese.receiveShadow = true;
  group.add(mesh, cheese);
  const ball = physics.add(
    Shape.ball(1.35),
    3.2,
    "cheese",
    new Vector3(-17, 1.36, 46),
    0,
    asObject(cheese),
    0.25,
  );

  // The tally stands behind the lane.
  const draw = (down: boolean[]) => (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = "#1d2250";
    ctx.fillRect(0, 0, w, h);
    for (const [i, [x, z]] of PINS.entries()) {
      ctx.beginPath();
      ctx.arc(w * 0.09 + (x - 10) * w * 0.062, h / 2 + (z - 46) * h * 0.118, h * 0.075, 0, 7);
      ctx.fillStyle = down[i] ? "#3a4180" : "#ffd34f";
      ctx.fill();
    }
    ctx.fillStyle = "#fff3dc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${h * 0.72}px "Bagel Fat One"`;
    ctx.fillText(String(down.filter(Boolean).length), w * 0.74, h * 0.54);
  };
  const board = picture(640, 360, draw(PINS.map(() => false)));
  const stand = new Group();
  const frame = new Mesh(
    join([
      box("#e08a4e", [6.4, 3.9, 0.4], [0, 3.6, -0.25], 0.12),
      ...[-2.4, 2.4].map((x) => box("#5a4a86", [0.4, 2, 0.4], [x, 1, -0.25], 0.06)),
    ]),
    look({ vertexColors: true }),
  );
  frame.castShadow = true;
  const tally = new Mesh(new PlaneGeometry(5.9, 3.32), look({ map: board.texture }));
  tally.position.y = 3.6;
  stand.add(frame, tally);
  stand.position.set(4, 0, 36.6);
  stand.rotation.y = 0.12;
  group.add(stand);
  physics.block(4, 36.6, [6.4, 5, 0.6], 0.12);

  const up = new Vector3();
  let [shown, rolled] = [0, false];
  return {
    reset() {
      for (const item of [...pins, ball]) physics.reset(item);
      rolled = false;
    },
    update() {
      if (!ball.body.isSleeping()) rolled = true;
      const down = pins.map(
        (pin) => up.set(0, 1, 0).applyQuaternion(pin.body.rotation() as Quaternion).y < 0.75,
      );
      const count = down.filter(Boolean).length;
      if (count === shown) return;
      if (count === 10 && rolled) {
        mark("strike");
        sound.ding();
      }
      shown = count;
      board.redraw(draw(down));
    },
  };
}
const CHURNS: [number, number][] = [
  [36.4, 44.4],
  [39.4, 46.6],
  [42.6, 44.2],
  [45, 47.4],
  [41, 49.4],
  [36.6, 49],
  [13.4, 9.6],
  [-11.4, 7.6],
  [27.5, -1.6],
];

function churns(group: Group, physics: Physics, sound: Sound, shake: (hard: number) => void) {
  const can = join([
    lathe(
      "#c9d2ee",
      [
        [0, 0],
        [0.72, 0],
        [0.76, 0.1],
        [0.76, 1.25],
        [0.62, 1.55],
        [0.42, 1.72],
        [0.42, 1.95],
        [0.56, 2.05],
        [0.56, 2.2],
        [0, 2.24],
      ],
      20,
    ),
    rod("#e8412f", 0.785, 0.34, [0, 0.72, 0], {}, 0.785, 20),
    rod("#8f9cd0", 0.06, 0.7, [0.82, 1.35, 0], { x: 0.0 }, 0.06, 6),
    rod("#8f9cd0", 0.06, 0.7, [-0.82, 1.35, 0], {}, 0.06, 6),
  ]).translate(0, -1.1, 0);
  const mesh = new InstancedMesh(can, look({ vertexColors: true }), CHURNS.length);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  group.add(mesh);
  CHURNS.forEach(([x, z], i) =>
    physics.add(Shape.cylinder(1.1, 0.74), 1.6, "metal", new Vector3(x, 1.12, z), 0, asInstance(mesh, i)),
  );
  const away = new Map<Loose, number>();

  // Cream: blobs that fly, fall and are gone.
  const COUNT = 150;
  const cream = new InstancedMesh(
    new IcosahedronGeometry(1, 2),
    look({ color: "#fffaf0", emissive: "#5a5468" }),
    COUNT,
  );
  cream.castShadow = true;
  cream.frustumCulled = false;
  const blobs = Array.from({ length: COUNT }, () => ({
    at: new Vector3(),
    speed: new Vector3(),
    size: 0,
    age: 9,
  }));
  const [m, q, s] = [new Matrix4(), new Quaternion(), new Vector3()];
  for (let i = 0; i < COUNT; i += 1) cream.setMatrixAt(i, m.makeScale(0, 0, 0));
  group.add(cream);
  let next = 0;
  let live = 0;

  const waiting = new Set<Loose>();
  const pop = (item: Loose) => {
    const centre = new Vector3().copy(item.body.translation() as Vector3);
    physics.remove(item);
    away.set(item, 0);
    physics.burst(centre, 9, 13);
    sound.splash();
    shake(0.8);
    mark("cream", `${Date.now()}`);
    for (let n = 0; n < 50; n += 1) {
      const blob = blobs[next]!;
      next = (next + 1) % COUNT;
      const turn = Math.random() * 6.28;
      const out = Math.sqrt(Math.random());
      blob.at.copy(centre);
      blob.speed.set(Math.cos(turn) * out * 9, 6 + Math.random() * 11, Math.sin(turn) * out * 9);
      blob.size = 0.24 + Math.random() ** 2 * 0.95;
      blob.age = 0;
    }
    live = 2.4;
  };
  return {
    knocked(item: Loose, hard: number) {
      if (item.stuff === "metal" && hard > 2.6) waiting.add(item);
    },
    update(dt: number, float: Vector3) {
      for (const item of waiting) if (!item.gone) pop(item);
      waiting.clear();
      for (const [item, gone] of away) {
        const now = gone + dt;
        away.set(item, now);
        if (now > 14 && item.home.at.distanceTo(float) > 13) {
          physics.reset(item);
          away.delete(item);
        }
      }
      if (live <= 0) return;
      live -= dt;
      for (const [i, blob] of blobs.entries()) {
        blob.age += dt;
        blob.speed.y -= 26 * dt;
        blob.at.addScaledVector(blob.speed, dt);
        const landed = blob.at.y < 0.1;
        if (landed) {
          blob.at.y = 0.1;
          blob.speed.multiplyScalar(Math.exp(-dt * 14));
        }
        const size = blob.size * Math.min(1, blob.age * 12 + 0.3) * Math.max(0, Math.min(1, 2.2 - blob.age));
        cream.setMatrixAt(
          i,
          m.compose(
            blob.at,
            q,
            s.set(size * (landed ? 1.35 : 1), size * (landed ? 0.35 : 1), size * (landed ? 1.35 : 1)),
          ),
        );
      }
      cream.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createToys(group: Group, physics: Physics, sound: Sound, shake: (hard: number) => void) {
  const word = name(group, physics);
  crates(group, physics);
  const lane = skittles(group, physics, sound);
  const cans = churns(group, physics, sound, shake);
  physics.onKnock = (item, hard) => {
    sound.knock(item.stuff, hard);
    cans.knocked(item, hard);
  };
  return {
    /** The letters at the gate. A slice of them would show in the opening disc, so they wait for the start. */
    name: word,
    setSkittles: lane.reset,
    update(dt: number, float: Vector3) {
      lane.update();
      cans.update(dt, float);
    },
  };
}
