import { hasMouse, motionOn } from "@/lib/motion";
import { gsap, ScrollTrigger } from "../gsap";
import { Field } from "./field";
import { colour, context, type Program, program, square, texture } from "./kit";
import { BACKDROP, FILM, FLAT, GROUND, PICTURE, PLACE } from "./shaders";

// The canvas behind the page. It fills the window, never scrolls, and draws what the page leaves
// room for: the ground, the wide backdrops, and every [data-pic] in place of its <img>.
// While it runs, <html data-gl> hides those images; without it they are simply there.
//
// On a touch screen the page scrolls ahead of any script, so there a picture is only drawn while it
// comes in and is then handed back to its <img>.

type Source = { tex: WebGLTexture | null; ready: boolean; w: number; h: number; film?: Film };
type Film = {
  frame: WebGLFramebuffer | null;
  colours: number[][];
  dance: number;
  rows: number;
  light: number;
  at: number;
};
type Thing = {
  el: HTMLElement;
  source: Source;
  near: boolean;
  /** Everything a tween may move. */
  now: {
    reveal: number;
    zoom: number;
    full: number;
    hold: number;
    enter: number;
    leave: number;
    ghost: number;
  };
  backdrop: boolean;
  parallax: boolean;
  settled: boolean;
  gain: number;
  holdAt: [number, number];
};

const FILM_SIZE = [768, 512];
const WIDE_FILM = [1280, 800];

let stage: ReturnType<typeof build> | undefined;

/** The one canvas of the visit, or null where it cannot be had. */
export function backstage() {
  if (stage === undefined && motionOn()) stage = build();
  return stage ?? null;
}

const ghost = (el: Element) => (el as HTMLElement).dataset.ghost !== undefined;

