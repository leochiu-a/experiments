import { FOG_GLSL } from "./fog.js";
import { NOISE_GLSL } from "./glsl-lib.js";
import { SHARED_UNIFORMS_GLSL } from "./shared-uniforms.js";

export const THERMAL_SCAN_VERTEX = `
  varying vec3 vN; varying vec3 vWorld; varying vec3 vObj;
  uniform float uGlitch;
  ${SHARED_UNIFORMS_GLSL}
  ${NOISE_GLSL}
  void main(){
    vec3 p = position;
    float band = floor(p.y * 18.0 + uTime * 7.0);
    float g = step(0.9, hash12(vec2(band, floor(uTime * 12.0)))) * uGlitch;
    p.x += g * (hash11(band) - 0.5) * 0.25;
    vObj = p;
    vec4 w = modelMatrix * vec4(p, 1.0);
    vWorld = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
export const THERMAL_SCAN_FRAGMENT = `
  varying vec3 vN; varying vec3 vWorld; varying vec3 vObj;
  uniform float uOpacity, uGlitch;
  ${SHARED_UNIFORMS_GLSL}
  ${NOISE_GLSL}
  ${FOG_GLSL}
  vec3 thermal(float t){
    t = clamp(t, 0.0, 1.0);
    vec3 a = vec3(0.05, 0.9, 0.35), b = vec3(0.95, 0.95, 0.15), c = vec3(1.0, 0.35, 0.05), d = vec3(1.0, 0.1, 0.25);
    return t < 0.4 ? mix(a, b, t / 0.4) : t < 0.75 ? mix(b, c, (t - 0.4) / 0.35) : mix(c, d, (t - 0.75) / 0.25);
  }
  void main(){
    vec3 V = normalize(cameraPosition - vWorld);
    float fres = pow(max(1.0 - abs(dot(normalize(vN), V)), 0.0), 1.6);
    float heat = 0.55 - vObj.y * 0.22 + fbm3(vObj * 2.2 + uTime * 0.15) * 0.35 - fres * 0.45;
    float scan = 0.55 + 0.45 * sin(vObj.y * 160.0 - uTime * 5.0);
    float sweep = smoothstep(0.08, 0.0, abs(fract(vObj.y * 0.3 - uTime * 0.18) - 0.5) - 0.44);
    vec3 col = thermal(heat) * (0.12 + fres * 1.6) * scan;
    col += vec3(0.5, 1.0, 0.7) * sweep * 0.9;
    col *= uOpacity * (1.0 - uGlitch * 0.3 * step(0.5, hash12(vec2(floor(uTime * 20.0), 1.0))));
    gl_FragColor = vec4(col * fogTransmittance(cameraPosition, vWorld), 1.0);
  }`;
