import {
  AmbientLight,
  Box3,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  type MeshStandardMaterial,
  PCFShadowMap,
  PlaneGeometry,
  PMREMGenerator,
  ShadowMaterial,
  Vector3,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { motionOn } from "@/lib/motion";
import { gsap } from "./gsap";
import { makeStage } from "./stage";

export type Viewer = {
  paint: (hex: string) => void;
  zoom: (by: number) => void;
  turn: (by: number) => void;
  destroy: () => void;
};

const POLAR = [0.5, Math.PI / 2 - 0.03];

/** A piece in the hand: drag turns it, the buttons bring it closer, its paint changes while you look. It is
    drawn only while something moves. Resolves to undefined when the model cannot be shown. */
export async function viewer(
  host: HTMLElement,
  src: string,
  hex: string,
  touched: () => void,
): Promise<Viewer | undefined> {
  const at = { turn: motionOn() ? Math.PI / 3.2 : 0, tilt: 1.2, zoom: 0.82 };
  const to = { ...at, turn: 0 };
  const color = new Color();
  const goal = new Color(hex);
  let paint: MeshStandardMaterial | undefined;
  let far = 12;
  const stage = makeStage(host, {
    fov: 30,
    sized(width, height) {
      // The whole of it fits whichever way it is turned.
      const half = Math.tan((15 * Math.PI) / 180) * Math.min(1, width / height);
      far = (0.6 / half) * (width < 700 ? 0.98 : 1.02);
      place();
    },
    frame(seconds) {
      const k = motionOn() ? 1 - Math.exp(-7 * seconds) : 1;
      let left = 0;
      for (const key of ["turn", "tilt", "zoom"] as const) {
        at[key] += (to[key] - at[key]) * k;
        left += Math.abs(to[key] - at[key]);
      }
      color.lerp(goal, k);
      left += Math.abs(color.r - goal.r) + Math.abs(color.g - goal.g) + Math.abs(color.b - goal.b);
      paint?.color.copy(color);
      place();
      return left > 0.0008;
    },
  });
  if (!stage) return;
  const { scene, camera, renderer } = stage;
  function place() {
    if (!stage) return;
    const d = far / at.zoom;
    const a = at.turn - 0.62;
    stage.camera.position.set(
      Math.sin(a) * Math.sin(at.tilt) * d,
      Math.cos(at.tilt) * d,
      Math.cos(a) * Math.sin(at.tilt) * d,
    );
    stage.camera.lookAt(0, 0, 0);
  }
  camera.near = 0.5;
  camera.far = 40;
  const loaded = await new GLTFLoader().loadAsync(src).catch(() => undefined);
  if (!loaded) {
    stage.destroy();
    return;
  }
  const room = new PMREMGenerator(renderer);
  scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture;
  room.dispose();
  scene.environmentIntensity = 0.55;

  const box = new Box3().setFromObject(loaded.scene);
  const size = box.getSize(new Vector3());
  const middle = box.getCenter(new Vector3());
  // Made to fit a ball, not a box, so a turn never takes it out of the picture.
  const k = 1.16 / size.length();
  const piece = new Group();
  loaded.scene.position.copy(middle).multiplyScalar(-1);
  piece.add(loaded.scene);
  piece.scale.setScalar(k);
  piece.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.castShadow = object.receiveShadow = true;
    const material = object.material as MeshStandardMaterial;
    if (material.name === "paint") paint = material;
  });
  scene.add(piece);
  color.copy(paint?.color ?? goal);

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const sun = new DirectionalLight("#fff4e2", 1.9);
  sun.position.set(1.6, 2.2, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.004;
  Object.assign(sun.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 0.5, far: 6 });
  scene.add(sun, new AmbientLight("#ffffff", 0.55));
  const floor = new Mesh(new PlaneGeometry(8, 8), new ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = (-size.y / 2) * k - 0.001;
  floor.receiveShadow = true;
  scene.add(floor);

  // Off the main thread, or the page stands still while the shaders are built.
  await renderer.compileAsync(scene, camera);
  if (motionOn()) gsap.fromTo(renderer.domElement, { opacity: 0 }, { opacity: 1, duration: 0.5 });
  stage.draw();

  let held: PointerEvent | undefined;
  const down = (event: PointerEvent) => {
    if (event.button) return;
    held = event;
    host.setPointerCapture(event.pointerId);
    host.dataset.held = "";
    touched();
  };
  const move = (event: PointerEvent) => {
    if (!held) return;
    to.turn -= ((event.clientX - held.clientX) / host.clientWidth) * 5;
    to.tilt = clamp(to.tilt - ((event.clientY - held.clientY) / host.clientHeight) * 2.4);
    held = event;
    stage.draw();
  };
  const up = () => {
    held = undefined;
    delete host.dataset.held;
  };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  return {
    paint(next) {
      goal.set(next);
      stage.draw();
    },
    zoom(by) {
      to.zoom = Math.min(1.7, Math.max(0.75, to.zoom + by));
      stage.draw();
    },
    turn(by) {
      to.turn += by;
      stage.draw();
    },
    destroy() {
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      scene.environment?.dispose();
      stage.destroy();
    },
  };
}

const clamp = (tilt: number) => Math.min(POLAR[1], Math.max(POLAR[0], tilt));
