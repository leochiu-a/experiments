// The island: builds it, opens it, and runs one loop over everything that lives on it.
import {
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  NoToneMapping,
  OctahedronGeometry,
  OrthographicCamera,
  PCFShadowMap,
  Quaternion,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { BOARD } from "@/lib/board";
import { mark } from "@/lib/book";
import { PLACES, type PlaceId } from "@/lib/places";
import { get, type Island, type Panel, set, START } from "@/lib/state";
import { BOARD_AT, BOARD_WIDE, createBoard } from "./board";
import { createCamera } from "./camera";
import { createControls } from "./controls";
import { createFloat, type Drive } from "./float";
import { createGround } from "./ground";
import { landTexture, shoreAt } from "./land";
import { createDay, shared } from "./look";
import { createNotes } from "./notes";
import { createPhysics } from "./physics";
import { createRound } from "./round";
import { createScenery, KEEP_CLEAR } from "./scenery";
import { signFonts } from "./signs";
import { createSound } from "./sound";
import { createToys } from "./toys";
import { createTrees, plant } from "./trees";

/** The piece of ground that shows before the start. */
const DISC = 6.5;
const breath = () => new Promise<void>((next) => setTimeout(next));

type Spot = { label: string; x: number; z: number; act: () => void };

/** Null when the browser cannot draw it. `gone` tells whether the page has moved on meanwhile. */
export async function start(host: HTMLElement, gone: () => boolean): Promise<Island | null> {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!context) return null;
  const small = matchMedia("(pointer: coarse)").matches;
  set({ ...START, loaded: 0.35, touch: small });
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor("#04060f");
  const off = new AbortController();
  const dropped = () => {
    off.abort();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    set(START);
  };

  const [physics] = await Promise.all([createPhysics(), signFonts()]);
  if (gone()) {
    dropped();
    physics.free();
    return null;
  }
  set({ loaded: 0.6 });
  await breath();

  const scene = new Scene();
  const world = new Group();
  scene.add(world);
  shared.uLand.value = landTexture();
  shared.uReveal.value = 0;
  shared.uTime.value = 0;
  const day = createDay();
  const reach = small ? 26 : 34;
  day.sun.castShadow = true;
  day.sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(day.sun.shadow.camera, {
    left: -reach,
    right: reach,
    top: reach,
    bottom: -reach,
    near: 1,
    far: 130,
  });
  day.sun.shadow.bias = -0.0006;
  day.sun.shadow.normalBias = 0.05;
  scene.add(day.sun, day.sun.target, day.sky);

  const view = createCamera();
  const sound = createSound();
  const ground = createGround(world, small ? 22000 : 62000);
  await breath();
  createScenery(world, physics);
  createTrees(
    world,
    physics,
    plant((x, z) => KEEP_CLEAR.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r)),
  );
  set({ loaded: 0.75 });
  await breath();
  const float = createFloat(world, physics);
  const toys = createToys(world, physics, sound, view.knock);
  const notes = createNotes(world);
  const board = createBoard(world);
  const round = createRound(world, physics, float, day, sound);
  const gate = PLACES[0]!;
  float.set(gate.at[0], gate.at[1], gate.heading, 0);

  const look = (n: number, from: number) => {
    // Parked at the side, out of the picture.
    if (get().notice === null) float.set(29.6, -7, 2.7, 0);
    set({ notice: n, prompt: null });
    board.show(n, from);
  };
  const spots: Spot[] = [
    { label: "Read the board", x: 35, z: -8, act: () => look(0, 1) },
    { label: "Set them up again", x: -21, z: 41.6, act: toys.setSkittles },
    { label: "Start the round", x: -35, z: -13.6, act: round.start },
    { label: "Open the round book", x: 7, z: -1.4, act: () => open("book") },
  ];
  const [m, q, one, none] = [new Matrix4(), new Quaternion(), new Vector3(1, 1, 1), new Vector3(0, 0, 0)];
  const y = new Vector3(0, 1, 0);
  const gems = new InstancedMesh(
    new OctahedronGeometry(0.42),
    new MeshBasicMaterial({ color: "#ffffff" }),
    spots.length,
  );
  const feet = new InstancedMesh(
    new RingGeometry(1.5, 1.68, 40).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: "#fff3dc", transparent: true, opacity: 0.8, depthWrite: false }),
    spots.length,
  );
  gems.frustumCulled = feet.frustumCulled = false;
  feet.renderOrder = 3;
  world.add(gems, feet);

  // Rings under the float while a finger steers, with a bar the way it pulls.
  const pad = new Group();
  const ink = new MeshBasicMaterial({ color: "#ffffff", transparent: true, depthTest: false });
  const hand = new Mesh(new RingGeometry(3.4, 5.4, 8, 1, -0.09, 0.18).rotateX(-Math.PI / 2), ink);
  pad.add(
    new Mesh(new RingGeometry(3.3, 3.38, 60).rotateX(-Math.PI / 2), ink),
    new Mesh(new RingGeometry(5.9, 6.0, 80).rotateX(-Math.PI / 2), ink),
    hand,
  );
  pad.traverse((part) => (part.renderOrder = 6));
  world.add(pad);

  const flat = new Vector3();
  const spotOnScreen = () => {
    flat.copy(float.at).project(view.camera);
    return { x: ((flat.x + 1) / 2) * host.clientWidth, y: ((1 - flat.y) / 2) * host.clientHeight };
  };
  const here = (): Spot | null =>
    round.runs ? null : (spots.find((s) => Math.hypot(float.at.x - s.x, float.at.z - s.z) < 3.6) ?? null);

  const { dataset } = document.documentElement;
  let opened = false;
  let opening = 0;
  const open = (panel: Panel | null) => {
    if (get().phase !== "drive") return;
    controls.drop();
    set({ panel, float: { x: float.at.x, z: float.at.z, heading: float.heading() } });
  };
  const setRight = () => {
    const near = PLACES.reduce((a, b) =>
      Math.hypot(b.at[0] - float.at.x, b.at[1] - float.at.z) <
      Math.hypot(a.at[0] - float.at.x, a.at[1] - float.at.z)
        ? b
        : a,
    );
    // On land it is only put on its wheels; from the sea it is fetched.
    if (shoreAt(float.at.x, float.at.z) > 2 && !round.runs)
      float.set(float.at.x, float.at.z, float.heading(), 0.6);
    else if (round.runs) round.start();
    else float.set(near.at[0], near.at[1], near.heading);
  };
  const island: Island = {
    begin() {
      if (opened || get().phase !== "title") return;
      opened = true;
      toys.name.visible = true;
      dataset.driving = "";
      sound.start();
      sound.ding();
      set({ phase: "drive" });
    },
    interact: () => here()?.act(),
    goTo(id: PlaceId) {
      const place = PLACES.find((p) => p.id === id)!;
      round.end();
      set({ notice: null, panel: null });
      float.set(place.at[0], place.at[1], place.heading);
      view.jumpTo(float.at);
      mark("places", id);
    },
    leaf(by) {
      const at = get().notice;
      if (at === null) return;
      if (by === null) set({ notice: null });
      else look((at + by + BOARD.length) % BOARD.length, by);
    },
    endRound: round.end,
    setRight,
    mute: () => set({ sound: sound.mute() }),
    open,
    stop,
  };

  const PRESS: Record<string, () => void> = {
    Enter: island.interact,
    Space: float.jump,
    KeyR: setRight,
    KeyM: () => open("map"),
    Escape: () => open("menu"),
    KeyL: island.mute,
    KeyH: sound.horn,
  };
  const READING: Record<string, () => void> = {
    ArrowRight: () => island.leaf(1),
    KeyD: () => island.leaf(1),
    ArrowLeft: () => island.leaf(-1),
    KeyA: () => island.leaf(-1),
    Escape: () => island.leaf(null),
    Enter: () => location.assign(`/${BOARD[get().notice!]!.slug}/`),
  };
  const controls = createControls(canvas, {
    camera: view,
    free: () => get().phase === "drive" && get().notice === null && !get().panel,
    press(code) {
      if (get().phase === "title") {
        if (code === "Enter" || code === "Space") island.begin();
        return true;
      }
      const act = (get().notice === null ? PRESS : READING)[code];
      act?.();
      return Boolean(act);
    },
    spot: spotOnScreen,
    jump: float.jump,
  });
  canvas.addEventListener("click", island.begin, { signal: off.signal });

  // Size.
  let ratio = Math.min(small ? 2 : 1.75, devicePixelRatio);
  const resize = () => {
    renderer.setPixelRatio(ratio);
    renderer.setSize(host.clientWidth, host.clientHeight);
    view.resize(host.clientWidth, host.clientHeight);
    // A new size empties the canvas, and behind a dialog no frame is coming.
    if (get().panel) renderer.render(scene, view.camera);
  };
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);
  resize();
  const watch = new ResizeObserver(resize);
  watch.observe(host);

  // The loop.
  const rest: Drive = { throttle: 0, steer: 0, brake: true, boost: false };
  const across = new Vector3();
  const sky = new Color();
  let [frame, last, slow, atSea, told] = [0, 0, 0, 0, 0];
  const visited = (x: number, z: number) => {
    for (const place of PLACES)
      if (Math.hypot(place.at[0] - x, place.at[1] - z) < 11) mark("places", place.id);
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const raw = Math.max(0.001, (now - last) / 1000);
    last = now;
    const dt = Math.min(1 / 30, raw);
    const { phase, notice, panel } = get();
    // A slow machine gets fewer pixels, once or twice, rather than fewer frames.
    if (opened && raw < 0.2 && !document.hidden) slow = slow * 0.97 + raw * 0.03;
    if (slow > 0.024 && ratio > 1) {
      ratio = Math.max(1, ratio * 0.8);
      slow = 0.012;
      resize();
    }
    // A dialog stops the world, and nothing needs drawing behind it.
    if (panel) return sound.drive(0, 0, 20);
    shared.uTime.value += dt;
    const time = shared.uTime.value;
    if (!round.runs) day.update(phase === "drive" ? dt : 0);
    else day.update(0);

    const wish = notice !== null || round.holds || phase !== "drive" ? rest : controls.read(float.heading());
    float.before(dt, wish);
    physics.step(dt);
    float.after();
    toys.update(dt, float.at);
    const reading = notes.update(dt, float.at);
    board.update(dt);
    round.update(dt, time);
    sound.drive(float.pace, wish.throttle, shoreAt(float.at.x, float.at.z));

    if (opened && opening < 1) {
      opening = Math.min(1, opening + dt / 2.6);
      shared.uReveal.value = DISC + (150 - DISC) * opening ** 3;
      if (opening === 1) {
        shared.uReveal.value = 1e4;
        ground.opened();
        scene.background = sky;
      }
    } else if (!opened) {
      const grown = Math.min(1, time / 0.9);
      shared.uReveal.value = DISC * (1 - (1 - grown) ** 3) + Math.sin(time * 1.5) * 0.06;
    }

    if (phase === "drive") {
      if (Math.floor(time * 2) !== told) {
        told = Math.floor(time * 2);
        visited(float.at.x, float.at.z);
        if (Math.hypot(float.at.x, float.at.z) > 18) mark("away");
      }
      // A wave may lift it out for a moment; only wheels on the ground end the swim.
      if (float.grounded) atSea = 0;
      else if (float.swims) atSea += dt;
      if (atSea > 10) mark("sea");
      if (Math.abs(float.pace) > 4 || controls.stick.on) view.settle(dt);
      if (notice !== null) view.face(BOARD_AT, BOARD_WIDE);
      else {
        view.follow(float.at, float.speed);
        view.lean(reading.x, reading.z, reading.up);
      }
      set({ prompt: notice === null ? (here()?.label ?? null) : null });
    } else view.title();
    view.update(dt, notice !== null ? 3.4 : 9, time);

    for (const [i, spot] of spots.entries()) {
      const shown = phase === "drive" && !round.runs && notice === null;
      gems.setMatrixAt(
        i,
        m.compose(
          flat.set(spot.x, 1.5 + Math.sin(time * 2.4 + i) * 0.16, spot.z),
          q.setFromAxisAngle(y, time * 1.2),
          shown ? one : none,
        ),
      );
      feet.setMatrixAt(i, m.compose(flat.set(spot.x, 0.07, spot.z), q.identity(), shown ? one : none));
    }
    gems.instanceMatrix.needsUpdate = feet.instanceMatrix.needsUpdate = true;
    pad.visible = controls.stick.on;
    if (pad.visible) {
      pad.position.set(float.at.x, Math.max(0.1, float.at.y - 1), float.at.z);
      hand.rotation.y = Math.atan2(-controls.stick.z, controls.stick.x);
      hand.scale.setScalar(0.7 + controls.stick.pull * 0.3);
    }

    sky.set("#a9dfe6").multiply(shared.uSea.value);
    across.set(1, 0, 0).applyQuaternion(view.camera.quaternion);
    const focus = view.now.target;
    ground.follow(focus, across);
    // The shadow map moves in whole texels, or its edges crawl.
    const grid = (reach * 2) / day.sun.shadow.mapSize.x;
    day.sun.target.position.set(
      Math.round(focus.x / grid) * grid,
      0,
      Math.round((focus.z - 4) / grid) * grid,
    );
    day.sun.position.copy(day.sun.target.position).add(flat.set(-26, 44, 20));
    renderer.render(scene, view.camera);
  };

  // Everything is drawn once before it is needed, so no program is finished in mid-drive.
  day.update(0);
  set({ loaded: 0.9 });
  await Promise.all([
    renderer.compileAsync(scene, view.camera),
    Promise.race([board.ready, new Promise((r) => setTimeout(r, 800))]),
  ]);
  if (gone()) {
    stop();
    return null;
  }
  shared.uReveal.value = 1e4;
  view.title();
  view.update(0.016, 9, 0);
  renderer.render(scene, view.camera);
  shared.uReveal.value = 0;
  await breath();
  set({ loaded: 1, phase: "title" });
  delete dataset.loading;
  // ?at=board opens at a place and &hour=0.6 at a time of day, for looking at one thing twice.
  const asked = new URLSearchParams(location.search);
  const place = PLACES.find((p) => p.id === asked.get("at"));
  if (asked.has("hour")) day.time = Number(asked.get("hour")) % 1;
  if (place) {
    island.begin();
    opening = 0.999;
    island.goTo(place.id);
  }
  toys.name.visible = opened;
  if (import.meta.env.DEV && asked.has("chart")) {
    // One tile of the map, straight from above (scripts/map.mjs).
    const [x, z] = asked.get("chart")!.split(",").map(Number) as [number, number];
    const half = 25;
    const above = new OrthographicCamera(-half, half, half, -half, 1, 200);
    above.up.set(0, 0, -1);
    above.position.set(x, 90, z);
    above.lookAt(x, 0, z);
    shared.uReveal.value = 1e4;
    ground.opened();
    toys.name.visible = true;
    float.model.visible = gems.visible = feet.visible = pad.visible = false;
    ground.follow(flat.set(x, 0, z), across.set(0.5, 0, 0.87));
    Object.assign(day.sun.shadow.camera, {
      left: -45,
      right: 45,
      top: 45,
      bottom: -45,
    }).updateProjectionMatrix();
    day.sun.target.position.set(x, 0, z);
    day.sun.position.set(x - 26, 44, z + 20);
    renderer.render(scene, above);
    return island;
  }
  const run = () => {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  run();
  document.addEventListener(
    "visibilitychange",
    () => {
      cancelAnimationFrame(frame);
      controls.drop();
      if (document.hidden) sound.rest();
      else {
        sound.wake();
        run();
      }
    },
    { signal: off.signal },
  );

  function stop() {
    cancelAnimationFrame(frame);
    watch.disconnect();
    controls.stop();
    sound.stop();
    delete dataset.driving;
    scene.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      part.geometry.dispose();
      for (const material of [part.material].flat()) {
        material.map?.dispose();
        material.dispose();
      }
    });
    shared.uLand.value?.dispose();
    dropped();
    physics.free();
  }
  return island;
}
