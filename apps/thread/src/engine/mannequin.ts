// Our figure: an artist's mannequin, built in code. The original loads a 3D scan of its author
// (models/figure.v2.glb); this replaces it with rigid, smooth segments joined by balls, each bound
// to one bone, on a rig with the same bone names, proportions and rest pose (an A-pose), so the
// figure module's poses (world-axis rotations on top of the rest pose) apply unchanged.
//
// buildMannequin() returns what GLTFLoader would: { scene } holding Rig > hips… and the SkinnedMesh.
import {
  Bone,
  BufferAttribute,
  Group,
  LatheGeometry,
  Matrix4,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import type { AnimationClip, BufferGeometry, Vector3Tuple, Vector4Tuple } from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

/** One bone of the rig: name, parent (null for the root), local position, local rotation (x, y, z, w) at rest. */
type RigBone = [name: string, parent: string | null, position: Vector3Tuple, rotation: Vector4Tuple];

/** What GLTFLoader would give for the scanned figure: the scene and its (here, no) animations. */
export interface MannequinModel {
  scene: Group;
  animations: AnimationClip[];
}

// The rig, in model units (the figure module scales the model by 2): parent, local position, local
// rotation (x, y, z, w) at rest.
const RIG: RigBone[] = [
  ["hips", null, [0, -0.12, -0.05], [-0.0356, 0, 0, 0.9994]],
  ["spine", "hips", [0, 0.1404, 0], [0.0079, 0, 0, 1]],
  ["spine1", "spine", [0, 0.1803, 0], [0.0277, 0, 0, 0.9996]],
  ["chest", "spine1", [0, 0.18, 0], [0.0744, 0, 0, 0.9972]],
  ["neck", "chest", [0, 0.2022, 0], [0.0998, 0, 0, 0.995]],
  ["head", "neck", [0, 0.117, 0], [-0.1735, 0, 0, 0.9848]],
  ["shoulderL", "chest", [0.03, 0.181, -0.0069], [-0.5779, -0.5479, -0.4718, 0.3784]],
  ["upper_armL", "shoulderL", [0, 0.1616, 0], [-0.4072, -0.4799, 0.3792, 0.6783]],
  ["forearmL", "upper_armL", [0, 0.3421, 0], [-0.1654, -0.0846, 0.0414, 0.9817]],
  ["handL", "forearmL", [0, 0.2658, 0], [0.1128, -0.1086, 0.0921, 0.9834]],
  ["shoulderR", "chest", [-0.03, 0.181, -0.0069], [-0.5779, 0.5479, 0.4718, 0.3784]],
  ["upper_armR", "shoulderR", [0, 0.1616, 0], [-0.4072, 0.4799, -0.3792, 0.6783]],
  ["forearmR", "upper_armR", [0, 0.3421, 0], [-0.1654, 0.0846, -0.0414, 0.9817]],
  ["handR", "forearmR", [0, 0.2658, 0], [0.1128, 0.1086, -0.0921, 0.9834]],
  ["thighL", "hips", [0.1, -0.0313, 0.0178], [-0.9988, -0.0296, -0.0318, 0.0214]],
  ["shinL", "thighL", [0, 0.3308, 0], [0.0553, 0.0153, -0.0115, 0.9983]],
  ["footL", "shinL", [0, 0.3828, 0], [-0.5429, 0.1514, -0.2145, 0.7977]],
  ["thighR", "hips", [-0.1, -0.0313, 0.0178], [-0.9988, 0.0296, 0.0318, 0.0214]],
  ["shinR", "thighR", [0, 0.3308, 0], [0.0553, -0.0153, 0.0115, 0.9983]],
  ["footR", "shinR", [0, 0.3828, 0], [-0.5429, -0.1514, 0.2145, 0.7977]],
];

const SEGMENTS = 28;

/** A smooth limb from a (radius ra) to b (radius rb), with rounded ends, in model space. */
function limb(a: Vector3, b: Vector3, ra: number, rb: number) {
  const length = a.distanceTo(b);
  const points: Vector2[] = [];
  const ends = 8;
  for (let i = 0; i <= ends; i++) {
    const t = (i / ends) * (Math.PI / 2);
    points.push(new Vector2(Math.sin(t) * rb, length + Math.cos(t) * rb));
  }
  for (let i = 0; i <= ends; i++) {
    const t = (i / ends) * (Math.PI / 2);
    points.push(new Vector2(Math.cos(t) * ra, -Math.sin(t) * ra));
  }
  points.reverse();
  const geometry = new LatheGeometry(points, SEGMENTS);
  const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize());
  geometry.applyMatrix4(new Matrix4().compose(a, turn, new Vector3(1, 1, 1)));
  return geometry;
}

