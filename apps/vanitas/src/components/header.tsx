import { useEffect, useId, useRef, useState } from "react";
import { call } from "@/engine/bus";
import { CHAPTERS, PAST } from "@/lib/edition";
import { go } from "@/lib/go";
import { setMotion, useMotion } from "@/lib/motion";

const EVERY = CHAPTERS.flatMap((c) => c.updates.map((u) => ({ ...u, chapter: c })));

/** Takes the reader to one update and marks it for a moment. */
function show(chapter: string, name: string) {
  const row = document.querySelector<HTMLElement>(`[data-update="${CSS.escape(name)}"]`);
  if (!row) return go(chapter);
  row.id ||= `update-${name.toLowerCase().replaceAll(/\W+/g, "-")}`;
  row.tabIndex = -1;
  go(row.id);
  row.dataset.found = "";
  setTimeout(() => delete row.dataset.found, 3200);
}

export function Header() {
  const [open, setOpen] = useState<"" | "past" | "search" | "menu">("");
  const bar = useRef<HTMLElement>(null);
  const opener = useRef<Element | null>(null);
  const motion = useMotion();

  const toggle = (what: typeof open) => {
    opener.current = document.activeElement;
    setOpen((now) => (now === what ? "" : what));
  };
  const close = (back = true) => {
    setOpen("");
    if (back && opener.current instanceof HTMLElement) opener.current.focus();
  };

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setOpen("");
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    if (open === "menu") {
      document.documentElement.dataset.menu = "";
      call("hold", { on: true });
    }
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
      delete document.documentElement.dataset.menu;
      call("hold", { on: false });
    };
  }, [open]);

  return (
    <header
      className="bar"
      ref={bar}
      data-open={open || undefined}
      onBlur={(e) => {
        if (e.relatedTarget && !bar.current?.contains(e.relatedTarget as Node)) setOpen("");
      }}
    >
      <a className="mark" href="#top" data-ground="side" onClick={(e) => (e.preventDefault(), go("top"))}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 1.5c2.4 2.6 3.4 4.4 3.4 6a3.4 3.4 0 1 1-6.8 0c0-1.6 1-3.4 3.4-6ZM8.4 12.5h3.2V17H16v1.5H4V17h4.4Z" />
        </svg>
        <span>
          Vanitas Editions <i>Winter &rsquo;26</i>
        </span>
      </a>
      <div className="bar-tools" data-ground="wide">
        <div className="drop">
          <button
            type="button"
            aria-expanded={open === "past"}
            aria-controls="past"
            onClick={() => toggle("past")}
          >
            Editions
            <svg viewBox="0 0 10 10" aria-hidden="true">
              <path d="m1.5 3.5 3.5 3.5 3.5-3.5" />
            </svg>
          </button>
          <ul id="past" hidden={open !== "past"}>
            {PAST.map((p) => (
              <li key={p.name} aria-current={p.here ? "page" : undefined}>
                <b>{p.season}</b>
                <span>{p.name}</span>
                <i>{p.here ? "On view" : "In storage"}</i>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          aria-expanded={open === "search"}
          aria-controls="search"
          onClick={() => toggle("search")}
        >
          Search
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <circle cx="4.2" cy="4.2" r="2.9" />
            <path d="m6.4 6.4 2.6 2.6" />
          </svg>
        </button>
      </div>
      <button
        type="button"
        className="pill"
        data-ground="wide"
        aria-pressed={motion === false}
        onClick={() => setMotion(!motion)}
        suppressHydrationWarning
      >
        {motion === false ? "Let it move" : "Hold still"}
      </button>
      <button
        type="button"
        className="burger"
        aria-expanded={open === "menu"}
        aria-controls="menu"
        aria-label={open === "menu" ? "Close the menu" : "Menu"}
        onClick={() => toggle("menu")}
      >
        <span />
        <span />
      </button>
      {open === "search" && <Search onDone={() => close(false)} />}
      {open === "menu" && (
        <nav id="menu" className="menu" aria-label="Chapters" data-lenis-prevent="">
          <Search
            onDone={() => {
              close(false);
            }}
          />
          <ol>
            {CHAPTERS.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    close(false);
                    // The page is held while the menu covers it.
                    call("hold", { on: false });
                    go(c.id);
                  }}
                >
                  {c.name}
                  <i>{c.numeral}</i>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </header>
  );
}

function Search({ onDone }: { onDone: () => void }) {
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const words = text.trim().toLowerCase();
  const found = words
    ? EVERY.filter((u) => `${u.name} ${u.text} ${u.chapter.name}`.toLowerCase().includes(words)).slice(0, 6)
    : [];
  const pick = (n: number) => {
    const u = found[n];
    if (!u) return;
    onDone();
    call("hold", { on: false });
    show(u.chapter.id, u.name);
  };
  useEffect(() => {
    if (matchMedia("(min-width: 761px)").matches) field.current?.focus();
  }, []);

  return (
    <div className="search" id="search" data-lenis-prevent="">
      <input
        ref={field}
        type="text"
        role="combobox"
        aria-label="Search the updates"
        aria-expanded={found.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={found.length ? `${id}-${at}` : undefined}
        placeholder="Search the updates"
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setAt(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") pick(at);
          else if (e.key === "ArrowDown") setAt((n) => (n + 1) % Math.max(1, found.length));
          else if (e.key === "ArrowUp") setAt((n) => (n - 1 + found.length) % Math.max(1, found.length));
          else return;
          e.preventDefault();
        }}
      />
      <ul id={`${id}-list`} role="listbox" aria-label="Updates">
        {found.map((u, n) => (
          <li
            key={u.name}
            id={`${id}-${n}`}
            role="option"
            aria-selected={n === at}
            onPointerMove={() => setAt(n)}
            onClick={() => pick(n)}
          >
            <b>{u.name}</b>
            <span>{u.text}</span>
            <i>{u.chapter.name}</i>
          </li>
        ))}
      </ul>
      <p className={words && !found.length ? "none" : "unseen"} role="status">
        {words && !found.length ? "Nothing by that name has changed." : words ? `${found.length} found` : ""}
      </p>
    </div>
  );
}
