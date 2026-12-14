import { BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial, Vector3 } from "three";
import type { ColorRepresentation, Vector3Tuple } from "three";
import { FOG_GLSL, fogUniforms } from "./fog";
import { CURSOR_AWAY_GLSL, NOISE_GLSL } from "./glsl-lib";
import { mulberry32 } from "./math";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";

const DUST_VERT = `
attribute vec4 aSeed;
uniform float uMode, uBox, uSize, uAmt, uSpeed, uHeight, uRepel, uBokehAmt, uTwinkle;
uniform vec3 uCenter, uSpread, uCamPos;
varying float vA;
varying vec3 vWorld;
varying float vSeed;
${SHARED_UNIFORMS_GLSL}
${NOISE_GLSL}
${CURSOR_AWAY_GLSL}
void main(){
  vec3 wp;
  float t = uTime * uSpeed;
  float fade = 1.0;
  if (uMode < 0.5) {
    vec3 drift = vec3(0.0, t * 0.012 * (0.4 + aSeed.x), t * 0.006) + vec3(sin(t * 0.21 + aSeed.y * 6.28), cos(t * 0.17 + aSeed.z * 6.28), sin(t * 0.13 + aSeed.w * 6.28)) * 0.004;
    vec3 local = fract(position + drift - uCamPos / uBox) - 0.5;
    wp = uCamPos + local * uBox;
    vec3 al = abs(local) * 2.0;
    fade = 1.0 - smoothstep(0.75, 1.0, max(al.x, max(al.y, al.z)));
  } else if (uMode < 1.5) {
    vec3 off = (position - 0.5) * 2.0 * uSpread;
    off += vec3(sin(t * 0.3 + aSeed.y * 6.28), sin(t * 0.23 + aSeed.z * 6.28), cos(t * 0.27 + aSeed.w * 6.28)) * (0.3 + aSeed.x * 0.6);
    wp = (modelMatrix * vec4(uCenter + off, 1.0)).xyz;
  } else if (uMode < 2.5) {
    float h = fract(position.y + t * 0.05 * (0.5 + aSeed.x));
    float ang = position.x * 6.2831 + t * 0.2 * (aSeed.y - 0.5) + h * 2.0;
    float rad = sqrt(position.z) * uSpread.x;
    vec3 off = vec3(cos(ang) * rad, h * uHeight, sin(ang) * rad * uSpread.z / max(uSpread.x, 0.001));
    off.x += snoise(vec3(h * 3.0, aSeed.y * 10.0, t * 0.2)) * 0.6;
    off.z += snoise(vec3(h * 3.0, aSeed.z * 10.0, t * 0.2 + 3.0)) * 0.6;
    wp = (modelMatrix * vec4(uCenter + off, 1.0)).xyz;
    fade = smoothstep(0.0, 0.12, h) * smoothstep(1.0, 0.7, h);
  } else {
    float ang = position.x * 6.2831 + t * (0.15 + aSeed.x * 0.35);
    float rad = mix(0.25, 1.0, position.z) * uSpread.x;
    float yy = (position.y - 0.5) * 2.0 * uSpread.y + sin(t * 0.7 + aSeed.w * 6.28) * 0.3;
    vec3 off = vec3(cos(ang) * rad, yy, sin(ang) * rad);
    wp = (modelMatrix * vec4(uCenter + off, 1.0)).xyz;
  }
  float dist, along;
  vec3 away = cursorAway(wp, dist, along);
  float infl = exp(-dist * dist / (0.9 + along * 0.02)) * smoothstep(90.0, 0.0, along);
  wp += away * infl * uRepel * (0.6 + uCursorVel * 1.8);
  wp.y += infl * uRepel * 0.25 * sin(uTime * 3.0 + aSeed.x * 20.0);

  vec4 mv = viewMatrix * vec4(wp, 1.0);
  float z = max(-mv.z, 0.01);
  float coc = abs(1.0 - uFocus / z);
  float bokeh = 1.0 + min(coc * 7.0 * uBokehAmt * uBokeh, 22.0);
  float worldSize = uSize * (0.35 + aSeed.x * aSeed.x * 1.6);
  float px = worldSize * uProjScale / z;
  gl_PointSize = clamp(px * bokeh, 1.2 * uPixelRatio, 90.0 * uPixelRatio);
  float tw = 1.0 - uTwinkle + uTwinkle * (0.5 + 0.5 * sin(uTime * (2.0 + aSeed.y * 5.0) + aSeed.z * 50.0));
  float sizeLoss = px * bokeh / max(gl_PointSize, 1e-3);
  vA = uAmt * fade * tw * smoothstep(0.25, 1.4, z) / (bokeh * bokeh * 0.55 + 0.45) * min(1.0, sizeLoss * 1.5);
  vWorld = wp;
  vSeed = aSeed.w;
  gl_Position = projectionMatrix * mv;
}
`;
const DUST_FRAG = `
uniform vec3 uColor;
uniform vec3 uColor2;
varying float vA;
varying vec3 vWorld;
varying float vSeed;
${FOG_GLSL}
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  float disc = smoothstep(1.0, 0.72, d);
  float rim = smoothstep(0.55, 0.95, d) * disc;
  float a = disc * (0.75 + rim * 0.6);
  vec3 col = mix(uColor, uColor2, vSeed);
  col *= vA * a * fogTransmittance(cameraPosition, vWorld);
  if (col.r + col.g + col.b < 0.0005) discard;
  gl_FragColor = vec4(col, 1.0);
}
`;
/** How the motes move: wrapped round the camera, floating in a box, rising in a column, or swirling. */
export type DustMode = "wrap" | "float" | "rise" | "swirl";

