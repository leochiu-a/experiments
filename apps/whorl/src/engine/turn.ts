import { gsap, ScrollTrigger } from "./gsap";

/** Otis on a turntable: photographs all the way round, the nearest one drawn as the page is scrolled. */
export function turn(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext("2d");
  if (!pen) return () => {};
  const count = Number(canvas.dataset.turn);
  const frames: (HTMLImageElement | undefined)[] = [];
  let asked = false;
  const load = async () => {
    if (asked) return;
    asked = true;
    // Every fourth first, so any place in the turn has something close by.
    const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => (a % 4) - (b % 4));
    const next = async (): Promise<void> => {
      const i = order.shift();
      if (i === undefined) return;
      const img = new Image();
      img.src = canvas.dataset.src!.replace("00", String(i).padStart(2, "0"));
      await img.decode().then(
        () => (frames[i] = img),
        () => {},
      );
      drawn = -1;
      return next();
    };
    await Promise.all([next(), next(), next(), next()]);
  };
  let goal = 0;
  let now = 0;
  let drawn = -1;
  const draw = () => {
    if (!trigger.isActive) return;
    now += (goal - now) * 0.14;
    const want = Math.round(now * count);
    let best = -1;
    for (let away = 0; away < count && best < 0; away += 1)
      for (const i of [want + away, want - away])
        if (frames[((i % count) + count) % count]) best = ((i % count) + count) % count;
    if (best < 0 || best === drawn) return;
    drawn = best;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(frames[best]!, 0, 0, canvas.width, canvas.height);
    canvas.dataset.live = "";
  };
  const trigger = ScrollTrigger.create({
    trigger: canvas,
    start: "top 140%",
    end: "bottom -40%",
    onUpdate: ({ progress }) => (goal = progress * 1.6),
    onToggle: () => void load(),
  });
  gsap.ticker.add(draw);
  return () => {
    gsap.ticker.remove(draw);
    trigger.kill();
    delete canvas.dataset.live;
  };
}
