import { filmFrame } from "@/lib/media";
import { FILM } from "@/lib/pictures";

// The opening's film: one picture per step of the scroll, drawn on a canvas. The coarse steps are asked
// for first, so that an early scroll already moves; the ones between follow.

const frames: (HTMLImageElement | undefined)[] = [];
const loaded = new Set<number>();

const load = (i: number) =>
  new Promise<void>((done) => {
    if (loaded.has(i)) return done();
    const image = new Image();
    image.src = filmFrame(i);
    image.decode().then(
      () => {
        frames[i] = image;
        loaded.add(i);
        done();
      },
      () => done(),
    );
  });

/** Every sixth frame, then the rest. `tell` hears how much of the first lot is there. */
export async function loadFilm(tell: (part: number) => void) {
  const first = Array.from({ length: Math.ceil(FILM / 6) }, (_, i) => i * 6).concat(FILM - 1);
  let n = 0;
  await Promise.all(first.map((i) => load(i).then(() => tell(++n / first.length))));
  void (async () => {
    for (const step of [3, 1])
      await Promise.all(Array.from({ length: Math.ceil(FILM / step) }, (_, i) => load(i * step)));
  })();
}

export function film(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext("2d");
  let drawn = "";
  return (at: number) => {
    const want = Math.round(at * (FILM - 1));
    let i = want;
    // The nearest one that has come.
    for (let far = 0; far < FILM && !frames[i]; far++) i = want + (far % 2 ? 1 : -1) * Math.ceil(far / 2);
    const image = frames[i];
    if (!image || !pen) return;
    const k = Math.min(devicePixelRatio, 1.5);
    const [w, h] = [Math.round(canvas.clientWidth * k), Math.round(canvas.clientHeight * k)];
    const key = `${i} ${w} ${h}`;
    if (!w || key === drawn) return;
    drawn = key;
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    const [iw, ih] = [image.naturalWidth * scale, image.naturalHeight * scale];
    pen.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih);
  };
}
