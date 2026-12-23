import * as THREE from "three";
import { mesh, painted, setScale } from "./ink";
import { BOTTLE, GLASS, INKS, lathe } from "./props";
import type { Section, Story } from "./scenes";
import type { Frame } from "./stage";

// The collection's two objects are not drawn but photographed, so to speak: glossy glass over type.
// Neither has a frame; the page shows through around them.

const POSTER = {
  lines: [
    "DRAW ONE LINE.",
    "LET THE DARK DRY",
    "BEFORE DAWN.",
    "BLOT WHAT RUNS.",
    "KEEP THE ONE",
    "THAT GOES ON.",
    "TURN THE PAGE.",
    "NOTHING HERE",
    "IS FINISHED.",
  ],
  foot: "A NOTE TO THE MARGIN, YOUR MARGIN",
  head: ["INKWELL", "THREE INKS", "NO. 01–03"],
};
const LIGHT = `
float gloss(vec3 n, vec3 l, float p) { return pow(max(0.0, dot(reflect(-normalize(l), n), vec3(0.0, 0.0, 1.0))), p); }`;

function posterTexture() {
  const [w, h] = [1290, 1600];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#f4f4f3";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#c3241d";
  c.font = '800 28px "Rubik Variable"';
  c.textBaseline = "middle";
  (["left", "center", "right"] as const).forEach((a, i) => {
    c.textAlign = a;
    c.fillText(POSTER.head[i], [66, w / 2, w - 66][i], 66);
  });
  c.textAlign = "center";
  c.fillText(POSTER.foot, w / 2, h - 76);
  c.fillStyle = "#121212";
  POSTER.lines.forEach((l, i) => {
    c.font = '150px "Colourless Display"';
    const k = Math.min(1, (w - 130) / c.measureText(l).width);
    c.font = `${150 * k}px "Colourless Display"`;
    c.fillText(l, w / 2, 222 + i * 135);
  });
  const map = new THREE.CanvasTexture(canvas);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = 8;
  return map;
}

export function poster(): Section {
  const scene = new THREE.Scene();
  const map = { value: posterTexture() };
  const card = mesh(
    new THREE.PlaneGeometry(1, 1),
    painted("col = texture(tPoster, vUv).rgb;", {
      head: "uniform sampler2D tPoster;",
      uniforms: { tPoster: map },
    }),
  );
  scene.add(card);
  const box = { value: new THREE.Vector4() };
  const cup = mesh(
    lathe(GLASS, 96),
    painted(
      `vec3 v = normalize(vV); float rim = 1.0 - abs(v.z);
       vec2 q = (vW.xy - uBox.xy) / uBox.zw + 0.5;
       vec2 bent = q - v.xy * vec2(0.09, 0.07) * (0.3 + rim);
       bool on = all(greaterThan(bent, vec2(0.0))) && all(lessThan(bent, vec2(1.0)));
       vec3 behind = on ? texture(tPoster, bent).rgb : vec3(0.765, 0.141, 0.114);
       float lit = gloss(v, vec3(-0.6, 0.7, 0.6), 30.0) + 0.6 * gloss(v, vec3(0.8, 0.3, 0.5), 60.0);
       float level = 2.32 + sin(vP.x * 3.0 + uTime * 1.6) * 0.012 + uSway * vP.x;
       if (vP.y > 1.6 && vP.y < level) {
         vec3 soft = on ? textureLod(tPoster, bent, 5.2).rgb : behind;
         col = mix(uDye * (0.55 + 0.5 * soft), uDye, 0.45) * (1.02 - 0.28 * rim * rim) + smoothstep(level - 0.05, level, vP.y) * 0.16;
       } else {
         float band = smoothstep(0.35, 0.95, rim);
         float streak = step(0.52, cloud(vec2(atan(vP.x, vP.z) * 0.5, vP.y * 0.1)));
         col = mix(behind * 0.96, mix(vec3(0.72), vec3(0.16), streak * step(vP.y, 1.62)), band * 0.75);
       }
       col += lit * 0.75;`,
      {
        head: `uniform sampler2D tPoster; uniform vec4 uBox; uniform float uSway; ${LIGHT}`,
        side: THREE.FrontSide,
        uniforms: { tPoster: map, uBox: box, uSway: { value: 0 } },
      },
    ),
  );
  scene.add(cup);
  // The far lip of the glass, seen through its mouth.
  const lip = mesh(
    new THREE.TorusGeometry(0.99, 0.013, 8, 96),
    painted("col = mix(vec3(0.62), PAPER, step(0.5, cloud(vP.xy * 0.6)));"),
  );
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 2.56;
  cup.add(lip);
  let sway = 0;
  return {
    views: [{ scene, panel: () => null, paper: null, outline: 0 }],
    update(f) {
      const w = f.narrow ? f.W * 0.84 : Math.min(f.W * 0.45, 7.2);
      const h = w * (1600 / 1290);
      const y = -f.tall * 5;
      const turn = (f.p - 0.5) * 2;
      card.scale.set(w, h, 1);
      card.position.set(0, y, 0);
      card.rotation.set(turn * 0.22, turn * -0.1, 0);
      box.value.set(0, y, w, h);
      const s = h * 0.18;
      sway += ((f.pointer.x / f.W) * 0.3 - sway) * (1 - Math.exp(-f.dt * 3));
      cup.scale.set(s, h * 0.315, s);
      cup.position.set(f.narrow ? -w * 0.06 : -w * 0.24, y - h * 0.38 + turn * h * 0.08, 1.4);
      cup.rotation.set(0.24 + turn * 0.3, 0, -0.12 - sway + turn * 0.12);
      cup.material.uniforms.uSway.value = 0.12 + sway - turn * 0.12;
    },
  };
}

