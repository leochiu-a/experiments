import { Color, Material, ShaderChunk, Vector3 } from "three";
import type { Data3DTexture, IUniform, WebGLProgramParametersWithUniforms } from "three";
import { sharedUniforms } from "./shared-uniforms";

const noiseUniform: IUniform<Data3DTexture | null> = {
  value: null,
};
export const fogUniforms = {
  uFogColor: {
    value: new Color(0),
  },
  uFogDensity: {
    value: 0.01,
  },
  uFogBase: {
    value: 0,
  },
  uFogFalloff: {
    value: 0.02,
  },
  uFogNoise: {
    value: 0.5,
  },
  uGlowPos: {
    value: new Vector3(),
  },
  uGlowColor: {
    value: new Color(0),
  },
  uGlowPos2: {
    value: new Vector3(),
  },
  uGlowColor2: {
    value: new Color(0),
  },
  uFogTime: sharedUniforms.uTime,
  tNoise: noiseUniform,
};
export const FOG_GLSL = `
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uFogBase;
uniform float uFogFalloff;
uniform float uFogNoise;
uniform vec3 uGlowPos;
uniform vec3 uGlowColor;
uniform vec3 uGlowPos2;
uniform vec3 uGlowColor2;
uniform float uFogTime;

#ifndef T_NOISE
#define T_NOISE
uniform highp sampler3D tNoise;
#endif
// drifting density, 0..1 round a half: one lookup into the baked noise (core/noisetex.js)
float fogNoise(vec3 x){ return 0.5 + (texture(tNoise, x * 0.045).r - 0.5) * 1.4; }

float fogTransmittance(vec3 ro, vec3 p){
  vec3 rd = p - ro;
  float dist = length(rd);
  rd /= max(dist, 1e-4);
  float b = max(uFogFalloff, 1e-4);
  float e0 = exp(clamp(-(ro.y - uFogBase) * b, -30.0, 5.0));
  float k = rd.y * b;
  float kd = clamp(dist * k, -12.0, 60.0);
  float integral = abs(k) > 1e-5 ? e0 * (1.0 - exp(-kd)) / k : e0 * dist;
  float n = 1.0;
  if (uFogNoise > 0.0) {
    vec3 q = p * 0.05 + vec3(uFogTime * 0.013, -uFogTime * 0.021, uFogTime * 0.017);
    float nn = fogNoise(q) * 0.65 + fogNoise(q * 2.63 + 3.1) * 0.35;
    n = mix(1.0, 0.25 + nn * 1.5, uFogNoise * smoothstep(420.0, 40.0, dist));
  }
  return exp(-uFogDensity * max(integral, 0.0) * n);
}

vec3 fogScatter(vec3 ro, vec3 p, vec3 L, vec3 col){
  vec3 rd = p - ro;
  float dist = length(rd);
  rd /= max(dist, 1e-4);
  vec3 q = ro - L;
  float bq = dot(rd, q);
  float h2 = max(dot(q, q) - bq * bq, 0.04);
  float s = inversesqrt(h2);
  return col * (s * (atan((dist + bq) * s) - atan(bq * s))) * exp(-sqrt(h2) * 0.045);
}

vec3 applyFog(vec3 col, vec3 p){
  float T = fogTransmittance(cameraPosition, p);
  vec3 c = mix(uFogColor, col, T);
  c += fogScatter(cameraPosition, p, uGlowPos, uGlowColor);
  c += fogScatter(cameraPosition, p, uGlowPos2, uGlowColor2);
  return c;
}
`;
{
  let e = `RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`;
  ShaderChunk.lights_fragment_begin.includes(e)
    ? (ShaderChunk.lights_fragment_begin = ShaderChunk.lights_fragment_begin.replaceAll(
        e,
        `if ( directLight.visible ) { ${e} }`,
      ))
    : console.warn(`[fog] three changed its light loop: dark lights are no longer skipped`);
}
ShaderChunk.fog_pars_vertex = `
#ifdef USE_FOG
  varying vec3 vFogWorldPos;
#endif
`;
ShaderChunk.fog_vertex = `
#ifdef USE_FOG
  vFogWorldPos = transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz);
#endif
`;
ShaderChunk.fog_pars_fragment = `
#ifdef USE_FOG
  varying vec3 vFogWorldPos;
  ${FOG_GLSL}
#endif
`;
ShaderChunk.fog_fragment = `
#ifdef USE_FOG
  gl_FragColor.rgb = applyFog(gl_FragColor.rgb, vFogWorldPos);
#endif
`;
Material.prototype.onBeforeCompile = function (e: WebGLProgramParametersWithUniforms) {
  Object.assign(e.uniforms, fogUniforms);
};
