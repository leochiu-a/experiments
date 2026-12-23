// The story obeys its own marks (bundle `Nn`, lines 7633–7932). With motion on, each marked word
// is set plain at first; as it comes up the screen the pencil marks it and the type does what the
// mark says. With motion off the words are simply set as marked, as the server renders them.

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { useMotion } from "@/lib/proof";
import { playObey, type ObeyKind, type ObeyStage } from "./obey-sequence";

/** A word starts once its top is above this share of the viewport. */
const START_AT = 0.78;
/** At least this long between one word starting and the next. */
const STAGGER_MS = 200;
const POLL_MS = 300;

type ObeyHandle = {
  word: HTMLElement;
  /** Mark it and obey, with the pencil. */
  play(): void;
  /** Scrolled past unseen: just obey. */
  settle(): void;
};

type ObeyDesk = { live: boolean; register(handle: ObeyHandle): () => void };

const ObeyContext = createContext<ObeyDesk | null>(null);

const noSubscribe = () => () => {};
/** False while hydrating, so the first client render matches the server's still copy. */
const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

const inDocumentOrder = (a: ObeyHandle, b: ObeyHandle) =>
  a.word.compareDocumentPosition(b.word) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

/**
 * Give each live word the width it will have once obeyed, so the line does not reflow when the
 * type changes. Caps, set plain, are letter-spaced out to that width (`--obey-track`).
 */
function holdWidths(legs: HTMLElement, words: HTMLElement[]) {
  legs.removeAttribute("data-obey-live");
  for (const word of words) {
    word.style.removeProperty("width");
    word.style.removeProperty("--obey-track");
  }
  const obeyed = words.map((word) => word.getBoundingClientRect().width);
  legs.setAttribute("data-obey-live", "");
  words.forEach((word, n) => {
    const plain = word.getBoundingClientRect().width;
    const letters = Math.max(1, (word.textContent ?? "").length);
    word.style.setProperty(
      "--obey-track",
      `${Math.max(0, ((obeyed[n] - plain) / letters) * 0.5).toFixed(2)}px`,
    );
    word.style.width = `${Math.ceil(obeyed[n] * 100) / 100}px`;
  });
}

/** The legs of the story: runs the words in it through their marks as they come into view. */
export function ObeyLegs({ children }: { children: ReactNode }) {
  const motion = useMotion();
  const hydrated = useHydrated();
  const live = motion && hydrated;
  const legsRef = useRef<HTMLDivElement>(null);
  const handles = useRef(new Set<ObeyHandle>());
  const waiting = useRef(new Set<ObeyHandle>());

  const register = useCallback((handle: ObeyHandle) => {
    handles.current.add(handle);
    waiting.current.add(handle);
    return () => {
      handles.current.delete(handle);
      waiting.current.delete(handle);
    };
  }, []);

  // Hold each word's obeyed width before the live copy is first painted, and again on rewrap.
  useLayoutEffect(() => {
    const legs = legsRef.current;
    if (!live || !legs) return;
    const words = () => [...handles.current].map((handle) => handle.word);
    holdWidths(legs, words());
    let alive = true;
    let width = Math.round(legs.getBoundingClientRect().width);
    const resize = new ResizeObserver(() => {
      const next = Math.round(legs.getBoundingClientRect().width);
      if (next !== width) {
        width = next;
        holdWidths(legs, words());
      }
    });
    resize.observe(legs);
    document.fonts.ready.then(() => alive && holdWidths(legs, words()));
    return () => {
      alive = false;
      resize.disconnect();
      for (const word of words()) {
        word.style.removeProperty("width");
        word.style.removeProperty("--obey-track");
      }
    };
  }, [live]);

  // Start the words that have come up the screen, one at a time.
  useEffect(() => {
    if (!live) return;
    let frame = 0;
    let later = 0;
    let lastStart = 0;
    const check = () => {
      frame = 0;
      if (waiting.current.size === 0) return;
      const now = performance.now();
      for (const handle of [...waiting.current].sort(inDocumentOrder)) {
        const box = handle.word.getBoundingClientRect();
        if (box.top > window.innerHeight * START_AT) continue;
        if (box.bottom < 0) {
          waiting.current.delete(handle);
          handle.settle();
          continue;
        }
        if (now - lastStart < STAGGER_MS) {
          clearTimeout(later);
          later = window.setTimeout(request, STAGGER_MS - (now - lastStart) + 10);
          break;
        }
        lastStart = now;
        waiting.current.delete(handle);
        handle.play();
      }
    };
    const request = () => {
      frame ||= requestAnimationFrame(check);
    };
    const poll = window.setInterval(request, POLL_MS);
    window.addEventListener("scroll", request, { passive: true });
    request();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(later);
      clearInterval(poll);
      window.removeEventListener("scroll", request);
    };
  }, [live]);

  return (
    <ObeyContext value={{ live, register }}>
      <div className="legs" ref={legsRef} data-obey-live={live ? "" : undefined}>
        {children}
      </div>
    </ObeyContext>
  );
}

