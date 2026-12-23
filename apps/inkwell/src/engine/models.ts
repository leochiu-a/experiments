import * as THREE from "three";
import { BASE_PATH } from "@/lib/base-path";
import table from "./pilgrim.json";

export type ModelName = keyof typeof table;
const geometries = new Map<ModelName, THREE.BufferGeometry>();

/** The meshes scripts/sculpt.mjs made: 16-bit positions, 8-bit normals with occlusion beside them. */
export async function loadModels() {
  const response = await fetch(`${BASE_PATH}/models/pilgrim.bin`);
  if (!response.ok) throw new Error(`models: ${response.status}`);
  const buffer = await response.arrayBuffer();
  for (const [name, m] of Object.entries(table)) {
    const g = new THREE.BufferGeometry();
    const raw = new Int16Array(buffer, m.position, m.count * 4);
    const position = new Float32Array(m.count * 3);
    for (let i = 0; i < m.count; i++)
      for (let k = 0; k < 3; k++) position[i * 3 + k] = (raw[i * 4 + k] / 32767) * m.scale;
    const packed = new THREE.InterleavedBuffer(new Int8Array(buffer, m.normal, m.count * 4), 4);
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("normal", new THREE.InterleavedBufferAttribute(packed, 3, 0, true));
    g.setAttribute("aAo", new THREE.InterleavedBufferAttribute(packed, 4, 0, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buffer, m.index, m.tris), 1));
    geometries.set(name as ModelName, g);
  }
}

export function model<M extends THREE.Material>(name: ModelName, material: M) {
  const mesh = new THREE.Mesh(geometries.get(name), material);
  mesh.frustumCulled = false;
  return mesh;
}
