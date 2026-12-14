import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  ShaderMaterial,
  Vector3,
} from "three";
import type { ColorRepresentation, Texture, Vector3Tuple } from "three";
import { FOG_GLSL, fogUniforms } from "./fog";
import { NOISE_GLSL } from "./glsl-lib";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";

/** A canvas of text lines: its size, font, colour, alignment, spacing and background (none by default). */
export interface TextTextureOptions {
  width?: number;
  height?: number;
  font?: string;
  color?: string;
  align?: CanvasTextAlign;
  lineHeight?: number;
  pad?: number;
  bg?: string | null;
}

export function createTextTexture(
  e: string[],
  {
    width: t = 512,
    height: n = 128,
    font: r = `500 30px "Geist Variable", sans-serif`,
    color: i = `#ffffff`,
    align: a = `left`,
    lineHeight: o = 1.25,
    pad: s = 12,
    bg: c = null,
  }: TextTextureOptions = {},
) {
  let l = document.createElement(`canvas`);
  l.width = t;
  l.height = n;
  let u = l.getContext(`2d`)!,
    d = new CanvasTexture(l);
  d.colorSpace = SRGBColorSpace;
  d.anisotropy = 4;
  let f = e,
    p = (e: string[]) => {
      f = e;
      u.clearRect(0, 0, t, n);
      c && ((u.fillStyle = c), u.fillRect(0, 0, t, n));
      u.font = r;
      u.fillStyle = i;
      u.textBaseline = `top`;
      u.textAlign = a;
      // (the font names a px size)
      let l = parseFloat(r.match(/(\d+)px/)![1]),
        p = a === `left` ? s : a === `right` ? t - s : t / 2;
      e.forEach((e, t) => u.fillText(e, p, s + t * l * o));
      d.needsUpdate = true;
    };
  return (
    p(e),
    document.fonts &&
      !document.fonts.check(r) &&
      document.fonts.load(r).then(
        () => {
          f.length && p(f);
        },
        () => {},
      ),
    {
      texture: d,
      canvas: l,
      ctx: u,
      draw: p,
    }
  );
}
function createHologramTextMaterial(
  e: Texture,
  t: ColorRepresentation = `#ffffff`,
  n = 1,
  { flicker: r = 0.1 }: { flicker?: number } = {},
) {
  return new ShaderMaterial({
    uniforms: {
      map: {
        value: e,
      },
      uColor: {
        value: new Color(t).multiplyScalar(n),
      },
      uOpacity: {
        value: 1,
      },
      uFlicker: {
        value: r,
      },
      ...sharedUniforms,
      ...fogUniforms,
    },
    transparent: true,
    depthWrite: false,
    blending: 2,
    side: 2,
    vertexShader: `
      varying vec2 vUv; varying vec3 vWorld;
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform sampler2D map; uniform vec3 uColor; uniform float uOpacity, uFlicker;
      varying vec2 vUv; varying vec3 vWorld;
      ${SHARED_UNIFORMS_GLSL}
      ${NOISE_GLSL}
      ${FOG_GLSL}
      void main(){
        vec4 t = texture2D(map, vUv);
        float fl = 1.0 - uFlicker * step(0.93, hash12(vec2(floor(uTime * 24.0), vWorld.x)));
        float scan = 0.85 + 0.15 * sin(vUv.y * 140.0 + uTime * 6.0);
        vec3 col = uColor * t.rgb * t.a * uOpacity * fl * scan;
        gl_FragColor = vec4(col * fogTransmittance(cameraPosition, vWorld), 1.0);
      }`,
  });
}
/** A floating hologram label: its plane size, colour and brightness, and the text canvas's options. */
export interface HologramLabelOptions extends TextTextureOptions {
  w?: number;
  h?: number;
  intensity?: number;
}

export function createHologramLabel(
  e: string[],
  { w: t = 2.4, h: n = 0.6, color: r = `#ff3322`, intensity: i = 2.2, ...a }: HologramLabelOptions = {},
) {
  let o = createTextTexture(e, a),
    s = createHologramTextMaterial(o.texture, r, i),
    c = new Mesh(new PlaneGeometry(t, n), s);
  return ((c.renderOrder = 20), (c.userData.draw = o.draw), c);
}
/** A laser line: its width, colour and brightness, gaps along it (distances from the middle), and its travelling spark. */
export interface LaserLineOptions {
  width?: number;
  color?: ColorRepresentation;
  intensity?: number;
  gaps?: number[];
  centerGap?: number;
  segments?: number;
  spark?: number;
}

