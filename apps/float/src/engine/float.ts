// The float: an electric milk van with four sprung wheels that also swims, because of what it is called.
import RAPIER from "@dimforge/rapier3d-compat";
import {
  AdditiveBlending,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
} from "three";
import { SEA_LEVEL } from "./land";
import { look, shared } from "./look";
import type { Physics } from "./physics";
import { box, join, pint, rod } from "./shapes";

const WHEELS = [
  [1.02, 1.42],
  [-1.02, 1.42],
  [1.02, -1.42],
  [-1.02, -1.42],
] as const;
const [RADIUS, REST, MASS] = [0.5, 0.42, 10];
/** Height of the middle of the body when it stands. */
const STANDS = 1.12;

export type Drive = {
  /** -1 backwards, 1 forwards. */
  throttle: number;
  steer: number;
  brake: boolean;
  boost: boolean;
};

const BLUE = "#4aa3e0";
const CREAM = "#fff3dc";
const NAVY = "#1d2250";
const RED = "#e8412f";

function body() {
  const parts = [
    box(NAVY, [1.7, 0.26, 4.5], [0, -0.42, 0]),
    box(BLUE, [2.16, 0.34, 2.75], [0, -0.16, -0.95], 0.08),
    box(CREAM, [2.2, 0.09, 2.78], [0, 0.05, -0.95], 0.04),
    box(BLUE, [2.16, 0.95, 1.4], [0, 0.12, 1.32], 0.16),
    box(CREAM, [2.2, 0.1, 1.44], [0, 0.6, 1.32], 0.05),
    box(CREAM, [2.02, 0.95, 1.18], [0, 1.02, 1.2], 0.14),
    box(BLUE, [2.24, 0.16, 1.5], [0, 1.54, 1.24], 0.08),
    // Glass, on the four sides of the cab.
    box("#24356b", [1.78, 0.6, 0.1], [0, 1.06, 1.79], 0.05, { x: -0.03 }),
    box("#24356b", [1.6, 0.5, 0.06], [0, 1.08, 0.6], 0.03),
    box("#24356b", [2.08, 0.56, 0.72], [0, 1.06, 1.22], 0.04),
    box("#6f8bd0", [0.34, 0.5, 0.02], [-0.42, 1.06, 1.85], 0, { z: -0.35 }),
    // Face.
    box(NAVY, [2.24, 0.2, 0.24], [0, -0.36, 2.1], 0.08),
    box(CREAM, [0.9, 0.34, 0.06], [0, 0.18, 2.04], 0.03),
    rod(NAVY, 0.27, 0.08, [0.76, 0.2, 2.02], { x: Math.PI / 2 }),
    rod(NAVY, 0.27, 0.08, [-0.76, 0.2, 2.02], { x: Math.PI / 2 }),
    box(NAVY, [2.24, 0.18, 0.2], [0, -0.36, -2.3], 0.07),
    // Rails round the load.
    ...[-1.04, 1.04].flatMap((x) => [
      box(CREAM, [0.07, 0.07, 2.7], [x, 0.62, -0.95], 0.03),
      ...[-2.26, -0.95, 0.36].map((z) => box(CREAM, [0.07, 0.6, 0.07], [x, 0.34, z], 0.02)),
    ]),
    box(CREAM, [2.1, 0.07, 0.07], [0, 0.62, -2.28], 0.03),
  ];
  // Two by three crates, full.
  for (const [n, z] of [-0.18, -0.98, -1.78].entries())
    for (const x of [-0.5, 0.5]) {
      parts.push(box(n === 1 ? "#ffc93c" : RED, [0.9, 0.42, 0.72], [x, 0.3, z], 0.04));
      for (const bx of [-0.27, 0, 0.27])
        for (const bz of [-0.18, 0.18])
          parts.push(
            pint(n === 1 ? RED : "#cfd8ea")
              .scale(0.42, 0.52, 0.42)
              .translate(x + bx, 0.24, z + bz),
          );
    }
  // The one on the roof is for show.
  parts.push(pint(RED).scale(1.05, 0.86, 1.05).translate(0, 1.58, 1.16));
  return join(parts);
}

const wheel = () =>
  join([
    rod("#15173a", RADIUS, 0.36, [0, 0, 0], { z: Math.PI / 2 }, RADIUS, 22),
    rod(CREAM, 0.31, 0.38, [0, 0, 0], { z: Math.PI / 2 }, 0.31, 18),
    rod(RED, 0.19, 0.42, [0, 0, 0], { z: Math.PI / 2 }, 0.19, 10),
    box(NAVY, [0.43, 0.06, 0.22], [0, 0, 0], 0),
  ]);

