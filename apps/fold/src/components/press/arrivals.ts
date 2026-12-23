// Arrivals (bundle 12577–12918). What lies below the first screen of a page is not printed until it
// comes up: rules draw across, headlines land in register (a magenta and cyan ghost settling into the
// ink), body text is inked word by word, line by line, pictures come up out of register, and
// `[data-arrive]` objects play their own arrival. Fast scrolling makes headlines slip (`--slip`).
// "Print it again" (`[data-print-again]` in a `[data-how]` box) re-inks that box.

import { motionOn } from "@/lib/proof";
import { cssTime, cssValue } from "./motion-maths";

const PICTURE_SETTLED = 0.64; // of the screen: pictures are in register above this
const TEXT_LINE = 0.9; // of the screen: text is printed once its top is above this
const HEADLINES = ".banner, .hed-1, .hed-2, .hed-3, .bill";
const OBJECTS = "[data-arrive]";
const NOT_INKED =
  'button, form, table, pre, nav, svg, canvas, select, [aria-live], [aria-hidden="true"], .visually-hidden, .turns, .crossword, .markup__sheet, .markup__tools, .markup__source, .cut__sheet, .cut__board, .leading__forme, [data-leads], [data-obey-live], .pieces, .mini, .marks';
const PICTURES = ".halftone";
const PLATES = ["--cyan", "--magenta", "--yellow", "--ink"];
const WORD_STEP = 24;
const LINE_STEP = 64;
const STAMP = 540;
const SLIPPING = ".banner, .hed-1, .hed-2, .hed-3, .folio__name, .bill, .halftone canvas";

type Kind = "rule" | "hed" | "text" | "picture" | "object";

