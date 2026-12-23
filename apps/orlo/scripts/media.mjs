// Brings what Blender made into public/, small enough to send.
//
//   node scripts/media.mjs bench <folder with bench.py's bake>
//   node scripts/media.mjs pictures <folder with pictures.py's renders>
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const [what, from] = process.argv.slice(2);
const to = (...p) => join(import.meta.dirname, "../public", ...p);

if (what === "bench") {
  await mkdir(to("bench"), { recursive: true });
  const size = { top: 3072, mat: 2560, wall: 2560, props: 2048, pot: 1536 };
  await Promise.all(
    Object.entries(size).flatMap(([name, width]) => [
      sharp(join(from, `${name}.png`))
        .resize({ width })
        .webp({ quality: 82 })
        .toFile(to("bench", `${name}.webp`)),
      sharp(join(from, `${name}.png`))
        .resize({ width: width / 2 })
        .webp({ quality: 80 })
        .toFile(to("bench", `${name}-small.webp`)),
    ]),
  );
  // Three meshes with a picture each: places in 16 bits, coordinates in 16 bits, nothing else.
  const glb = await readFile(join(from, "bench.glb"));
  const length = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + length).toString());
  const body = glb.subarray(28 + length);
  const read = (i) => {
    const a = json.accessors[i];
    const v = json.bufferViews[a.bufferView];
    const kind = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
    const n = a.count * { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type];
    const at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    return new kind(
      body.buffer.slice(body.byteOffset + at, body.byteOffset + at + n * kind.BYTES_PER_ELEMENT),
    );
  };
  const SCALE = 12;
  const table = { scale: SCALE, parts: {} };
  const chunks = [];
  let at = 0;
  const put = (array) => {
    const b = Buffer.from(array.buffer);
    const start = at;
    chunks.push(b, Buffer.alloc((4 - (b.length % 4)) % 4));
    at += Math.ceil(b.length / 4) * 4;
    return start;
  };
  for (const node of json.nodes) {
    if (!["props", "pot", "spines"].includes(node.name)) continue;
    const p = json.meshes[node.mesh].primitives[0];
    const move = node.translation ?? [0, 0, 0];
    if (node.rotation || node.scale) throw new Error(`${node.name} is turned`);
    const place = read(p.attributes.POSITION);
    const uv = node.name === "spines" ? undefined : read(p.attributes.TEXCOORD_0);
    const index = read(p.indices);
    const count = place.length / 3;
    const packed = new Int16Array(count * 4);
    for (let i = 0; i < count; i++)
      for (let k = 0; k < 3; k++)
        packed[i * 4 + k] = Math.round(((place[i * 3 + k] + move[k]) / SCALE) * 32767);
    table.parts[node.name] = {
      count,
      position: put(packed),
      ...(uv && { uv: put(Uint16Array.from(uv, (x) => Math.round(Math.min(1, Math.max(0, x)) * 65535))) }),
      index: put(count > 65535 ? Uint32Array.from(index) : Uint16Array.from(index)),
      indices: index.length,
      wide: count > 65535,
    };
  }
  await writeFile(to("bench", "bench.bin"), Buffer.concat(chunks));
  await writeFile(
    join(import.meta.dirname, "../src/engine/bench.json"),
    `${JSON.stringify(table, null, 2)}\n`,
  );
  console.log(table, at);
}

if (what === "pictures") {
  await mkdir(to("pictures"), { recursive: true });
  for (const file of await readdir(from)) {
    if (!file.endsWith(".png")) continue;
    const name = file.slice(0, -4);
    const image = sharp(join(from, file));
    const { width } = await image.metadata();
    await image
      .clone()
      .webp({ quality: 80, alphaQuality: 90 })
      .toFile(to("pictures", `${name}.webp`));
    if (width > 700 && !name.endsWith("-front"))
      await image
        .clone()
        .resize(name === "crust" ? { width: 1024 } : { height: 800 })
        .webp({ quality: 76 })
        .toFile(to("pictures", `${name}-small.webp`));
  }
}
