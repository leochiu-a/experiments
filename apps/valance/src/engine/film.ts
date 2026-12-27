import { href } from "@/lib/base-path";

// The photographed part of the opening: one picture per step. The files are kept as they came and only the
// few round the reader's place are unpacked (one is 5 MB of pixels).

export const FILM = 144;
const KEEP = 14;

export function film(tall: boolean, arrived: () => void, signal: AbortSignal) {
  const files: (Blob | undefined)[] = [];
  const open = new Map<number, ImageBitmap | null>();
  const url = (i: number) => href(`/film/${tall ? "tall" : "wide"}/${String(i).padStart(3, "0")}.webp`);

  const fetchOne = async (i: number) => {
    if (files[i] || signal.aborted) return;
    const answer = await fetch(url(i), { signal }).catch(() => null);
    if (answer?.ok) files[i] = await answer.blob().catch(() => undefined);
    if (files[i]) arrived();
  };
  const all = async (list: number[], told?: (part: number) => void) => {
    let next = 0;
    let done = 0;
    const worker = async () => {
      while (next < list.length) {
        await fetchOne(list[next++]);
        told?.(++done / list.length);
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  };

  /** Every sixteenth picture, so that any place has one near it; the ones between follow by themselves. */
  const first = async (told: (part: number) => void) => {
    await all(
      Array.from({ length: FILM / 16 }, (_, i) => i * 16),
      told,
    );
    void (async () => {
      for (const step of tall ? [8, 4, 2] : [8, 4, 2, 1])
        await all(Array.from({ length: Math.ceil(FILM / step) }, (_, i) => i * step));
    })();
  };

  /** The nearest picture that is ready to draw. Asks for a nearer one on the way. */
  const at = (want: number): { index: number; image: ImageBitmap } | null => {
    let near = -1;
    for (let far = 0; far < FILM && near < 0; far++)
      for (const i of [want - far, want + far]) if (near < 0 && files[i]) near = i;
    if (near >= 0 && !open.has(near)) {
      open.set(near, null);
      void createImageBitmap(files[near]!).then(
        (image) => {
          if (signal.aborted || !open.has(near)) return image.close();
          open.set(near, image);
          arrived();
        },
        () => open.delete(near),
      );
    }
    const ready = [...open].filter((one): one is [number, ImageBitmap] => one[1] !== null);
    ready.sort((a, b) => Math.abs(a[0] - want) - Math.abs(b[0] - want));
    for (const [i, image] of ready.splice(KEEP)) {
      image.close();
      open.delete(i);
    }
    return ready.length ? { index: ready[0][0], image: ready[0][1] } : null;
  };

  const close = () => {
    for (const image of open.values()) image?.close();
    open.clear();
  };
  return { first, at, close };
}