function build() {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-backstage]");
  const gl = canvas && context(canvas, false);
  if (!canvas || !gl) return null;
  const draw = square(gl);
  const ground = program(gl, PLACE, GROUND);
  const backdrop = program(gl, PLACE, BACKDROP);
  const picture = program(gl, PLACE, PICTURE);
  const film = program(gl, FLAT, FILM);
  if (!ground || !backdrop || !picture || !film) return null;

  const root = document.documentElement;
  root.dataset.gl = "";
  let lost = false;
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    delete root.dataset.gl;
  });

  const mouse = hasMouse();
  const field = new Field();
  const fieldTex = texture(gl, false);
  const sources = new Map<string, Source>();
  let things: Thing[] = [];
  let queue: (() => void)[] = [];
  let ratio = 1;
  let until = 0;
  let scrolled = -1;
  let tones = { ground: [0, 0, 0], grey: [0, 0, 0], ink: [1, 1, 1] };

  /** Asks for frames for this long. An idle page with nothing moving on it draws none. */
  const wake = (seconds = 0.2) => {
    until = Math.max(until, performance.now() + seconds * 1000);
  };

  const resize = () => {
    ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    field.resize(innerWidth, innerHeight);
    gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, field.cols, field.rows, 0, gl.RG, gl.FLOAT, field.data);
    wake(0.5);
  };
  resize();
  addEventListener("resize", resize);

  if (mouse)
    addEventListener(
      "pointermove",
      (event) => {
        field.move(event.clientX, event.clientY);
        wake();
      },
      { passive: true },
    );

  const photo = (img: HTMLImageElement): Source => {
    const key = img.src;
    const known = sources.get(key);
    if (known) return known;
    const made: Source = { tex: null, ready: false, w: 3, h: 2 };
    sources.set(key, made);
    img.loading = "eager";
    img
      .decode()
      .then(() =>
        // One a frame, so a row of them coming into view does not stall the scroll.
        queue.push(() => {
          if (sources.get(key) !== made) return;
          made.tex = texture(gl, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.generateMipmap(gl.TEXTURE_2D);
          made.w = img.naturalWidth;
          made.h = img.naturalHeight;
          made.ready = true;
          wake(1.5);
        }),
      )
      .catch(() => sources.delete(key));
    return made;
  };

  const moving = (spec: string, wide: boolean): Source => {
    const known = sources.get(spec);
    if (known) return known;
    const [front, back, behind, dance] = spec.split(" ");
    const [w, h] = wide ? WIDE_FILM : FILM_SIZE;
    const tex = texture(gl, true);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(w)) + 1, gl.RGBA8, w, h);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const made: Source = {
      tex,
      ready: true,
      w,
      h,
      film: {
        frame,
        colours: [front, back, behind].map(colour),
        dance: Number(dance),
        rows: wide ? 6 : 12,
        light: wide ? 0.62 : 0.95,
        at: -1,
      },
    };
    sources.set(spec, made);
    return made;
  };

  const expose = ({ film: reel, tex, w, h }: Source, time: number) => {
    if (!reel || reel.at === time) return;
    reel.at = time;
    gl.bindFramebuffer(gl.FRAMEBUFFER, reel.frame);
    gl.viewport(0, 0, w, h);
    film.use();
    film.set("uTime", time + 7);
    film.set("uShape", w / h);
    film.set("uRows", reel.rows);
    film.set("uDance", reel.dance);
    film.set("uLight", reel.light);
    film.set("uFront", ...reel.colours[0]);
    film.set("uBack", ...reel.colours[1]);
    film.set("uBehind", ...reel.colours[2]);
    film.set("uGlow", ...reel.colours[0]);
    draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  const common = (on: Program, x: number, y: number, w: number, h: number, scroll: number, time: number) => {
    on.use();
    on.set("uRect", x, y, w, h);
    on.set("uView", innerWidth, innerHeight);
    on.set("uScroll", scroll);
    on.set("uTime", time);
    on.set("uGround", ...tones.ground);
    on.set("uGrey", ...tones.grey);
    on.set("uInk", ...tones.ink);
    on.unit("uPicture", 0);
    on.unit("uField", 1);
  };

  let before = 0;
  const frame = (time: number) => {
    if (lost || document.hidden) return;
    const seconds = Math.min(0.1, time - before);
    before = time;
    const scroll = Math.round(scrollY * ratio) / ratio;
    if (scroll !== scrolled) wake();
    scrolled = scroll;
    const filming = things.some(({ near, source, settled }) => near && source.film && !settled);
    const wasActive = field.active;
    field.fade(seconds);
    if (!filming && !wasActive && !queue.length && performance.now() > until) return;
    queue.shift()?.();

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, fieldTex);
    if (wasActive)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, field.cols, field.rows, gl.RG, gl.FLOAT, field.data);
    gl.activeTexture(gl.TEXTURE0);

    const seen = things
      .filter(({ near, source, settled }) => near && source.ready && !settled)
      .map((thing) => ({ thing, rect: thing.el.getBoundingClientRect() }))
      .filter(
        ({ rect, thing }) =>
          rect.width > 1 &&
          rect.bottom > 0 &&
          rect.top < innerHeight &&
          rect.right > 0 &&
          rect.left < innerWidth &&
          (thing.backdrop || thing.now.reveal > 0),
      );
    for (const { thing } of seen) expose(thing.source, time);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    common(ground, 0, 0, innerWidth, innerHeight, scroll, time);
    draw();
    for (const { thing, rect } of seen) {
      const { source, now } = thing;
      const on = thing.backdrop ? backdrop : picture;
      common(on, rect.left, rect.top, rect.width, rect.height, scroll, time);
      const wide = rect.width / rect.height / (source.w / source.h);
      const [sx, sy] = wide > 1 ? [1, 1 / wide] : [wide, 1];
      on.set("uCover", sx, sy, (1 - sx) / 2, (1 - sy) / 2);
      if (thing.backdrop) {
        on.set("uFull", now.full);
        on.set("uZoom", now.zoom);
        on.set("uGain", thing.gain);
        on.set("uEnter", now.enter);
        on.set("uLeave", now.leave);
      } else {
        const place = (rect.top + rect.height / 2) / innerHeight - 0.5;
        on.set("uReveal", now.reveal);
        on.set("uZoom", now.zoom);
        on.set("uSlide", thing.parallax ? Math.max(-1, Math.min(1, place)) * (0.5 - 0.5 / now.zoom) : 0);
        on.set("uGhost", now.ghost);
        on.set("uHold", now.hold);
        on.set("uHoldAt", ...thing.holdAt);
      }
      gl.bindTexture(gl.TEXTURE_2D, source.tex);
      draw();
    }
  };
  gsap.ticker.add(frame);

  /** Reads the colours of the page's theme. */
  const theme = () => {
    const css = getComputedStyle(root);
    const read = (name: string) => colour(css.getPropertyValue(name));
    tones = { ground: read("--ground"), grey: read("--grey"), ink: read("--ink") };
    wake(0.4);
  };

  /** Takes on every picture and backdrop under `page`. Returns what lets them go. */
  const watch = (page: HTMLElement) => {
    theme();
    const made: Thing[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const thing = made.find(({ el }) => el === target);
          if (!thing) continue;
          thing.near = isIntersecting;
          if (isIntersecting && !thing.source.film && !thing.source.tex) {
            const img = thing.el.querySelector("img");
            if (img) thing.source = photo(img);
          }
          wake();
        }
      },
      { rootMargin: "40% 60%" },
    );
    for (const el of page.querySelectorAll<HTMLElement>("[data-pic], [data-backdrop]")) {
      const wide = el.dataset.backdrop !== undefined;
      const film = el.dataset.film;
      const thing: Thing = {
        el,
        source: film ? moving(film, wide) : { tex: null, ready: false, w: 3, h: 2 },
        near: false,
        now: {
          reveal: 0,
          zoom: el.dataset.parallax === undefined ? 1 : 1.25,
          full: 0,
          hold: 0,
          enter: 1,
          leave: 0,
          ghost: mouse && ghost(el) ? 1 : 0,
        },
        backdrop: wide,
        parallax: el.dataset.parallax !== undefined,
        settled: false,
        gain: Number(el.dataset.gain ?? 1),
        holdAt: [0, 0],
      };
      made.push(thing);
      observer.observe(el);
    }
    things = made;

    const triggers: ScrollTrigger[] = [];
    for (const thing of made.filter(({ backdrop: wide }) => wide)) {
      const { el, now } = thing;
      if (el.getBoundingClientRect().top + scrollY > innerHeight / 2) {
        now.enter = 0;
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "top top",
            onUpdate: ({ progress }) => void (now.enter = progress),
          }),
        );
      }
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "bottom bottom",
          end: "bottom -10%",
          onUpdate: ({ progress }) => void (now.leave = progress),
        }),
      );
    }

    /** Brings a picture in, if it has not come in already. */
    const reveal = (el: Element, delay = 0) => {
      const thing = made.find((one) => one.el === el);
      if (!thing || thing.now.reveal > 0) return;
      wake(delay + 0.1);
      gsap.to(thing.now, {
        reveal: 1,
        duration: 1.25,
        delay,
        ease: "power2.out",
        onStart: () => void (thing.now.reveal = Math.max(thing.now.reveal, 0.001)),
        onUpdate: wake,
        onComplete: () => {
          if (mouse) return;
          thing.settled = true;
          el.setAttribute("data-settled", "");
        },
      });
    };

    const point = (event: PointerEvent) => {
      if (!mouse) return;
      for (const { el, now } of made)
        if (ghost(el))
          gsap.to(now, {
            ghost: el.contains(event.target as Node) ? 0 : 1,
            duration: 0.65,
            ease: "power2.out",
            overwrite: "auto",
            onUpdate: wake,
          });
    };
    page.addEventListener("pointerover", point);

    // Press on a picture and it falls back into glyphs around the pointer.
    let let_go = () => {};
    const press = (event: PointerEvent) => {
      const thing = made.find(({ el, backdrop: wide }) => !wide && el.contains(event.target as Node));
      if (!thing || !mouse || event.button) return;
      const follow = (move: PointerEvent) => {
        thing.holdAt = [move.clientX, move.clientY];
        wake();
      };
      follow(event);
      gsap.to(thing.now, { hold: 1, duration: 3.75, ease: "power4.out", overwrite: "auto", onUpdate: wake });
      const up = () => {
        removeEventListener("pointermove", follow);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
        gsap.to(thing.now, {
          hold: 0,
          duration: 1.25,
          ease: "power4.out",
          overwrite: "auto",
          onUpdate: wake,
        });
      };
      addEventListener("pointermove", follow);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
      let_go = up;
    };
    page.addEventListener("pointerdown", press);

    return {
      reveal,
      wake,
      /** The values of a backdrop, for a timeline to move. */
      values: (el: Element | null) => made.find((one) => one.el === el)?.now,
      stop: () => {
        let_go();
        observer.disconnect();
        page.removeEventListener("pointerdown", press);
        page.removeEventListener("pointerover", point);
        triggers.forEach((trigger) => trigger.kill());
        made.forEach(({ now }) => gsap.killTweensOf(now));
        if (things === made) things = [];
        queue = [];
        // The photographs of the last page go; the next one brings its own.
        for (const [key, source] of sources) {
          gl.deleteTexture(source.tex);
          if (source.film) gl.deleteFramebuffer(source.film.frame);
          sources.delete(key);
        }
        wake(0.4);
      },
    };
  };

  return { watch, wake, theme };
}
export type Watch = ReturnType<NonNullable<ReturnType<typeof build>>["watch"]>;
