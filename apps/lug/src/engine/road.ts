import { ScrollTrigger } from "./gsap";

// The road is laid as the reader goes: its end stays at one height of the window. A road that turns back up
// has no single length for a height, so the way there is measured first: how much of it must lie for the
// window to have reached each height, with the climbs spread over the stretch below them.

/** The part of the window, from the top, at which the road ends. */
const TIP = 0.72;
const SAMPLES = 240;

export function road(stage: HTMLElement) {
  const svg = [...stage.querySelectorAll<SVGSVGElement>("[data-road]")].find((el) => el.clientHeight > 0);
  if (!svg) return;
  const [under, over] = svg.querySelectorAll<SVGPathElement>("[data-lane]");
  const shade = svg.querySelector<SVGStopElement>("[data-shade]");
  const lengths = [under.getTotalLength(), over.getTotalLength()];
  const total = lengths[0] + lengths[1];
  [under, over].forEach((lane, i) => (lane.style.strokeDasharray = `${lengths[i]} ${lengths[i] + 1000}`));

  let steps: { y: number; length: number }[] = [];
  const measure = () => {
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    let low = -Infinity;
    steps = Array.from({ length: SAMPLES + 1 }, (_, i) => {
      const length = (total * i) / SAMPLES;
      const point =
        length <= lengths[0] ? under.getPointAtLength(length) : over.getPointAtLength(length - lengths[0]);
      low = Math.max(low, point.matrixTransform(matrix).y + scrollY);
      return { y: low, length };
    });
    // A climb leaves a flat run, which would be laid in one jump: share it out over the 40 steps around it.
    const flat = steps.map(({ y }) => y);
    steps.forEach((step, i) => {
      const near = flat.slice(Math.max(0, i - 20), i + 21);
      step.y = near.reduce((sum, y) => sum + y, 0) / near.length;
    });
  };
  const lay = () => {
    const goal = scrollY + innerHeight * TIP;
    const i = steps.findIndex(({ y }) => y >= goal);
    let length = total;
    if (i === 0) length = 0;
    else if (i > 0) {
      const [a, b] = [steps[i - 1], steps[i]];
      length = a.length + ((b.length - a.length) * (goal - a.y)) / (b.y - a.y || 1);
    }
    under.style.strokeDashoffset = `${Math.max(0, lengths[0] - length)}`;
    over.style.strokeDashoffset = `${Math.min(lengths[1], total - length)}`;
    over.style.visibility = length > lengths[0] ? "visible" : "hidden";
    const dark = Math.min(100, Math.max(0, (length - lengths[0]) / 5));
    if (shade) shade.style.stopColor = `color-mix(in srgb, #d97706 ${dark}%, #ffb22e)`;
  };
  ScrollTrigger.create({
    trigger: stage,
    start: "top bottom",
    end: "bottom top",
    onRefresh: () => {
      measure();
      lay();
    },
    onUpdate: lay,
  });
}
