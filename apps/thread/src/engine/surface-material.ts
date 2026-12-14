import { Color, MeshStandardMaterial } from "three";
import type { ColorRepresentation, Side } from "three";
import { injectGlsl, patchMaterial } from "./material-patch";

/** Options of createSurfaceMaterial: a standard material with procedural bump, tone variation, cracks and rim. */
export interface SurfaceMaterialOptions {
  /** Program cache key suffix: materials sharing it share a shader. */
  key?: string;
  color?: ColorRepresentation;
  roughness?: number;
  metalness?: number;
  /** envMapIntensity */
  env?: number;
  side?: Side;
  /** flatShading */
  flat?: boolean;
  emissive?: ColorRepresentation;
  emissiveIntensity?: number;
  bump?: number;
  bumpFreq?: number;
  bump2?: number;
  bumpFreq2?: number;
  variation?: number;
  varFreq?: number;
  cracks?: number;
  crackFreq?: number;
  cavity?: ColorRepresentation;
  cavityAmt?: number;
  rim?: ColorRepresentation;
  rimPow?: number;
}

export function createSurfaceMaterial(e: SurfaceMaterialOptions = {}): MeshStandardMaterial {
  let t = new MeshStandardMaterial({
    color: e.color ?? `#2a2a2c`,
    roughness: e.roughness ?? 0.9,
    metalness: e.metalness ?? 0,
    envMapIntensity: e.env ?? 1,
    side: e.side ?? 0,
    flatShading: e.flat ?? false,
  });
  e.emissive && (t.emissive.set(e.emissive), (t.emissiveIntensity = e.emissiveIntensity ?? 1));
  let n = {
      uBump: {
        value: e.bump ?? 0.03,
      },
      uBumpFreq: {
        value: e.bumpFreq ?? 2.5,
      },
      uBump2: {
        value: e.bump2 ?? 0.008,
      },
      uBumpFreq2: {
        value: e.bumpFreq2 ?? 16,
      },
      uVar: {
        value: e.variation ?? 0.3,
      },
      uVarFreq: {
        value: e.varFreq ?? 0.8,
      },
      uCracks: {
        value: e.cracks ?? 0,
      },
      uCrackFreq: {
        value: e.crackFreq ?? 1.2,
      },
      uCavity: {
        value: new Color(e.cavity ?? `#000000`),
      },
      uCavityAmt: {
        value: e.cavityAmt ?? 0,
      },
      uRim: {
        value: new Color(e.rim ?? `#000000`),
      },
      uRimPow: {
        value: e.rimPow ?? 3,
      },
    },
    r = (e: string) => patchSurfaceFragment(e);
  return (
    patchMaterial(t, {
      uniforms: n,
      key: `surface-${e.key ?? `default`}`,
      vertex: (e) => (
        (e = injectGlsl(e, `#include <common>`, `varying vec3 vObjPos;`)),
        (e = injectGlsl(
          e,
          `#include <begin_vertex>`,
          `
        vObjPos = position;
        #ifdef USE_INSTANCING
          vObjPos += instanceMatrix[3].xyz * 0.37;
        #endif
      `,
        )),
        e
      ),
      fragment: r,
    }),
    (t.userData.fragmentPatch = r),
    t
  );
}
const patchSurfaceFragment = (e: string): string => (
  (e = injectGlsl(
    e,
    `#include <common>`,
    `
        varying vec3 vObjPos;
        uniform float uBump, uBumpFreq, uBump2, uBumpFreq2, uVar, uVarFreq, uCracks, uCrackFreq, uCavityAmt, uRimPow;
        uniform vec3 uCavity, uRim;
        float crackMask(vec3 p){
          float n = snoise(p * uCrackFreq) + 0.5 * snoise(p * uCrackFreq * 2.3 + 4.1);
          return (1.0 - smoothstep(0.0, 0.05, abs(n))) * smoothstep(-0.2, 0.4, snoise(p * 0.7 + 9.0));
        }
      `,
  )),
  (e = injectGlsl(
    e,
    `#include <color_fragment>`,
    `
        float nv = fbm3(vObjPos * uVarFreq);
        float cav = smoothstep(0.1, -0.5, snoise(vObjPos * uBumpFreq * 0.9 + 2.0));
        diffuseColor.rgb *= mix(1.0 - uVar, 1.0 + uVar, nv * 0.5 + 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, uCavity, cav * uCavityAmt);
        float cracks = uCracks > 0.0 ? crackMask(vObjPos) * uCracks : 0.0;
        diffuseColor.rgb *= 1.0 - cracks * 0.85;
      `,
  )),
  (e = injectGlsl(
    e,
    `#include <normal_fragment_maps>`,
    `
        // (the bump is shaded from the noise's own slope: smooth however close the lens gets)
        float nLev = noiseLevel(vObjPos);
        vec3 hgtG = fbm3dL(vObjPos * uBumpFreq, nLev, uBumpFreq).yzw * (uBump * uBumpFreq) + snoisedL(vObjPos * (uBumpFreq2 * 1.6), grainLevel(nLev, uBumpFreq2 * 1.6)).yzw * (uBump2 * uBumpFreq2 * 1.6);
        normal = perturbNormalG(-vViewPosition, normal, vObjPos, hgtG, -cracks * 0.02);
      `,
  )),
  (e = injectGlsl(
    e,
    `#include <emissivemap_fragment>`,
    `
        float rimF = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), uRimPow);
        totalEmissiveRadiance += uRim * rimF;
      `,
  )),
  e
);
