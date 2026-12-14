import {
  BufferGeometry,
  Camera,
  Data3DTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  NearestFilter,
  RGBAFormat,
  RepeatWrapping,
  ShaderMaterial,
  UnsignedByteType,
  WebGLRenderTarget,
} from "three";
import type { WebGLRenderer } from "three";

const NOISE_TILE_SIZE = 128;
const NOISE_PERIOD = 16;
const NOISE_TILES_PER_ROW = 16;
const NOISE_BAKE_FRAG = `
vec3 h33(vec3 p3){ p3 = fract(p3 * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yxx) * p3.zyx); }
// a unit vector at each corner of the lattice, the lattice wrapping every PERIOD cells
vec3 G(vec3 i){ return normalize(h33(mod(i, ${NOISE_PERIOD}.0) + 0.5) * 2.0 - 1.0); }
void main(){
  // the slices are laid out side by side: which one this pixel is in, and where in it
  vec2 px = floor(gl_FragCoord.xy);
  vec2 tile = floor(px / ${NOISE_TILE_SIZE}.0);
  vec3 x = (vec3(px - tile * ${NOISE_TILE_SIZE}.0, tile.y * ${NOISE_TILES_PER_ROW}.0 + tile.x) + 0.5) * (${NOISE_PERIOD}.0 / ${NOISE_TILE_SIZE}.0);
  vec3 i = floor(x), f = fract(x);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec3 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  vec3 ga = G(i), gb = G(i + vec3(1, 0, 0)), gc = G(i + vec3(0, 1, 0)), gd = G(i + vec3(1, 1, 0));
  vec3 ge = G(i + vec3(0, 0, 1)), gf = G(i + vec3(1, 0, 1)), gg = G(i + vec3(0, 1, 1)), gh = G(i + vec3(1, 1, 1));
  float va = dot(ga, f), vb = dot(gb, f - vec3(1, 0, 0)), vc = dot(gc, f - vec3(0, 1, 0)), vd = dot(gd, f - vec3(1, 1, 0));
  float ve = dot(ge, f - vec3(0, 0, 1)), vf = dot(gf, f - vec3(1, 0, 1)), vg = dot(gg, f - vec3(0, 1, 1)), vh = dot(gh, f - vec3(1, 1, 1));
  float k = -va + vb + vc - vd + ve - vf - vg + vh;
  float v = va + u.x * (vb - va) + u.y * (vc - va) + u.z * (ve - va) + u.x * u.y * (va - vb - vc + vd) + u.y * u.z * (va - vc - ve + vg) + u.z * u.x * (va - vb - ve + vf) + k * u.x * u.y * u.z;
  vec3 d = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.z * (ge - ga) + u.x * u.y * (ga - gb - gc + gd) + u.y * u.z * (ga - gc - ge + gg) + u.z * u.x * (ga - gb - ge + gf) + (-ga + gb + gc - gd + ge - gf - gg + gh) * u.x * u.y * u.z
         + du * (vec3(vb, vc, ve) - va + u.yzx * vec3(va - vb - vc + vd, va - vc - ve + vg, va - vb - ve + vf) + u.zxy * vec3(va - vb - ve + vf, va - vb - vc + vd, va - vc - ve + vg) + u.yzx * u.zxy * k);
  // the noise stays inside ±0.66 and its slope inside ±2: spread each over the 8 bits
  gl_FragColor = vec4(v / 1.32 + 0.5, d / 4.0 + 0.5);
}`;
export function bakeNoiseTexture(e: WebGLRenderer): Data3DTexture {
  let t = 2048,
    n = 1024,
    r = new WebGLRenderTarget(t, n, {
      depthBuffer: false,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      generateMipmaps: false,
    }),
    i = new BufferGeometry();
  i.setAttribute(`position`, new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  let a = new ShaderMaterial({
      vertexShader: `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: NOISE_BAKE_FRAG,
      depthTest: false,
      depthWrite: false,
    }),
    s = new Mesh(i, a);
  s.frustumCulled = false;
  let c = e.getRenderTarget();
  e.setRenderTarget(r);
  e.render(s, new Camera());
  let u = new Uint8Array(t * n * 4);
  e.readRenderTargetPixels(r, 0, 0, t, n, u);
  e.setRenderTarget(c);
  r.dispose();
  i.dispose();
  a.dispose();
  let d = new Uint8Array(16384 * NOISE_TILE_SIZE * 4);
  for (let e = 0; e < NOISE_TILE_SIZE; e++) {
    let n = e % NOISE_TILES_PER_ROW,
      r = (e / NOISE_TILES_PER_ROW) | 0;
    for (let i = 0; i < NOISE_TILE_SIZE; i++) {
      let a = ((r * NOISE_TILE_SIZE + i) * t + n * NOISE_TILE_SIZE) * 4;
      d.set(u.subarray(a, a + 512), (e * NOISE_TILE_SIZE + i) * 512);
    }
  }
  let f = new Data3DTexture(d, NOISE_TILE_SIZE, NOISE_TILE_SIZE, NOISE_TILE_SIZE);
  return (
    (f.format = RGBAFormat),
    (f.type = UnsignedByteType),
    (f.minFilter = LinearMipmapLinearFilter),
    (f.magFilter = LinearFilter),
    (f.wrapS = f.wrapT = f.wrapR = RepeatWrapping),
    (f.generateMipmaps = true),
    (f.needsUpdate = true),
    e.initTexture(f),
    f
  );
}
