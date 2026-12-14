import {
  Color,
  FogExp2,
  MathUtils,
  PMREMGenerator,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Timer,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createChipField } from "./debris.js";
import { createDust } from "./dust.js";
import { createFlight } from "./flight.js";
import { fogUniforms } from "./fog.js";
import { createHero } from "./hero.js";
import { Pointer } from "./input.js";
import { LightRig } from "./lights.js";
import { createDefaultLook, lerpLook, worldLooks } from "./looks.js";
import { clamp, damp, lerp, smoothstep } from "./math.js";
import { bakeNoiseTexture } from "./noise-texture.js";
import { Overlay } from "./overlay.js";
import { PostProcessor } from "./post.js";
import { sharedUniforms } from "./shared-uniforms.js";
import { createSky } from "./sky.js";
import { createSound } from "./sound.js";
import { defineStoryKeys } from "./story-keys.js";
import { buildStoryTimeline } from "./story-timeline.js";
import { createThread } from "./thread.js";
import { buildWorlds } from "./worlds.js";

var urlParams = new URLSearchParams(location.search);
function pickQuality() {
  let e = matchMedia(`(pointer: coarse)`).matches,
    t = Math.min(innerWidth, innerHeight) < 700,
    n = urlParams.get(`q`);
  return n === `low` || (e && t)
    ? {
        name: `low`,
        maxDpr: 1,
        msaa: 0,
        dust: 3500,
        debris: 3600,
        grass: 0.45,
        debrisK: 0.45,
        shadow: 1024,
        dofR: 7,
        vapourScale: 0.34,
        vapourSteps: 4,
        liquidRes: 160,
        ao: false,
        aoN: 8,
      }
    : n === `high`
      ? {
          name: `high`,
          maxDpr: 2,
          msaa: 4,
          dust: 12e3,
          debris: 18e3,
          grass: 1.3,
          debrisK: 1.2,
          shadow: 2048,
          dofR: 11,
          vapourScale: 0.5,
          vapourSteps: 7,
          liquidRes: 256,
          ao: true,
          aoN: 16,
        }
      : {
          name: `med`,
          maxDpr: 1.5,
          msaa: 4,
          dust: 9e3,
          debris: 12e3,
          grass: 1,
          debrisK: 1,
          shadow: 2048,
          dofR: 10,
          vapourScale: 0.5,
          vapourSteps: 6,
          liquidRes: 256,
          ao: true,
          aoN: 12,
        };
}
var quality = pickQuality(),
  renderer = new WebGLRenderer({
    canvas: document.getElementById(`gl`),
    antialias: false,
    powerPreference: `high-performance`,
    stencil: false,
    alpha: false,
  });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = 1;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = 0;
renderer.debug.checkShaderErrors = false;
renderer.transmissionResolutionScale = 0.6;
fogUniforms.tNoise.value = bakeNoiseTexture(renderer);
var scene = new Scene();
scene.fog = new FogExp2(0, 0.01);
var camera = new PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 6e3);
scene.add(camera);
scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
var post = new PostProcessor(renderer, {
    samples: quality.msaa,
    vapourScale: quality.vapourScale,
    vapourSteps: quality.vapourSteps,
    liquidRes: quality.liquidRes,
    ao: quality.ao,
    aoSamples: quality.aoN,
  }),
  scrollEl = document.getElementById(`scroll`),
  scrollRange = () => Math.max(1, scrollEl.offsetHeight - innerHeight),
  input = new Pointer({
    storyMax: scrollRange,
  }),
  lightRig = new LightRig(scene, {
    shadowSize: quality.shadow,
  }),
  look = createDefaultLook(),
  sky = createSky();
scene.add(sky.group);
var dust = createDust({
  mode: `wrap`,
  count: quality.dust,
  box: 56,
  size: 0.024,
  amount: 0.8,
  repel: 1.8,
  twinkle: 0.45,
  seed: 99,
});
scene.add(dust.points);
var debris = createChipField({
  count: quality.debris,
  box: 24,
});
scene.add(debris.group);
var chapters = buildWorlds({
  scene: scene,
  renderer: renderer,
  camera: camera,
  quality: quality,
  params: urlParams,
});
chapters.forEach((e) => scene.add(e.group));
var threadPoints = [];
for (let e = 0; e < 6; e++) {
  let t = chapters[e];
  t.thread.length
    ? threadPoints.push(...t.thread)
    : threadPoints.push(t.origin.clone().add(new Vector3(0, 4, 0)));
}
var threadEnd = threadPoints[threadPoints.length - 1],
  threadStart = threadPoints[0];
