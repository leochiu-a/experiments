// The camera looks at a point from a direction and a distance. All three are eased, so every change of view is one move.
import { PerspectiveCamera, Vector3 } from "three";

type View = { target: Vector3; round: number; up: number; far: number };
const ROUND = 0.36;
const UP = 0.76;

export function createCamera() {
  const camera = new PerspectiveCamera(25, 1, 4, 260);
  const now: View = { target: new Vector3(0, 1.4, 0), round: ROUND + 0.5, up: UP, far: 40 };
  const want: View = { target: new Vector3(0, 1.4, 0), round: ROUND, up: UP, far: 30 };
  const own = { round: 0, up: 0, zoom: 1 };
  let [wide, narrow] = [1, false];
  let shake = 0;

  return {
    camera,
    now,
    resize(width: number, height: number) {
      wide = width / height;
      narrow = wide < 0.8;
      camera.aspect = wide;
      camera.updateProjectionMatrix();
    },
    /** By hand: turned, tilted and zoomed within reason. */
    turn(dx: number, dy: number) {
      own.round -= dx * 0.005;
      own.up = Math.min(0.55, Math.max(-0.42, own.up + dy * 0.004));
    },
    zoom(by: number) {
      own.zoom = Math.min(1.7, Math.max(0.55, own.zoom * by));
    },
    knock(hard: number) {
      shake = Math.min(1, shake + hard);
    },
    follow(at: Vector3, speed: Vector3) {
      want.target.copy(at).addScaledVector(speed, 0.16);
      want.target.y = Math.max(0.6, at.y * 0.5 + 0.5);
      want.round = ROUND + own.round;
      want.up = UP + own.up;
      want.far = (narrow ? 50 : 38) * own.zoom;
    },
    /** Looks towards a note that is up, as far as the window needs to hold all of it. */
    lean(x: number, z: number, share: number) {
      want.target.x += (x + 0.8 - want.target.x) * share * (narrow ? 0.9 : 0.6);
      want.target.z += (z + 3.6 - want.target.z) * share * 0.8;
    },
    /** Under way the view swings back behind its usual shoulder. */
    settle(dt: number) {
      own.round *= Math.exp(-dt * 0.7);
      own.up *= Math.exp(-dt * 0.7);
    },
    title() {
      // Wide windows keep the right side free for the words, tall ones the lower half.
      const aside = narrow ? 0 : 4.6;
      want.target.set(Math.cos(ROUND) * aside, narrow ? -4.4 : 1.6, -Math.sin(ROUND) * aside);
      want.round = ROUND;
      want.up = UP - 0.08;
      want.far = narrow ? 52 : 33;
    },
    /** Square on to a picture `width` wide, which keeps clear of the lower part of the window. */
    face(centre: Vector3, width: number) {
      const half = Math.tan((camera.fov * Math.PI) / 360);
      const far = Math.max((width * 0.56) / (half * wide), (width * 0.5) / half);
      want.target.copy(centre);
      want.target.y -= far * half * (narrow ? 0.2 : 0.27);
      want.round = 0;
      want.up = 0.3;
      want.far = far;
    },
    update(dt: number, quick: number, time: number) {
      const k = 1 - Math.exp(-dt * quick);
      now.target.lerp(want.target, k);
      const slow = 1 - Math.exp(-dt * Math.min(quick, 3.2));
      now.round += Math.atan2(Math.sin(want.round - now.round), Math.cos(want.round - now.round)) * slow;
      now.up += (want.up - now.up) * slow;
      now.far += (want.far - now.far) * slow;
      shake *= Math.exp(-dt * 5);
      const flat = Math.cos(now.up) * now.far;
      camera.position.set(
        now.target.x + Math.sin(now.round) * flat + Math.sin(time * 47) * shake * 0.5,
        now.target.y + Math.sin(now.up) * now.far + Math.sin(time * 39) * shake * 0.5,
        now.target.z + Math.cos(now.round) * flat,
      );
      camera.lookAt(now.target);
      camera.updateMatrixWorld();
    },
    jumpTo(at: Vector3) {
      now.target.copy(at);
    },
  };
}
export type Camera = ReturnType<typeof createCamera>;
