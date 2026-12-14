import { ShaderChunk } from "three";
import type { IUniform, Material } from "three";
import { fogUniforms } from "./fog";
import {
  CURSOR_AWAY_GLSL,
  NOISE_GLSL,
  PERTURB_NORMAL_GRADIENT_GLSL,
  PERTURB_NORMAL_HEIGHT_GLSL,
} from "./glsl-lib";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";

/** Uniforms a patch adds to a material's shader. */
export type PatchUniforms = Record<string, IUniform<unknown>>;
/** Rewrites one stage's GLSL source. */
export type GlslPatch = (shader: string) => string;
export interface PatchMaterialOptions {
  uniforms?: PatchUniforms;
  vertex?: GlslPatch;
  fragment?: GlslPatch;
  /** Program cache key; patches with the same key must produce the same shader. */
  key?: string;
  /** How much of the key light's shadow darkens the surface (0 turns the key shade off). */
  keyShade?: number;
  /** Let the key shade darken the emissive radiance too. */
  keyShadeGlow?: boolean;
}
export interface GroundEdgeMaskOptions {
  center?: readonly [number, number];
  radius: number;
  rim?: number;
}

let patchCounter = 0;
const keyShadeGlsl = (e: number, t: boolean) => `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if (receiveShadow && uKeyShade > 0.001) {
    float kSd = mix(1.0, gKeySh, uKeyShade * ${e.toFixed(2)});
    reflectedLight.directDiffuse *= kSd;
    reflectedLight.indirectDiffuse *= kSd;
    reflectedLight.directSpecular *= kSd;
    ${t ? `totalEmissiveRadiance *= kSd;` : ``}
  }
#endif`;
const LIGHT_LOOP_SHADOW_LINE = `directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;`;
ShaderChunk.lights_fragment_begin.includes(LIGHT_LOOP_SHADOW_LINE) ||
  console.warn(`[materials] three changed its light loop: the key shade falls back to no shadow`);
const KEY_SHADE_LIGHTS_FRAGMENT_BEGIN = ShaderChunk.lights_fragment_begin.replace(
  LIGHT_LOOP_SHADOW_LINE,
  `gKeySh = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		directLight.color *= gKeySh;`,
);
export function patchMaterial<M extends Material>(
  e: M,
  {
    uniforms: t = {},
    vertex: n,
    fragment: r,
    key: i,
    keyShade: a = 1,
    keyShadeGlow: o = false,
  }: PatchMaterialOptions = {},
): M {
  let s = i || `patch-${patchCounter++}`;
  return (
    (e.userData.uniforms = t),
    (e.onBeforeCompile = (e) => {
      Object.assign(e.uniforms, fogUniforms, sharedUniforms, t);
      n && (e.vertexShader = n(e.vertexShader));
      r && (e.fragmentShader = r(e.fragmentShader));
      a > 0 &&
        e.fragmentShader.includes(`#include <lights_fragment_end>`) &&
        (e.fragmentShader = e.fragmentShader
          .replace(
            `#include <common>`,
            `#include <common>
float gKeySh = 1.0;`,
          )
          .replace(`#include <lights_fragment_begin>`, KEY_SHADE_LIGHTS_FRAGMENT_BEGIN)
          .replace(
            `#include <lights_fragment_end>`,
            `#include <lights_fragment_end>\n${keyShadeGlsl(a, o)}`,
          ));
      let i = `${SHARED_UNIFORMS_GLSL}\n${NOISE_GLSL}\n${CURSOR_AWAY_GLSL}\n`;
      e.vertexShader = e.vertexShader.replace(`#include <common>`, `#include <common>\n${i}`);
      e.fragmentShader = e.fragmentShader.replace(
        `#include <common>`,
        `#include <common>\n${i}\n${PERTURB_NORMAL_HEIGHT_GLSL}\n${PERTURB_NORMAL_GRADIENT_GLSL}`,
      );
    }),
    (e.customProgramCacheKey = () => s),
    e
  );
}
export function applyGroundEdgeMask<M extends Material>(
  e: M,
  { center: t = [0, 0], radius: n, rim: r = 0 }: GroundEdgeMaskOptions,
): M {
  let i = e.onBeforeCompile,
    a = e.customProgramCacheKey ? e.customProgramCacheKey.bind(e) : () => ``,
    [o, s] = t.map((e) => e.toFixed(2)),
    c = n.toFixed(2);
  return (
    (e.onBeforeCompile = (t, n) => {
      i.call(e, t, n);
      t.vertexShader = injectGlsl(
        t.vertexShader,
        `#include <common>`,
        `varying vec3 vGF; varying float vGod;`,
      );
      t.vertexShader = injectGlsl(
        t.vertexShader,
        `#include <begin_vertex>`,
        `
      vGF = position;
      vGod = smoothstep(${c} * 1.6 + 40.0, ${c} * 3.2 + 80.0, distance(cameraPosition, (modelMatrix * vec4(${o}, 0.0, ${s}, 1.0)).xyz));`,
      );
      t.fragmentShader = injectGlsl(
        t.fragmentShader,
        `#include <common>`,
        `varying vec3 vGF; varying float vGod;`,
      );
      t.fragmentShader = injectGlsl(
        t.fragmentShader,
        `#include <clipping_planes_fragment>`,
        `
      ${r ? `` : `if (vGod > 0.001)`} {
        vec2 gq = (vGF.xz - vec2(${o}, ${s})) / ${c};
        float gn = snoise(vec3(gq * 3.0, 4.0)) * 0.5 + 0.5;
        ${r ? `float gr = ${r.toFixed(3)} * (0.74 + gn * 0.2 + snoise(vec3(gq * 11.0, 9.0)) * 0.06);` : `float gr = 1.6;`}
        if (length(gq) > mix(gr, 0.45 + gn * 0.4, vGod)) discard;
      }`,
      );
    }),
    (e.customProgramCacheKey = () => `${a()}|gf${c}|${r}`),
    (e.needsUpdate = true),
    e
  );
}
export const injectGlsl = (e: string, t: string, n: string, r = true): string =>
  e.replace(t, r ? `${t}\n${n}` : `${n}\n${t}`);
