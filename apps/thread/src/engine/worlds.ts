import type { Vector3Tuple } from "three";
import { createLayout } from "./layout";
import { World } from "./world";
import type { WorldContext } from "./world";
import { createMemoryWorld } from "./world-memory";
import type { MemoryWorld } from "./world-memory";
import { buildNetworkWorld } from "./world-network";
import type { NetworkWorld } from "./world-network";
import { createOriginWorld } from "./world-origin";
import type { OriginWorld } from "./world-origin";
import { buildRefractionWorld } from "./world-refraction";
import type { RefractionWorld } from "./world-refraction";
import { buildThresholdWorld } from "./world-threshold";
import type { ThresholdWorld } from "./world-threshold";
import { buildWorkWorld } from "./world-work";
import type { WorkWorld } from "./world-work";

/** The six chapters in story order, then the finale. */
export type Worlds = [
  OriginWorld,
  MemoryWorld,
  RefractionWorld,
  WorkWorld,
  ThresholdWorld,
  NetworkWorld,
  World,
];

export function buildWorlds(options: Omit<WorldContext, "layout" | "materials">): Worlds {
  let e: WorldContext = { ...options, layout: createLayout(), materials: {} },
    t = e.layout,
    origin = createOriginWorld(e),
    memory = createMemoryWorld(e),
    refraction = buildRefractionWorld(e),
    work = buildWorkWorld(e),
    r = buildThresholdWorld(e);
  // The network world hangs below the threshold's door, facing the same way.
  let door: Vector3Tuple = [0, 64, 50],
    network = buildNetworkWorld(e, {
      door,
      origin: r.w(0, r.doorCenter.y - door[1], r.doorCenter.z - door[2]).toArray(),
      yaw: t.thresholdYaw,
    });
  let i = new World({
    id: `finale`,
    index: 6,
    origin: [0, -200, -160],
  });
  i.addLight([0, 200, 160], `#ff2410`, 400, 120);
  i.setGlow([0, 200, 160], `#ff2412`, 0.6);
  return [origin, memory, refraction, work, r, network, i];
}
