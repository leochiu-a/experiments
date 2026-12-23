// The desk: pick up the blue pencil (bundle `wn`, lines 7287–7520).
// Choose a mark, tap a word; the pencil draws, and a beat later the typesetter sets the tag.

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { motionOn } from "@/lib/proof";
import { MARKS, MARK_SAID, MARK_TAG, clearFresh, cleanCopy, runs, type Mark, type Word } from "./copy";
import { drawPencil } from "./pencil";

/** How long the typesetter takes to read a fresh mark. */
const READ_MS = 520;

const CLEAN_SAID = "Clean copy. Nothing is marked.";

/** `fromKeys`: opened from the keyboard, so the pencil (focus) goes back to the copy after. */
type Field = { id: number; index: number; left: number; top: number; fromKeys: boolean };

const tagged = (tag: string, text: string) => (
  <code>
    &lt;{tag}&gt;{text}&lt;/{tag}&gt;
  </code>
);

export function MarkupDesk() {
  const [words, setWords] = useState<Word[]>(cleanCopy);
  const [point, setPoint] = useState(0);
  const [tool, setTool] = useState<Mark>("strike");
  const [said, setSaid] = useState<ReactNode>(CLEAN_SAID);
  const [field, setField] = useState<Field | null>(null);

  const copyRef = useRef<HTMLParagraphElement>(null);
  const pencilRef = useRef<SVGSVGElement>(null);
  const wordsRef = useRef(words);
  const readTimer = useRef(0);

  // Draw the pencil over the copy as laid out by this render.
  useLayoutEffect(() => {
    wordsRef.current = words;
    if (copyRef.current && pencilRef.current)
      drawPencil(copyRef.current, pencilRef.current, words, motionOn());
  }, [words]);

  // Redraw when the copy rewraps (new width, late fonts). Nothing is drawn on afresh.
  useEffect(() => {
    const copy = copyRef.current;
    const pencil = pencilRef.current;
    if (!copy || !pencil) return;
    let alive = true;
    const redraw = () => alive && drawPencil(copy, pencil, wordsRef.current, false);
    let width = 0;
    const resize = new ResizeObserver(() => {
      const next = Math.round(copy.getBoundingClientRect().width);
      if (next !== width) {
        width = next;
        redraw();
      }
    });
    resize.observe(copy);
    document.fonts.ready.then(redraw);
    return () => {
      alive = false;
      resize.disconnect();
      clearTimeout(readTimer.current);
    };
  }, []);

  /** The typesetter reads the fresh mark a beat after the pencil lifts. */
  const readLater = (said: ReactNode) => {
    clearTimeout(readTimer.current);
    readTimer.current = window.setTimeout(() => {
      setWords(clearFresh);
      setSaid(said);
    }, READ_MS);
  };

  const openField = (index: number, fromKeys: boolean) => {
    const copy = copyRef.current;
    const span = copy?.querySelector(`[data-word="${index}"]`);
    if (!copy || !span) return;
    const box = copy.getBoundingClientRect();
    const at = span.getBoundingClientRect();
    setField({
      id: (field?.id ?? 0) + 1,
      index,
      left: Math.max(0, Math.min(box.width - 150, at.left - box.left - 20)),
      top: at.bottom - box.top + 6,
      fromKeys,
    });
  };

  const markWord = (index: number, mark: Mark, fromKeys = false) => {
    const word = words[index];
    if (!word) return;
    setPoint(index);
    clearTimeout(readTimer.current);
    const next = clearFresh(words);
    if (mark === "insert") {
      setWords(next);
      openField(index, fromKeys);
    } else if (word.added) {
      next.splice(index, 1);
      setWords(next);
      setPoint(Math.max(0, index - 1));
      setSaid(`Rubbed out: “${word.text}” is gone again.`);
    } else if (word.mark === mark) {
      next[index] = { text: word.text };
      setWords(next);
      setSaid(`Stet: “${word.text}” stands as it was.`);
    } else {
      next[index] = { ...word, mark, fresh: true };
      setWords(next);
      setSaid(`Marked “${word.text}”. The typesetter is reading it.`);
      readLater(
        <>
          {MARK_SAID[mark]}: {tagged(MARK_TAG[mark], word.text)}
        </>,
      );
    }
  };

  const insertWord = (index: number, value: string) => {
    setField(null);
    const text = value.trim().split(/\s+/)[0] ?? "";
    if (!text) return;
    const next = [...words];
    next.splice(index, 0, { text, mark: "insert", added: true, fresh: true });
    setWords(next);
    setPoint(index);
    setSaid("Caret placed. The typesetter is reading it.");
    readLater(<>Inserted: {tagged("ins", text)}</>);
  };

  const onCopyClick = (event: MouseEvent<HTMLParagraphElement>) => {
    const span = (event.target as Element).closest<HTMLElement>("[data-word]");
    if (span) markWord(Number(span.dataset.word), tool);
  };

  const onCopyKey = (event: KeyboardEvent<HTMLParagraphElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const next = Math.min(words.length - 1, Math.max(0, point + (event.key === "ArrowRight" ? 1 : -1)));
      setPoint(next);
      setSaid(`Pencil over “${words[next].text}”.`);
      event.preventDefault();
    } else if (event.key === "Enter" || event.key === " ") {
      markWord(point, tool, true);
      event.preventDefault();
    } else if (/^[1-4]$/.test(event.key)) {
      setTool(MARKS[Number(event.key) - 1]);
    }
  };

  const reset = () => {
    clearTimeout(readTimer.current);
    setWords(cleanCopy());
    setPoint(0);
    setField(null);
    setSaid(CLEAN_SAID);
  };

  const set = runs(words);

  return (
    <section className="markup desk" data-markup="" data-tool={tool} aria-labelledby="markup-title">
      <header className="markup__head">
        <h2 className="label" id="markup-title">
          The desk · Pick up the blue pencil
        </h2>
        <p className="desk__title hed-1" aria-hidden="true">
          Pick up the blue pencil
        </p>
        <p className="agate">
          Choose a mark, then tap a word. The HTML it stands for is set underneath. Tap a marked word with the
          same mark to rub it out. There are four things wrong with this copy.
        </p>
      </header>
      <div className="markup__tools" role="group" aria-label="Marks">
        {TOOLS.map(({ mark, title, label, sign }) => (
          <button
            key={mark}
            type="button"
            className="markup__tool"
            data-mark={mark}
            aria-pressed={tool === mark}
            title={title}
            onClick={() => setTool(mark)}
          >
            <svg viewBox="0 0 44 18" aria-hidden="true" className={`markup__sign markup__sign--${mark}`}>
              <path d={sign} />
            </svg>
            <span>
              <b>{label}</b> <code>{`<${MARK_TAG[mark]}>`}</code>
            </span>
          </button>
        ))}
        <button
          type="button"
          className="markup__tool markup__tool--reset"
          data-markup-reset=""
          onClick={reset}
        >
          Clean copy
        </button>
      </div>
      <div className="markup__sheet">
        <p
          className="markup__copy"
          data-markup-copy=""
          tabIndex={0}
          aria-describedby="markup-keys"
          ref={copyRef}
          onClick={onCopyClick}
          onKeyDown={onCopyKey}
        >
          {set.map((run, n) => {
            const spans = run.words.map(({ word, index }, k) => (
              <Fragment key={index}>
                {k > 0 && " "}
                <span data-word={index} data-marked={word.mark} data-point={index === point ? "" : undefined}>
                  {word.text}
                </span>
              </Fragment>
            ));
            const Tag = run.mark && MARK_TAG[run.mark];
            return (
              <Fragment key={`${run.words[0].index}-${run.mark ?? "plain"}`}>
                {n > 0 && " "}
                {Tag ? <Tag>{spans}</Tag> : spans}
              </Fragment>
            );
          })}
          <svg className="pencil" aria-hidden="true" ref={pencilRef} />
          {field && (
            <InsertField
              key={field.id}
              field={field}
              before={words[field.index]?.text ?? ""}
              onDone={(value, refocus) => {
                if (value === null) setField(null);
                else insertWord(field.index, value);
                if (refocus && field.fromKeys) copyRef.current?.focus();
              }}
            />
          )}
        </p>
        <p className="agate visually-hidden" id="markup-keys">
          With a keyboard: the left and right arrows move the pencil from word to word. Enter makes the mark.
          The keys 1 to 4 choose the mark.
        </p>
      </div>
      <p className="agate markup__said" data-markup-said="" aria-live="polite">
        {said}
      </p>
      <div className="markup__source">
        <p className="label">What the pencil wrote</p>
        <pre>
          <code data-markup-source="">
            {set.map((run, n) => {
              const text = run.words.map(({ word }) => word.text).join(" ");
              const tag = run.mark && MARK_TAG[run.mark];
              return (
                <Fragment key={`${run.words[0].index}-${run.mark ?? "plain"}`}>
                  {n > 0 && " "}
                  {tag ? (
                    <>
                      <b>{`<${tag}>`}</b>
                      {text}
                      <b>{`</${tag}>`}</b>
                    </>
                  ) : (
                    text
                  )}
                </Fragment>
              );
            })}
            {set.length === 0 && " "}
          </code>
        </pre>
      </div>
    </section>
  );
}