/** Light on the road ahead: a soft fan, brighter near the lamps. */
function beam() {
  const mesh = new Mesh(
    new PlaneGeometry(7, 9).rotateX(-Math.PI / 2).translate(0, 0, 6.6),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: shared,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float uLamp, uReveal;
        void main() {
          float far = 1.0 - vUv.y;
          float spread = abs(vUv.x - 0.5) / (0.16 + far * 0.32);
          float light = smoothstep(1.0, 0.2, spread) * smoothstep(0.0, 0.12, far) * pow(1.0 - far, 1.4);
          gl_FragColor = vec4(vec3(1.0, 0.72, 0.32) * light * uLamp * step(12.0, uReveal), 1.0);
        }`,
    }),
  );
  mesh.renderOrder = 2;
  return mesh;
}

export function createFloat(group: Group, physics: Physics) {
  const { world } = physics;
  const chassis = world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(0, STANDS, 0)
      .setAngularDamping(0.9)
      .setLinearDamping(0.12)
      .setCanSleep(false),
  );
  world.createCollider(
    RAPIER.ColliderDesc.roundCuboid(0.98, 0.42, 2.12, 0.08)
      .setTranslation(0, 0.02, 0)
      .setMassProperties(MASS, { x: 0, y: -0.55, z: 0 }, { x: 18, y: 20, z: 8 }, { x: 0, y: 0, z: 0, w: 1 })
      .setFriction(0.25),
    chassis,
  );
  world.createCollider(
    RAPIER.ColliderDesc.roundCuboid(0.92, 0.5, 0.55, 0.08)
      .setTranslation(0, 1.05, 1.2)
      .setDensity(0)
      .setFriction(0.25),
    chassis,
  );

  const van = world.createVehicleController(chassis);
  for (const [i, [x, z]] of WHEELS.entries()) {
    van.addWheel({ x, y: -0.2, z }, { x: 0, y: -1, z: 0 }, { x: -1, y: 0, z: 0 }, REST, RADIUS);
    van.setWheelSuspensionStiffness(i, 42);
    van.setWheelSuspensionCompression(i, 3.2);
    van.setWheelSuspensionRelaxation(i, 4.2);
    van.setWheelMaxSuspensionTravel(i, 0.4);
    van.setWheelFrictionSlip(i, 2.6);
    van.setWheelSideFrictionStiffness(i, 0.9);
  }

  const model = new Group();
  const shell = new Mesh(body(), look({ vertexColors: true }));
  shell.castShadow = shell.receiveShadow = true;
  const lamps = new Mesh(
    join([0.76, -0.76].map((x) => rod("#ffe9a8", 0.2, 0.06, [x, 0.2, 2.06], { x: Math.PI / 2 }))),
    look({ vertexColors: true }, { glow: "outgoingLight += vec3(1.0, 0.75, 0.35) * (0.35 + uLamp * 1.6);" }),
  );
  const brakes = new MeshBasicMaterial({ color: "#7a1420" });
  const tail = new Mesh(
    join([0.86, -0.86].map((x) => box("#ffffff", [0.3, 0.16, 0.06], [x, -0.14, -2.36], 0))),
    brakes,
  );
  const fan = beam();
  fan.position.y = -STANDS + 0.07;
  model.add(shell, lamps, tail, fan);
  const tyre = wheel();
  const wheels = WHEELS.map(() => {
    const mesh = new Mesh(tyre, look({ vertexColors: true }));
    mesh.castShadow = true;
    model.add(mesh);
    return mesh;
  });
  model.traverse((part) => (part.frustumCulled = false));
  group.add(model);

  const [at, turn, ahead, sky, speed, push, side] = [
    new Vector3(),
    new Quaternion(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
    new Vector3(),
  ];
  const y = new Vector3(0, 1, 0);
  let steering = 0;
  let toppled = 0;

  const read = () => {
    at.copy(chassis.translation() as Vector3);
    turn.copy(chassis.rotation() as Quaternion);
    speed.copy(chassis.linvel() as Vector3);
    ahead.set(0, 0, 1).applyQuaternion(turn);
    sky.set(0, 1, 0).applyQuaternion(turn);
  };

  const float = {
    at,
    ahead,
    speed,
    model,
    chassis,
    /** Along the way it faces. */
    pace: 0,
    swims: false,
    grounded: false,
    heading: () => Math.atan2(ahead.x, ahead.z),
    set(x: number, z: number, heading: number, lift = 0.5) {
      const still = { x: 0, y: 0, z: 0 };
      chassis.setTranslation({ x, y: STANDS + lift, z }, true);
      chassis.setRotation(turn.setFromAxisAngle(y, heading), true);
      chassis.setLinvel(still, true);
      chassis.setAngvel(still, true);
      steering = toppled = 0;
      read();
      shared.uFloat.value.copy(at);
    },
    jump() {
      if (float.grounded || float.swims) chassis.applyImpulse({ x: 0, y: MASS * 9, z: 0 }, true);
      else if (sky.y < 0.5 && Math.abs(speed.y) < 1) toppled = 9;
    },
    before(dt: number, drive: Drive) {
      const fast = Math.abs(float.pace);
      const top = drive.boost ? 25 : 14.5;
      const target = drive.steer * (0.62 - Math.min(0.36, fast * 0.017));
      steering += (target - steering) * Math.min(1, dt * 9);
      // Pushing against the way it rolls is braking first.
      const against = drive.throttle * float.pace < -1.5;
      const room = Math.max(
        0,
        1 - (float.pace * Math.sign(drive.throttle || 1)) / (drive.throttle < 0 ? 8 : top),
      );
      const force = against ? 0 : drive.throttle * room * MASS * (drive.boost ? 11 : 7.5);
      const brake = drive.brake ? 1.6 : against ? 1.1 : drive.throttle === 0 ? 0.13 : 0;
      for (let i = 0; i < 4; i += 1) {
        van.setWheelEngineForce(i, force);
        van.setWheelBrake(i, brake);
        if (i < 2) van.setWheelSteering(i, steering);
      }
      brakes.color.set(drive.brake || against ? "#ff3a3a" : "#7a1420");

      float.swims = at.y < SEA_LEVEL + 0.55 && !float.grounded;
      if (at.y < SEA_LEVEL + 0.75) {
        const deep = Math.min(1.2, SEA_LEVEL + 0.75 - at.y);
        const bob = Math.sin(shared.uTime.value * 1.9) * 1.2;
        push.set(0, (deep * 52 + bob - speed.y * 3) * MASS * dt, 0);
        push.addScaledVector(side.set(speed.x, 0, speed.z), -(float.swims ? 0.85 : 0.3) * MASS * dt);
        if (float.swims)
          push.addScaledVector(
            side.set(ahead.x, 0, ahead.z),
            drive.throttle * (drive.boost ? 13 : 7.5) * MASS * dt,
          );
        chassis.applyImpulse(push, true);
        // Keeps its feet down.
        side.crossVectors(sky, y).multiplyScalar(16 * dt * MASS);
        if (float.swims)
          side.y += drive.steer * Math.sign(drive.throttle || 1) * Math.min(1, 0.3 + fast * 0.25) * 34 * dt;
        chassis.applyTorqueImpulse(side, true);
        const spin = chassis.angvel();
        chassis.applyTorqueImpulse(
          { x: -spin.x * 20 * dt, y: float.swims ? -spin.y * 26 * dt : 0, z: -spin.z * 20 * dt },
          true,
        );
      }
      // Past the last islet the current brings it back.
      const out = Math.hypot(at.x, at.z) - 97;
      if (out > 0)
        chassis.applyImpulse(
          { x: (-at.x / 97) * out * 6 * MASS * dt, y: 0, z: (-at.z / 97) * out * 6 * MASS * dt },
          true,
        );
      // On its side for a while: somebody helps.
      toppled = sky.y < 0.35 && speed.length() < 1.5 ? toppled + dt : 0;
      if (toppled > 1.6) float.set(at.x, at.z, float.heading(), 0.8);
      van.updateVehicle(dt, undefined, undefined, (c) => c.parent()?.handle !== chassis.handle);
    },
    after() {
      read();
      float.pace = speed.dot(ahead);
      float.grounded = false;
      model.position.copy(at);
      model.quaternion.copy(turn);
      for (const [i, mesh] of wheels.entries()) {
        const [x, z] = WHEELS[i]!;
        mesh.position.set(x, -0.2 - (van.wheelSuspensionLength(i) ?? REST), z);
        mesh.rotation.set(van.wheelRotation(i) ?? 0, van.wheelSteering(i) ?? 0, 0, "YXZ");
        if (van.wheelIsInContact(i)) float.grounded = true;
      }
      shared.uFloat.value.copy(at);
    },
  };
  read();
  return float;
}
export type Float = ReturnType<typeof createFloat>;