export interface DustOptions {
  mode?: DustMode;
  count?: number;
  seed?: number;
  /** Side of the box wrapped round the camera, in `wrap` mode. */
  box?: number;
  size?: number;
  amount?: number;
  speed?: number;
  height?: number;
  repel?: number;
  bokeh?: number;
  twinkle?: number;
  center?: Vector3Tuple;
  spread?: Vector3Tuple;
  color?: ColorRepresentation;
  color2?: ColorRepresentation;
  intensity?: number;
}

const DUST_MODES: Record<DustMode, number> = {
  wrap: 0,
  float: 1,
  rise: 2,
  swirl: 3,
};

export function createDust(e: DustOptions = {}) {
  let t = e.count ?? 2e3,
    n = mulberry32(e.seed ?? 11),
    r = new Float32Array(t * 3),
    i = new Float32Array(t * 4);
  for (let e = 0; e < t; e++)
    ((r[e * 3] = n()),
      (r[e * 3 + 1] = n()),
      (r[e * 3 + 2] = n()),
      (i[e * 4] = n()),
      (i[e * 4 + 1] = n()),
      (i[e * 4 + 2] = n()),
      (i[e * 4 + 3] = n()));
  let a = new BufferGeometry();
  a.setAttribute(`position`, new BufferAttribute(r, 3));
  a.setAttribute(`aSeed`, new BufferAttribute(i, 4));
  let o = {
      uMode: {
        value: DUST_MODES[e.mode ?? `float`],
      },
      uBox: {
        value: e.box ?? 60,
      },
      uSize: {
        value: e.size ?? 0.03,
      },
      uAmt: {
        value: e.amount ?? 1,
      },
      uSpeed: {
        value: e.speed ?? 1,
      },
      uHeight: {
        value: e.height ?? 10,
      },
      uRepel: {
        value: e.repel ?? 1.4,
      },
      uBokehAmt: {
        value: e.bokeh ?? 1,
      },
      uTwinkle: {
        value: e.twinkle ?? 0.3,
      },
      uCenter: {
        value: new Vector3(...(e.center ?? [0, 0, 0])),
      },
      uSpread: {
        value: new Vector3(...(e.spread ?? [10, 10, 10])),
      },
      uCamPos: {
        value: new Vector3(),
      },
      uColor: {
        value: new Color(e.color ?? `#ffffff`).multiplyScalar(e.intensity ?? 1),
      },
      uColor2: {
        value: new Color(e.color2 ?? e.color ?? `#ffffff`).multiplyScalar(e.intensity ?? 1),
      },
      ...sharedUniforms,
      ...fogUniforms,
    },
    s = new ShaderMaterial({
      uniforms: o,
      vertexShader: DUST_VERT,
      fragmentShader: DUST_FRAG,
      transparent: true,
      depthWrite: false,
      blending: 2,
    }),
    c = new Points(a, s);
  return (
    (c.frustumCulled = false),
    (c.renderOrder = 10),
    {
      points: c,
      uniforms: o,
      material: s,
    }
  );
}
export type Dust = ReturnType<typeof createDust>;
