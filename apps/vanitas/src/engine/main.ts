import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { giveUp } from "@/lib/motion";
import { hear } from "./bus";
import { createDrift } from "./drift";
import { createEasel, type View } from "./easel";
import { createNav } from "./nav";
import { createStory, RAG } from "./story";
import { createWorks } from "./works";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** With motion off only the index is placed; the paintings are pictures in the page. */
export function start(root: HTMLElement, moving: boolean) {
  const stop = new AbortController();
  const { signal } = stop;
  if (!moving) return still(root, stop);

  const html = document.documentElement;
  const content = root.querySelector<HTMLElement>("[data-content]")!;
  const hotspot = root.querySelector<HTMLElement>("[data-hotspot]")!;
  const label = hotspot.querySelector("span")!;
  const words = [...hotspot.parentElement!.querySelectorAll("h2, p.statement")];
  const host = root.querySelector<HTMLElement>("[data-easel]")!;
  let alive = true;
  const end = () => {
    if (!alive) return;
    alive = false;
    delete html.dataset.running;
    stop.abort();
    cancelAnimationFrame(raf);
    sizes.disconnect();
    lenis.destroy();
    easel?.destroy();
    works.destroy();
    content.removeAttribute("data-away");
    for (const e of root.querySelectorAll<HTMLElement>("[data-depth]")) e.style.translate = "";
    hotspot.removeAttribute("style");
    root.removeAttribute("data-pen");
  };
  const lost = () => {
    end();
    giveUp();
  };
  const easel = createEasel(host, lost);
  const story = createStory(root, (x, bottom) => easel?.tear(x, bottom) ?? 0);
  const nav = createNav(root, story, true);
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: false });
  const drift = createDrift(root);
  const works = createWorks(root, signal);
  let raf = 0;
  let width = 0;
  let vh = 1;
  let quality = 1;

  const measure = () => {
    vh = host.clientHeight;
    width = host.clientWidth;
    easel?.resize(width, vh, quality);
    drift.measure();
    story.measure(vh);
    nav.measure(width, vh);
    works.measure(vh);
  };
  const sizes = new ResizeObserver(() => measure());
  if (!easel) {
    queueMicrotask(lost);
    return end;
  }

  // ---------------------------------------------------------------- what the reader does
  const pointer = { x: 0, y: 0 };
  const goal = { x: 0, y: 0 };
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      goal.x = (e.clientX / innerWidth) * 2 - 1;
      goal.y = (e.clientY / innerHeight) * 2 - 1;
    },
    { signal, passive: true },
  );
  let penOn = false;
  let hoverOn = false;
  hear("pen", ({ on }) => (penOn = on), signal);
  hear("hover", ({ on }) => (hoverOn = on), signal);
  hear("hold", ({ on }) => (on ? lenis.stop() : lenis.start()), signal);
  addEventListener("keydown", (e) => e.key === "Tab" && (html.dataset.keys = ""), { signal });

  // A jump goes through the pictures, not past everything between them.
  let jump: { from: number; to: number; t: number; sheets: View["sheets"]; at: number } | null = null;
  hear(
    "go",
    async ({ id }) => {
      const place = document.getElementById(id);
      if (!place || jump) return;
      const top = Math.max(
        0,
        place.getBoundingClientRect().top +
          scrollY -
          (place.matches("[data-chapter], [data-opening]") ? 0 : vh * 0.3),
      );
      if (Math.abs(top - scrollY) < vh * 0.9) {
        lenis.scrollTo(top, { duration: 1 });
        return;
      }
      const from = story.at(lenis.scroll);
      const to = story.at(Math.min(top, lenis.limit));
      content.dataset.away = "";
      jump = {
        from: from.pass > 0.5 ? from.fresh : from.old,
        to: to.fresh,
        t: 0,
        sheets: from.sheets,
        at: from.pass > 0.5 ? from.freshAt : from.oldAt,
      };
      await Promise.all([wait(320), Promise.race([easel.hang(to.fresh), wait(2500)])]);
      if (!alive) return;
      lenis.scrollTo(top, { immediate: true, force: true });
      await wait(jump.from === jump.to ? 250 : 620);
      content.removeAttribute("data-away");
    },
    signal,
  );

  // ---------------------------------------------------------------- the loop
  let last = performance.now();
  let clock = 0;
  let pen = 0;
  let hover = 0;
  let draught = 0;
  /** The first painting going from chalk to colour. */
  let reveal = 0;
  let open = false;
  const ready: number[] = Array(story.scenes).fill(0);
  let slow = 0;
  let counted = 0;
  let hung = -1;

  const keep = (n: number) => {
    if (n === hung) return;
    hung = n;
    for (let i = 0; i < story.scenes; i++) {
      if (Math.abs(i - n) > 1 && i !== jump?.from) {
        easel.takeDown(i);
        ready[i] = 0;
      }
    }
    easel.hang(n).then(() => {
      if (hung !== n) return;
      easel.hang(n + 1);
      easel.hang(n - 1);
    });
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    lenis.raf(now);
    if (document.hidden) return;
    const gap = Math.max(0, now - last);
    const dt = Math.min(0.05, gap / 1000);
    last = now;
    clock += dt;
    const near = 1 - Math.exp(-dt * 5);
    pointer.x += (goal.x - pointer.x) * near;
    pointer.y += (goal.y - pointer.y) * near;
    draught += (clamp(lenis.velocity / 60, -1, 1) - draught) * near;
    pen = clamp(pen + (penOn ? dt / 1.15 : -dt / 0.7));
    hover += ((hoverOn || penOn ? 1 : 0) - hover) * (1 - Math.exp(-dt * 12));
    if (open) reveal = Math.min(1, reveal + dt / 2.1);

    // A machine that cannot keep up gets fewer pixels, not fewer frames.
    if (open && gap < 200) {
      counted++;
      if (gap > 24) slow++;
      if (counted === 90) {
        if (slow > 45 && quality > 0.6) {
          quality -= 0.2;
          easel.resize(width, vh, quality);
        }
        counted = slow = 0;
      }
    }

    const scroll = lenis.scroll;
    const m = story.at(scroll);
    keep(m.pass > 0.5 || m.old === m.fresh ? m.fresh : m.old);
    nav.place(scroll, vh);
    drift.place(scroll, vh, pointer);
    works.place(scroll, vh);

    const v: View = {
      ...m,
      pointer,
      time: clock,
      arrival: (1 - reveal) ** 3,
      draught,
      pen: smooth(pen),
      hover,
      out: works.out(scroll, vh),
    };
    if (jump) {
      jump.t += dt / 1.5;
      const t = clamp(jump.t);
      const slide = smooth(clamp(t * 1.5)) * (vh + RAG * 2);
      const move = (y: number) => clamp(y, -RAG, vh + RAG) + slide;
      const [a, b, c, d] = jump.sheets;
      Object.assign(v, {
        old: jump.from,
        oldAt: jump.at,
        fresh: jump.to,
        pass: jump.from === jump.to ? 1 : smooth(clamp((t - 0.12) / 0.88)),
        burst: false,
        sheets: [b > a ? move(a) : 0, b > a ? move(b) + 1 : 0, d > c ? move(c) : 0, d > c ? move(d) + 1 : 0],
      });
      if (t >= 1 && !content.hasAttribute("data-away")) {
        jump = null;
        hung = -1;
      }
    } else if (reveal < 1 && v.fresh === 0) {
      v.old = 0;
      v.pass = 0.5 + 0.5 * smooth(reveal);
    }
    // A picture that is still on its way is not passed into; when it comes, it comes up from its drawing.
    for (const n of [v.old, v.fresh]) if (easel.hung(n)) ready[n] = Math.min(1, ready[n]! + dt / 0.9);
    if (!easel.hung(v.fresh) && easel.hung(v.old)) v.pass = 0;
    else if (!easel.hung(v.old)) v.old = v.fresh;
    if (v.old === v.fresh)
      v.pass = Math.min(v.pass, ready[v.fresh]! < 1 && v.fresh ? 0.3 + 0.7 * ready[v.fresh]! : 1);

    const skull = story.scenes - 1;
    const [x, y, w, h] = v.fresh === skull ? easel.phones(v) : [0, 0, 0, 0];
    if (w && v.pass > 0.6 && v.freshAt < 0.9 && !story.ground(scroll, x * width, (y + h) * vh + 50, true)) {
      hotspot.style.left = `${(x - w) * width}px`;
      hotspot.style.top = `${(y - h) * vh}px`;
      hotspot.style.width = `${w * 2 * width}px`;
      hotspot.style.height = `${h * 2 * vh}px`;
      hotspot.toggleAttribute("data-near", true);
      const l = label.getBoundingClientRect();
      const crossed = words.some((e) => {
        const r = e.getBoundingClientRect();
        return r.left < l.right && r.right > l.left && r.top < l.bottom + 8 && r.bottom > l.top - 8;
      });
      hotspot.toggleAttribute("data-crossed", crossed);
    } else hotspot.removeAttribute("data-near");
    if (penOn !== root.hasAttribute("data-pen")) root.toggleAttribute("data-pen", penOn);

    const paper = v.sheets[0] < -RAG && v.sheets[1] > vh + RAG;
    if (!paper || !flat) easel.draw(v);
    flat = paper;
  };
  /** The window was all paper at the last frame, and paper stands still. */
  let flat = false;

  (async () => {
    html.dataset.running = "";
    measure();
    easel.warm();
    const fonts = document.fonts.ready;
    const first = story.at(scrollY).fresh;
    let shown = 0;
    const progress = (p: number) => {
      shown = Math.max(shown, p);
      html.style.setProperty("--loaded", String(shown));
    };
    progress(0.08);
    await Promise.race([
      Promise.all([easel.hang(first, (done, all) => progress(0.08 + (0.92 * done) / all)), fonts]),
      // A slow line still gets the page after a while, and the painting when it comes.
      wait(6000),
    ]);
    if (!alive) return;
    measure();
    sizes.observe(content);
    sizes.observe(host);
    last = performance.now();
    raf = requestAnimationFrame(frame);
    open = true;
    delete html.dataset.loading;
    const wanted = decodeURIComponent(location.hash.slice(1));
    const place = wanted && document.getElementById(wanted);
    if (place) lenis.scrollTo(place, { immediate: true });
  })();

  return end;
}

function still(root: HTMLElement, stop: AbortController) {
  // The hand-cut edge of styles/still.css, on average.
  const story = createStory(root, (_, bottom) => (bottom ? -30 : 34));
  const nav = createNav(root, story, false);
  const place = () => nav.place(scrollY, innerHeight);
  const sizes = new ResizeObserver(() => {
    story.measure(innerHeight);
    nav.measure(innerWidth, innerHeight);
    place();
  });
  sizes.observe(root);
  addEventListener("scroll", place, { signal: stop.signal, passive: true });
  return () => {
    sizes.disconnect();
    stop.abort();
  };
}
