// The scissors desk on page 5: words are cut out of the clippings, with the scissors or the keyboard,
// and pasted up on a note in the order they were cut. The note can be sent as a link.
// Ported from the original desk (`Ye`, bundle 4089–4513).

import {
  Fragment,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { motionOn } from "@/lib/proof";
import { NOTE_LIMIT, SHEET, WORDS, noteText, parseNote, tiltOf } from "./clippings";
import { createScissorsHand, type ScissorsHand } from "./scissors-hand";

type Desk = {
  /** Words on the note, in the order they were cut. */
  note: number[];
  /** The word the keyboard's scissors are over. */
  point: number;
  /** What the desk says, read out politely. */
  said: string;
  /** The keystrokes the last cut would have been. */
  source: string;
};

type Done = { did: "cut" | "back"; id: number };

const KEYS = "Cut    Ctrl or ⌘ and X\nPaste  Ctrl or ⌘ and V";

/** What the desk says, and the keys it shows, after `done` leaves the note as `note`. */
function report(note: number[], done?: Done): Pick<Desk, "said" | "source"> {
  const reads = noteText(note);
  if (done?.did === "cut") {
    const word = WORDS[done.id].text;
    return {
      said: `Cut “${word}”. The note reads: ${reads}`,
      source: `Cut    Ctrl or ⌘ and X   “${word}”\nPaste  Ctrl or ⌘ and V   the note, place ${note.length}`,
    };
  }
  if (done?.did === "back") {
    const word = WORDS[done.id].text;
    return {
      said: note.length
        ? `Put “${word}” back. The note reads: ${reads}`
        : `Put “${word}” back. The note is blank.`,
      source: KEYS,
    };
  }
  return { said: note.length ? `The note reads: ${reads}` : "Nothing is cut yet.", source: KEYS };
}

const FRESH: Desk = { note: [], point: 0, ...report([]) };

export function CutDesk({ children }: { children: ReactNode }) {
  const [view, setView] = useState(FRESH);
  // Strokes cut several words inside one event, so handlers read and write the desk synchronously here.
  const desk = useRef(FRESH);
  const sheetRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const handRef = useRef<ScissorsHand | null>(null);
  /** Slips just pasted, waiting to fly over from their words once they are on the note. */
  const flights = useRef<{ id: number; quiet: boolean }[]>([]);
  const animations = useRef(new Set<Animation>());

  const commit = (next: Desk) => {
    desk.current = next;
    setView(next);
  };

  const wordElement = (id: number) => sheetRef.current?.querySelector<HTMLElement>(`[data-cut-word="${id}"]`);

  const putBack = (id: number, point = desk.current.point) => {
    const { note } = desk.current;
    if (!note.includes(id)) return;
    const next = note.filter((other) => other !== id);
    commit({ note: next, point, ...report(next, { did: "back", id }) });
    if (motionOn())
      wordElement(id)?.animate([{ transform: "scale(1.18) rotate(-3deg)" }, { transform: "none" }], {
        duration: 260,
        easing: "cubic-bezier(0.2, 0.9, 0.25, 1.08)",
      });
  };

  /**
   * Cut a word out, or put it back if it is out already. `quiet` when the scissors in hand did it
   * (no swipe across the word); `onlyCut` for strokes, which never put a word back.
   */
  const cut = (id: number, quiet = false, onlyCut = false) => {
    if (!WORDS[id]) return;
    const { note } = desk.current;
    if (note.includes(id)) {
      if (!onlyCut) putBack(id, id);
      return;
    }
    if (note.length >= NOTE_LIMIT) {
      commit({
        ...desk.current,
        point: id,
        said: `The note is full at ${NOTE_LIMIT} words. Put one back to cut another.`,
      });
      return;
    }
    const next = [...note, id];
    flights.current.push({ id, quiet });
    commit({ note: next, point: id, ...report(next, { did: "cut", id }) });
  };

  /** The new slip is lifted from the hole, swung over and stuck down on the note. */
  const fly = (id: number, quiet: boolean) => {
    const slip = noteRef.current?.querySelector<HTMLElement>(`[data-slip="${id}"]`);
    const word = wordElement(id);
    if (!slip || !word) return;
    const from = word.getBoundingClientRect();
    const to = slip.getBoundingClientRect();
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if (!quiet) handRef.current?.swipe(from);
    const flight = slip.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(1)`, boxShadow: "0 0 0 rgb(0 0 0 / 0)" },
        {
          offset: 0.3,
          transform: `translate(${dx}px, ${dy - 12}px) rotate(-4deg) scale(1.1)`,
          boxShadow: "0 12px 18px rgb(0 0 0 / 0.32)",
        },
        { transform: `translate(0, 0) rotate(${tiltOf(id)}deg) scale(1)` },
      ],
      { duration: 560, delay: quiet ? 40 : 250, easing: "cubic-bezier(0.3, 0, 0.1, 1)", fill: "backwards" },
    );
    slip.setAttribute("data-flying", "");
    animations.current.add(flight);
    flight.finished
      .catch(() => {})
      .then(() => {
        animations.current.delete(flight);
        slip.removeAttribute("data-flying");
      });
  };

  // Before paint, so a new slip never shows in its place before it flies there.
  useLayoutEffect(() => {
    const waiting = flights.current.splice(0);
    if (!motionOn()) return;
    for (const { id, quiet } of waiting) fly(id, quiet);
  });

  const onStrokeWord = useEffectEvent((id: number) => cut(id, true, true));

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const hand = createScissorsHand(sheet, onStrokeWord);
    handRef.current = hand;
    const running = animations.current;
    return () => {
      running.forEach((flight) => flight.cancel());
      hand.destroy();
      handRef.current = null;
    };
  }, []);

  // A note sent as a link opens pasted up.
  useEffect(() => {
    const sent = new URLSearchParams(location.search).get("note");
    if (!sent) return;
    const note = parseNote(sent);
    if (!note.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the link is only readable after hydration
    commit({ note, point: 0, ...report(note), said: `A note was sent to you. It reads: ${noteText(note)}` });
  }, []);

  const onSheetClick = (event: MouseEvent<HTMLDivElement>) => {
    const hand = handRef.current;
    if (hand?.takeStrokeClick()) return;
    const held = hand?.shown ?? false;
    const word = (event.target as Element).closest<HTMLElement>("[data-cut-word]");
    if (word) cut(Number(word.dataset.cutWord), held);
    if (held) hand?.snip();
  };

  const onSheetKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const point = Math.min(
        WORDS.length - 1,
        Math.max(0, desk.current.point + (event.key === "ArrowRight" ? 1 : -1)),
      );
      const out = desk.current.note.includes(point) ? ", which is cut out" : "";
      commit({ ...desk.current, point, said: `Scissors over “${WORDS[point].text}”${out}.` });
      wordElement(point)?.scrollIntoView({ block: "nearest" });
      event.preventDefault();
    } else if (event.key === "Enter" || event.key === " ") {
      cut(desk.current.point);
      event.preventDefault();
    }
  };

  const startAgain = () => commit({ ...desk.current, note: [], ...report([]) });

  const send = async () => {
    const { note } = desk.current;
    if (!note.length) return;
    const link = new URL(location.href);
    link.search = "";
    link.hash = "cut-title";
    link.searchParams.set("note", note.join("."));
    const text = noteText(note);
    const say = (said: string) => commit({ ...desk.current, said });
    try {
      if (navigator.share) {
        await navigator.share({ title: "A note from The Fold", text, url: link.href });
        say("Sent.");
      } else {
        await navigator.clipboard.writeText(`${text}\n${link.href}`);
        say("The note and its link are copied. Paste them where you like.");
      }
    } catch {
      if (!navigator.share) say(`Copying was refused. The link is ${link.href}`);
    }
  };

  const { note, point, said, source } = view;
  const blank = note.length === 0;

  return (
    <section className="cut desk" data-cut="" aria-labelledby="cut-title">
      {children}
      <div
        ref={sheetRef}
        className="cut__sheet"
        data-cut-sheet=""
        tabIndex={0}
        role="group"
        aria-label="Clippings from this paper. Each word can be cut out"
        aria-describedby="cut-keys"
        onClick={onSheetClick}
        onKeyDown={onSheetKeyDown}
      >
        {SHEET.map((clipping) => (
          <div className="cut__clipping" key={clipping.label}>
            <p className="label">{clipping.label}</p>
            {clipping.lines.map((line, at) => (
              <p className={`cut__line ${line.face}`} data-cut-line={line.face} key={at}>
                {line.words.map((word, place) => {
                  const out = note.includes(word.id);
                  return (
                    <Fragment key={word.id}>
                      <span
                        data-cut-word={word.id}
                        data-out={out ? "" : undefined}
                        data-point={word.id === point ? "" : undefined}
                        aria-label={out ? `${word.text}, cut out` : undefined}
                      >
                        {word.text}
                      </span>
                      {place < line.words.length - 1 ? " " : null}
                    </Fragment>
                  );
                })}
              </p>
            ))}
          </div>
        ))}
      </div>
      <p className="agate visually-hidden" id="cut-keys">
        With a keyboard: the left and right arrows move the scissors from word to word. Enter cuts the word
        out, or puts it back.
      </p>
      <div className="cut__board" data-cut-board="">
        <div className="cut__bar">
          <p className="label">The note</p>
          <button
            type="button"
            className="markup__tool markup__tool--reset cut__button"
            data-cut-reset=""
            disabled={blank}
            onClick={startAgain}
          >
            Start again
          </button>
          <button
            type="button"
            className="markup__tool cut__button cut__button--send"
            data-cut-send=""
            disabled={blank}
            onClick={send}
          >
            Send the note
          </button>
        </div>
        <div
          ref={noteRef}
          className="cut__note"
          data-cut-note=""
          data-blank={blank ? "" : undefined}
          role="group"
          aria-label="The note. Each word can be put back"
        >
          {note.map((id) => (
            <button
              type="button"
              key={id}
              className={`cut__slip ${WORDS[id].face}`}
              data-slip={id}
              style={{ "--tilt": `${tiltOf(id)}deg` } as CSSProperties}
              aria-label={`${WORDS[id].text}. Put it back`}
              onClick={() => putBack(id)}
            >
              {WORDS[id].text}
            </button>
          ))}
        </div>
        <p className="agate cut__said" data-cut-said="" aria-live="polite">
          {said}
        </p>
      </div>
      <div className="markup__source">
        <p className="label">What the keys would be</p>
        <pre>
          <code data-cut-source="">{source}</code>
        </pre>
      </div>
    </section>
  );
}
