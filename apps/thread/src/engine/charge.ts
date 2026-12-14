import { Color, Group, Mesh, RingGeometry, ShaderMaterial, TorusGeometry } from "three";
import { NOISE_GLSL } from "./glsl-lib";

const CHARGE_SHADER = {
  vertex: `
    varying vec2 vUv; varying vec3 vW;
    void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragment: `
    uniform vec3 uCol; uniform float uAmt, uT, uSeed;
    varying vec2 vUv; varying vec3 vW;
    ${NOISE_GLSL}
    void main(){
      // energy, not a hoop: it runs round the ring in broken, flickering arcs
      float a = vUv.x * 6.2831853;
      float n = snoise(vec3(cos(a) * 2.2, sin(a) * 2.2, uT * 1.7 + uSeed)) * 0.5 + 0.5;
      float arcs = smoothstep(0.45, 0.82, n);
      float core = 1.0 - abs(vUv.y - 0.5) * 2.0;
      // never a bright bar across the lens when the camera is right up against him
      float near = smoothstep(0.3, 1.1, distance(vW, cameraPosition));
      gl_FragColor = vec4(uCol * uAmt * (0.06 + arcs * 1.5) * core * near, 1.0);
    }`,
};
function createChargeMaterial(e: number) {
  return new ShaderMaterial({
    uniforms: {
      uCol: {
        value: new Color(`#d9c8ff`).multiplyScalar(3),
      },
      uAmt: {
        value: 0,
      },
      uT: {
        value: 0,
      },
      uSeed: {
        value: e,
      },
    },
    vertexShader: CHARGE_SHADER.vertex,
    fragmentShader: CHARGE_SHADER.fragment,
    transparent: true,
    blending: 2,
    depthWrite: false,
    side: 2,
    toneMapped: false,
  });
}
/** One frame of the charge: how far it has built, the lead ring, the shock wave, and where on the figure. */
export interface ChargeParams {
  charge?: number;
  lead?: number;
  shock?: number;
  foot?: number;
  head?: number;
  x?: number;
  z?: number;
  r?: number;
  t?: number;
}

export function createCharge() {
  let e = new Group();
  e.name = `charge`;
  let t = new TorusGeometry(1, 0.012, 6, 160);
  t.rotateX(Math.PI / 2);
  let n = [0, 1, 2].map((n) => {
      let r = new Mesh(t, createChargeMaterial(n * 7.3));
      return ((r.renderOrder = 40), (r.frustumCulled = false), e.add(r), r);
    }),
    r = new RingGeometry(0.96, 1, 160, 1);
  r.rotateX(-Math.PI / 2);
  let i = new Mesh(r, createChargeMaterial(31));
  i.material.uniforms.uCol.value.set(`#fff0c8`).multiplyScalar(4);
  i.renderOrder = 41;
  i.frustumCulled = false;
  e.add(i);
  let a = new Color(),
    o = new Color(`#b9a0ff`),
    s = new Color(`#fff0c4`),
    c = (e: number) => 0.3 + 12 * (1 - (1 - e) ** 2.2);
  return {
    group: e,
    shockRadius: c,
    set({
      charge: t = 0,
      lead: r = 0,
      shock: l = 0,
      foot: u = 0,
      head: d = 2,
      x: f = 0,
      z: p = 0,
      r: m = 0.5,
      t: h = 0,
    }: ChargeParams) {
      if (((e.visible = t > 0.002 || (l > 0 && l < 1)), !e.visible)) return;
      let g = d - u;
      a.copy(o).lerp(s, Math.min(1, t));
      n.forEach((e, n) => {
        let i = e.material.uniforms;
        i.uT.value = h;
        let o, s;
        n === 0
          ? ((o = Math.min(1, r)), (s = 0.35 * (1 - o) + 0.65 * Math.sin(Math.PI * o)))
          : ((o = (h * 0.5 + n / 2) % 1), (s = Math.sin(Math.PI * o)));
        e.position.set(f, u + o * g, p);
        e.scale.setScalar(m * (1.15 - 0.35 * (Math.abs(o - 0.45) * 2) ** 2));
        i.uAmt.value = s * t * (n === 0 ? 1.2 : 0.7);
        i.uCol.value.copy(a).multiplyScalar(2);
      });
      i.visible = l > 0 && l < 1;
      i.visible &&
        (i.position.set(f, u + g * 0.42, p),
        i.scale.setScalar(c(l)),
        (i.material.uniforms.uAmt.value = (1 - l) ** 1.5 * 1.8),
        (i.material.uniforms.uT.value = h));
    },
  };
}
export type Charge = ReturnType<typeof createCharge>;