const CAP: [number, number][] = [
  [0, 2.8],
  [0.23, 2.8],
  [0.24, 2.88],
  [0.4, 2.9],
  [0.42, 2.97],
  [0.4, 3.1],
  [0.31, 3.24],
  [0.15, 3.31],
  [0, 3.33],
];

export function shelf(story: Story): Section {
  const scene = new THREE.Scene();
  const tone = { value: new THREE.Color() };
  const tilt = { value: new THREE.Vector3(0, 1, 0) };
  const b = new THREE.Group();
  b.add(
    mesh(
      lathe(BOTTLE, 144),
      painted(
        `float a = atan(vP.x, vP.z);
         float ribs = vP.y < 2.36 ? sin(a * 40.0) : 0.0;
         vec3 v = normalize(vV + vec3(ribs * 0.28, 0.0, 0.0)); float rim = 1.0 - abs(normalize(vV).z);
         float lit = gloss(v, vec3(-0.7, 0.45, 0.6), 24.0) * 0.55 + gloss(v, vec3(0.8, 0.2, 0.55), 40.0) * 0.4;
         float level = dot(vP - vec3(0.0, 1.95, 0.0), uTilt) + sin(vP.x * 5.0 + uTime * 1.7) * 0.012;
         if (level < 0.0 && vP.y > 0.07) {
           col = uTone * (1.0 - 0.2 * rim + 0.09 * ribs * rim) + smoothstep(-0.55, 0.0, level) * 0.17 + 0.14 * exp(-pow((vP.y - 0.75) / 0.5, 2.0)) * (1.0 - rim);
           if (level > -0.025) col += 0.2;
         } else {
           opacity = 0.3 + 0.55 * smoothstep(0.35, 1.0, rim) + 0.16 * step(0.4, ribs) + lit;
           opacity = clamp(opacity, 0.0, 1.0);
           col = mix(vec3(0.78, 0.55, 0.53), PAPER, 0.35 + 0.4 * step(0.4, ribs));
         }
         col += lit;
         if (vP.y < 0.07) { opacity = 0.9; col = mix(PAPER, vec3(0.6, 0.2, 0.18), step(0.5, cloud(vec2(a * 1.4, 0.2)))); }
         if (abs(vP.y - 1.13) < 0.23) {
           opacity = 1.0; col = vec3(0.17, 0.08, 0.075) * (1.25 - rim * 0.8) + lit * 0.25;
           vec2 q = vec2(a * 3.0, (vP.y - 1.1) * 8.0);
           float s = sin(q.x * 3.4) * 0.6 + sin(q.x * 6.9 + 1.0) * 0.4;
           if (abs(a) < 1.0 && abs(q.y - s) < 0.17 + 0.08 * sin(q.x * 3.4)) col = vec3(0.79, 0.64, 0.36);
           if (abs(abs(vP.y - 1.13) - 0.2) < 0.006) col = vec3(0.79, 0.64, 0.36);
         }`,
        {
          head: `uniform vec3 uTone, uTilt; ${LIGHT}`,
          side: THREE.FrontSide,
          uniforms: { uTone: tone, uTilt: tilt },
        },
      ),
    ),
    mesh(
      lathe(CAP, 96),
      painted(
        `vec3 v = normalize(vV); float a = atan(vP.x, vP.z); float rim = 1.0 - abs(v.z);
         col = vec3(0.19, 0.075, 0.07) * (1.15 - rim * 0.7) + gloss(v, vec3(-0.6, 0.6, 0.6), 18.0) * 0.32;
         if (abs(a) < 0.2) col = mix(vec3(0.62, 0.1, 0.09), vec3(0.82, 0.2, 0.17), step(abs(a), 0.13)) + gloss(v, vec3(-0.6, 0.6, 0.6), 18.0) * 0.2;`,
        { head: LIGHT, side: THREE.FrontSide },
      ),
    ),
    // The paper seal hanging from the ribbon.
    (() => {
      const seal = mesh(
        new THREE.CircleGeometry(0.12, 40),
        painted(
          `float r = length(vP.xy) / 0.12; col = r > 0.9 || abs(r - 0.7) < 0.03 ? vec3(0.55, 0.42, 0.3) : vec3(0.9, 0.86, 0.78); if (r < 0.55 && abs(vP.x) < 0.045 * (1.0 - vP.y / 0.08)) col = vec3(0.35, 0.25, 0.2);`,
        ),
      );
      seal.position.set(0, 2.62, 0.29);
      return seal;
    })(),
  );
  // Turn about the middle, not the foot.
  const pivot = new THREE.Group();
  b.position.y = -1.6;
  pivot.add(b);
  scene.add(pivot);
  let shown = 0;
  let from = 0;
  let t = 1;
  return {
    views: [{ scene, panel: () => null, paper: null, outline: 0 }],
    update(f: Frame) {
      if (story.chosen !== shown) {
        from = (story.chosen - shown + INKS.length) % INKS.length === 1 ? 1 : -1;
        shown = story.chosen;
        t = 0;
      }
      t = Math.min(1, t + f.dt / 1.1);
      // Out to one side in the old colour, in from the other in the new one.
      const out = t < 0.4;
      const k = out ? (t / 0.4) ** 3 : -((1 - (t - 0.4) / 0.6) ** 3);
      if (!out || tone.value.getHex() === 0) tone.value.setHex(INKS[shown].hex);
      const size = f.narrow ? (f.W * 0.56) / 3.4 : 2.18;
      if (pivot.scale.x !== size) {
        pivot.scale.setScalar(size);
        setScale(pivot);
      }
      const y = f.narrow ? -3.9 : -4.55;
      const lean = (f.narrow ? 0.03 : 0.2) + (f.p - 0.5) * 0.24;
      pivot.position.set(
        (f.narrow ? 0 : f.W * 0.104) - from * k * f.W * 0.85,
        y + Math.sin(f.time * 0.9) * 0.08,
        1,
      );
      pivot.rotation.set(
        0.12 + (f.p - 0.5) * 0.25,
        (f.pointer.x / f.W) * 0.7 + k * 2.5 + Math.sin(f.time * 0.4) * 0.12,
        lean - from * k * 0.5,
        "ZXY",
      );
      tilt.value.set(Math.sin(lean), Math.cos(lean), 0);
    },
  };
}
