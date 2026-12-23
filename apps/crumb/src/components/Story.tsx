// The whole story is one GSAP timeline scrubbed by the scroll through .story (1100vh). The
// timeline's seconds are story positions: the frame sequence and every piece of copy are placed on it.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect, useRef } from "react";
import { createSequence, FRAME_COUNT } from "@/lib/sequence";

// Where each section starts on the timeline.
const SECTIONS = [
  { id: "01", at: 0 },
  { id: "02", at: 1.6 },
  { id: "03", at: 3.4 },
  { id: "04", at: 5.6 },
  { id: "05", at: 7.0 },
  { id: "06", at: 8.6 },
];
// The oven: header and rail turn light.
const DARK = [7.2, 8.75];
// When each section's big number shows.
const NUM_VISIBLE: Record<string, [number, number]> = {
  "01": [0, 0.9],
  "03": [3.7, 5.3],
  "05": [7.45, 8.35],
  "06": [9.1, 99],
};

// Timeline position → frame, keyed to what happens in the clips:
// 0 the egg cracks / 1.6 flour falls / 3.4 the rolling pin / 5.6 rolled into a croissant / 6.9 it floats
// 7.0 flies to the oven / 7.35 lands on the tray / 8.45 baked / 8.7 white flash / 9.0 on the plate / 9.8 end
const KEYS: [number, number][] = [
  [0, 0],
  [1.6, 60],
  [3.4, 240],
  [5.6, 362],
  [6.9, 471],
  [7.0, 472],
  [7.35, 490],
  [8.45, 585],
  [8.7, 599],
  [9.0, 616],
  [9.8, FRAME_COUNT - 1],
];

