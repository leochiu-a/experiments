import {
  BoxGeometry,
  ConeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  RingGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import type { Vector3Tuple } from "three";
import { createBust } from "./bust";
import { createDust } from "./dust";
import { FOG_GLSL, fogUniforms } from "./fog";
import { NOISE_GLSL } from "./glsl-lib";
import { createGrass } from "./grass";
import { createTextTexture } from "./hologram";
import { applyGroundEdgeMask } from "./material-patch";
import { clamp, createPerlin3, damp, mulberry32 } from "./math";
import { createMist } from "./mist";
import { createRockField, createRockGeometry } from "./rocks";
import { createColumnGeometry, createReliefSlabGeometry } from "./ruin-pieces";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";
import { createSurfaceMaterial } from "./surface-material";
import { THERMAL_SCAN_FRAGMENT, THERMAL_SCAN_VERTEX } from "./thermal-scan";
import { World } from "./world";
import type { WorldContext } from "./world";

/** The second world: the ruin, its bust and the green scanner. It adds nothing to `World`. */
export type MemoryWorld = World;

export function createMemoryWorld(e: WorldContext): MemoryWorld {
  let t = e.layout,
    n = new World({
      id: `memory`,
      index: 1,
      origin: t.memory,
      yaw: t.memoryYaw,
    }),
    r = mulberry32(200),
    i = createPerlin3(21),
    a = createSurfaceMaterial({
      key: `stone`,
      color: `#6f6b63`,
      roughness: 0.94,
      bump: 0.012,
      bumpFreq: 9,
      bump2: 0.004,
      bumpFreq2: 40,
      variation: 0.14,
      varFreq: 2.2,
      cracks: 0.8,
      crackFreq: 1.3,
      cavity: `#2a2d26`,
      cavityAmt: 0.22,
    }),
    o = createSurfaceMaterial({
      key: `rubble`,
      color: `#4a4a45`,
      roughness: 0.93,
      bump: 0.02,
      bumpFreq: 5,
      bump2: 0.006,
      bumpFreq2: 26,
      variation: 0.2,
      varFreq: 1.6,
      cavity: `#101310`,
      cavityAmt: 0.3,
    }),
    s = createSurfaceMaterial({
      key: `ground`,
      color: `#2a2c27`,
      roughness: 0.97,
      bump: 0.05,
      bumpFreq: 1.2,
      bump2: 0.015,
      bumpFreq2: 9,
      variation: 0.4,
      varFreq: 0.3,
      cavity: `#0a0c0a`,
      cavityAmt: 0.5,
    }),
    c = (e: number, t: number) => {
      let n = Math.hypot(e, t);
      return (
        1.3 * Math.exp(-(n * n) / 38) + i(e * 0.25, t * 0.25, 0) * 0.35 + i(e * 0.9, t * 0.9, 3) * 0.08 - 0.2
      );
    },
    l = new PlaneGeometry(70, 70, 200, 200);
  l.rotateX(-Math.PI / 2);
  let u = l.attributes.position;
  for (let e = 0; e < u.count; e++) u.setY(e, c(u.getX(e), u.getZ(e)));
  l.computeVertexNormals();
  let d = new Mesh(
    l,
    applyGroundEdgeMask(s, {
      radius: 35,
      rim: 1,
    }),
  );
  d.receiveShadow = true;
  n.group.add(d);
  let f = createRockField({
    count: 420,
    seed: 41,
    material: o,
    sizeMin: 0.05,
    sizeMax: 0.5,
    variants: 6,
    detail: 3,
    spin: 0,
    push: 0.12,
    rock: {
      amp: 0.1,
      cuts: 12,
      cutDepth: 0.42,
      cutJitter: 0.3,
      flat: 1,
    },
    placer: (e, t) => {
      let n = t() * Math.PI * 2,
        r = t() ** 0.7 * 8.5,
        i = Math.cos(n) * r,
        a = Math.sin(n) * r;
      e.set(i, c(i, a) + 0.05, a);
    },
  });
  f.meshes.forEach((e) => {
    e.receiveShadow = true;
    e.castShadow = true;
  });
  n.group.add(f.group);
  let p = [];
  for (let e = 0; e < 9; e++) {
    let t = new Mesh(
        createRockGeometry({
          seed: 500 + e,
          detail: 3,
          amp: 0.08,
          cuts: 12,
          cutDepth: 0.42,
          cutJitter: 0.15,
          flat: 1,
          scale: [1.3, 0.7, 1],
        }),
        a,
      ),
      i = r() * Math.PI * 2,
      o = 2.5 + r() * 5.5,
      s = Math.cos(i) * o,
      l = Math.sin(i) * o;
    t.position.set(s, c(s, l) + 0.15, l);
    t.scale.setScalar(0.35 + r() * 0.5);
    t.rotation.set(r() * 0.6, r() * 6, r() * 0.6);
    t.castShadow = t.receiveShadow = true;
    n.group.add(t);
    p.push(t);
  }
  let m = new Mesh(createColumnGeometry(3), a);
  m.position.set(-2.6, c(-2.6, 3.4) + 0.3, 3.4);
  m.rotation.set(0.1, 0.7, Math.PI / 2 - 0.15);
  let h = new Mesh(
    createColumnGeometry(5, {
      r: 0.3,
      h: 0.9,
    }),
    a,
  );
  h.position.set(3.8, c(3.8, -2.4) + 0.4, -2.4);
  h.rotation.set(0.05, 0.2, 0.08);
  let g = new Mesh(createReliefSlabGeometry(4), a);
  g.position.set(3.4, c(3.4, 2.6) + 0.35, 2.6);
  g.rotation.set(-1.15, 0.5, 0.25);
  for (let e of [m, h, g]) ((e.castShadow = e.receiveShadow = true), n.group.add(e));
  let _ = createGrass({
    count: Math.round(9e3 * (e.quality.grass ?? 1)),
    seed: 202,
    ground: c,
    tuft: {
      n: 12,
      r: 0.28,
    },
    placer: (e, t) => {
      for (let n = 0; n < 20; n++) {
        let r = t() * Math.PI * 2,
          a = 0.8 + t() ** 0.75 * 13,
          o = Math.cos(r) * a,
          s = Math.sin(r) * a;
        if (
          (e.set(o, c(o, s), s),
          Math.hypot(o - 1.2, s - 0.4) > 2.3 &&
            Math.hypot(o + 1.7, s + 1.4) > 0.9 &&
            (i(o * 0.4, s * 0.4, 9) > -0.05 || n === 19))
        )
          return;
      }
    },
    hMin: 0.2,
    hMax: 0.7,
    width: 0.035,
    lean: 0.35,
    base: `#060705`,
    tipA: `#3c4c2c`,
    tipB: `#2a3a2c`,
    glow: `#9fe0ab`,
    glowAmt: 0.05,
    rim: 0.3,
  });
  n.group.add(_.mesh);
  let v = createBust(7),
    y = new Group(),
    b = new Mesh(v.geometry, a);
  b.castShadow = b.receiveShadow = true;
  y.add(b);
  let x = new InstancedMesh(v.curlGeometry, a, v.curls.length),
    S = new Matrix4(),
    C = new Quaternion(),
    w = new Quaternion(),
    T = new Vector3();
  v.curls.forEach((e, t) => {
    C.setFromUnitVectors(new Vector3(0, 0, 1), e.n);
    w.setFromAxisAngle(new Vector3(0, 0, 1), e.spin);
    C.multiply(w);
    T.setScalar(e.s);
    S.compose(e.p, C, T);
    x.setMatrixAt(t, S);
  });
  x.castShadow = x.receiveShadow = true;
  y.add(x);
  y.scale.setScalar(1.5);
  y.position.set(1.2, c(1.2, 0.4) + 1.05, 0.4);
  y.rotation.set(-0.95, 0.42, -0.48, `YXZ`);
  n.group.add(y);
  let E = [];
  for (let [t, i, a, o, s] of [
    [-3.4, 7.2, -2.2, 1.5, 61],
    [3.8, 8.8, -1.2, 1.9, 62],
    [0.4, 11, -4.5, 1.2, 63],
    [-6.5, 9.5, 2.5, 0.8, 64],
  ]) {
    let c = new Mesh(
      createRockGeometry({
        seed: s,
        detail: 5,
        amp: 0.2,
        cuts: 10,
        cutDepth: 0.5,
        flat: 1,
        scale: [1.2, 0.85, 1],
      }),
      // The origin world builds first and leaves the basalt here.
      e.materials.basalt!,
    );
    c.position.set(t, i, a);
    c.scale.setScalar(o);
    c.rotation.set(r() * 6, r() * 6, r() * 6);
    c.castShadow = true;
    n.group.add(c);
    E.push({
      m: c,
      base: c.position.clone(),
      rot: c.rotation.clone(),
      phase: r() * 10,
      push: 0,
    });
  }
  let D = new Group();
  D.position.set(-4.4, 2.5, 1.2);
  D.rotation.y = 0.75;
  n.group.add(D);
  let O = new Mesh(
    new BoxGeometry(2.86, 1.86, 0.06),
    new MeshStandardMaterial({
      color: `#0b0f0c`,
      roughness: 0.35,
      metalness: 0.6,
    }),
  );
  O.position.z = -0.05;
  D.add(O);
  let k = createTextTexture([], {
      width: 1024,
      height: 660,
    }),
    A = (e: number, t: number) => {
      let n = k.ctx;
      n.clearRect(0, 0, 1024, 660);
      n.strokeStyle = `rgba(80,255,140,0.18)`;
      n.lineWidth = 1;
      for (let e = 0; e <= 1024; e += 32) (n.beginPath(), n.moveTo(e, 0), n.lineTo(e, 660), n.stroke());
      for (let e = 0; e <= 660; e += 32) (n.beginPath(), n.moveTo(0, e), n.lineTo(1024, e), n.stroke());
      n.strokeStyle = `rgba(120,255,170,0.9)`;
      n.lineWidth = 3;
      n.strokeRect(14, 14, 996, 632);
      n.fillStyle = `rgba(140,255,180,0.95)`;
      n.font = `500 26px "Geist Variable", sans-serif`;
      n.fillText(`ARTEFACT_SCAN // LMS-01`, 34, 54);
      n.font = `400 18px "Geist Variable", sans-serif`;
      [
        `ORIGIN   NIMRUD · 865 BCE`,
        `MATERIAL GYPSUM ALABASTER`,
        `DENSITY  ${(2.31 + Math.sin(e) * 0.02).toFixed(3)} g/cm³`,
        `MESH     ${(918204 + (Math.floor(e * 71) % 999)).toLocaleString(`en-US`)} pts`,
        `MATCH    ${(96.4 + Math.sin(e * 0.7) * 1.2).toFixed(1)}%`,
      ].forEach((e, t) => n.fillText(e, 34, 96 + t * 28));
      n.fillStyle = `rgba(140,255,180,0.9)`;
      for (let r = 0; r < 48; r++) {
        let i = 10 + Math.abs(Math.sin(r * 0.7 + e * 2.1) * 60 + Math.sin(r * 1.9 - e) * 30) * (1 + t);
        n.fillRect(34 + r * 9, 620 - i, 5, i);
      }
      n.fillText(`SIGNAL ▲ THREAD LINKED`, 34, 470);
      n.strokeStyle = `rgba(140,255,180,0.9)`;
      n.beginPath();
      n.arc(880, 150, 70, -Math.PI / 2, -Math.PI / 2 + ((e * 0.4) % 1) * Math.PI * 2);
      n.stroke();
      n.font = `500 30px "Geist Variable", sans-serif`;
      n.fillText(`${Math.floor(((e * 0.4) % 1) * 100)}%`, 846, 162);
      k.texture.needsUpdate = true;
    };
  A(0, 0);
  let j = {
      map: {
        value: k.texture,
      },
      uGlitch: {
        value: 0,
      },
      ...sharedUniforms,
      ...fogUniforms,
    },
    M = new ShaderMaterial({
      uniforms: j,
      transparent: true,
      depthWrite: false,
      blending: 2,
      vertexShader: `varying vec2 vUv; varying vec3 vWorld; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
      uniform sampler2D map; uniform float uGlitch;
      varying vec2 vUv; varying vec3 vWorld;
      ${SHARED_UNIFORMS_GLSL}
      ${NOISE_GLSL}
      ${FOG_GLSL}
      void main(){
        vec2 uv = vUv;
        float row = floor(uv.y * 60.0);
        uv.x += (hash12(vec2(row, floor(uTime * 15.0))) - 0.5) * 0.04 * uGlitch * step(0.8, hash12(vec2(row, 3.0)));
        vec4 t = texture2D(map, uv);
        float scan = 0.8 + 0.2 * sin(vUv.y * 500.0 + uTime * 4.0);
        vec3 base = vec3(0.02, 0.09, 0.04) * (0.6 + 0.4 * smoothstep(0.9, 0.2, length(vUv - 0.5)));
        vec3 col = (base + vec3(0.35, 1.0, 0.55) * t.rgb * t.a * 2.2) * scan;
        gl_FragColor = vec4(col * fogTransmittance(cameraPosition, vWorld), 1.0);
      }`,
    }),
    N = new Mesh(new PlaneGeometry(2.7, 1.74), M);
  D.add(N);
  let ee = {
      uOpacity: {
        value: 1,
      },
      uGlitch: {
        value: 0,
      },
      ...sharedUniforms,
      ...fogUniforms,
    },
    P = new ShaderMaterial({
      uniforms: ee,
      vertexShader: THERMAL_SCAN_VERTEX,
      fragmentShader: THERMAL_SCAN_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: 2,
      side: 2,
    }),
    te = new Group();
  te.add(new Mesh(v.geometry, P));
  let ne = new InstancedMesh(v.curlGeometry, P, v.curls.length);
  for (let e = 0; e < v.curls.length; e++) (x.getMatrixAt(e, S), ne.setMatrixAt(e, S));
  te.add(ne);
  te.scale.setScalar(0.36);
  te.position.set(0.55, -0.05, 0.25);
  D.add(te);
  let re = new Mesh(
    new ConeGeometry(0.5, 1.2, 32, 1, true),
    new ShaderMaterial({
      uniforms: {
        ...sharedUniforms,
        ...fogUniforms,
      },
      transparent: true,
      depthWrite: false,
      blending: 2,
      side: 2,
      vertexShader: `varying vec2 vUv; varying vec3 vWorld; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vWorld; ${SHARED_UNIFORMS_GLSL} ${FOG_GLSL}
        void main(){ float a = pow(1.0 - vUv.y, 1.5) * (0.5 + 0.5 * sin(vUv.x * 60.0 + uTime * 3.0)); gl_FragColor = vec4(vec3(0.2, 1.0, 0.45) * a * 0.35 * fogTransmittance(cameraPosition, vWorld), 1.0); }`,
    }),
  );
  re.position.set(0.55, -0.62, 0.25);
  D.add(re);
  let ie: Vector3Tuple = [-1.7, c(-1.7, -1.4), -1.4];
  n.slot(`person`, ie, {
    rotY: 0.9,
    height: 1.78,
  });
  let ae = new Mesh(
    new RingGeometry(0.55, 0.62, 64),
    new ShaderMaterial({
      uniforms: {
        ...sharedUniforms,
        ...fogUniforms,
      },
      transparent: true,
      depthWrite: false,
      blending: 2,
      vertexShader: `varying vec2 vUv; varying vec3 vWorld; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vWorld; ${SHARED_UNIFORMS_GLSL} ${FOG_GLSL}
        void main(){ float a = atan(vWorld.z, vWorld.x); float dash = step(0.5, fract(a * 6.0 + uTime * 0.2)); gl_FragColor = vec4(vec3(0.25, 1.0, 0.5) * (0.25 + dash * 0.5) * fogTransmittance(cameraPosition, vWorld), 1.0); }`,
    }),
  );
  ae.rotation.x = -Math.PI / 2;
  ae.position.set(ie[0], ie[1] + 0.04, ie[2]);
  n.group.add(ae);
  let oe = createMist({
    count: 15,
    seed: 31,
    center: [0, 0.6, -2],
    spread: [14, 0.8, 10],
    sizeMin: 6,
    sizeMax: 14,
    lit: `#2f7a48`,
    shadow: `#041008`,
    opacity: 0.48,
    density: 0.45,
  });
  n.group.add(oe.mesh);
  let se = createDust({
    mode: `float`,
    count: 1600,
    seed: 51,
    center: [0, 4, 0],
    spread: [12, 6, 10],
    size: 0.028,
    color: `#8dffb0`,
    color2: `#e8fff0`,
    intensity: 1.4,
    speed: 0.35,
    repel: 1.6,
  });
  n.group.add(se.points);
  let ce = createDust({
    mode: `rise`,
    count: 500,
    seed: 52,
    center: [-4.4, 0.5, 1.2],
    spread: [1.1, 1, 1.1],
    height: 4,
    size: 0.02,
    color: `#6dff9a`,
    intensity: 2.2,
    speed: 0.8,
    repel: 1,
  });
  n.group.add(ce.points);
  n.addLight([2.5, 11, 3], `#c8ffd4`, 420, 36);
  n.addLight([-1.5, 8, -10], `#35ff74`, 650, 30);
  n.addLight([-3.6, 2.6, 2.4], `#4dff88`, 90, 14);
  n.setKey([0, 1, 0], [0.8, 0.9, 0.25], `#dcffe4`, 2, 11, 160);
  n.setGlow([0, 0.4, -7], `#2cff6a`, 0.1);
  n.thread.push(
    n.w(-9, 26, 12),
    n.w(-5.2, 7, 2.2),
    n.w(-4.4, 3.5, 1.2),
    n.w(-4.3, 1.4, 1.25),
    n.w(-2.8, 0.75, 3.2),
    n.w(1.8, 0.6, 4.6),
    n.w(6.5, 1.2, 2.2),
    n.w(12, 3.5, -8),
  );
  let F = 0,
    le = new Vector3(),
    ue = new Vector3(),
    de = 0;
  return (
    n.onUpdate(({ t: e, dt: t, local: n, raycaster: r, input: i }) => {
      let a = r.ray.origin,
        o = r.ray.direction;
      for (let n of E) {
        n.m.getWorldPosition(le);
        ue.copy(le).sub(a);
        let r = Math.max(ue.dot(o), 0),
          s = ue.addScaledVector(o, -r).length();
        n.push = damp(n.push, Math.exp(-(s * s) / 8) * (0.7 + i.energy * 1.5), 3, t);
        n.m.position.set(n.base.x, n.base.y + Math.sin(e * 0.35 + n.phase) * 0.35 + n.push * 0.8, n.base.z);
        n.m.rotation.set(n.rot.x + e * 0.03 + n.push * 0.3, n.rot.y + e * 0.05, n.rot.z);
      }
      D.getWorldPosition(le);
      ue.copy(le).sub(a);
      let s = Math.max(ue.dot(o), 0),
        c = ue.addScaledVector(o, -s).length();
      de = damp(de, clamp(Math.exp(-(c * c) / 3) * (0.6 + i.energy * 2), 0, 1), 6, t);
      ee.uGlitch.value = de;
      j.uGlitch.value = de;
      te.rotation.y = e * 0.35 + i.ndc.x * 0.6;
      te.rotation.x = -i.ndc.y * 0.2;
      F -= t;
      F <= 0 && ((F = 0.1), A(e, de));
      y.rotation.z = -0.48 + Math.sin(e * 0.2) * 0.004;
    }),
    n
  );
}