export function createLaserLine(
  e: Vector3Tuple,
  t: Vector3Tuple,
  {
    width: n = 0.32,
    color: r = `#ff2a18`,
    intensity: i = 5,
    gaps: a = [],
    centerGap: o = 0,
    segments: s = 96,
    spark: c = 1,
  }: LaserLineOptions = {},
) {
  let l = new Float32Array((s + 1) * 2 * 3),
    u = new Float32Array((s + 1) * 2),
    d = new Float32Array((s + 1) * 2),
    f: number[] = [];
  for (let e = 0; e <= s; e++) {
    for (let t = 0; t < 2; t++) ((u[e * 2 + t] = e / s), (d[e * 2 + t] = t === 0 ? -1 : 1));
    if (e < s) {
      let t = e * 2;
      f.push(t, t + 1, t + 2, t + 1, t + 3, t + 2);
    }
  }
  let p = new BufferGeometry();
  p.setAttribute(`position`, new BufferAttribute(l, 3));
  p.setAttribute(`aT`, new BufferAttribute(u, 1));
  p.setAttribute(`aSide`, new BufferAttribute(d, 1));
  p.setIndex(f);
  let m = new Float32Array(8);
  a.slice(0, 8).forEach((e, t) => (m[t] = e));
  let h = {
      uA: {
        value: new Vector3(...e),
      },
      uB: {
        value: new Vector3(...t),
      },
      uWidth: {
        value: n,
      },
      uColor: {
        value: new Color(r).multiplyScalar(i),
      },
      uGaps: {
        value: m,
      },
      uGapCount: {
        value: Math.min(8, a.length),
      },
      uCenterGap: {
        value: o,
      },
      uOpacity: {
        value: 1,
      },
      uSpark: {
        value: c,
      },
      ...sharedUniforms,
      ...fogUniforms,
    },
    g = new Mesh(
      p,
      new ShaderMaterial({
        uniforms: h,
        transparent: true,
        depthWrite: false,
        blending: 2,
        side: 2,
        vertexShader: `
      attribute float aT; attribute float aSide;
      uniform vec3 uA, uB; uniform float uWidth;
      varying float vX; varying float vT; varying float vLen; varying vec3 vWorld;
      void main(){
        vec3 A = (modelMatrix * vec4(uA, 1.0)).xyz;
        vec3 B = (modelMatrix * vec4(uB, 1.0)).xyz;
        vec3 P = mix(A, B, aT);
        vec3 dir = normalize(B - A);
        vec3 view = normalize(cameraPosition - P);
        vec3 side = normalize(cross(dir, view));
        float w = uWidth * (1.0 + distance(P, cameraPosition) * 0.004);
        P += side * aSide * w;
        vX = aSide; vT = aT; vLen = length(B - A); vWorld = P;
        gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
      }`,
        fragmentShader: `
      uniform vec3 uColor; uniform float uGaps[8]; uniform int uGapCount; uniform float uCenterGap, uOpacity, uSpark;
      varying float vX; varying float vT; varying float vLen; varying vec3 vWorld;
      ${SHARED_UNIFORMS_GLSL}
      ${NOISE_GLSL}
      ${FOG_GLSL}
      void main(){
        float x = vX;
        float core = exp(-x * x * 420.0);
        float mid = exp(-x * x * 40.0) * 0.35;
        float glow = exp(-x * x * 5.0) * 0.12;
        float s = (vT - 0.5) * vLen;
        float mask = smoothstep(uCenterGap, uCenterGap + 0.04, abs(s));
        for (int i = 0; i < 8; i++) {
          if (i >= uGapCount) break;
          mask *= smoothstep(0.05, 0.1, abs(abs(s) - uGaps[i]));
        }
        float endFade = smoothstep(0.0, 0.06, vT) * smoothstep(1.0, 0.94, vT);
        float fl = 0.92 + 0.08 * sin(uTime * 53.0 + vT * 9.0) - 0.25 * step(0.97, hash12(vec2(floor(uTime * 30.0), 3.0)));
        float sq = (fract(vT - uTime * 0.23) - 0.5) * vLen * 1.2;
        float sp = exp(-sq * sq) * uSpark;
        vec3 col = uColor * ((core * 3.0 + mid) * mask + glow * (0.6 + 0.4 * mask)) * endFade * fl;
        col += uColor * sp * (core * 6.0 + mid * 2.0) * endFade;
        col *= uOpacity * fogTransmittance(cameraPosition, vWorld);
        gl_FragColor = vec4(col, 1.0);
      }`,
      }),
    );
  return (
    (g.frustumCulled = false),
    (g.renderOrder = 21),
    {
      mesh: g,
      uniforms: h,
    }
  );
}