threadPoints.push(new Vector3(threadEnd.x, threadEnd.y + 160, threadEnd.z));
threadPoints.push(
  new Vector3(threadEnd.x * 0.6 + threadStart.x * 0.4, 260, threadEnd.z * 0.6 + threadStart.z * 0.4),
);
threadPoints.push(
  new Vector3(
    threadStart.x * 0.8 + threadEnd.x * 0.2,
    threadStart.y + 220,
    threadStart.z * 0.8 + threadEnd.z * 0.2,
  ),
);
var thread = createThread(threadPoints);
scene.add(thread.mesh);
var workChapter = chapters[3],
  flight = createFlight(thread.curve),
  hero = createHero({
    work: workChapter,
    flight: flight,
  });
scene.add(hero.group);
var story = buildStoryTimeline(chapters, (e, t) => defineStoryKeys(e, t, flight));
var transmissiveMeshes = [];
scene.traverse((e) => {
  e.isMesh &&
    e.material &&
    e.material.transmission > 0 &&
    transmissiveMeshes.push({
      o: e,
      p: new Vector3(),
    });
});
var pixelRatio = Math.min(devicePixelRatio, quality.maxDpr),
  drawingSize = new Vector2();
function resize() {
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.getDrawingBufferSize(drawingSize);
  post.setSize(drawingSize.x, drawingSize.y);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  sharedUniforms.uPixelRatio.value = pixelRatio;
  sharedUniforms.uViewH.value = drawingSize.y;
  scrollEl.style.height = `${story.count * 46}vh`;
  input.readScroll();
}
addEventListener(`resize`, resize);
resize();
var chapterStarts = chapters.slice(0, 6).map((e, t) => (story.ranges[t] ? story.ranges[t][0] : 0)),
  overlay = new Overlay({
    onJump(e) {
      let t = e === 0 ? 0 : chapterStarts[e - 1] + 0.35;
      scrollTo({
        top: (t / (story.count - 1)) * scrollRange(),
        behavior: `smooth`,
      });
    },
  });
overlay.layoutRail(chapterStarts.map((e) => e / (story.count - 1)));
var storyState = story.createState(),
  seamPositions = [];
{
  let e = story.createState(),
    t = null;
  for (let n = 0; n <= story.count - 1; n += 0.01) {
    story.sample(n, e);
    let r = Math.round(e.sceneF);
    t !== null && r !== t && r <= 6 && seamPositions.push(n);
    t = r;
  }
}
var seamPulse = (e) => seamPositions.reduce((t, n) => Math.max(t, Math.exp(-(((e - n) / 0.3) ** 2))), 0),
  raycaster = new Raycaster(),
  tmpToFocus = new Vector3(),
  camForward = new Vector3(),
  camRight = new Vector3(),
  camUp = new Vector3(),
  camPos = new Vector3(),
  camLook = new Vector3(),
  prevCamPos = new Vector3(),
  tmpColor = new Color(),
  tmpUv = new Vector2(),
  camSpeed = 0,
  elapsed = 0,
  frameCount = 0,
  fpsAccum = 0,
  shadowParity = 0,
  timer = new Timer(),
  postParams = {
    focus: 10,
    aperture: 5,
    farMax: 4,
    nearMax: 12,
    maxRadius: quality.dofR,
    threshold: 1,
    knee: 0.6,
    bloom: 1,
    bloomRadius: 1,
    streak: 0.3,
    streakThreshold: 1.2,
    streakTint: new Color(),
    dirt: 0.5,
    lens: 0.05,
    ca: 0.003,
    fbm: 0.001,
    speed: 0,
    exposure: 1,
    contrast: 1,
    saturation: 1,
    vignette: 0.5,
    grain: 0.06,
    flash: 0,
    flashColor: new Color(),
    letterbox: 0,
    lift: new Vector3(),
    gain: new Vector3(1, 1, 1),
    tint: new Vector3(1, 1, 1),
    cursorUv: new Vector2(0.5, 0.5),
    cursorAmt: 0,
    time: 0,
    dt: 0,
    vapour: 0,
    vapourScale: 0.3,
    vapourRange: 30,
    vapourAmb: new Color(),
    vapourLight: 0.011,
    vapourLights: null,
    liquid: 0,
    liquidSplat: 0.12,
    liquidRadius: 0.032,
    liquidDamp: 0.991,
    liquidVisc: 0.12,
    pointer: new Vector2(0.5, 0.5),
    pointerLive: false,
    breath: 0,
    ao: 0,
    aoRadius: 0.7,
    aoIntensity: 0.9,
    aura: 0,
    egg: new Vector3(),
    waveR: new Vector4(),
    waveA: new Vector4(),
  };
