import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  SphereGeometry,
} from "three";
import type { Camera } from "three";
import { FOG_GLSL, fogUniforms } from "./fog";
import { NOISE_GLSL } from "./glsl-lib";
import type { Look } from "./looks";
import { mulberry32 } from "./math";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";

export function createSky() {
  let e = {
      uSkyTop: {
        value: new Color(),
      },
      uSkyHorizon: {
        value: new Color(),
      },
      uSkyBottom: {
        value: new Color(),
      },
      uNebA: {
        value: new Color(),
      },
      uNebB: {
        value: new Color(),
      },
      uNebAmt: {
        value: 0.5,
      },
      uSkyFog: {
        value: 0.3,
      },
      uHorizonY: {
        value: 0,
      },
      uSkyK: {
        value: 3,
      },
      ...fogUniforms,
      ...sharedUniforms,
    },
    t = new ShaderMaterial({
      uniforms: e,
      side: 1,
      depthWrite: false,
      vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
      fragmentShader: `
      varying vec3 vDir;
      uniform vec3 uSkyTop, uSkyHorizon, uSkyBottom, uNebA, uNebB;
      uniform float uNebAmt, uSkyFog, uHorizonY, uSkyK;
      ${SHARED_UNIFORMS_GLSL}
      ${NOISE_GLSL}
      ${FOG_GLSL}
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y - uHorizonY;
        vec3 col = y > 0.0
          ? mix(uSkyHorizon, uSkyTop, 1.0 - exp(-y * uSkyK))
          : mix(uSkyHorizon, uSkyBottom, 1.0 - exp(y * uSkyK * 1.6));
        if (uNebAmt > 0.001) {
          vec3 q = d * 1.65;
          float cd = max(dot(d, uRayD), 0.0);
          q -= uRayD * pow(cd, 10.0) * 0.28 * (0.4 + uCursorVel);
          q += vec3(uTime * 0.0035, uTime * 0.001, uTime * 0.002);
          vec3 w = vec3(fbm3(q + 1.7), fbm3(q + 9.2), fbm3(q + 4.4));
          float n = fbm5(q * 1.25 + w * 1.7);
          float neb = smoothstep(-0.15, 0.8, n);
          neb = neb * neb * (0.55 + 0.45 * smoothstep(-0.2, 0.5, w.y));
          vec3 nc = mix(uNebA, uNebB, smoothstep(-0.25, 0.45, w.x));
          float fil = pow(max(1.0 - abs(fbm3(q * 3.1 + w * 2.2)), 0.0), 7.0);
          col += nc * (neb * 1.4 + fil * 0.5) * uNebAmt;
          col *= 1.0 - smoothstep(0.15, 0.7, fbm3(q * 2.3 - w * 1.3)) * 0.6 * uNebAmt;
        }
        col = mix(col, uFogColor, uSkyFog * (1.0 - smoothstep(0.0, 0.55, abs(y))));
        vec3 far = cameraPosition + d * 1800.0;
        col += fogScatter(cameraPosition, far, uGlowPos, uGlowColor);
        col += fogScatter(cameraPosition, far, uGlowPos2, uGlowColor2);
        gl_FragColor = vec4(col, 1.0);
      }`,
    }),
    n = new Mesh(new SphereGeometry(10, 48, 24), t);
  n.frustumCulled = false;
  n.renderOrder = 1e4;
  let r = 5200,
    i = mulberry32(7),
    a = new Float32Array(r * 3),
    o = new Float32Array(r * 2);
  for (let e = 0; e < r; e++) {
    let t = i() * 2 - 1,
      n = i() * Math.PI * 2,
      r = Math.sqrt(1 - t * t);
    a[e * 3] = Math.cos(n) * r;
    a[e * 3 + 1] = t;
    a[e * 3 + 2] = Math.sin(n) * r;
    o[e * 2] = i();
    o[e * 2 + 1] = i() ** 6;
  }
  let s = new BufferGeometry();
  s.setAttribute(`position`, new BufferAttribute(a, 3));
  s.setAttribute(`aSeed`, new BufferAttribute(o, 2));
  let c = {
      uStars: {
        value: 1,
      },
      uHorizonY: e.uHorizonY,
      ...sharedUniforms,
    },
    l = new Points(
      s,
      new ShaderMaterial({
        uniforms: c,
        transparent: true,
        depthWrite: false,
        blending: 2,
        vertexShader: `
      attribute vec2 aSeed;
      varying float vA;
      varying vec3 vCol;
      uniform float uStars, uHorizonY;
      ${SHARED_UNIFORMS_GLSL}
      void main(){
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position * 10.0, 1.0);
        gl_Position = p.xyww;
        float tw = 0.65 + 0.35 * sin(uTime * (1.0 + aSeed.x * 3.0) + aSeed.x * 40.0);
        float big = aSeed.y;
        gl_PointSize = (1.0 + big * 3.2) * uPixelRatio;
        vA = uStars * tw * (0.35 + big * 2.2) * smoothstep(-0.08, 0.12, position.y - uHorizonY * 0.5);
        vCol = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.85, 0.7), aSeed.x);
      }`,
        fragmentShader: `
      varying float vA;
      varying vec3 vCol;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float a = smoothstep(0.5, 0.0, d);
        a *= a;
        gl_FragColor = vec4(vCol * vA * a * 3.0, 1.0);
      }`,
      }),
    );
  l.frustumCulled = false;
  l.renderOrder = -999;
  let u = new Group();
  return (
    u.add(n, l),
    {
      group: u,
      update(t: Camera, n: Look) {
        u.position.copy(t.position);
        e.uSkyTop.value.copy(n.skyTop);
        e.uSkyHorizon.value.copy(n.skyHorizon);
        e.uSkyBottom.value.copy(n.skyBottom);
        e.uNebA.value.copy(n.nebA);
        e.uNebB.value.copy(n.nebB);
        e.uNebAmt.value = n.nebAmt;
        e.uSkyFog.value = n.skyFog;
        e.uHorizonY.value = n.horizonY;
        e.uSkyK.value = n.skyK;
        c.uStars.value = n.stars;
        l.visible = n.stars > 0.01;
      },
    }
  );
}
export type Sky = ReturnType<typeof createSky>;
