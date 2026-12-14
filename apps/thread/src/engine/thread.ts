import { CatmullRomCurve3, Color, Mesh, ShaderMaterial, TubeGeometry, Vector3 } from "three";
import { FOG_GLSL, fogUniforms } from "./fog";
import { CURSOR_AWAY_GLSL } from "./glsl-lib";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";

export function createThread(e: Vector3[], { closed: t = true } = {}) {
  let n = new CatmullRomCurve3(e, t, `centripetal`, 0.5),
    r = n.getLength(),
    i = new TubeGeometry(n, Math.min(9e3, Math.floor(r * 3)), 1, 6, t),
    a = {
      uColor: {
        value: new Color(`#ff2a1a`).multiplyScalar(3.2),
      },
      uRadius: {
        value: 0.022,
      },
      uMinPx: {
        value: 9e-4,
      },
      uLength: {
        value: r,
      },
      uHead: {
        value: 0,
      },
      uHeadAmt: {
        value: 1,
      },
      uPluck: {
        value: 1,
      },
      uGain: {
        value: 1,
      },
      ...sharedUniforms,
      ...fogUniforms,
    },
    o = new Mesh(
      i,
      new ShaderMaterial({
        uniforms: a,
        vertexShader: `
      uniform float uRadius, uMinPx, uLength, uPluck;
      varying vec2 vUv;
      varying vec3 vWorld;
      varying vec3 vN;
      ${SHARED_UNIFORMS_GLSL}
      ${CURSOR_AWAY_GLSL}
      void main(){
        vec3 center = position - normal;
        float dist = distance(center, cameraPosition);
        float r = max(uRadius, dist * uMinPx);
        float d, along;
        vec3 away = cursorAway(center, d, along);
        float infl = exp(-d * d / (0.5 + along * 0.01)) * smoothstep(140.0, 0.0, along);
        float L = uv.x * uLength;
        // A resting cursor only nudges the thread aside; the string rings when the cursor moves.
        float wob = sin(uTime * 34.0 - L * 1.7) * uCursorVel;
        center += away * infl * (0.12 + 0.5 * uCursorVel + wob * 0.25) * uPluck;
        vec3 wp = center + normal * r;
        vUv = uv;
        vWorld = wp;
        vN = normal;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,
        fragmentShader: `
      uniform vec3 uColor;
      uniform float uLength, uHead, uHeadAmt, uGain;
      varying vec2 vUv;
      varying vec3 vWorld;
      varying vec3 vN;
      ${SHARED_UNIFORMS_GLSL}
      ${FOG_GLSL}
      void main(){
        vec3 V = normalize(cameraPosition - vWorld);
        float facing = abs(dot(normalize(vN), V));
        float L = vUv.x * uLength;
        float train = pow(0.5 + 0.5 * sin(L * 0.21 - uTime * 4.2), 36.0);
        float fine = pow(0.5 + 0.5 * sin(L * 1.9 - uTime * 11.0), 12.0) * 0.35;
        float hd = (L - uHead) / 7.0;
        float head = exp(-hd * hd) * uHeadAmt;
        float core = pow(facing, 1.6);
        float near = mix(0.35, 1.0, smoothstep(0.6, 5.0, distance(cameraPosition, vWorld)));
        vec3 col = uColor * uGain * near * (0.45 + 1.3 * core) * (1.0 + train * 2.4 + fine + head * 5.0);
        col += vec3(1.0, 0.82, 0.76) * (train * 0.9 + head * 2.5) * core * uGain * near;
        col = applyFog(col, vWorld);
        gl_FragColor = vec4(col, 1.0);
      }`,
      }),
    );
  o.frustumCulled = false;
  let s = 2400,
    c = n.getSpacedPoints(s),
    l = 0,
    u = new Vector3();
  return {
    mesh: o,
    curve: n,
    length: r,
    uniforms: a,
    /** Arc length of the thread point nearest `e`, searched first around the last answer. */
    nearestL(e: Vector3) {
      let n = 1 / 0,
        i = l;
      for (let r = -260; r <= 260; r++) {
        let a = l + r;
        if (t) a = (a + s) % s;
        else if (a < 0 || a > s) continue;
        let o = u.copy(c[a]).sub(e).lengthSq();
        o < n && ((n = o), (i = a));
      }
      if (n > 900)
        for (let t = 0; t < s; t += 4) {
          let r = u.copy(c[t]).sub(e).lengthSq();
          r < n && ((n = r), (i = t));
        }
      return ((l = i), (i / s) * r);
    },
  };
}
export type Thread = ReturnType<typeof createThread>;
