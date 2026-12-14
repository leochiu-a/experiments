import {
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import type { ColorRepresentation, Vector3Tuple } from "three";
import { FOG_GLSL, fogUniforms } from "./fog";
import { CURSOR_AWAY_GLSL, NOISE_GLSL } from "./glsl-lib";
import { mulberry32 } from "./math";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";

export interface MistOptions {
  count?: number;
  seed?: number;
  spread?: Vector3Tuple;
  center?: Vector3Tuple;
  sizeMin?: number;
  sizeMax?: number;
  lit?: ColorRepresentation;
  litMul?: number;
  shadow?: ColorRepresentation;
  opacity?: number;
  density?: number;
  lightDir?: Vector3Tuple;
  glow?: ColorRepresentation;
  renderOrder?: number;
}

export function createMist(e: MistOptions = {}) {
  let t = e.count ?? 16,
    n = mulberry32(e.seed ?? 3),
    r = new PlaneGeometry(1, 1),
    i = new InstancedBufferGeometry();
  i.index = r.index;
  i.setAttribute(`position`, r.attributes.position);
  i.setAttribute(`uv`, r.attributes.uv);
  let a = new Float32Array(t * 3),
    o = new Float32Array(t * 4),
    s = e.spread ?? [10, 3, 10],
    c = e.center ?? [0, 0, 0];
  for (let r = 0; r < t; r++) {
    a[r * 3] = c[0] + (n() - 0.5) * 2 * s[0];
    a[r * 3 + 1] = c[1] + (n() - 0.5) * 2 * s[1];
    a[r * 3 + 2] = c[2] + (n() - 0.5) * 2 * s[2];
    let t = e.sizeMin ?? 6,
      i = e.sizeMax ?? 14;
    o[r * 4] = t + n() * (i - t);
    o[r * 4 + 1] = n() * 100;
    o[r * 4 + 2] = n() * Math.PI * 2;
    o[r * 4 + 3] = (n() - 0.5) * 0.08;
  }
  i.setAttribute(`aOffset`, new InstancedBufferAttribute(a, 3));
  i.setAttribute(`aData`, new InstancedBufferAttribute(o, 4));
  i.instanceCount = t;
  let l = {
      uLit: {
        value: new Color(e.lit ?? `#8aa3ad`).multiplyScalar(e.litMul ?? 1),
      },
      uShadow: {
        value: new Color(e.shadow ?? `#0c1418`),
      },
      uOpacity: {
        value: e.opacity ?? 0.6,
      },
      uDensity: {
        value: e.density ?? 0.5,
      },
      uLightDir: {
        value: new Vector3(...(e.lightDir ?? [0, 1, 0])).normalize(),
      },
      uGlow: {
        value: new Color(e.glow ?? `#000000`),
      },
      ...sharedUniforms,
      ...fogUniforms,
    },
    u = new Mesh(
      i,
      new ShaderMaterial({
        uniforms: l,
        transparent: true,
        depthWrite: false,
        blending: 5,
        blendSrc: 201,
        blendDst: 205,
        vertexShader: `
      attribute vec3 aOffset;
      attribute vec4 aData;
      varying vec2 vUv;
      varying vec3 vWorld;
      varying float vSeed;
      varying float vStir;
      varying float vNear;
      ${SHARED_UNIFORMS_GLSL}
      ${CURSOR_AWAY_GLSL}
      void main(){
        vec3 c = (modelMatrix * vec4(aOffset, 1.0)).xyz;
        c.y += sin(uTime * 0.05 + aData.y) * 0.4;
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        float a = aData.z + uTime * aData.w;
        vec2 p = position.xy;
        p = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
        vec3 wp = c + (right * p.x + up * p.y) * aData.x;
        float dist, along;
        cursorAway(c, dist, along);
        vStir = exp(-dist * dist / (aData.x * aData.x * 0.35)) * (0.35 + uCursorVel);
        vUv = uv;
        vWorld = wp;
        vSeed = aData.y;
        vec4 mv = viewMatrix * vec4(wp, 1.0);
        vNear = smoothstep(0.5, aData.x * 0.6, -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
        fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorld;
      varying float vSeed;
      varying float vStir;
      varying float vNear;
      uniform vec3 uLit, uShadow, uGlow, uLightDir;
      uniform float uOpacity, uDensity;
      ${SHARED_UNIFORMS_GLSL}
      ${NOISE_GLSL}
      ${FOG_GLSL}
      void main(){
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        // (nothing to draw outside the puff, or where it has faded at the lens — and those
        // near ones cover the most screen)
        if (r > 1.0 || vNear * uOpacity < 0.004) discard;
        vec3 q = vec3(vUv * 1.9 + vSeed, uTime * 0.022 + vSeed);
        vec2 sw = vec2(snoise(q * 1.2 + 7.0), snoise(q * 1.2 + 3.0)) * (0.3 + vStir * 1.1);
        float n = fbm5(q + vec3(sw, 0.0)) * 0.5 + 0.5;
        float d = n * 1.25 - r * r * 0.95 - (1.0 - uDensity) * 0.55;
        float dens = smoothstep(0.02, 0.5, d) * smoothstep(1.0, 0.7, r);
        float n2 = fbm3(q + vec3(0.0, 0.14, 0.0) + vec3(sw, 0.0)) * 0.5 + 0.5;
        float lit = clamp(0.45 + (n - n2) * 3.5 + p.y * 0.3, 0.0, 1.0);
        vec3 col = mix(uShadow, uLit, lit) + uGlow * vStir * 0.5;
        float T = fogTransmittance(cameraPosition, vWorld);
        col = mix(uFogColor, col, T);
        col += fogScatter(cameraPosition, vWorld, uGlowPos, uGlowColor) * 0.6;
        float alpha = dens * uOpacity * vNear;
        gl_FragColor = vec4(col * alpha, alpha);
      }`,
      }),
    );
  return (
    (u.frustumCulled = false),
    (u.renderOrder = e.renderOrder ?? 5),
    {
      mesh: u,
      uniforms: l,
    }
  );
}
export type Mist = ReturnType<typeof createMist>;
