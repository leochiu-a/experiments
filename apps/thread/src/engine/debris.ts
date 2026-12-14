import type { BufferGeometry, Camera } from "three";
import {
  Color,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  TetrahedronGeometry,
  Vector3,
} from "three";
import type { Look } from "./looks";
import { injectGlsl, patchMaterial } from "./material-patch";
import { mulberry32 } from "./math";

function createChipGeometry(e: number, t: number) {
  let n = mulberry32(t),
    r: BufferGeometry =
      e === 0
        ? new IcosahedronGeometry(1, 0)
        : e === 1
          ? new TetrahedronGeometry(1, 0)
          : new OctahedronGeometry(1, 0);
  r.index && (r = r.toNonIndexed());
  let i = r.attributes.position,
    a = new Map();
  for (let t = 0; t < i.count; t++) {
    let r = `${i.getX(t).toFixed(3)}|${i.getY(t).toFixed(3)}|${i.getZ(t).toFixed(3)}`,
      o = a.get(r);
    o || ((o = [0.6 + n() * 0.7, 0.6 + n() * 0.7, 0.6 + n() * 0.7]), a.set(r, o));
    i.setXYZ(t, i.getX(t) * o[0], i.getY(t) * o[1] * (e === 2 ? 0.32 : 1), i.getZ(t) * o[2]);
  }
  return (r.deleteAttribute(`uv`), r.computeVertexNormals(), r);
}
export function createChipField({ count: e = 9e3, box: t = 26, seed: n = 5 } = {}) {
  let r = mulberry32(n),
    i = new Group(),
    a = {
      uCamPos: {
        value: new Vector3(),
      },
      uBox: {
        value: t,
      },
      uScale: {
        value: 1,
      },
      uRepel: {
        value: 1,
      },
      uEmis: {
        value: new Color(0, 0, 0),
      },
      uHot: {
        value: new Color(`#ffffff`),
      },
    },
    o = patchMaterial(
      new MeshStandardMaterial({
        color: `#8d8a86`,
        roughness: 0.55,
        metalness: 0.25,
        flatShading: true,
      }),
      {
        key: `debris-field`,
        uniforms: a,
        vertex: (e) => (
          (e = injectGlsl(
            e,
            `#include <common>`,
            `
        attribute vec3 aPos; attribute vec4 aRot; attribute vec4 aProps;
        uniform vec3 uCamPos; uniform float uBox, uScale, uRepel;
        varying float vTone; varying float vInfl;
      `,
          )),
          injectGlsl(
            e,
            `#include <begin_vertex>`,
            `
        {
          vec3 drift = vec3(uTime * 0.004, uTime * 0.007, uTime * 0.003) * aProps.z;
          vec3 local = fract(aPos + drift - uCamPos / uBox) - 0.5;
          vec3 c = uCamPos + local * uBox;
          vec3 al = abs(local) * 2.0;
          float edge = 1.0 - smoothstep(0.72, 1.0, max(al.x, max(al.y, al.z)));
          float dist, along;
          vec3 away = cursorAway(c, dist, along);
          float infl = exp(-dist * dist / (0.3 + along * 0.014)) * smoothstep(50.0, 0.0, along);
          c += away * infl * (0.45 + uCursorVel * 1.4) * uRepel;
          float nearFade = smoothstep(0.5, 2.2, distance(c, cameraPosition));
          float sc = aProps.x * edge * nearFade * uScale;
          float ang = aRot.w + uTime * aProps.y + infl * (2.6 + sin(uTime * 3.0 + aRot.w) * 0.6);
          vec3 ax = normalize(aRot.xyz);
          vec3 v = transformed * sc;
          float ca = cos(ang), sa = sin(ang);
          v = v * ca + cross(ax, v) * sa + ax * dot(ax, v) * (1.0 - ca);
          transformed = c + v;
          vTone = aProps.w;
          vInfl = infl;
        }
      `,
          )
        ),
        fragment: (e) => (
          (e = injectGlsl(
            e,
            `#include <common>`,
            `varying float vTone; varying float vInfl; uniform vec3 uEmis, uHot;`,
          )),
          (e = injectGlsl(e, `#include <color_fragment>`, `diffuseColor.rgb *= mix(0.35, 1.25, vTone);`)),
          injectGlsl(
            e,
            `#include <emissivemap_fragment>`,
            `totalEmissiveRadiance += uEmis * (0.6 + vTone) + uHot * vInfl * 0.35;`,
          )
        ),
      },
    ),
    s = [0, 1, 2],
    c = Math.ceil(e / s.length);
  for (let e of s) {
    let t = createChipGeometry(e, n * 31 + e),
      a = new InstancedBufferGeometry();
    a.setAttribute(`position`, t.attributes.position);
    a.setAttribute(`normal`, t.attributes.normal);
    let s = new Float32Array(c * 3),
      l = new Float32Array(c * 4),
      u = new Float32Array(c * 4);
    for (let e = 0; e < c; e++) {
      s[e * 3] = r();
      s[e * 3 + 1] = r();
      s[e * 3 + 2] = r();
      l[e * 4] = r() - 0.5;
      l[e * 4 + 1] = r() - 0.5;
      l[e * 4 + 2] = r() - 0.5;
      l[e * 4 + 3] = r() * 6.28;
      let t = r();
      u[e * 4] = 0.005 + t * t * t * 0.03 + (r() < 0.012 ? 0.025 : 0);
      u[e * 4 + 1] = (0.15 + r() * 1.1) * (r() < 0.5 ? -1 : 1);
      u[e * 4 + 2] = 0.3 + r() * 1.4;
      u[e * 4 + 3] = r();
    }
    a.setAttribute(`aPos`, new InstancedBufferAttribute(s, 3));
    a.setAttribute(`aRot`, new InstancedBufferAttribute(l, 4));
    a.setAttribute(`aProps`, new InstancedBufferAttribute(u, 4));
    a.instanceCount = c;
    let d = new Mesh(a, o);
    d.frustumCulled = false;
    i.add(d);
  }
  let l = new Color();
  return {
    group: i,
    uniforms: a,
    update(e: Camera, t: Look) {
      a.uScale.value = t.chips ?? 1;
      i.visible = a.uScale.value > 0.01;
      a.uCamPos.value.copy(e.position);
      o.color.setRGB(0.3, 0.3, 0.3).lerp(l.copy(t.dust).multiplyScalar(0.35), 0.5);
      a.uEmis.value.copy(t.dust).multiplyScalar(0.012 * t.dustAmt);
      a.uHot.value.copy(t.dust).multiplyScalar(0.6);
    },
  };
}
export type ChipField = ReturnType<typeof createChipField>;