export function runArrivals(view: HTMLElement): () => void {
  const sheet = view.querySelector<HTMLElement>(".sheet");
  if (!sheet || !motionOn()) return () => {};
  const root = document.documentElement;
  const reels = sheet.hasAttribute("data-reels");
  const waiting = new Map<Element, Kind>();
  const timers = new Set<number>();
  let inkQueueEnd = 0;
  const cyan = cssValue("--cyan") || "#2295b7";
  const magenta = cssValue("--magenta") || "#c45f86";

  const settle = (element: Element) => {
    element.removeAttribute("data-apart");
    (element as HTMLElement).style.removeProperty("--off");
  };
  const release = (element: Element) => {
    waiting.delete(element);
    element.removeAttribute("data-rule");
    element.removeAttribute("data-unprinted");
    settle(element);
  };

  // The blocks of running text: the nearest non-inline ancestors of text, in bands, not in headlines
  // or desks.
  const textBlocks = () => {
    const blocks = new Set<Element>();
    const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode as Text;
      if (!/\S\S/.test(text.data)) continue;
      let block = text.parentElement;
      while (block && block !== sheet && getComputedStyle(block).display.startsWith("inline"))
        block = block.parentElement;
      if (
        block &&
        block !== sheet &&
        !blocks.has(block) &&
        !(
          /flex|grid/.test(getComputedStyle(block).display) ||
          !block.closest(".band") ||
          block.closest(NOT_INKED) ||
          block.closest(HEADLINES)
        )
      )
        blocks.add(block);
    }
    return [...blocks].filter(
      (block) => ![...blocks].some((other) => other !== block && other.contains(block)),
    );
  };

  const topOf = (element: Element) => element.getBoundingClientRect().top;
  if (!reels) {
    const below = window.innerHeight * 0.98;
    const hold = (selector: string, kind: Kind) =>
      sheet.querySelectorAll(selector).forEach((element) => {
        if (topOf(element) < below) return;
        if (kind === "rule") element.setAttribute("data-rule", "");
        if (kind === "hed" || kind === "text" || kind === "object")
          element.setAttribute("data-unprinted", "");
        waiting.set(element, kind);
      });
    hold(":scope > hr", "rule");
    hold(`.band :is(${HEADLINES})`, "hed");
    textBlocks().forEach((block) => {
      if (topOf(block) < below) return;
      block.setAttribute("data-unprinted", "");
      waiting.set(block, "text");
    });
    hold(`.band ${PICTURES}`, "picture");
    hold(`.band ${OBJECTS}`, "object");
  }

  const arrive = (element: Element) => {
    element.setAttribute("data-arriving", "");
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      element.removeAttribute("data-arriving");
    }, 1300);
    timers.add(timer);
  };

  // A headline lands: invisible but for a magenta and cyan pair, then the ink, then in register.
  const register = (element: Element) => {
    const colour = getComputedStyle(element).color;
    const shift = Math.max(2, parseFloat(getComputedStyle(element).fontSize) * 0.075);
    const shadows = (second: string, apart: number) =>
      `${(-shift * apart).toFixed(2)}px ${(-shift * 0.5 * apart).toFixed(2)}px 0 ${cyan}, ${(shift * apart).toFixed(2)}px ${(shift * 0.5 * apart).toFixed(2)}px 0 ${second}`;
    element.animate(
      [
        { color: "transparent", textShadow: shadows("transparent", 1), easing: "steps(1, end)" },
        { offset: 0.24, color: "transparent", textShadow: shadows(magenta, 1), easing: "steps(1, end)" },
        {
          offset: 0.48,
          color: colour,
          textShadow: shadows(magenta, 1),
          easing: "cubic-bezier(0.2, 0.9, 0.25, 1)",
        },
        { color: colour, textShadow: shadows(magenta, 0) },
      ],
      { duration: 680 },
    );
  };

  const unink = (block: Element) => {
    block.removeAttribute("data-inking");
    block.querySelectorAll(".inking").forEach((word) => {
      word.removeAttribute("class");
      word.removeAttribute("style");
    });
  };

  // Body text is inked a word at a time: each word a stamp of one plate's colour, wiped across.
  const ink = (block: Element) => {
    // Checked again here, not only when the blocks were gathered: a desk can go live after that
    // (the obeying story does once hydrated), and its words are React's to re-render, not ours to wrap.
    if (block.closest(NOT_INKED)) return;
    const wrapWords = (text: Text, pattern: RegExp) => {
      const words: HTMLSpanElement[] = [];
      const fragment = document.createDocumentFragment();
      for (const part of text.data.split(pattern)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          fragment.append(part);
          continue;
        }
        const word = document.createElement("span");
        word.className = "inking";
        word.textContent = part;
        fragment.append(word);
        words.push(word);
      }
      text.replaceWith(fragment);
      return words;
    };
    // Spans left from an earlier inking (only an empty style) are unwrapped first.
    block.querySelectorAll("span").forEach((span) => {
      if ([...span.attributes].every((attribute) => attribute.name === "style" && !attribute.value.trim())) {
        span.replaceWith(...span.childNodes);
      }
    });
    block.normalize();
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walker.nextNode()) texts.push(walker.currentNode as Text);
    let words: HTMLSpanElement[] = [];
    for (const text of texts) {
      if (text.data.trim() && !text.parentElement?.closest("[data-obey='caret']:not([data-obeyed])")) {
        words.push(...wrapWords(text, /(\s+)/));
      }
    }
    // A word broken over two lines is inked as its two halves.
    words = words.flatMap((word) => {
      if (word.getClientRects().length < 2 || !(word.firstChild instanceof Text)) return [word];
      const halves = wrapWords(word.firstChild, /([^-]*-)/);
      word.replaceWith(...word.childNodes);
      return halves;
    });
    if (words.length === 0) return;
    const lineHeight = parseFloat(getComputedStyle(block).lineHeight) || 22;
    let lineMiddle = -Infinity;
    let line = -1;
    let inLine = 0;
    const delays = words.map((word) => {
      const box = word.getBoundingClientRect();
      const middle = (box.top + box.bottom) / 2;
      if (Math.abs(middle - lineMiddle) > lineHeight * 0.6) {
        line += 1;
        inLine = 0;
        lineMiddle = middle;
      } else inLine += 1;
      return line * LINE_STEP + inLine * WORD_STEP;
    });
    const now = performance.now();
    const wait = Math.min(420, Math.max(0, inkQueueEnd - now));
    inkQueueEnd = now + wait + Math.max(0, line - 1) * LINE_STEP;
    words.forEach((word, index) => {
      word.style.setProperty("--at", `${Math.round(wait + delays[index])}ms`);
      word.style.setProperty("--plate", `var(${PLATES[index % PLATES.length]})`);
    });
    block.setAttribute("data-inking", "");
    const timer = window.setTimeout(
      () => {
        timers.delete(timer);
        if (block.isConnected && block.hasAttribute("data-inking")) unink(block);
      },
      wait + Math.max(...delays) + STAMP + 80,
    );
    timers.add(timer);
  };

  const fold = sheet.querySelector(":scope > .fold");
  const belowFold = (element: Element) =>
    fold !== null && (fold.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

  // When the copy is unfolded, what is now on screen is simply there.
  const unfolded = new MutationObserver(() => {
    if (sheet.hasAttribute("data-folded")) return;
    const screen = window.innerHeight;
    [...waiting.keys()].forEach((element) => topOf(element) < screen && release(element));
  });
  unfolded.observe(sheet, { attributes: true, attributeFilter: ["data-folded"] });
  const onLanded = () => {
    const screen = window.innerHeight * 0.98;
    [...waiting.keys()].forEach((element) => topOf(element) < screen && release(element));
  };
  root.addEventListener("fold:landed", onLanded);
  // When the press run prints this page's first screen, that screen is printed.
  const onFirstScreen = (event: Event) => {
    if ((event as CustomEvent).detail !== view) return;
    const head = (view.querySelector(":scope > .press-margin") ?? view).getBoundingClientRect().top;
    const end = head + window.innerHeight * 0.98;
    [...waiting.keys()].forEach((element) => {
      const top = topOf(element);
      if (top >= head - 1 && top < end) release(element);
    });
  };
  root.addEventListener("fold:firstscreen", onFirstScreen);
  const onPrintAgain = (event: Event) => {
    const box = (event.target as Element).closest("[data-print-again]")?.closest("[data-how]");
    if (!box) return;
    box.querySelectorAll(HEADLINES).forEach(register);
    box.querySelectorAll(":scope > p:not(.label):not(.jump)").forEach((paragraph) => {
      if (paragraph.hasAttribute("data-inking")) return;
      release(paragraph);
      ink(paragraph);
    });
  };
  sheet.addEventListener("click", onPrintAgain);

  let frame = 0;
  let lastScroll = window.scrollY;
  const onShift = (event: Event) => {
    lastScroll += (event as CustomEvent<number>).detail;
  };
  root.addEventListener("fold:shift", onShift);

  // Slipping: in a fast scroll, what is in view slips out of register by `--slip`.
  let slip = 0;
  let slipping = false;
  const slippers = [...view.querySelectorAll(SLIPPING)];
  const inView = new Set<Element>();
  const slipped = new Map<Element, string>();
  const unslip = (element: Element) => {
    if (slipped.delete(element)) {
      element.removeAttribute("data-slipping");
      (element as HTMLElement).style.removeProperty("--slip");
    }
  };
  const visibility = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target);
        else {
          inView.delete(entry.target);
          unslip(entry.target);
        }
      }
    },
    { rootMargin: "15% 0px" },
  );
  slippers.forEach((element) => visibility.observe(element));
  const setSlip = (value: number | null) => {
    if (value === null) [...slipped.keys()].forEach(unslip);
    else {
      const text = value.toFixed(2);
      for (const element of inView) {
        if (slipped.get(element) === text) continue;
        if (!slipped.has(element)) element.setAttribute("data-slipping", "");
        slipped.set(element, text);
        (element as HTMLElement).style.setProperty("--slip", text);
      }
    }
    if (reels) root.dispatchEvent(new CustomEvent("fold:slip", { detail: value }));
  };

  let moving = 0; // eases towards 1 while the page moves
  // Only a view within a screen of the viewport runs its frames. Seven views each reading the
  // layout every frame, after another had just written to it, forced a fresh layout each time.
  let near = false;
  const stopMoving = () => {
    moving = 0;
    slip = 0;
    if (slipping) {
      slipping = false;
      setSlip(null);
    }
  };
  const step = () => {
    frame = 0;
    if (!near) return stopMoving();
    // Every read first, then every write, so the frame lays the page out once.
    const screen = window.innerHeight;
    const scroll = window.scrollY;
    const delta = scroll - lastScroll;
    lastScroll = scroll;
    const isMoving = Math.abs(delta) > 0.5;
    moving += (+isMoving - moving) * (isMoving ? 0.2 : 0.14);
    if (!isMoving && moving < 0.01) moving = 0;
    // Near the end of the paper there is less scroll left, so things print sooner.
    const left = root.scrollHeight - screen - scroll;
    const ending = Math.min(1, Math.max(0, 1 - left / (screen * 0.5)));
    const settledLine = screen * (PICTURE_SETTLED + 0.38 * ending);
    const printLine = screen * (TEXT_LINE + 0.12 * ending);
    const folded = sheet.hasAttribute("data-folded");
    const due: { element: Element; kind: Kind; top: number; bottom: number }[] = [];
    for (const [element, kind] of waiting) {
      const { top, bottom } = element.getBoundingClientRect();
      if (top <= screen) due.push({ element, kind, top, bottom });
    }
    for (const { element, kind, top, bottom } of due) {
      if (kind === "picture") {
        const apart = (top - settledLine) / Math.max(1, screen - settledLine);
        if (apart <= 0) {
          release(element);
          continue;
        }
        const off = Math.min(1, apart) * moving;
        if (off > 0.004) {
          element.setAttribute("data-apart", "");
          (element as HTMLElement).style.setProperty("--off", off.toFixed(3));
        } else settle(element);
        continue;
      }
      if (top > printLine || (folded && belowFold(element))) continue;
      release(element);
      if (bottom < 0) continue;
      if (kind === "rule") {
        element.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
          duration: (cssTime("--t-slide") || 320) * 1.4,
          easing: cssValue("--ease-slide") || "ease-out",
        });
      } else if (kind === "hed") register(element);
      else if (kind === "object") arrive(element);
      else ink(element);
    }
    const target = Math.max(-5, Math.min(5, delta * 0.09));
    slip += (target - slip) * 0.22;
    if (Math.abs(slip) > 0.3) {
      slipping = true;
      setSlip(slip);
    } else if (slipping) {
      slipping = false;
      setSlip(null);
    }
    if (slipping || isMoving || moving > 0) frame = requestAnimationFrame(step);
  };
  const wake = () => {
    if (near) frame ||= requestAnimationFrame(step);
  };
  const reach = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      // Coming back into reach: the scroll travelled while away is not a fast scroll.
      lastScroll = window.scrollY;
      if (near) wake();
      else stopMoving();
    },
    { rootMargin: "100% 0px" },
  );
  reach.observe(view);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);

  return () => {
    cancelAnimationFrame(frame);
    reach.disconnect();
    timers.forEach((timer) => clearTimeout(timer));
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", wake);
    unfolded.disconnect();
    sheet.removeEventListener("click", onPrintAgain);
    root.removeEventListener("fold:landed", onLanded);
    root.removeEventListener("fold:firstscreen", onFirstScreen);
    root.removeEventListener("fold:shift", onShift);
    [...waiting.keys()].forEach(release);
    sheet.querySelectorAll("[data-arriving]").forEach((element) => element.removeAttribute("data-arriving"));
    sheet.querySelectorAll("[data-inking]").forEach(unink);
    visibility.disconnect();
    setSlip(null);
  };
}