/** An ellipsoid at centre c with radii r, turned by q, in model space. */
function egg(c: Vector3, r: Vector3, q = new Quaternion()) {
  const geometry = new SphereGeometry(1, SEGMENTS, SEGMENTS / 2 + 4);
  geometry.applyMatrix4(new Matrix4().compose(c, q, r));
  return geometry;
}

function bound(geometry: BufferGeometry, bone: number) {
  const count = geometry.attributes.position.count;
  geometry.setAttribute(
    "skinIndex",
    new BufferAttribute(
      new Uint16Array(count * 4).map((_, i) => (i % 4 === 0 ? bone : 0)),
      4,
    ),
  );
  geometry.setAttribute(
    "skinWeight",
    new BufferAttribute(
      new Float32Array(count * 4).map((_, i) => (i % 4 === 0 ? 1 : 0)),
      4,
    ),
  );
  geometry.deleteAttribute("uv");
  return geometry;
}

export function buildMannequin(): MannequinModel {
  const scene = new Group();
  scene.name = "Scene";
  const rig = new Object3D();
  rig.name = "Rig";
  scene.add(rig);

  const bones = new Map<string, Bone>();
  for (const [name, parent, position, rotation] of RIG) {
    const bone = new Bone();
    bone.name = name;
    bone.position.fromArray(position);
    bone.quaternion.fromArray(rotation).normalize();
    // (RIG lists every parent before its children)
    (parent ? bones.get(parent)! : rig).add(bone);
    bones.set(name, bone);
  }
  scene.updateMatrixWorld(true);
  const list = [...bones.values()];
  const index = (name: string) => list.indexOf(bones.get(name)!);
  const at = (name: string) => bones.get(name)!.getWorldPosition(new Vector3());
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

  const parts = [
    // trunk
    // pelvis and ribcage are the big blocks; the waist between them is the small joint they turn on
    bound(egg(v(0, 0.04, -0.055), v(0.15, 0.11, 0.095)), index("hips")),
    bound(egg(v(0, 0.215, -0.07), v(0.1, 0.085, 0.075)), index("spine1")),
    bound(
      egg(v(0, 0.425, -0.065), v(0.17, 0.165, 0.102), new Quaternion().setFromAxisAngle(v(1, 0, 0), -0.12)),
      index("chest"),
    ),
    bound(limb(v(0, 0.56, -0.05), v(0, 0.7, -0.005), 0.042, 0.036), index("neck")),
    bound(
      egg(v(0, 0.815, 0.012), v(0.082, 0.112, 0.098), new Quaternion().setFromAxisAngle(v(1, 0, 0), -0.12)),
      index("head"),
    ),
  ];
  for (const side of ["L", "R"]) {
    const shoulder = at(`upper_arm${side}`);
    const elbow = at(`forearm${side}`);
    const wrist = at(`hand${side}`);
    const hip = at(`thigh${side}`);
    const knee = at(`shin${side}`);
    const ankle = at(`foot${side}`);
    const hand = wrist.clone().add(wrist.clone().sub(elbow).setLength(0.07));
    const toe = ankle.clone().add(v(0, -0.06, 0.12));
    parts.push(
      bound(egg(shoulder, v(0.052, 0.052, 0.052)), index(`upper_arm${side}`)),
      bound(limb(shoulder, elbow, 0.046, 0.036), index(`upper_arm${side}`)),
      bound(egg(elbow, v(0.036, 0.036, 0.036)), index(`forearm${side}`)),
      bound(limb(elbow, wrist, 0.034, 0.026), index(`forearm${side}`)),
      bound(
        egg(
          hand,
          v(0.03, 0.065, 0.045),
          new Quaternion().setFromUnitVectors(v(0, 1, 0), hand.clone().sub(wrist).normalize()),
        ),
        index(`hand${side}`),
      ),
      bound(egg(hip, v(0.068, 0.068, 0.068)), index(`thigh${side}`)),
      bound(limb(hip, knee, 0.07, 0.048), index(`thigh${side}`)),
      bound(egg(knee, v(0.049, 0.049, 0.049)), index(`shin${side}`)),
      bound(limb(knee, ankle, 0.046, 0.032), index(`shin${side}`)),
      bound(
        egg(
          ankle.clone().lerp(toe, 0.55),
          v(0.042, 0.032, 0.1),
          new Quaternion().setFromUnitVectors(v(0, 0, 1), toe.clone().sub(ankle).normalize()),
        ),
        index(`foot${side}`),
      ),
    );
  }
  const geometry = mergeVertices(mergeGeometries(parts));
  geometry.computeVertexNormals();

  const mesh = new SkinnedMesh(geometry, new MeshStandardMaterial({ color: 0xffffff }));
  mesh.name = "Figure";
  rig.add(mesh);
  mesh.bind(new Skeleton(list));
  return { scene, animations: [] };
}
