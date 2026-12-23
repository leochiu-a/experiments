import { Mesh, NoColorSpace, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2 } from "three";
import { href } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";
import { makeStage } from "./stage";

const VERTEX = /* glsl */ `
varying vec2 at;
void main() { at = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`;

const FRAGMENT = /* glsl */ `
uniform sampler2D shade;
uniform float time, shown, tall;
uniform vec2 pushed;
varying vec2 at;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
void main() {
  vec2 p = tall > 1.0 ? vec2((at.x - 0.5) / tall + 0.5, at.y) : vec2(at.x, (at.y - 0.5) * tall + 0.5);
  // The twigs bend as one, the leaves on them tremble.
  float bend = (1.0 - p.y) * 0.6 + 0.4;
  p += vec2(sin(time * 0.7 + p.y * 3.0), cos(time * 0.55 + p.x * 4.0)) * 0.009 * bend;
  p += (vec2(noise(p * 7.0 + time * 0.35), noise(p * 7.0 - time * 0.3)) - 0.5) * 0.014;
  p += pushed * bend;
  float leaf = texture2D(shade, p).r;
  float light = 0.55 + 0.45 * noise(p * 3.0 + time * 0.12);
  gl_FragColor = vec4(vec3(0.14, 0.12, 0.13), leaf * light * 0.14 * shown);
}`;

/** The shadow of leaves on the page, moved by the wind and by whoever sweeps past with the pointer. */
export function leaves(host: HTMLElement) {
  const speed = new Vector2();
  const pushed = new Vector2();
  let ready = false;
  const uniforms = {
    shade: { value: null as unknown },
    time: { value: 0 },
    shown: { value: 0 },
    tall: { value: 1 },
    pushed: { value: pushed },
  };
  const stage = makeStage(host, {
    // It is all blur; a sharper canvas would only cost.
    ratio: 1,
    sized: (width, height) => {
      uniforms.tall.value = height / width;
    },
    frame(seconds) {
      if (!ready) return false;
      uniforms.time.value += seconds;
      uniforms.shown.value = motionOn() ? Math.min(1, uniforms.shown.value + seconds * 1.2) : 1;
      // A spring back to rest.
      speed.addScaledVector(pushed, -18 * seconds).multiplyScalar(Math.exp(-4 * seconds));
      pushed.addScaledVector(speed, seconds);
      return motionOn();
    },
  });
  if (!stage) return () => {};
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
  });
  const quad = new Mesh(new PlaneGeometry(1, 1), material);
  quad.frustumCulled = false;
  stage.scene.add(quad);
  const texture = new TextureLoader().load(href(`/shade/${host.dataset.leaves}.webp`), () => {
    ready = true;
    stage.draw();
  });
  texture.colorSpace = NoColorSpace;
  uniforms.shade.value = texture;
  let last: PointerEvent | undefined;
  const move = (event: PointerEvent) => {
    if (last && event.timeStamp - last.timeStamp < 100) {
      speed.x = Math.max(-0.2, Math.min(0.2, speed.x - (event.clientX - last.clientX) * 0.0006));
      speed.y = Math.max(-0.2, Math.min(0.2, speed.y + (event.clientY - last.clientY) * 0.0006));
    }
    last = event;
  };
  if (motionOn()) addEventListener("pointermove", move, { passive: true });
  return () => {
    removeEventListener("pointermove", move);
    texture.dispose();
    stage.destroy();
  };
}
