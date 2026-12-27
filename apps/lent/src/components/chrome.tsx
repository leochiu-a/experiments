import { useEffect, useId, useRef, useState } from "react";
import { href } from "@/lib/base-path";
import { CHAPTERS } from "@/lib/copy";
import { SIZES, THINGS } from "@/lib/register";

export function Header() {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => {
      if (
        event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    addEventListener("keydown", away);
    addEventListener("pointerdown", away);
    return () => {
      removeEventListener("keydown", away);
      removeEventListener("pointerdown", away);
    };
  }, [open]);
  return (
    <header className="head">
      <a className="mark" data-chrome="" href="#top" aria-label="Lent, to the beginning">
        Lent
      </a>
      <div className="menu" ref={box}>
        <button
          type="button"
          className="menu__button"
          data-chrome=""
          aria-expanded={open}
          aria-controls={panel}
          aria-label={open ? "Close the menu" : "Open the menu"}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
        <div className="menu__panel" id={panel} hidden={!open} data-lenis-prevent="">
          <h2>About the register</h2>
          <p>
            Pottle Row is an invented street of forty houses. Ada Quillet and everybody else in the book,
            their things and every figure are made up, and the pictures are computer drawings of things nobody
            owns.
          </p>
          <ul>
            {CHAPTERS.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)}>
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href="#rules" onClick={() => setOpen(false)}>
                Rules of the register
              </a>
            </li>
          </ul>
        </div>
      </div>
      <nav className="steps" data-chrome="" aria-label="Chapters">
        {CHAPTERS.map(({ id, label }) => (
          <a key={id} href={`#${id}`} data-step={id} aria-label={label}>
            <i />
          </a>
        ))}
      </nav>
    </header>
  );
}

/** The words that stand on both sides of the ribbon while the pictures are laid out (engine/opening.ts). */
export const Opening = () => (
  <div className="opening" aria-hidden="true">
    <p className="opening__mark">
      Lent <span data-count="">0</span>
    </p>
    <p className="opening__word" data-word="">
      Once
    </p>
    <p className="opening__word" data-word="">
      Lent
    </p>
  </div>
);

/** One of the sixty-four things, cut from the sheet that the page has loaded anyway. */
export function Picture({ index }: { index: number }) {
  const [w, h] = SIZES[index];
  return (
    <span className="picture" style={{ aspectRatio: `${w} / ${h}` }}>
      <span
        style={{
          backgroundImage: `url(${href("/img/things.webp")})`,
          width: `${100 / w}%`,
          height: `${100 / h}%`,
          backgroundPosition: `${((index % 8) / 7) * 100}% ${(Math.floor(index / 8) / 7) * 100}%`,
        }}
      />
    </span>
  );
}

export function RecordCard({ index, show }: { index: number | null; show: (index: number | null) => void }) {
  useEffect(() => {
    if (index === null) return;
    const key = (event: KeyboardEvent) => event.key === "Escape" && show(null);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [index, show]);
  const thing = index === null ? null : THINGS[index];
  return (
    <aside className="record" aria-label="Record" aria-live="polite" data-chrome="">
      {index === null || !thing ? (
        <button type="button" className="record__hint" onClick={() => show(0)}>
          Pick a thing to see its record
        </button>
      ) : (
        <div className="record__card">
          <Picture index={index} />
          <div>
            <h2>{thing.title}</h2>
            <p>
              {thing.by}, {thing.when}
            </p>
            <p className="record__note">{thing.note}</p>
            <button type="button" className="record__next" onClick={() => show((index + 1) % THINGS.length)}>
              Next record
            </button>
          </div>
          <button
            type="button"
            className="record__close"
            aria-label="Close the record"
            onClick={() => show(null)}
          >
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 2l8 8M10 2l-8 8" />
            </svg>
          </button>
        </div>
      )}
    </aside>
  );
}