const Squiggle = ({ d }: { d: string }) => (
  <svg width="80" height="12" viewBox="0 0 80 12" aria-hidden="true">
    <path d={d} fill="none" stroke="#a8342a" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export function Story() {
  const story = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = story.current!;
    const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
    const num = $<HTMLElement>(".num");
    const railItems = [...document.querySelectorAll<HTMLElement>(".rail .item")];
    const seq = createSequence($<HTMLCanvasElement>(".seq"));

    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let trigger: ScrollTrigger | undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "none" } });

      for (let k = 1; k < KEYS.length; k++) {
        const [t0] = KEYS[k - 1];
        const [t1, f1] = KEYS[k];
        tl.to(seq.state, { frame: f1, duration: t1 - t0, onUpdate: seq.render }, t0);
      }

      // 01: the opening copy leaves once the egg cracks.
      tl.to(".c1-title", { opacity: 0, y: -30, duration: 0.55 }, 0.85).to(
        ".c1-side",
        { opacity: 0, y: 20, duration: 0.45 },
        0.85,
      );

      // 03: rolling out.
      tl.to(".vignette.left", { opacity: 1, duration: 0.4 }, 3.6)
        .fromTo(".c3", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 3.7)
        .to(".c3", { opacity: 0, y: -24, duration: 0.35 }, 5.2)
        .to(".vignette.left", { opacity: 0, duration: 0.35 }, 5.2);

      // 05: the oven.
      tl.to(".vignette.dark", { opacity: 1, duration: 0.4 }, 7.3)
        .fromTo(".c5", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 7.45)
        .to(".c5", { opacity: 0, y: -24, duration: 0.3 }, 8.3)
        .to(".vignette.dark", { opacity: 0, duration: 0.3 }, 8.45);

      // 06: plated.
      const out = { duration: 0.4, ease: "power2.out" };
      tl.fromTo(".n1", { opacity: 0, y: 40, rotate: -9 }, { opacity: 1, y: 0, rotate: -4, ...out }, 9.05)
        .fromTo(".n2", { opacity: 0, y: 40, rotate: 8 }, { opacity: 1, y: 0, rotate: 3, ...out }, 9.15)
        .fromTo(".n3", { opacity: 0, y: 40, rotate: -6 }, { opacity: 1, y: 0, rotate: -2, ...out }, 9.25)
        .fromTo(".c6", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" }, 9.1)
        .to({}, { duration: 0.8 }, 9.8); // hold on the last frame

      let current = -1;
      const syncUI = () => {
        const t = tl.time();
        let idx = 0;
        SECTIONS.forEach((s, i) => {
          if (t >= s.at) idx = i;
        });
        if (idx !== current) {
          current = idx;
          railItems.forEach((el, i) => el.classList.toggle("active", i === idx));
        }
        const id = SECTIONS[idx].id;
        const range = NUM_VISIBLE[id];
        num.textContent = id;
        num.classList.toggle("light", id === "05");
        gsap.to(num, {
          opacity: range && t >= range[0] && t <= range[1] ? 1 : 0,
          duration: 0.3,
          overwrite: true,
        });
        document.documentElement.toggleAttribute("data-dark", t >= DARK[0] && t <= DARK[1]);
      };

      trigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        animation: tl,
      });
      tl.eventCallback("onUpdate", syncUI);
      syncUI();

      // The rail jumps to a section, a little into it so its copy is showing.
      railItems.forEach((el, i) => {
        el.onclick = () => {
          const p = (SECTIONS[i].at + (i === 0 ? 0 : 0.7)) / tl.duration();
          lenis.scrollTo(trigger!.start + (trigger!.end - trigger!.start) * p, { duration: 1.4 });
        };
      });
    }, root);

    return () => {
      ctx.revert();
      seq.stop();
      gsap.ticker.remove(tick);
      lenis.destroy();
      document.documentElement.removeAttribute("data-dark");
    };
  }, []);

  return (
    <>
      <aside className="rail" aria-label="Sections">
        {SECTIONS.map((s, i) => (
          <div key={s.id} style={{ display: "contents" }}>
            {i > 0 && <div className="line" />}
            <button type="button" className="item">
              <span>{s.id}</span>
              <div className="dot" />
            </button>
          </div>
        ))}
      </aside>

      <section className="story" ref={story}>
        <div className="stage">
          <canvas
            className="seq"
            role="img"
            aria-label="An egg, butter and flour become croissant dough, then a croissant baked and served"
          />
          <div className="vignette left" />
          <div className="vignette dark" />

          <div className="copy c1-title" style={{ opacity: 1 }}>
            <div className="eyebrow">Slow dough · Baked at dawn</div>
            <h1 className="display">
              FOLD
              <br />
              THE
              <br />
              BUTTER.
            </h1>
          </div>
          <div className="copy c1-side" style={{ opacity: 1 }}>
            <p className="lede">
              Small-batch dough made from honest ingredients and plenty of patience. Our day begins hours
              before the city wakes.
            </p>
            <a className="btn" href="#">
              Order pastries <span>→</span>
            </a>
          </div>

          <div className="copy c3">
            <div className="eyebrow">Laminate</div>
            <h2 className="display">
              ROLL THE
              <br />
              LAYERS.
            </h2>
            <p className="lede">
              Cold butter, folded in three, then three times again, so every croissant holds eighty-one
              paper-thin layers.
            </p>
          </div>

          <div className="copy c5">
            <div className="eyebrow">Bake</div>
            <h2 className="display">
              SLOW IS
              <br />
              FLAKY.
            </h2>
            <p className="lede">
              Eighteen minutes at two hundred and ten degrees, until the crust shatters and the centre stays
              soft.
            </p>
          </div>

          <div className="note n1">
            <h4>FLOUR</h4>
            <Squiggle d="M2 8 C12 1, 20 11, 30 6 S48 1, 58 6 S72 10, 78 4" />
            <p>
              Stone milled
              <br />
              for depth
            </p>
          </div>
          <div className="note n2">
            <h4>PROOF</h4>
            <Squiggle d="M2 6 C10 10, 22 0, 34 6 S52 11, 62 5 S74 2, 78 7" />
            <p>
              36 hours
              <br />
              for flavour
            </p>
          </div>
          <div className="note n3">
            <h4>BAKE</h4>
            <Squiggle d="M2 7 C14 2, 20 11, 32 6 S50 0, 60 7 S72 9, 78 5" />
            <p>
              Golden · 210°
              <br />
              for crunch
            </p>
          </div>
          <div className="copy c6">
            <h2 className="display">
              MAKE
              <br />
              TIME
              <br />
              TASTE
              <br />
              FLAKIER.
            </h2>
            <p className="lede">
              Better flour, longer rests, a little more time. You can taste the difference in every bite.
            </p>
            <a className="btn" href="#">
              Find your bake <span>→</span>
            </a>
          </div>

          <div className="num">01</div>
        </div>
      </section>
    </>
  );
}
