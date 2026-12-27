// Notes Lane: a note stands up as the float comes by and lies down again behind it.
import { Group, Mesh, PlaneGeometry, type Vector3 } from "three";
import { mark } from "@/lib/book";
import { NOTES } from "@/lib/places";
import { look } from "./look";
import { box, join, rod } from "./shapes";
import { note, picture } from "./signs";

export const NOTE_SPOTS = NOTES.map((_, i) => [20 + i * 7.6, 9.4] as const);

export function createNotes(group: Group) {
  const wood = look({ vertexColors: true });
  const stick = join([
    box("#e08a4e", [0.26, 4.4, 0.2], [-2.7, 2.2, -0.14], 0.04),
    box("#e08a4e", [0.26, 4.4, 0.2], [2.7, 2.2, -0.14], 0.04),
    box("#5a4a86", [7.1, 4.1, 0.14], [0, 4.1, -0.1], 0.06),
  ]);
  const doorstep = join([
    box("#f6e3d8", [2.6, 0.24, 1.3], [0, 0.12, 0], 0.06),
    rod("#fdf8ec", 0.2, 0.7, [-0.7, 0.58, 0]),
    rod("#fdf8ec", 0.2, 0.7, [-0.2, 0.58, 0.1]),
  ]);
  const cards = NOTES.map((text, i) => {
    const [x, z] = NOTE_SPOTS[i]!;
    const card = new Group();
    const frame = new Mesh(stick, wood);
    frame.castShadow = true;
    const paper = new Mesh(
      new PlaneGeometry(6.8, 3.83),
      look(
        { map: picture(1024, 576, note(text)).texture, emissive: "#ffffff", emissiveIntensity: 0 },
        { glow: "outgoingLight += diffuseColor.rgb * uLamp * 0.55;" },
      ),
    );
    paper.position.set(0, 4.1, 0.02);
    card.add(frame, paper);
    card.position.set(x, 0, z);
    card.visible = false;
    const step = new Mesh(doorstep, wood);
    step.position.set(x + 2.2, 0, z + 1.4);
    step.castShadow = step.receiveShadow = true;
    group.add(card, step);
    return { card, up: 0, read: false, x, z };
  });
  const reading = { x: 0, z: 0, up: 0 };
  return {
    /** Which note is up, and how far. */
    update(dt: number, float: Vector3) {
      reading.up = 0;
      for (const [i, one] of cards.entries()) {
        const near = Math.abs(float.x - one.x) < 3.7 && Math.abs(float.z - one.z - 6) < 9;
        one.up += ((near ? 1 : 0) - one.up) * (1 - Math.exp(-dt * (near ? 7 : 4)));
        one.card.visible = one.up > 0.01;
        // Leans back a little, square to the eye.
        one.card.rotation.set(-Math.PI / 2 + one.up * (Math.PI / 2 - 0.3), 0.3 * one.up, 0, "YXZ");
        if (one.up > reading.up) Object.assign(reading, { x: one.x, z: one.z, up: one.up });
        // Counted once it lies down again: the page's praise must not stand in front of it.
        if (near && one.up > 0.9) one.read = true;
        else if (one.read && one.up < 0.1) mark("notes", String(i));
      }
      return reading;
    },
  };
}