var eggLight = {
  position: new Vector3(),
  color: new Color(`#ff6a24`),
  intensity: 0,
  distance: 16,
};
postParams.vapourLights = [...lightRig.points, eggLight];
var AURA_WAVE_LIFE = 3.4,
  auraWaves = [],
  lastBeatIndex = [null, null],
  lastAuraSfxTime = -1,
  waveRadii = [0, 0, 0, 0],
  waveAmps = [0, 0, 0, 0];
var smoothFocus = 20,
  eggPhase = {
    crack: 0,
    shatter: 0,
    awake: 0,
    lead: 0,
    fly: 0,
  },
  rangeProgress = (e, t) => clamp((e - t[0]) / (t[1] - t[0]), 0, 1),
  heroChase = flight.makeChase();
heroChase.lookTo = new Vector3(0, -210, -160);
var sound = createSound({
    button: document.getElementById(`sound-btn`),
  }),
  finaleSpin = 0,
  PARALLAX = {
    yaw: 0.04,
    pitch: 0.024,
    stiffness: 16,
    damping: 1,
  },
  parallaxSpring = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    update(e, t) {
      let n = PARALLAX.stiffness,
        r = 2 * Math.sqrt(n) * PARALLAX.damping,
        i = Math.max(1, Math.ceil(e * 240)),
        a = e / i;
      for (let e = 0; e < i; e++)
        ((this.vx += ((t.x - this.x) * n - this.vx * r) * a),
          (this.vy += ((t.y - this.y) * n - this.vy * r) * a),
          (this.x += this.vx * a),
          (this.y += this.vy * a));
    },
  };
