// The round: three ticks, six doorsteps in order, and home. The sun comes up a minute after the start.
import { ConeGeometry, Group, Mesh, MeshBasicMaterial, type Object3D, RingGeometry, Vector3 } from "three";
import { best, keepBest, mark } from "@/lib/book";
import { ROAD_HALF, STEPS, SUNRISE } from "@/lib/places";
import { get, set } from "@/lib/state";
import type { Float } from "./float";
import { loop } from "./land";
import { type Day, look, SMALL_HOURS, SUN_UP } from "./look";
import type { Physics } from "./physics";
import { box, join, pint, rod } from "./shapes";
import type { Sound } from "./sound";

const COUNT = 3;
const DOORS = ["#e8412f", "#ffd34f", "#4aa3e0", "#6fc08a", "#ff8f9e", "#8f7bff"];

export function createRound(group: Group, physics: Physics, float: Float, day: Day, sound: Sound) {
  const wood = look({ vertexColors: true });
  const centre = new Vector3(-20, 0, -36);
  const steps = STEPS.map((share, i) => {
    const on = loop.getPointAt(share);
    const along = loop.getTangentAt(share);
    const out = new Vector3(-along.z, 0, along.x);
    if (out.dot(new Vector3().subVectors(on, centre)) < 0) out.negate();
    const place = new Group();
    place.position.copy(on).addScaledVector(out, ROAD_HALF + 2.5);
    place.rotation.y = Math.atan2(-out.x, -out.z);
    const door = new Mesh(
      join([
        box("#f6e3d8", [3.2, 0.3, 2], [0, 0.15, 0.6], 0.08),
        box("#fff3dc", [2.5, 4, 0.34], [0, 2.1, -0.4], 0.08),
        box(DOORS[i]!, [1.9, 3.4, 0.2], [0, 1.95, -0.2], 0.06),
        ...[1.2, 2.75].map((y) => box("#fff3dc", [1.2, 0.09, 0.06], [0, y, -0.08], 0.02)),
        rod("#ffe9a8", 0.1, 0.12, [0.66, 1.95, -0.05], { x: Math.PI / 2 }),
        box("#5a4a86", [3.3, 0.2, 1.5], [0, 4.3, 0.1], 0.07, { x: 0.2 }),
      ]),
      wood,
    );
    door.castShadow = door.receiveShadow = true;
    const full = new Mesh(pint("#e8412f"), wood);
    full.position.set(-0.9, 0.3, 1.1);
    full.castShadow = true;
    full.visible = false;
    place.add(door, full);
    group.add(place);
    physics.block(place.position.x, place.position.z, [3.2, 4, 0.9], place.rotation.y);
    return { on, place, full, grown: 0 };
  });

  const bright = new MeshBasicMaterial({ color: "#fff3dc", depthTest: false, transparent: true });
  const pointer = new Group();
  const arrow = new Mesh(new ConeGeometry(0.42, 1.2, 4).rotateX(Math.PI / 2), bright);
  arrow.renderOrder = 5;
  pointer.add(arrow);
  const hoop = new Mesh(
    new RingGeometry(3.4, 3.75, 48).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: "#fff3dc", transparent: true, opacity: 0.85, depthWrite: false }),
  );
  hoop.renderOrder = 3;
  const guide: Object3D[] = [pointer, hoop];
  for (const part of guide) part.visible = false;
  group.add(...guide);

  let [clock, served] = [0, 0];
  let stage: "none" | "counting" | "out" | "home" = "none";
  const home = loop.getPointAt(0);
  const show = () =>
    stage !== "none" &&
    set({
      round: {
        stage,
        served,
        seconds: stage === "counting" ? Math.ceil(COUNT - clock) : clock,
        best: best(),
      },
    });
  const goal = () => (served < steps.length ? steps[served]!.on : home);

  return {
    /** The float stands still for the count. */
    get holds() {
      return stage === "counting";
    },
    get runs() {
      return stage === "counting" || stage === "out";
    },
    start() {
      const [at, along] = [loop.getPointAt(0.985), loop.getTangentAt(0.985)];
      float.set(at.x, at.z, Math.atan2(along.x, along.z), 0.1);
      [clock, served, stage] = [0, 0, "counting"];
      for (const step of steps) step.full.visible = false;
      day.time = SMALL_HOURS;
      sound.tick(false);
      show();
    },
    end() {
      stage = "none";
      for (const part of guide) part.visible = false;
      set({ round: null });
    },
    update(dt: number, time: number) {
      for (const step of steps) {
        if (!step.full.visible) continue;
        step.grown = Math.min(1, step.grown + dt * 3);
        const t = 1 - step.grown;
        step.full.scale.setScalar(0.95 * (1 - t * t * Math.cos(t * 9)));
      }
      if (stage === "none" || stage === "home") return;
      const was = clock;
      clock += dt;
      if (stage === "counting") {
        if (Math.floor(was) !== Math.floor(clock)) sound.tick(clock >= COUNT);
        if (clock >= COUNT) [stage, clock] = ["out", 0];
        show();
        return;
      }
      // Morning comes with the clock, whatever the day was doing.
      day.time = SMALL_HOURS + 0.1 + (SUN_UP - SMALL_HOURS - 0.1) * Math.min(1, clock / SUNRISE);
      const to = goal();
      if (Math.hypot(float.at.x - to.x, float.at.z - to.z) < 6.5) {
        sound.ding();
        if (served < steps.length) {
          Object.assign(steps[served]!, { grown: 0 }).full.visible = true;
          served += 1;
        } else {
          stage = "home";
          mark("round");
          if (clock < SUNRISE) mark("early");
          keepBest(clock);
          for (const part of guide) part.visible = false;
          show();
          return;
        }
      }
      const next = goal();
      for (const part of guide) part.visible = true;
      hoop.position.set(next.x, 0.12, next.z);
      hoop.scale.setScalar(1 + Math.sin(time * 5) * 0.06);
      pointer.position.set(float.at.x, float.at.y + 3.7 + Math.sin(time * 6) * 0.1, float.at.z);
      pointer.rotation.y = Math.atan2(next.x - float.at.x, next.z - float.at.z);
      // The page needs tenths, not every frame.
      if (Math.floor(was * 10) !== Math.floor(clock * 10) || get().round?.served !== served) show();
    },
  };
}
