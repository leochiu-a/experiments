import { createLayout } from "./layout.js";
import { World } from "./world.js";
import { createMemoryWorld } from "./world-memory.js";
import { buildNetworkWorld } from "./world-network.js";
import { createOriginWorld } from "./world-origin.js";
import { buildRefractionWorld } from "./world-refraction.js";
import { buildThresholdWorld } from "./world-threshold.js";
import { buildWorkWorld } from "./world-work.js";

export function buildWorlds(e) {
  e.layout = createLayout();
  e.materials = {};
  let t = e.layout,
    n = [createOriginWorld(e), createMemoryWorld(e), buildRefractionWorld(e), buildWorkWorld(e)],
    r = buildThresholdWorld(e);
  n.push(r);
  t.networkDoor = [0, 64, 50];
  t.network = r.w(0, r.doorCenter.y - t.networkDoor[1], r.doorCenter.z - t.networkDoor[2]).toArray();
  t.networkYaw = t.thresholdYaw;
  n.push(buildNetworkWorld(e));
  let i = new World({
    id: `finale`,
    index: 6,
    origin: [0, -200, -160],
  });
  return (
    i.addLight([0, 200, 160], `#ff2410`, 400, 120),
    i.setGlow([0, 200, 160], `#ff2412`, 0.6),
    n.push(i),
    n
  );
}
