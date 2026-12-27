// The noticeboard: one large picture that is swapped for the next as if a sheet were pulled away.
import { Mesh, PlaneGeometry, SRGBColorSpace, type Texture, TextureLoader, Vector3, type Group } from "three";
import { href } from "@/lib/base-path";
import { BOARD } from "@/lib/board";
import { look } from "./look";

export const BOARD_AT = new Vector3(37, 4.5, -13.9);
export const BOARD_WIDE = 11;

export function createBoard(group: Group) {
  const loader = new TextureLoader();
  const sheets = new Map<number, Promise<Texture>>();
  const sheet = (n: number) => {
    let found = sheets.get(n);
    if (!found) {
      found = loader.loadAsync(href(`/board/${BOARD[n]!.slug}.webp`)).then((texture) => {
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        return texture;
      });
      sheets.set(n, found);
    }
    return found;
  };
  const make = (z: number) => {
    const mesh = new Mesh(
      new PlaneGeometry(9.6, 6),
      look({ color: "#ffffff" }, { glow: "outgoingLight = mix(outgoingLight, diffuseColor.rgb, 0.7);" }),
    );
    mesh.position.copy(BOARD_AT);
    mesh.position.z += z;
    group.add(mesh);
    return mesh;
  };
  const [under, over] = [make(0), make(0.05)];
  const place = over.position.clone();
  let [pulled, side, wanted] = [1, 1, 0];
  over.visible = false;
  const dress = (mesh: Mesh<PlaneGeometry, ReturnType<typeof look>>, texture: Texture) => {
    mesh.material.map = texture;
    mesh.material.needsUpdate = true;
  };
  return {
    ready: sheet(0).then((texture) => dress(under, texture)),
    show(n: number, from: number) {
      side = from;
      wanted = n;
      void sheet((n + 1) % BOARD.length);
      sheet(n).then((texture) => {
        if (wanted !== n || !under.material.map) return;
        dress(over, under.material.map);
        dress(under, texture);
        pulled = 0;
      });
    },
    update(dt: number) {
      if (pulled >= 1) return;
      pulled = Math.min(1, pulled + dt / 0.45);
      const t = pulled * pulled;
      over.visible = pulled < 1;
      over.position.set(place.x - side * t * 4, place.y - t * 5.4, place.z + Math.sin(pulled * 3.1) * 0.8);
      over.rotation.z = side * t * 0.5;
      over.scale.setScalar(1 - t * 0.6);
    },
  };
}