const TOOLS: { mark: Mark; title: string; label: string; sign: string }[] = [
  {
    mark: "strike",
    title: "A line through the word. Take it out",
    label: "Strike",
    sign: "M2 10 C14 7, 30 12, 42 8",
  },
  {
    mark: "italic",
    title: "One line under. Set it in italic",
    label: "Underline",
    sign: "M3 14 C16 13, 28 15, 41 14",
  },
  {
    mark: "bold",
    title: "A wavy line under. Set it in bold",
    label: "Wavy line",
    sign: "M3 13 q4.75 -5 9.5 0 q4.75 5 9.5 0 q4.75 -5 9.5 0 q4.75 5 9.5 0",
  },
  {
    mark: "insert",
    title: "A word is missing before this one. Write it in",
    label: "Caret",
    sign: "M15 16 L22 4 L29 16",
  },
];

/**
 * The box a missing word is written into, under the word it goes before.
 * Enter or leaving the box writes it in; Escape drops it.
 */
function InsertField({
  field,
  before,
  onDone,
}: {
  field: Field;
  before: string;
  onDone: (value: string | null, refocus: boolean) => void;
}) {
  const done = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  const finish = (value: string | null, refocus = false) => {
    if (done.current) return;
    done.current = true;
    onDone(value, refocus);
  };
  return (
    <input
      ref={input}
      className="markup__field"
      type="text"
      maxLength={24}
      autoCapitalize="off"
      aria-label={`A word to insert before “${before}”`}
      placeholder="missing word"
      style={{ left: `${field.left}px`, top: `${field.top}px` }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Enter") finish(event.currentTarget.value, true);
        if (event.key === "Escape") finish(null, true);
      }}
      onBlur={(event) => finish(event.currentTarget.value)}
    />
  );
}
