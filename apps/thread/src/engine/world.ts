import { Color, Group, Vector3 } from "three";
import type {
  Camera,
  ColorRepresentation,
  MeshStandardMaterial,
  Raycaster,
  Scene,
  Vector3Tuple,
  WebGLRenderer,
} from "three";
import type { Pointer } from "./input";
import type { Layout } from "./layout";
import type { Look } from "./looks";
import type { Quality } from "./quality";
import type { StoryState } from "./story-timeline";

/** What every world factory is built from. */
export interface WorldContext {
  scene: Scene;
  renderer: WebGLRenderer;
  camera: Camera;
  quality: Quality;
  params: URLSearchParams;
  layout: Layout;
  /** Materials shared between worlds: the origin world makes the basalt, later worlds reuse it. */
  materials: { basalt?: MeshStandardMaterial };
}

/** What a world's updaters get each frame while it is visible. */
export interface WorldFrame {
  t: number;
  dt: number;
  /** Progress through this world's own stretch of the story, 0–1. */
  local: number;
  /** 1 at the world's centre, falling to 0 a whole world away. */
  weight: number;
  raycaster: Raycaster;
  input: Pointer;
  camera: Camera;
  look: Look;
  st: StoryState;
  finale: boolean;
  awake: number;
}

export interface WorldLight {
  pos: Vector3;
  color: Color;
  intensity: number;
  distance: number;
  decay?: number;
}

export interface WorldKey {
  target: Vector3;
  pos: Vector3;
  color: Color;
  intensity: number;
  box: number;
  far: number;
  shade: number;
}

export interface WorldGlow {
  pos: Vector3;
  color: Color;
  pulse?: () => number;
}

export interface WorldOptions {
  id: string;
  index: number;
  origin?: Vector3Tuple;
  yaw?: number;
}

/** One world on the ring: a group placed and turned in the layout, its lights, and its stretch of thread. */
export class World {
  id: string;
  index: number;
  group: Group;
  origin: Vector3;
  lights: WorldLight[] = [];
  key: WorldKey | null = null;
  glow: WorldGlow | null = null;
  thread: Vector3[] = [];
  slots: Record<string, Group> = {};
  updaters: Array<(frame: WorldFrame) => void> = [];
  visible = true;
  /** Called on the frame the world stops being drawn. */
  onHide?: () => void;
  /** Ground height under a world-space point, for worlds the figure walks on. */
  floorAt?: (p: Vector3) => number;

  constructor({ id, index, origin = [0, 0, 0], yaw = 0 }: WorldOptions) {
    this.id = id;
    this.index = index;
    this.group = new Group();
    this.group.name = id;
    this.group.position.set(...origin);
    this.group.rotation.y = yaw;
    this.group.updateMatrixWorld(true);
    this.origin = this.group.position.clone();
  }
  /** A point in this world's local frame, in world space. */
  w(x: number | Vector3Tuple, y = 0, z = 0) {
    if (Array.isArray(x)) [x, y, z] = x;
    return new Vector3(x, y, z).applyMatrix4(this.group.matrixWorld);
  }
  /** A direction in this world's local frame, in world space. */
  dir(x: number, y: number, z: number) {
    return new Vector3(x, y, z).transformDirection(this.group.matrixWorld);
  }
  addLight(
    pos: Vector3Tuple,
    color: ColorRepresentation,
    intensity: number,
    distance = 50,
    extra: { decay?: number } = {},
  ) {
    this.lights.push({ pos: this.w(pos), color: new Color(color), intensity, distance, ...extra });
  }
  setKey(
    target: Vector3Tuple,
    direction: Vector3Tuple,
    color: ColorRepresentation,
    intensity: number,
    box = 14,
    far = 200,
    shade = 0.7,
  ) {
    let s = this.w(target),
      c = this.dir(...direction).normalize();
    this.key = {
      target: s,
      pos: s.clone().addScaledVector(c, 80),
      color: new Color(color),
      intensity,
      box,
      far,
      shade,
    };
  }
  setGlow(pos: Vector3Tuple, color: ColorRepresentation, strength: number, pulse?: () => number) {
    this.glow = { pos: this.w(pos), color: new Color(color).multiplyScalar(strength), pulse };
  }
  slot(name: string, pos: Vector3Tuple, { rotY = 0, scale = 1, height = 1.75 } = {}) {
    let a = new Group();
    a.name = `slot:${name}`;
    a.position.set(...pos);
    a.rotation.y = rotY;
    a.scale.setScalar(scale);
    a.userData.height = height;
    this.group.add(a);
    this.slots[name] = a;
    return a;
  }
  onUpdate(updater: (frame: WorldFrame) => void) {
    this.updaters.push(updater);
  }
  update(frame: WorldFrame) {
    for (let t of this.updaters) t(frame);
  }
}