type WordState = { mark: boolean; letters: boolean; note: boolean; obeyed: boolean };
const STILL: WordState = { mark: false, letters: false, note: false, obeyed: false };

type Tag = "i" | "b" | "span";

/**
 * A word carrying an editor's mark. `trail` is the punctuation that follows it, kept on the same
 * line as the word.
 */
export function Obey({
  kind,
  as: Tag = "span",
  trail,
  children,
}: {
  kind: ObeyKind;
  as?: Tag;
  trail?: string;
  children: string;
}) {
  const desk = use(ObeyContext);
  const live = desk?.live ?? false;
  const register = desk?.register;
  const [state, setState] = useState(STILL);
  const [wasLive, setWasLive] = useState(live);
  if (wasLive !== live) {
    // Motion turned off or on again: start from the still copy.
    setWasLive(live);
    setState(STILL);
  }

  const wordRef = useRef<HTMLElement | null>(null);
  const setWord = useCallback((element: HTMLElement | null) => {
    wordRef.current = element;
  }, []);
  const markRef = useRef<SVGSVGElement>(null);
  const noteRef = useRef<HTMLSpanElement>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);

  // Registered in a layout effect so the legs can hold this word's width before the first paint.
  useLayoutEffect(() => {
    const word = wordRef.current;
    if (!live || !register || !word) return;
    let alive = true;
    const running = new Set<Animation>();
    const update = (patch: Partial<WordState>) => {
      if (alive) flushSync(() => setState((state) => ({ ...state, ...patch })));
    };
    const stage: ObeyStage = {
      alive: () => alive,
      animate(target, keyframes, options) {
        if (!alive) return Promise.resolve();
        const animation = target.animate(keyframes, options);
        running.add(animation);
        return animation.finished.then(
          () => void running.delete(animation),
          () => void running.delete(animation),
        );
      },
      cancel(targets) {
        for (const animation of running) {
          const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
          if (target && targets.includes(target as HTMLElement)) animation.cancel();
        }
      },
      showMark: () => (update({ mark: true }), markRef.current),
      hideMark: () => update({ mark: false }),
      splitLetters: () => (update({ letters: true }), letterRefs.current.slice(0, [...children].length)),
      joinLetters: () => update({ letters: false }),
      showNote: () => (update({ note: true }), noteRef.current),
      hideNote: () => update({ note: false }),
      obey: () => update({ obeyed: true }),
    };
    const unregister = register({
      word,
      play: () => void playObey(kind, word, stage),
      settle: () => alive && setState((state) => ({ ...state, obeyed: true })),
    });
    return () => {
      alive = false;
      running.forEach((animation) => animation.cancel());
      unregister();
    };
  }, [live, register, kind, children]);

  const word = (
    <Tag ref={setWord} data-obey={kind} data-obeyed={state.obeyed ? "" : undefined}>
      {state.letters
        ? [...children].map((letter, n) => (
            <span
              key={n}
              className="obey__letter"
              ref={(span) => {
                if (span) letterRefs.current[n] = span;
              }}
            >
              {letter}
            </span>
          ))
        : children}
      {state.mark && <svg className="obey__mark" aria-hidden="true" ref={markRef} />}
      {state.note && (
        <span className="obey__note" aria-hidden="true" ref={noteRef}>
          stet
        </span>
      )}
    </Tag>
  );
  return trail ? (
    <span className="obey__keep">
      {word}
      {trail}
    </span>
  ) : (
    word
  );
}
