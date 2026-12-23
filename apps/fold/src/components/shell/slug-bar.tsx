import { withBase } from "@/lib/base-path";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CONTENTS, contentsEntry } from "@/components/shell/contents-data";
import { useReading } from "@/components/shell/reading";
import { SlugWhere } from "@/components/shell/slug-where";
import { EditionSwitch, MotionSwitch, PRESS_ICON } from "@/components/shell/switches";
import type { RollPath } from "@/lib/pages";

type Drag = { id: number; y: number; by: number; at: number; speed: number; moved: boolean };

// The slug bar along the foot of the screen: the paper's name, the page being read (a button
// that brings the contents up from behind the bar), where on the page, and the switches.
// `at` is null off the roll, on the spiked page, where the bar reads "Spiked".
export function SlugBar({ at }: { at: RollPath | null }) {
  const path = useReading(at);
  const reading = path ? contentsEntry(path) : null;
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const sheetScrolls = useRef(false);

  const close = useCallback(() => {
    // Focus leaves the contents before they go inert.
    if (panel.current?.contains(document.activeElement)) toggle.current?.focus({ preventScroll: true });
    setOpen(false);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute("data-contents-open", open);
    const contents = sheet.current;
    if (!open || !contents) return;
    contents.scrollTop = 0;
    sheetScrolls.current = contents.scrollHeight > contents.clientHeight + 1;
    contents.toggleAttribute("data-scrolls", sheetScrolls.current);
  }, [open]);

  useEffect(() => () => document.documentElement.removeAttribute("data-contents-open"), []);

  // While open: a link, a press or a wheel elsewhere, Escape, or going back puts the contents away.
  useEffect(() => {
    const contents = sheet.current;
    const behind = panel.current;
    if (!open || !contents || !behind) return;
    const listening = new AbortController();
    const { signal } = listening;
    const target = (event: Event) => (event.target instanceof Element ? event.target : null);

    document.addEventListener(
      "click",
      (event) => {
        if (target(event)?.closest("a[href], [data-press-view]")) close();
      },
      { capture: true, signal },
    );
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!target(event)?.closest(".slug")) close();
      },
      { signal },
    );
    document.addEventListener(
      "wheel",
      (event) => {
        if (!contents.contains(target(event))) close();
        else if (!sheetScrolls.current) event.preventDefault();
      },
      { passive: false, signal },
    );
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        event.stopImmediatePropagation();
        event.preventDefault();
        close();
        toggle.current?.focus({ preventScroll: true });
      },
      { capture: true, signal },
    );
    window.addEventListener("popstate", close, { signal });

    // On a touch screen the contents can be drawn back down.
    let drag: Drag | null = null;
    const letGo = (putAway: boolean) => {
      const moved = drag?.moved;
      drag = null;
      if (!moved) return;
      contents.style.transition = "";
      void contents.offsetHeight;
      contents.style.transform = "";
      behind.removeAttribute("data-held");
      if (putAway) close();
      const swallow = (event: MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
      };
      document.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => document.removeEventListener("click", swallow, true), 400);
    };
    contents.addEventListener(
      "pointerdown",
      (event) => {
        if (sheetScrolls.current || event.pointerType !== "touch" || !event.isPrimary) return;
        drag = { id: event.pointerId, y: event.clientY, by: 0, at: event.timeStamp, speed: 0, moved: false };
      },
      { signal },
    );
    window.addEventListener(
      "pointermove",
      (event) => {
        if (!drag || event.pointerId !== drag.id) return;
        const by = event.clientY - drag.y;
        if (!drag.moved) {
          if (Math.abs(by) < 8) return;
          drag.moved = true;
          behind.setAttribute("data-held", "");
          contents.style.transition = "none";
        }
        const elapsed = Math.max(1, event.timeStamp - drag.at);
        drag.speed += ((by - drag.by) / elapsed - drag.speed) * 0.5;
        drag.by = by;
        drag.at = event.timeStamp;
        contents.style.transform = `translateY(${(by > 0 ? by : by * 0.12).toFixed(1)}px)`;
      },
      { passive: true, signal },
    );
    const onRelease = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      letGo(
        event.type === "pointerup" &&
          (drag.by > contents.offsetHeight * 0.33 || (drag.by > 24 && drag.speed > 0.45)),
      );
    };
    window.addEventListener("pointerup", onRelease, { signal });
    window.addEventListener("pointercancel", onRelease, { signal });

    return () => {
      listening.abort();
      if (drag?.moved) {
        contents.style.transition = "";
        contents.style.transform = "";
        behind.removeAttribute("data-held");
      }
    };
  }, [open, close]);

  return (
    <footer className="slug agate">
      <div className="slug__group slug__group--lead">
        <a className="slug__home" href={withBase("/")} title="To the front page">
          <b>The Fold</b>
        </a>
        <button
          ref={toggle}
          type="button"
          className="slug__page"
          data-contents-toggle=""
          aria-expanded={open}
          aria-controls="contents"
          aria-label={`Contents. Now reading: ${reading ? `${reading.no}, ${reading.word}` : "Spiked"}`}
          onClick={() => (open ? close() : setOpen(true))}
        >
          <span
            className={`patch patch--solid${reading ? ` patch--${reading.plate}` : ""}`}
            data-slug-patch=""
            hidden={!reading}
          />
          <b className="slug__contents">Contents</b>
          {reading ? (
            <span
              className="slug__name"
              data-slug-page=""
              data-long={reading.word.length > 9 ? "" : undefined}
            >
              <span className="slug__no">{reading.no}</span>
              <span className="slug__dot" aria-hidden="true">
                ·
              </span>
              <span>{reading.word}</span>
            </span>
          ) : (
            <span className="slug__name" data-slug-page="">
              <span>Spiked</span>
            </span>
          )}
          <span className="slug__sign" aria-hidden="true" />
        </button>
        <SlugWhere />
      </div>
      <div className="slug__group">
        <button
          type="button"
          className="slug__press"
          data-press-view=""
          title="Step back and see the whole paper on the press"
        >
          {PRESS_ICON}
          <span className="slug__label">
            <b>Press</b>
            <span className="slug__more">{" view"}</span>
          </span>
        </button>
        <MotionSwitch className="wide" />
        <EditionSwitch />
      </div>
      {/* The contents. They come up from behind the bar, and go back behind it. */}
      <div ref={panel} className="contents" data-contents="" data-open={open ? "" : undefined} inert={!open}>
        <nav
          ref={sheet}
          className="contents__sheet"
          id="contents"
          aria-label="Contents"
          data-lenis-prevent=""
        >
          <div className="contents__in">
            <p className="contents__head">
              <span className="label contents__mask">
                <span className="contents__move">In this edition</span>
              </span>
              <span className="contents__mask">
                <span className="contents__move">Edition 1</span>
              </span>
            </p>
            <ol className="contents__list">
              {CONTENTS.map((entry, index) => (
                <li key={entry.path} style={{ "--i": String(index) }}>
                  <a
                    href={withBase(entry.path)}
                    data-path={entry.path}
                    data-plate={entry.plate}
                    aria-current={entry.path === reading?.path ? "page" : undefined}
                  >
                    <span className={`patch patch--${entry.plate}`} />
                    <span className="label contents__no contents__mask">
                      <span className="contents__move">{entry.no}</span>
                    </span>
                    <span className="contents__word contents__mask">
                      <span className="contents__move">{entry.word}</span>
                    </span>
                    <span className="contents__hed contents__mask">
                      <span className="contents__move">{entry.hed}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            {/* Where the bar has no room for its switches, they are here. */}
            <div className="contents__tools">
              <button type="button" data-press-view="">
                {PRESS_ICON}
                <span className="slug__label">
                  <b>Press</b>
                  {" view"}
                </span>
              </button>
              <MotionSwitch />
              <EditionSwitch />
            </div>
          </div>
        </nav>
      </div>
    </footer>
  );
}