function frameLoop(e) {
  timer.update(e);
  renderFrame(Math.min(timer.getDelta(), 1 / 20));
  requestAnimationFrame(frameLoop);
}
function renderFrame(e) {
  elapsed += e;
  sharedUniforms.uTime.value = elapsed;
  input.update(e, elapsed);
  let t = input.scroll * (story.count - 1);
  story.sample(t, storyState);
  let n = smoothstep(story.count - 1.5, story.count - 1, t);
  finaleSpin = n > 0 ? finaleSpin + e * 2.4 * n : damp(finaleSpin, 0, 2.5, e);
  storyState.L += finaleSpin;
  let r = workChapter.eggS;
  if (
    ((eggPhase.crack = rangeProgress(t, r.crack)),
    (eggPhase.shatter = rangeProgress(t, r.shatter)),
    (eggPhase.awake = rangeProgress(t, r.awake)),
    (eggPhase.lead = rangeProgress(t, r.lead)),
    (eggPhase.fly = storyState.fly),
    (hero.group.visible = storyState.sceneF > 2.3),
    hero.update({
      t: elapsed,
      dt: e,
      st: storyState,
      phase: eggPhase,
      raycaster: raycaster,
      input: input,
      camera: camera,
    }),
    storyState.fly > 0)
  ) {
    hero.chase(storyState.L, storyState, heroChase);
    for (let e of chapters)
      e.floorAt && e.group.visible && (heroChase.pos.y = Math.max(heroChase.pos.y, e.floorAt(heroChase.pos)));
    let e = smoothstep(0, 1, storyState.fly);
    storyState.pos.lerp(heroChase.pos, e);
    storyState.look.lerp(heroChase.look, e);
    storyState.up.lerp(heroChase.up, e).normalize();
    storyState.focus.lerp(heroChase.focus, e);
  }
  parallaxSpring.update(e, input.target);
  camForward.copy(storyState.look).sub(storyState.pos).normalize();
  camRight.crossVectors(camForward, storyState.up);
  camRight.lengthSq() < 1e-8 && camRight.set(1, 0, 0);
  camRight.normalize();
  camUp.crossVectors(camRight, camForward).normalize();
  let i = parallaxSpring.x,
    a = parallaxSpring.y,
    o = storyState.par;
  camPos
    .copy(storyState.pos)
    .addScaledVector(camRight, i * o)
    .addScaledVector(camUp, a * o * 0.55);
  camLook.copy(storyState.look);
  let s =
    clamp((1.1 - camera.aspect) / 0.6, 0, 1) *
    0.45 *
    clamp((t - r.crack[0]) / 0.6, 0, 1) *
    (1 - storyState.fly);
  s > 0 &&
    camPos
      .sub(camLook)
      .multiplyScalar(1 + s)
      .add(camLook);
  camera.position.copy(camPos);
  camera.up.copy(storyState.up);
  camera.lookAt(camLook);
  camera.rotateY(-i * PARALLAX.yaw);
  camera.rotateX(a * PARALLAX.pitch);
  camera.rotateZ(storyState.roll);
  camera.rotateX(-smoothstep(0, 1, input.footerS) * 0.05);
  let c = Math.sqrt(Math.max(1, 1.5 / camera.aspect)),
    l = storyState.fov;
  camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(l) / 2) * c));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  sharedUniforms.uProjScale.value = drawingSize.y / (2 * Math.tan(MathUtils.degToRad(camera.fov) / 2));
  let u = camPos.distanceTo(prevCamPos) / Math.max(e, 1e-4);
  prevCamPos.copy(camPos);
  camSpeed = damp(camSpeed, Math.min(u, 200), 4, e);
  let d = clamp(storyState.sceneF, 0, worldLooks.length - 1),
    f = Math.floor(d),
    p = Math.min(f + 1, worldLooks.length - 1),
    m = smoothstep(0, 1, d - f);
  lerpLook(worldLooks[f], worldLooks[p], m, look);
  fogUniforms.uFogColor.value.copy(look.fogColor);
  fogUniforms.uFogDensity.value = look.fogDensity;
  fogUniforms.uFogFalloff.value = look.fogFalloff;
  fogUniforms.uFogNoise.value = look.fogNoise;
  let h = (e) => (e === 6 ? 0 : chapters[e].origin.y) + worldLooks[e].fogBase;
  fogUniforms.uFogBase.value = lerp(h(f), h(p), m);
  scene.environmentIntensity = look.env;
  lightRig.update(d, chapters, look);
  shadowParity = (shadowParity + 1) % 2;
  renderer.shadowMap.needsUpdate = lightRig.key.intensity > 0.001 && shadowParity === 0;
  sky.update(camera, look);
  dust.uniforms.uCamPos.value.copy(camera.position);
  dust.uniforms.uColor.value.copy(look.dust);
  dust.uniforms.uColor2.value.copy(look.dust);
  dust.uniforms.uAmt.value = look.dustAmt;
  dust.points.visible = look.dustAmt > 0.005;
  debris.update(camera, look);
  raycaster.setFromCamera(input.fast, camera);
  sharedUniforms.uRayO.value.copy(raycaster.ray.origin);
  sharedUniforms.uRayD.value.copy(raycaster.ray.direction);
  sharedUniforms.uCursor.value.copy(input.ndc);
  sharedUniforms.uCursorVel.value = input.energyS;
  let g = Math.max(0.5, tmpToFocus.copy(storyState.focus).sub(camPos).dot(camForward));
  smoothFocus = damp(smoothFocus, g, 5, e);
  sharedUniforms.uFocus.value = smoothFocus;
  let _ = 1 - smoothstep(0, 0.6, storyState.fly);
  sharedUniforms.uBokeh.value = (look.aperture / 5) * _;
  let v = d > 5.35;
  for (let n of chapters) {
    if (n.index >= 6) continue;
    let r = Math.abs(d - n.index) < 0.8 || v;
    n.group.visible && !r && n.onHide && n.onHide();
    n.group.visible = r;
    r &&
      n.update({
        t: elapsed,
        dt: e,
        local: story.local(n.index, t),
        weight: 1 - Math.min(1, Math.abs(d - n.index)),
        raycaster: raycaster,
        input: input,
        camera: camera,
        look: look,
        st: storyState,
        finale: v,
        awake: eggPhase.awake,
      });
  }
  for (let e of transmissiveMeshes) e.o.visible = camPos.distanceTo(e.o.getWorldPosition(e.p)) < 170;
  renderer.transmissionResolutionScale =
    hero.egg.group.visible && hero.group.visible && Math.abs(d - 3) < 0.8 ? 0.42 : 0.6;
  let y = thread.nearestL(camPos) + 10;
  thread.uniforms.uHead.value = storyState.fly > 0.5 ? hero.state.L + 3 : y;
  thread.uniforms.uGain.value = 1 + smoothstep(5.6, 6, d) * (1 - smoothstep(6.2, 6.6, d)) * 1.4;
  postParams.focus = smoothFocus;
  postParams.aperture = look.aperture * _;
  postParams.farMax = look.farMax;
  postParams.nearMax = look.nearMax;
  postParams.threshold = look.threshold;
  postParams.knee = look.knee;
  postParams.bloom = look.bloom;
  postParams.bloomRadius = look.bloomRadius;
  postParams.streak = look.streak;
  postParams.streakThreshold = look.streakThreshold;
  postParams.streakTint.copy(look.streakTint);
  postParams.dirt = look.dirt;
  let b = smoothstep(8, 70, camSpeed);
  postParams.lens = 0;
  postParams.ca = 0.0042 + storyState.flash * 0.004;
  let x = seamPulse(t);
  sound.update({
    scrollV: Math.abs(input.scrollTarget - input.scroll) * story.count,
    flash: storyState.flash,
    sceneF: d,
    fly: storyState.fly,
    speed: camSpeed,
    seam: x,
    crack: eggPhase.crack,
    shatter: eggPhase.shatter,
    awake: eggPhase.awake,
    footer: input.footerS,
    modal: document.documentElement.classList.contains(`modal-open`),
  });
  postParams.fbm = look.fbm + x * 0.075;
  postParams.lens -= x * 0.45;
  postParams.ca += x * 0.018;
  postParams.speed = b * 0.012;
  postParams.exposure = look.exposure;
  postParams.contrast = look.contrast;
  postParams.saturation = look.saturation;
  postParams.vignette = look.vignette;
  postParams.grain = look.grain;
  postParams.flash = storyState.flash + smoothstep(0, 1, input.footerS) * 0.08;
  postParams.flashColor.copy(tmpColor.copy(storyState.flashColor).multiplyScalar(2.2));
  postParams.letterbox = storyState.letterbox;
  postParams.lift.copy(look.lift);
  postParams.gain.copy(look.gain);
  postParams.tint.copy(look.tint);
  tmpUv.set(input.fast.x * 0.5 + 0.5, input.fast.y * 0.5 + 0.5);
  postParams.cursorUv.copy(tmpUv);
  postParams.cursorAmt = 0.35 + input.energy * 1.2;
  postParams.time = elapsed;
  postParams.dt = e;
  postParams.vapour = look.vapour;
  postParams.vapourScale = look.vapourScale;
  postParams.vapourRange = look.vapourRange;
  postParams.vapourAmb.copy(look.hemiSky).multiplyScalar(look.vapourAmb);
  postParams.pointer.set(input.px.x / innerWidth, 1 - input.px.y / innerHeight);
  postParams.pointerLive = input.moved;
  postParams.liquid = input.coarse ? 0.22 : 0.42;
  postParams.breath = 0.024;
  postParams.ao = 0.85;
  let S = hero.egg.group.visible && hero.group.visible,
    C = S ? clamp(1 - Math.abs(d - 3) * 1.8, 0, 1) * (1 - smoothstep(0.15, 0.7, eggPhase.shatter)) : 0,
    w = smoothstep(r.crack[0] - 2.5, r.crack[0], t),
    T = hero.state.beatPhase;
  for (let e = 0; e < 2; e++) {
    let t = Math.floor((T - (e ? 0.55 : 0) - Math.PI / 2) / (Math.PI * 2));
    if (lastBeatIndex[e] !== null && t !== lastBeatIndex[e] && C > 0.01) {
      auraWaves.push({
        t0: elapsed,
        amp: e ? 0.55 : 1,
      });
      auraWaves.length > 4 && auraWaves.shift();
      let t = C * w * (1 - 0.75 * eggPhase.crack);
      e === 0 &&
        t > 0.03 &&
        elapsed - lastAuraSfxTime > 0.5 &&
        ((lastAuraSfxTime = elapsed),
        dispatchEvent(
          new CustomEvent(`sfx`, {
            detail: {
              name: `aura`,
              arg: t,
            },
          }),
        ));
    }
    lastBeatIndex[e] = t;
  }
  for (let e = auraWaves.length - 1; e >= 0; e--)
    elapsed - auraWaves[e].t0 > AURA_WAVE_LIFE && auraWaves.splice(e, 1);
  let E = hero.eggFit.r * 1.04;
  for (let e = 0; e < 4; e++) {
    let t = auraWaves[e],
      n = t ? elapsed - t.t0 : 0;
    waveRadii[e] = t ? E + 7.5 * n ** 0.85 : 0;
    waveAmps[e] = t ? t.amp * Math.min(1, n * 8) * (1 - n / AURA_WAVE_LIFE) ** 1.6 : 0;
  }
  postParams.waveR.set(...waveRadii);
  postParams.waveA.set(...waveAmps);
  postParams.aura = C * (0.6 + 0.3 * w + 0.5 * eggPhase.crack);
  S && (hero.egg.group.updateWorldMatrix(true, false), hero.egg.group.getWorldPosition(postParams.egg));
  eggLight.position.copy(postParams.egg);
  eggLight.intensity = C * 60 * (0.7 + 0.6 * hero.state.beat);
  post.render(scene, camera, postParams);
  let D = 1 - smoothstep(0.05, 0.7, t),
    O =
      smoothstep(story.count - 3.1, story.count - 2.5, t) *
      (1 - smoothstep(story.count - 1.6, story.count - 1.15, t));
  if (
    (overlay.update({
      sceneF: d,
      progress: input.scroll,
      chapterLocal: story.local(Math.round(d), t),
      cam: camPos,
      focus: smoothFocus,
      fov: camera.fov,
      energy: input.energy,
      light: false,
      introAmt: D,
      finaleAmt: O,
      footerAmt: input.footer,
      dt: e,
    }),
    (fpsAccum += e),
    frameCount++,
    fpsAccum > 1)
  ) {
    let e = fpsAccum / frameCount,
      t = Math.min(devicePixelRatio, quality.maxDpr),
      n = Math.min(1, t);
    e > 1 / 36 && pixelRatio > n
      ? ((pixelRatio = Math.max(n, pixelRatio - (e > 1 / 24 ? 0.25 : 0.1))), resize())
      : e < 1 / 55 && pixelRatio < t && ((pixelRatio = Math.min(t, pixelRatio + 0.2)), resize());
    fpsAccum = 0;
    frameCount = 0;
  }
}
function compileScene(e) {
  renderer.setRenderTarget(post.rtScene);
  let t = renderer.compileAsync(e, camera, scene);
  return (renderer.setRenderTarget(null), t.catch((e) => console.warn(e)));
}
var figureReady = hero.figure.ready.then(async () => {
  let e = hero.figure.state.model;
  e &&
    ((e.visible = false),
    await compileScene(e),
    e.traverse((e) => {
      e.material && e.material.map && renderer.initTexture(e.material.map);
    }),
    (e.visible = true));
});
async function boot() {
  let e = document.getElementById(`loader-fill`),
    t = document.getElementById(`loader-p`),
    n = (n) => {
      e.style.transform = `scaleX(${n})`;
      t.textContent = String(Math.round(n * 100)).padStart(3, `0`);
    };
  n(0.1);
  chapters.forEach((e) => (e.group.visible = true));
  story.sample(0, storyState);
  camera.position.copy(storyState.pos);
  camera.lookAt(storyState.look);
  let r = [
      ...scene.children.filter((e) => !e.isLight).map(compileScene),
      post.compile().catch((e) => console.warn(e)),
    ],
    i = 0;
  r.forEach((e) => e.then(() => n(0.1 + 0.75 * (++i / r.length))));
  await Promise.all(r);
  renderer.shadowMap.needsUpdate = true;
  post.render(scene, camera, postParams);
  n(1);
  requestAnimationFrame(frameLoop);
  figureReady.then(() => workChapter.loadMedia());
  let a = document.getElementById(`loader`);
  setTimeout(() => {
    a.classList.add(`ready`);
    a.querySelector(`.loader-k`).textContent = `Best with headphones`;
  }, 300);
  a.querySelectorAll(`[data-enter]`).forEach((e) =>
    e.addEventListener(`click`, () => {
      sound.enter(e.dataset.enter === `sound`);
      a.classList.add(`done`);
      document.documentElement.classList.remove(`gate`);
    }),
  );
}
boot();
