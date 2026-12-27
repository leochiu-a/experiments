// What the float drives on and into: the ground, the sea, the grass, and the crate the island is unpacked from.
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Sphere,
  Vector3,
  type Group,
} from "three";
import { ROAD_HALF, WORLD } from "@/lib/places";
import { heightAt, loop, SEA_LEVEL } from "./land";
import { look, shared } from "./look";

const HASH = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float soft(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;
const FIELD = `vec4 land(vec2 at) { return texture2D(uLand, at / ${WORLD.toFixed(1)} + 0.5); }`;

function ground() {
  const cells = 180;
  const geometry = new PlaneGeometry(WORLD, WORLD, cells, cells).rotateX(-Math.PI / 2);
  const place = geometry.attributes.position!;
  for (let i = 0; i < place.count; i += 1) place.setY(i, heightAt(place.getX(i), place.getZ(i)));
  geometry.computeVertexNormals();
  const mesh = new Mesh(
    geometry,
    look(
      {},
      {
        fragmentHead: HASH + FIELD,
        colour: `
          vec4 here = land(vPlace.xz);
          float wear = soft(vPlace.xz * 0.35) * 0.6 + soft(vPlace.xz * 1.7) * 0.4;
          vec3 tone = mix(vec3(0.90, 0.45, 0.13), vec3(0.96, 0.54, 0.19), wear);
          // Setts, laid slightly askew and worn away in places.
          vec2 tile = mat2(0.94, 0.34, -0.34, 0.94) * vPlace.xz / 1.7;
          tile.x += step(1.0, mod(tile.y, 2.0)) * 0.5;
          vec2 joint = abs(fract(tile) - 0.5);
          float gap = smoothstep(0.455, 0.49, max(joint.x, joint.y)) * smoothstep(0.42, 0.62, soft(vPlace.xz * 0.22 + 9.0));
          tone *= 1.0 - gap * 0.16;
          tone *= 1.0 - 0.05 * hash(floor(tile));
          float tar = 1.0 - smoothstep(${ROAD_HALF.toFixed(1)}, ${(ROAD_HALF + 0.12).toFixed(2)}, here.b);
          vec3 road = mix(vec3(0.10, 0.10, 0.19), vec3(0.13, 0.125, 0.23), wear);
          tone = mix(tone, road, tar);
          tone = mix(tone, vec3(0.05, 0.22, 0.17), smoothstep(0.1, 0.8, here.g));
          tone = mix(tone, vec3(1.0, 0.70, 0.40), smoothstep(1.6, -0.6, here.r) * (1.0 - tar));
          diffuseColor.rgb = tone;`,
      },
    ),
  );
  mesh.receiveShadow = true;
  return mesh;
}

/** Striped kerbs along both sides of the road. */
function kerbs() {
  const [places, colours, faces]: number[][] = [[], [], []];
  const pieces = 260;
  const points = loop.getSpacedPoints(pieces);
  const tangent = (i: number) =>
    new Vector3().subVectors(points[(i + 1) % pieces]!, points[(i - 1 + pieces) % pieces]!).normalize();
  for (const side of [-1, 1])
    for (let i = 0; i < pieces; i += 1) {
      const base = places!.length / 3;
      for (const n of [i, i + 1]) {
        const [p, t] = [points[n % pieces]!, tangent(n % pieces)];
        for (const reach of [ROAD_HALF, ROAD_HALF + 0.75])
          places!.push(p.x - t.z * reach * side, 0.05, p.z + t.x * reach * side);
      }
      const colour = i % 4 < 2 ? [0.9, 0.88, 0.86] : [0.03, 0.2, 0.62];
      for (let n = 0; n < 4; n += 1) colours!.push(...colour);
      faces!.push(...(side < 0 ? [0, 1, 2, 1, 3, 2] : [0, 2, 1, 1, 2, 3]).map((n) => n + base));
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(places!, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colours!, 3));
  geometry.setAttribute(
    "normal",
    new Float32BufferAttribute(
      places!.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  geometry.setIndex(faces!);
  const mesh = new Mesh(geometry, look({ vertexColors: true, side: DoubleSide }, { leaf: true }));
  mesh.receiveShadow = true;
  return mesh;
}

function sea() {
  const mesh = new Mesh(
    new PlaneGeometry(WORLD * 3, WORLD * 3).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: shared,
      vertexShader: `varying vec3 vPlace;
        void main() { vPlace = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vPlace, 1.0); }`,
      fragmentShader: `varying vec3 vPlace;
        uniform float uTime, uReveal; uniform vec3 uSea, uEdge, uFloat; uniform sampler2D uLand;
        ${HASH}${FIELD}
        void main() {
          float rim = uReveal - length(vPlace.xz);
          if (rim < 0.0) discard;
          vec2 at = vPlace.xz;
          vec2 inside = clamp(at, -99.0, 99.0);
          float shore = land(inside).r - length(at - inside) * 0.5;
          float slow = soft(at * 0.16 + uTime * 0.05);
          float out_ = -shore - 1.9 + (slow - 0.5) * 1.2;
          vec3 tone = mix(vec3(0.12, 0.62, 0.55), vec3(0.015, 0.20, 0.34), smoothstep(-0.5, 7.5, out_));
          float alpha = smoothstep(-0.35, 2.8, out_) * 0.72 + 0.26 + smoothstep(3.0, 8.0, out_) * 0.02;
          // Lines of foam walk to the shore and break up on the way.
          float march = fract(out_ * 0.34 + uTime * 0.13);
          float torn = soft(at * vec2(0.55, 0.7) + vec2(uTime * 0.08, 3.0));
          float line = smoothstep(0.86, 0.93, march) * step(march, 0.985);
          float foam = line * smoothstep(0.42, 0.5, torn) * smoothstep(6.5, 1.0, out_) * step(0.0, out_);
          foam = max(foam, 1.0 - smoothstep(0.10, 0.17, abs(out_ - 0.05 - 0.2 * sin(uTime * 0.8 + slow * 9.0))));
          // Loose dashes on open water.
          vec2 cell = at * vec2(0.22, 0.6) + vec2(uTime * 0.05, 0.0);
          vec2 home = floor(cell);
          float dash = step(0.93, hash(home)) * smoothstep(0.35, 0.25, abs(fract(cell.x) - 0.5)) * smoothstep(0.09, 0.05, abs(fract(cell.y) - 0.5 + 0.1 * sin(cell.x * 5.0)));
          dash *= 0.5 + 0.5 * sin(uTime * 0.7 + hash(home + 4.0) * 40.0);
          foam = max(foam, dash * 0.7 * smoothstep(3.0, 5.0, out_));
          // Rings round the float while it swims.
          float away = distance(at, uFloat.xz);
          float ring = smoothstep(0.8, 1.0, sin(away * 3.2 - uTime * 6.0)) * smoothstep(5.5, 2.0, away) * step(uFloat.y, 0.12) * smoothstep(1.4, 2.4, out_);
          foam = max(foam, ring * 0.7);
          vec3 light = mix(tone, vec3(0.95, 0.98, 1.0), foam) * uSea;
          // Far out it becomes the sky.
          float far = smoothstep(110.0, 230.0, length(at));
          light = mix(light, vec3(0.397, 0.738, 0.791) * uSea, far);
          gl_FragColor = vec4(light + uEdge * exp(-rim * 5.0) * 1.6, max(max(alpha, foam), far));
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.position.y = SEA_LEVEL;
  mesh.renderOrder = 1;
  return mesh;
}

/** The side of the square of grass that follows the camera. */
const LAWN = 64;

function grass(blades: number) {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0]), 3),
  );
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
  const seeds = new Float32Array(blades * 4);
  for (let i = 0; i < seeds.length; i += 1) seeds[i] = Math.random();
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 4));
  geometry.instanceCount = blades;
  geometry.boundingSphere = new Sphere(new Vector3(), 1e5);
  const focus = { value: new Vector3() };
  const across = { value: new Vector3(1, 0, 0) };
  const mesh = new Mesh(
    geometry,
    look(
      { side: DoubleSide },
      {
        leaf: true,
        uniforms: { uFocus: focus, uAcross: across },
        head: `attribute vec4 aSeed; varying float vTip; varying float vTone; uniform vec3 uFocus; uniform vec3 uAcross;${HASH}${FIELD}`,
        vertex: `
          vec2 root = uFocus.xz + mod(aSeed.xy * ${LAWN}.0 - uFocus.xz, ${LAWN}.0) - ${LAWN / 2}.0;
          root = uFocus.xz + mod(root - uFocus.xz + ${LAWN / 2}.0, ${LAWN}.0) - ${LAWN / 2}.0;
          float thick = land(root).g;
          float grown = smoothstep(aSeed.z * 0.75, aSeed.z * 0.75 + 0.25, thick) * (0.65 + 0.7 * aSeed.w) * step(0.02, thick);
          float tip = position.y;
          float gust = soft(root * 0.09 - uTime * vec2(0.55, 0.3));
          vec2 lean = vec2(0.9, 0.35) * (gust - 0.3) * 0.75 + (aSeed.wz - 0.5) * 0.45;
          vec2 off = root - uFloat.xz;
          float press = smoothstep(2.6, 0.9, length(off)) * step(uFloat.y, 1.6);
          lean += normalize(off + 0.001) * press * 0.9;
          transformed = vec3(root.x, 0.0, root.y) + uAcross * position.x * 0.23 * step(0.01, grown);
          transformed.xz += lean * tip * grown;
          transformed.y = tip * grown * 1.15 * (1.0 - press * 0.75);
          vTip = tip;
          vTone = soft(root * 0.11 + 7.0);`,
        fragmentHead: "varying float vTip; varying float vTone;",
        colour: `
          vec3 blade = mix(vec3(0.10, 0.42, 0.16), vec3(0.40, 0.58, 0.09), smoothstep(0.35, 0.75, vTone));
          diffuseColor.rgb = mix(vec3(0.05, 0.22, 0.17), blade, vTip);`,
      },
    ),
  );
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return { mesh, focus: focus.value, across: across.value };
}

/** The bottom of a milk crate, seen while the island is still packed. */
function crate() {
  const mesh = new Mesh(
    new PlaneGeometry(WORLD * 2, WORLD * 2).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      uniforms: shared,
      vertexShader: `varying vec3 vPlace;
        void main() { vPlace = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vPlace, 1.0); }`,
      fragmentShader: `varying vec3 vPlace; uniform float uReveal; uniform vec3 uEdge;
        void main() {
          float r = length(vPlace.xz);
          vec2 cell = fract(vPlace.xz / 3.0) - 0.5;
          float wide = fwidth(vPlace.x / 3.0) * 1.2;
          float ring = 1.0 - smoothstep(0.012, 0.012 + wide, abs(length(cell) - 0.33));
          float bars = 1.0 - smoothstep(0.012, 0.012 + wide, min(abs(abs(cell.x) - 0.5), abs(abs(cell.y) - 0.5)));
          vec3 tone = vec3(0.012, 0.022, 0.06) + vec3(0.05, 0.12, 0.30) * max(ring, bars * 0.5) * exp(-r * 0.028);
          tone += uEdge * exp(-abs(r - uReveal) * 1.1) * 0.35 * step(0.01, uReveal);
          gl_FragColor = vec4(tone, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.position.y = -SEA_BED_UNDER;
  return mesh;
}
/** Lower than the bed of the sea. */
const SEA_BED_UNDER = 2.7;

export function createGround(group: Group, blades: number) {
  const lawn = grass(blades);
  const under = crate();
  group.add(ground(), kerbs(), sea(), lawn.mesh, under);
  return {
    /** Keeps the grass round the point looked at, its blades square to the camera. */
    follow(focus: Vector3, across: Vector3) {
      lawn.focus.copy(focus);
      lawn.across.copy(across);
    },
    opened() {
      under.visible = false;
    },
  };
}
