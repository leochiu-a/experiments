import * as THREE from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// The machine, in code. Its axis is z, the glass lies at z = 0 with a radius of 1, everything else behind it.
// Three flat tones and a line on every hard edge; on paper the tones become one and only the lines are left.

const TAU = Math.PI * 2;
type Geo = THREE.BufferGeometry;

/** A body turned on the lathe: pairs of radius and z. */
const turned = (profile: number[][], around = 64) =>
  new THREE.LatheGeometry(
    profile.map(([r, z]) => new THREE.Vector2(r, z)),
    around,
  ).rotateX(Math.PI / 2);
const drum = (r: number, from: number, to: number, around = 64, inner = 0) =>
  turned([[inner, from], [r, from], [r, to], [inner, to], ...(inner ? [[inner, from]] : [])], around); // prettier-ignore
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) =>
  new THREE.BoxGeometry(w, h, d).translate(x, y, z);
/** The same thing n times round the axis, made at x = r. */
const round = (n: number, make: () => Geo, turn = 0) =>
  Array.from({ length: n }, (_, i) => make().rotateZ(((i + turn) / n) * TAU));

export function createLook() {
  const shared = { uPaper: { value: 0 }, uSize: { value: new THREE.Vector2(1, 1) }, uPx: { value: 1 } };
  const vertex = (hull: boolean) => `
    attribute vec3 aOut;
    uniform vec2 uSize; uniform float uPx;
    varying vec3 vN;
    void main() {
      vN = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      ${
        hull
          ? `vec2 n = (projectionMatrix * modelViewMatrix * vec4(aOut, 0.0)).xy * uSize;
             gl_Position.xy += n / max(length(n), 1e-5) * uPx * 2.0 / uSize * gl_Position.w;`
          : ""
      }
    }`;
  const fill = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: vertex(false),
    fragmentShader: `
      uniform float uPaper; varying vec3 vN;
      void main() {
        float l = dot(normalize(vN), normalize(vec3(-0.62, 0.62, 0.48)));
        vec3 c = l > 0.93 ? vec3(0.98, 0.79, 0.65) : l > 0.52 ? vec3(0.185, 0.172, 0.162) : vec3(0.098, 0.094, 0.086);
        gl_FragColor = vec4(mix(c, vec3(0.871, 0.851, 0.827), uPaper), 1.0);
      }`,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1.5,
    polygonOffsetUnits: 2,
  });
  const inkFragment = `
      uniform float uPaper;
      void main() { gl_FragColor = vec4(mix(vec3(0.03, 0.03, 0.027), vec3(0.36, 0.34, 0.32), uPaper), 1.0); }`;
  const hull = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: vertex(true),
    fragmentShader: inkFragment,
    side: THREE.BackSide,
  });
  /** The glass takes no light: always as dark as the night, or as white as the paper. */
  const glass = new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform float uPaper;
      void main() { gl_FragColor = vec4(mix(vec3(0.078, 0.075, 0.067), vec3(0.871, 0.851, 0.827), uPaper), 1.0); }`,
  });
  const line = new LineMaterial({ linewidth: 1, color: 0x080807 });
  const dark = new THREE.Color(0x080807);
  const pencil = new THREE.Color(0x5c5752);
  return {
    fill,
    hull,
    glass,
    line,
    /** paper from 0 to 1; the size of the picture, the width of an edge and of the outline in device pixels. */
    set(paper: number, width: number, height: number, px: number, outline: number) {
      shared.uPaper.value = paper;
      shared.uSize.value.set(width, height);
      shared.uPx.value = outline;
      line.color.lerpColors(dark, pencil, paper);
      line.linewidth = px;
    },
  };
}
export type Look = ReturnType<typeof createLook>;

/** The mean direction of all faces that meet in a point, so that the outline has no gaps at the corners. */
function outward(geometry: Geo) {
  const at = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const sums = new Map<string, THREE.Vector3>();
  const key = (i: number) => `${at.getX(i).toFixed(3)},${at.getY(i).toFixed(3)},${at.getZ(i).toFixed(3)}`;
  const n = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) {
    n.fromBufferAttribute(normal, i);
    const sum = sums.get(key(i));
    if (sum) sum.add(n);
    else sums.set(key(i), n.clone());
  }
  const out = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++)
    sums
      .get(key(i))!
      .clone()
      .normalize()
      .toArray(out, i * 3);
  geometry.setAttribute("aOut", new THREE.BufferAttribute(out, 3));
}

/** The outline is drawn on the inside of a body, so every body must know its outside: turn those that are inside out. */
function rightSideOut(geometry: Geo) {
  const at = geometry.getAttribute("position").array as Float32Array;
  let volume = 0;
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < at.length; i += 9)
    volume += a.fromArray(at, i).dot(b.fromArray(at, i + 3).cross(c.fromArray(at, i + 6)));
  if (volume >= 0) return;
  for (let i = 0; i < at.length; i += 9)
    for (let k = 0; k < 3; k++) [at[i + 3 + k], at[i + 6 + k]] = [at[i + 6 + k], at[i + 3 + k]];
}

/** One movable piece: its faces, its outline and the lines on its edges. Its origin is `z` on the axis. */
function piece(look: Look, z: number, parts: Geo[]) {
  const flat = parts.map((part) => {
    const single = part.index ? part.toNonIndexed() : part;
    single.deleteAttribute("uv");
    rightSideOut(single);
    single.computeVertexNormals();
    return single;
  });
  const body = mergeGeometries(flat)!.translate(0, 0, -z);
  outward(body);
  const edges = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(body, 24));
  const group = new THREE.Group();
  group.add(
    new THREE.Mesh(body, look.hull),
    new THREE.Mesh(body, look.fill),
    new LineSegments2(edges, look.line),
  );
  group.position.z = z;
  group.userData.z = z;
  return group;
}

function lamp() {
  const fins = round(14, () => box(0.36, 0.03, 0.34, 0.62, 0, -0.66));
  return [drum(0.46, -0.5, -0.84), turned([[0, -0.44], [0.2, -0.46], [0.34, -0.5], [0, -0.5]], 32), drum(0.86, -0.63, -0.69, 64, 0.76), ...fins]; // prettier-ignore
}
function jars() {
  const jar = () =>
    turned([[0, -0.98], [0.1, -0.98], [0.1, -1.05], [0.17, -1.1], [0.17, -1.4], [0, -1.4]], 14).translate(0.56, 0, 0); // prettier-ignore
  return [drum(0.42, -0.94, -1.4, 6), drum(0.82, -1.33, -1.42), drum(0.76, -0.9, -0.95, 6), ...round(6, jar)];
}
function bellows() {
  const folds: number[][] = [[0, -1.5]];
  for (let i = 0; i <= 12; i++) folds.push([i % 2 ? 0.44 : 0.68, -1.5 - i * 0.045]);
  return [turned([...folds, [0, -2.04]], 48), drum(0.74, -1.47, -1.51), drum(0.74, -2.03, -2.07)];
}
function prism() {
  const rod = () =>
    new THREE.CylinderGeometry(0.13, 0.13, 0.36, 3).rotateX(Math.PI / 2).translate(0.6, 0, -2.32);
  return [
    drum(0.5, -2.12, -2.2, 6),
    drum(0.42, -2.2, -2.46, 6),
    drum(0.8, -2.46, -2.52, 6),
    ...round(9, rod),
  ];
}
function ticker() {
  const keys = (z: number, turn: number) => round(26, () => box(0.08, 0.13, 0.11, 0.86, 0, z), turn);
  return [drum(0.84, -2.58, -2.98, 64, 0.5), drum(0.9, -2.55, -2.59, 64, 0.5), drum(0.9, -2.97, -3.01, 64, 0.5), ...keys(-2.69, 0), ...keys(-2.86, 0.5)]; // prettier-ignore
}
function fan() {
  const blade = () => {
    const shape = new THREE.Shape();
    shape.moveTo(0.1, -0.05).lineTo(0.5, -0.2).quadraticCurveTo(0.74, -0.1, 0.7, 0.14).quadraticCurveTo(0.4, 0.1, 0.1, 0.06); // prettier-ignore
    return new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false, curveSegments: 6 })
      .rotateX(0.45)
      .translate(0, 0, -3.22);
  };
  return [drum(0.16, -3.08, -3.34, 20), drum(0.82, -3.12, -3.32, 64, 0.77), ...round(5, blade)];
}
function hopper() {
  const ice = () => box(0.13, 0.13, 0.13).rotateY(0.6).translate(0.44, 0, -3.44);
  return [turned([[0.2, -3.86], [0.3, -3.72], [0.7, -3.52], [0.7, -3.46], [0.62, -3.46], [0.26, -3.68]], 32), ...round(9, ice)]; // prettier-ignore
}
function rose() {
  const hole = (r: number, n: number) => round(n, () => drum(0.028, -4.27, -4.33, 8).translate(r, 0, 0));
  return [
    turned([[0, -3.9], [0.16, -3.9], [0.18, -4.02], [0.6, -4.16], [0.66, -4.2], [0.66, -4.28], [0, -4.28]], 48),
    ...hole(0.18, 7), ...hole(0.36, 13), ...hole(0.54, 20),
  ]; // prettier-ignore
}

function bezel() {
  const teeth = round(60, () => box(0.03, 0.045, 0.2, 1.0, 0, -0.2));
  const catches = round(3, () => box(0.07, 0.24, 0.12, 1.0, 0, -0.38), 0.25);
  return [
    turned([[0.93, -0.03], [0.95, 0], [1.0, 0], [1.02, -0.004], [1.02, -0.08], [0.98, -0.1], [0.98, -0.3], [1.02, -0.32], [1.02, -0.42], [0.9, -0.44], [0.8, -0.44], [0.8, -0.04], [0.93, -0.03]], 84),
    ...teeth, ...catches,
  ]; // prettier-ignore
}
function spine() {
  const cup = () =>
    new THREE.SphereGeometry(0.15, 12, 6, 0, Math.PI).rotateX(-Math.PI / 2).translate(0.5, 0, -4.62);
  return [
    drum(0.13, -0.3, -4.7, 12),
    ...round(3, () => box(0.03, 0.05, 3.7, 0.9, 0, -2.2), 0.1),
    ...round(4, () => box(0.5, 0.03, 0.03, 0.25, 0, -4.62)),
    ...round(4, cup),
  ];
}
/** One of six staves of the outer shell, with its ribs. */
function stave(i: number) {
  const from = (i / 6) * TAU + 0.02;
  const wide = TAU / 6 - 0.04;
  const wall = (r0: number, r1: number, z0: number, z1: number) =>
    new THREE.ExtrudeGeometry(
      new THREE.Shape()
        .absarc(0, 0, r1, from, from + wide, false)
        .absarc(0, 0, r0, from + wide, from, true)
        .closePath() as THREE.Shape,
      { depth: z0 - z1, bevelEnabled: false, curveSegments: 10 },
    ).translate(0, 0, z1);
  const ribs = [-0.62, -0.74, -0.86, -3.2, -3.32].map((z) => wall(0.96, 1.0, z, z - 0.05));
  return [wall(0.92, 0.96, -0.48, -4.1), wall(0.96, 0.99, -1.15, -2.9), ...ribs];
}

export function createMachine(look: Look, face: THREE.Texture) {
  // Turned from the outside in: across the window, up and down, sideways, and about its own axis.
  const roll = new THREE.Group();
  const pitch = new THREE.Group();
  const yaw = new THREE.Group();
  const core = new THREE.Group();
  roll.add(pitch.add(yaw.add(core)));

  const front = piece(look, 0, bezel());
  const back = piece(look, 0, spine());
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.94, 64).translate(0, 0, -0.05), look.glass);
  const dial = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.2).translate(0, 0, 0.012),
    new THREE.MeshBasicMaterial({ map: face, transparent: true, depthWrite: false }),
  );
  dial.renderOrder = 2;
  front.add(glass, dial);

  // In the order of lib/copy.ts.
  const parts = [
    piece(look, -0.66, lamp()),
    piece(look, -4.1, rose()),
    piece(look, -3.22, fan()),
    piece(look, -1.2, jars()),
    piece(look, -2.78, ticker()),
    piece(look, -1.77, bellows()),
    piece(look, -3.6, hopper()),
    piece(look, -2.32, prism()),
  ];
  const staves = Array.from({ length: 6 }, (_, i) => piece(look, -2.2, stave(i)));
  core.add(front, back, ...parts, ...staves);
  return { roll, pitch, yaw, core, front, dial, parts, staves };
}
export type Machine = ReturnType<typeof createMachine>;
