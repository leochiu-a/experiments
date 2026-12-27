// One look for everything on the island: lambert light with a violet sky for shadow colour, a day that turns, and the
// disc of ground that opens at the start. Every material goes through `look()`, so all of them open together.
import {
  Color,
  DirectionalLight,
  HemisphereLight,
  MeshLambertMaterial,
  Vector3,
  type MeshLambertMaterialParameters,
  type Texture,
} from "three";
import { smooth } from "./land";

export const shared = {
  uTime: { value: 0 },
  /** Radius of the ground that is drawn. */
  uReveal: { value: 0 },
  uEdge: { value: new Color("#9fd8ff") },
  uLamp: { value: 0 },
  uSea: { value: new Color() },
  uFloat: { value: new Vector3() },
  uLand: { value: null as Texture | null },
};

type Hooks = {
  /** Declarations for the vertex stage. */
  head?: string;
  /** Works on `transformed`, in object space. */
  vertex?: string;
  /** Replaces the normal, in object space. */
  normal?: string;
  fragmentHead?: string;
  /** Works on `diffuseColor`; `vPlace` is the point in the world. */
  colour?: string;
  /** Works on `outgoingLight`. */
  glow?: string;
  /** Light both sides of a leaf as if it faced outwards. */
  leaf?: boolean;
  uniforms?: Record<string, { value: unknown }>;
};

export function look(parameters: MeshLambertMaterialParameters, hooks: Hooks = {}) {
  const material = new MeshLambertMaterial(parameters);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, hooks.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vPlace;
        uniform float uTime; uniform vec3 uFloat; uniform sampler2D uLand;
        ${hooks.head ?? ""}`,
      )
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${hooks.normal ?? ""}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${hooks.vertex ?? ""}`)
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 place = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          place = instanceMatrix * place;
        #endif
        vPlace = (modelMatrix * place).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vPlace;
        uniform float uTime; uniform float uReveal; uniform vec3 uEdge; uniform float uLamp; uniform sampler2D uLand;
        ${hooks.fragmentHead ?? ""}`,
      )
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
        float rim = uReveal - length(vPlace.xz);
        if (rim < 0.0) discard;`,
      )
      .replace("#include <color_fragment>", `#include <color_fragment>\n${hooks.colour ?? ""}`)
      .replace(
        "#include <opaque_fragment>",
        `${hooks.glow ?? ""}
        outgoingLight += uEdge * exp(-rim * 9.0) * 1.8;
        #include <opaque_fragment>`,
      );
    if (hooks.leaf)
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <normal_fragment_begin>",
        "float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;",
      );
  };
  material.customProgramCacheKey = () =>
    JSON.stringify([hooks.head, hooks.vertex, hooks.normal, hooks.colour, hooks.glow, hooks.leaf]);
  return material;
}

type Hour = { at: number; sun: string; power: number; sky: string; fill: number; sea: string; lamp: number };
/** A day is a turn of 0..1. */
const HOURS: Hour[] = [
  { at: 0, sun: "#fff0cf", power: 3.5, sky: "#9a8dff", fill: 1.7, sea: "#ffffff", lamp: 0 },
  { at: 0.36, sun: "#ffedc4", power: 3.5, sky: "#9a8dff", fill: 1.7, sea: "#ffffff", lamp: 0 },
  { at: 0.48, sun: "#ff9e7a", power: 3.2, sky: "#a678ff", fill: 1.7, sea: "#e3b0c9", lamp: 0.4 },
  { at: 0.58, sun: "#6b7dff", power: 1.3, sky: "#5d6cff", fill: 1.7, sea: "#5a72e6", lamp: 1 },
  { at: 0.84, sun: "#6b7dff", power: 1.3, sky: "#5d6cff", fill: 1.7, sea: "#5a72e6", lamp: 1 },
  { at: 0.93, sun: "#ffb3a0", power: 2.8, sky: "#9d86ff", fill: 1.8, sea: "#d9b9e6", lamp: 0.35 },
  { at: 1, sun: "#fff0cf", power: 3.5, sky: "#9a8dff", fill: 1.7, sea: "#ffffff", lamp: 0 },
];
/** Seconds from one morning to the next. */
const DAY = 260;
export const SMALL_HOURS = 0.7;
export const SUN_UP = 0.955;

export function createDay() {
  const sun = new DirectionalLight();
  const sky = new HemisphereLight("#ffffff", "#c98a9a");
  const from = new Color();
  const mix = (target: Color, a: string, b: string, t: number) => target.set(a).lerp(from.set(b), t);
  return {
    sun,
    sky,
    /** Share of the day, 0 in the morning. */
    time: 0.06,
    update(dt: number) {
      this.time = (this.time + dt / DAY) % 1;
      const next = HOURS.findIndex((h) => h.at > this.time);
      const [a, b] = [HOURS[next - 1]!, HOURS[next]!];
      const t = smooth(a.at, b.at, this.time);
      mix(sun.color, a.sun, b.sun, t);
      mix(sky.color, a.sky, b.sky, t);
      mix(shared.uSea.value, a.sea, b.sea, t);
      sun.intensity = a.power + (b.power - a.power) * t;
      sky.intensity = a.fill + (b.fill - a.fill) * t;
      shared.uLamp.value = a.lamp + (b.lamp - a.lamp) * t;
    },
  };
}
export type Day = ReturnType<typeof createDay>;
