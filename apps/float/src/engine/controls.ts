// Keys, mouse and fingers, turned into the same few wishes. The page's own buttons and dialogs keep their keys.
import type { Camera } from "./camera";
import type { Drive } from "./float";

const HELD: Record<string, "ahead" | "back" | "left" | "right" | "boost" | "brake"> = {
  KeyW: "ahead",
  ArrowUp: "ahead",
  KeyS: "back",
  ArrowDown: "back",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  ShiftLeft: "boost",
  ShiftRight: "boost",
  KeyB: "brake",
};

type Wishes = {
  camera: Camera;
  /** Whether the float listens, or the page does. */
  free: () => boolean;
  /** One press of a key that is not held. True if it was used. */
  press: (code: string) => boolean;
  /** Where the float is on screen, to know a tap on it. */
  spot: () => { x: number; y: number };
  jump: () => void;
};

export function createControls(canvas: HTMLElement, wishes: Wishes) {
  const { camera } = wishes;
  const held = new Set<string>();
  const drive: Drive = { throttle: 0, steer: 0, brake: false, boost: false };
  const fingers = new Map<number, { x: number; y: number; from: { x: number; y: number }; at: number }>();
  const off = new AbortController();
  const on = { signal: off.signal };
  /** The finger that steers: which way on the ground, and how far it is pulled, 0..1. */
  const stick = { on: false, x: 0, z: 0, pull: 0 };
  let backing = false;
  let spread = 0;

  window.addEventListener(
    "keydown",
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.closest("dialog, input")) return;
      const button = target.closest("button, a");
      if (button && (e.code === "Enter" || e.code === "Space")) return;
      if (wishes.free() && HELD[e.code]) {
        held.add(HELD[e.code]!);
        e.preventDefault();
        return;
      }
      if (!e.repeat && wishes.press(e.code)) e.preventDefault();
    },
    on,
  );
  window.addEventListener("keyup", (e) => HELD[e.code] && held.delete(HELD[e.code]!), on);
  const drop = () => {
    held.clear();
    fingers.clear();
    stick.on = false;
  };
  window.addEventListener("blur", drop, on);

  canvas.addEventListener(
    "pointerdown",
    (e) => {
      canvas.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        from: { x: e.clientX, y: e.clientY },
        at: e.timeStamp,
      });
      if (fingers.size > 1) stick.on = false;
      spread = 0;
    },
    on,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      const finger = fingers.get(e.pointerId);
      if (!finger || !wishes.free()) return;
      const [dx, dy] = [e.clientX - finger.x, e.clientY - finger.y];
      finger.x = e.clientX;
      finger.y = e.clientY;
      if (e.pointerType === "mouse") camera.turn(dx, dy);
      else if (fingers.size === 2) {
        const [a, b] = [...fingers.values()] as [typeof finger, typeof finger];
        const wide = Math.hypot(a.x - b.x, a.y - b.y);
        if (spread) camera.zoom(spread / wide);
        spread = wide;
        camera.turn(dx / 2, dy / 2);
      } else {
        const [px, py] = [finger.x - finger.from.x, finger.y - finger.from.y];
        const pull = Math.hypot(px, py);
        if (pull < 10) return;
        const [c, s] = [Math.cos(camera.now.round), Math.sin(camera.now.round)];
        stick.on = true;
        stick.x = (px * c + py * s) / pull;
        stick.z = (-px * s + py * c) / pull;
        stick.pull = Math.min(1, pull / 70);
      }
    },
    on,
  );
  const lift = (e: PointerEvent) => {
    const finger = fingers.get(e.pointerId);
    fingers.delete(e.pointerId);
    if (!fingers.size) stick.on = false;
    if (!finger || e.type === "pointercancel" || !wishes.free()) return;
    const moved = Math.hypot(e.clientX - finger.from.x, e.clientY - finger.from.y);
    const { x, y } = wishes.spot();
    if (
      e.pointerType !== "mouse" &&
      moved < 10 &&
      e.timeStamp - finger.at < 350 &&
      Math.hypot(e.clientX - x, e.clientY - y) < 80
    )
      wishes.jump();
  };
  canvas.addEventListener("pointerup", lift, on);
  canvas.addEventListener("pointercancel", lift, on);
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (wishes.free()) camera.zoom(Math.exp(e.deltaY * 0.0012));
    },
    { ...on, passive: false },
  );
  canvas.addEventListener("contextmenu", (e) => e.preventDefault(), on);

  return {
    stick,
    read(heading: number) {
      const is = (key: string) => (held.has(key) ? 1 : 0);
      drive.throttle = is("ahead") - is("back");
      drive.steer = is("left") - is("right");
      drive.brake = held.has("brake");
      drive.boost = held.has("boost");
      if (stick.on) {
        const wanted = Math.atan2(stick.x, stick.z);
        const off_ = Math.atan2(Math.sin(wanted - heading), Math.cos(wanted - heading));
        // Straight behind means reverse; it stays in reverse until the finger is clearly in front again.
        backing = Math.abs(off_) > (backing ? 1.9 : 2.5);
        const lean = backing ? -(Math.PI - Math.abs(off_)) * Math.sign(off_) : off_;
        drive.throttle = (backing ? -1 : 1) * stick.pull;
        drive.steer = Math.max(-1, Math.min(1, lean * 1.6)) * (backing ? -1 : 1);
        drive.boost = stick.pull === 1 && Math.abs(off_) < 0.35;
      }
      return drive;
    },
    drop,
    stop: () => off.abort(),
  };
}
