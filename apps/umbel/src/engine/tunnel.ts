import {
  DoubleSide,
  Fog,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
} from "three";
import { TUNNEL } from "@/lib/media";
import { motionOn } from "@/lib/motion";
import { gsap } from "./gsap";
import { makeStage } from "./stage";

const COUNT = 45;
const GAP = 2;
const LENGTH = COUNT * GAP;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Pictures standing on a spiral round the line of sight, which fly past: fast at first, then slowly, and
    faster again while the page is scrolled. */
export async function tunnel(host: HTMLElement) {
  const loader = new TextureLoader();
  let gone = false;
  const pictures = await Promise.all(TUNNEL.map((src) => loader.loadAsync(src))).catch(() => [] as Texture[]);
  const pace = { speed: motionOn() ? 300 : 0 };
  const planes: Mesh[] = [];
  const stage = pictures.length
    ? makeStage(host, {
        frame(seconds) {
          const scrolled = Math.min(1, scrollY / innerHeight);
          const speed = pace.speed + (scrolled ? (1 - 2 ** (-10 * scrolled)) * 40 : 0);
          for (const plane of planes) {
            plane.position.z += speed * seconds;
            if (plane.position.z > 5) plane.position.z -= LENGTH;
          }
          return pace.speed > 0;
        },
      })
    : undefined;
  if (!stage) return () => {};
  const { scene, camera } = stage;
  camera.position.z = 5;
  scene.fog = new Fog("#f2efea", 0, 78);
  const flat = new PlaneGeometry(1, 1);
  const materials = pictures.map((map) => {
    map.colorSpace = SRGBColorSpace;
    return new MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: DoubleSide });
  });
  for (let i = 0; i < COUNT; i++) {
    const material = materials[i % materials.length];
    const { width, height } = material.map!.image as { width: number; height: number };
    const plane = new Mesh(flat, material);
    const short = 1.5 + ((i * 0.618) % 1) * 0.5;
    const k = short / Math.min(width, height);
    plane.scale.set(width * k, height * k, 1);
    plane.position.set(Math.cos(i * GOLDEN) * 10, Math.sin(i * GOLDEN) * 10, -i * GAP);
    planes.push(plane);
    scene.add(plane);
  }
  gsap.fromTo(stage.renderer.domElement, { opacity: 0 }, { opacity: 1, duration: 0.5 });
  if (motionOn()) gsap.to(pace, { speed: 10, duration: 1.1, ease: "expo.out" });
  stage.draw();
  return () => {
    if (gone) return;
    gone = true;
    gsap.killTweensOf(pace);
    stage.destroy();
  };
}
