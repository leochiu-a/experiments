// Rapier, wrapped to what the island needs: things that stand still, things that can be knocked over, and one step.
import RAPIER, { type ColliderDesc, type RigidBody } from "@dimforge/rapier3d-compat";
import { InstancedMesh, Matrix4, Object3D, Quaternion, Vector3 } from "three";
import { WORLD } from "@/lib/places";
import { heightAt, SEA_LEVEL } from "./land";

export type Stuff = "glass" | "wood" | "metal" | "letter" | "cheese";
export type Loose = {
  body: RigidBody;
  stuff: Stuff;
  home: { at: Vector3; turn: Quaternion };
  /** Speed at the last step; a sudden change is a knock. */
  before: Vector3;
  show: (at: Vector3, turn: Quaternion, scale: number) => void;
  gone: boolean;
};

export async function createPhysics() {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -22, z: 0 });
  const cells = 100;
  const heights = new Float32Array((cells + 1) ** 2);
  for (let i = 0; i <= cells; i += 1)
    for (let j = 0; j <= cells; j += 1)
      heights[i * (cells + 1) + j] = heightAt((i / cells - 0.5) * WORLD, (j / cells - 0.5) * WORLD);
  world.createCollider(
    RAPIER.ColliderDesc.heightfield(cells, cells, heights, { x: WORLD, y: 1, z: WORLD }).setFriction(0.9),
  );

  const loose: Loose[] = [];
  const [at, turn, now] = [new Vector3(), new Quaternion(), new Vector3()];
  const still = { x: 0, y: 0, z: 0 };
  const up = new Vector3(0, 1, 0);

  const physics = {
    world,
    loose,
    /** Called for every knock, with how hard it was. */
    onKnock: (() => {}) as (item: Loose, hard: number) => void,
    fixed(shape: ColliderDesc, x: number, y: number, z: number, yaw = 0) {
      const q = new Quaternion().setFromAxisAngle(up, yaw);
      return world.createCollider(shape.setTranslation(x, y, z).setRotation(q).setFriction(0.5));
    },
    block: (x: number, z: number, [w, h, d]: [number, number, number], yaw = 0) =>
      physics.fixed(RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2), x, h / 2, z, yaw),
    post: (x: number, z: number, r: number, h: number) =>
      physics.fixed(RAPIER.ColliderDesc.cylinder(h / 2, r), x, h / 2, z),
    /** Something that can be knocked about. `show` puts its picture where the body is. */
    add(
      shape: ColliderDesc,
      mass: number,
      stuff: Stuff,
      home: Vector3,
      yaw: number,
      show: Loose["show"],
      drag = 0.4,
    ) {
      const q = new Quaternion().setFromAxisAngle(up, yaw);
      const body = world.createRigidBody(
        RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(home.x, home.y, home.z)
          .setRotation(q)
          .setAngularDamping(drag)
          .setLinearDamping(drag * 0.4)
          .setSleeping(true),
      );
      world.createCollider(shape.setMass(mass).setFriction(0.6).setRestitution(0.15), body);
      const item: Loose = {
        body,
        stuff,
        home: { at: home.clone(), turn: q },
        before: new Vector3(),
        show,
        gone: false,
      };
      show(home, q, 1);
      loose.push(item);
      return item;
    },
    /** Back to where it stood. */
    reset(item: Loose) {
      item.gone = false;
      item.body.setEnabled(true);
      item.body.setTranslation(item.home.at, false);
      item.body.setRotation(item.home.turn, false);
      item.body.setLinvel(still, false);
      item.body.setAngvel(still, false);
      item.body.sleep();
      item.before.set(0, 0, 0);
      item.show(item.home.at, item.home.turn, 1);
    },
    remove(item: Loose) {
      item.gone = true;
      item.body.setEnabled(false);
      item.show(item.home.at, item.home.turn, 0);
    },
    /** Throws everything near a point outwards. */
    burst(centre: Vector3, reach: number, power: number) {
      world.bodies.forEach((body) => {
        if (!body.isDynamic() || !body.isEnabled()) return;
        now.copy(body.translation() as Vector3).sub(centre);
        const away = now.length();
        if (away > reach) return;
        now.y += 1.6;
        now.normalize().multiplyScalar(power * (1 - away / reach) * Math.min(12, body.mass() + 0.4));
        body.applyImpulse(now, true);
        body.applyTorqueImpulse({ x: now.z * 0.35, y: now.x * 0.12, z: -now.x * 0.35 }, true);
      });
    },
    step(dt: number) {
      world.timestep = dt;
      world.step();
      for (const item of loose) {
        if (item.gone || item.body.isSleeping()) continue;
        const { body } = item;
        at.copy(body.translation() as Vector3);
        turn.copy(body.rotation() as Quaternion);
        now.copy(body.linvel() as Vector3);
        const hard = now.distanceTo(item.before);
        item.before.copy(now);
        if (hard > 1.6) physics.onKnock(item, hard);
        // Everything here swims.
        if (at.y < SEA_LEVEL + 0.1) {
          const deep = Math.min(1, SEA_LEVEL + 0.1 - at.y);
          body.applyImpulse(
            {
              x: -now.x * 0.9 * dt * body.mass(),
              y: (deep * 60 - now.y * 3) * dt * body.mass(),
              z: -now.z * 0.9 * dt * body.mass(),
            },
            true,
          );
        }
        item.show(at, turn, 1);
      }
    },
    free: () => world.free(),
  };
  return physics;
}
export type Physics = Awaited<ReturnType<typeof createPhysics>>;
export const Shape = RAPIER.ColliderDesc;

/** Shows a loose thing as one instance of a mesh. */
export function asInstance(mesh: InstancedMesh, index: number): Loose["show"] {
  const [m, s] = [new Matrix4(), new Vector3()];
  return (at, turn, scale) => {
    mesh.setMatrixAt(index, m.compose(at, turn, s.setScalar(scale)));
    mesh.instanceMatrix.needsUpdate = true;
  };
}
export const asObject =
  (object: Object3D): Loose["show"] =>
  (at, turn, scale) => {
    object.position.copy(at);
    object.quaternion.copy(turn);
    object.visible = scale > 0;
  };
