import { useRouter, useRouterState } from "@tanstack/react-router";
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { goo } from "@/engine/goo";
import { hold } from "@/engine/scroll";
import { tones } from "@/engine/tones";
import { travel } from "@/engine/travel";
import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { drop, useList } from "@/lib/list";
import { pieceImage } from "@/lib/media";
import { COLLECTIONS, PAINTS, PIECES, pieceOf } from "@/lib/pieces";
import { Footer } from "./footer";
import { Glyph, Icon, Mark, Neck } from "./ui";

const LINKS = [
  { name: "Products", to: "/products/", here: "/products/" },
  { name: "About", to: "/#about", here: "" },
  { name: "Care", to: "/#care", here: "" },
  { name: "Journal", to: "/#journal", here: "/journal/" },
];

/** Opens and closes a native dialog, and holds the page still while it is open. */
export function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const release = useRef(() => {});
  return {
    ref,
    open: () => {
      if (ref.current?.open) return;
      release.current = hold();
      ref.current?.showModal();
    },
    close: () => ref.current?.close(),
    /** Spread on the dialog: a press beside its content closes it. */
    on: {
      onClose: () => release.current(),
      onClick: (event: MouseEvent) => {
        if (event.target === ref.current) ref.current.close();
      },
    },
  };
}

const find = (words: string) => {
  const all = words.toLowerCase().split(/\s+/).filter(Boolean);
  if (!all.length) return [];
  return PIECES.filter((p) => {
    const text = `${p.name} ${p.collection} ${p.kind} ${p.what}`.toLowerCase();
    return all.every((word) => text.includes(word));
  }).slice(0, 5);
};

function Results({ words, done }: { words: string; done: () => void }) {
  if (!words.trim()) return null;
  const found = find(words);
  return (
    <ul className="results">
      {found.map((piece) => (
        <li key={piece.slug}>
          <a href={href(`/products/${piece.slug}/`)} onClick={done}>
            <img src={pieceImage(piece.slug)} alt="" width={56} height={56} />
            <span>{piece.name}</span>
            <Glyph of={piece.collection} />
          </a>
        </li>
      ))}
      {found.length ? null : <li className="results__none">Nothing that small. Try “bench” or “pond”.</li>}
    </ul>
  );
}

function Search() {
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState("");
  const row = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const shut = () => {
    setOpen(false);
    setWords("");
  };
  useEffect(() => {
    if (!open || !row.current) return;
    field.current?.focus();
    const away = (event: Event) => {
      if (!row.current?.contains(event.target as Node)) shut();
    };
    document.addEventListener("pointerdown", away);
    const off = goo(row.current);
    return () => {
      off();
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);
  if (!open)
    return (
      <button className="head__find" type="button" aria-label="Search" onClick={() => setOpen(true)}>
        <Icon of="search" />
      </button>
    );
  return (
    <div className="find">
      <div
        className="goo find__row"
        data-goo=""
        ref={row}
        onKeyDown={(event) => {
          if (event.key === "Escape") shut();
        }}
      >
        <Neck />
        <button
          className="blob blob--icon"
          data-blob=""
          type="button"
          aria-label="Close search"
          onClick={shut}
        >
          <Icon of="close" />
        </button>
        <label className="blob find__field" data-blob="">
          <input
            ref={field}
            value={words}
            onChange={(event) => setWords(event.target.value)}
            placeholder="What are you looking for?"
            aria-label="Search the pieces"
            autoComplete="off"
          />
        </label>
        <Results words={words} done={shut} />
      </div>
    </div>
  );
}

function List() {
  const list = useList();
  const dialog = useDialog();
  return (
    <>
      <button className="head__list" type="button" onClick={dialog.open} aria-haspopup="dialog">
        List <span suppressHydrationWarning>({list.length})</span>
      </button>
      <dialog className="drawer" ref={dialog.ref} {...dialog.on} aria-labelledby="list-title">
        <div className="drawer__in">
          <div className="drawer__top">
            <h2 className="t5" id="list-title">
              Your list
            </h2>
            <button className="x" type="button" aria-label="Close the list" onClick={dialog.close}>
              <Icon of="close" />
            </button>
          </div>
          {list.length ? (
            <ul className="kept">
              {list.map(({ slug, paint }) => {
                const piece = pieceOf(slug);
                const known = PAINTS.find((p) => p.id === paint);
                return piece ? (
                  <li key={slug}>
                    <a href={href(`/products/${slug}/`)}>
                      <img src={pieceImage(slug)} alt="" width={96} height={96} />
                      <span>
                        <b>{piece.name}</b>
                        <small>
                          <i style={{ background: known?.hex ?? paint }} />
                          {known?.name ?? `Your own, ${paint}`}
                        </small>
                      </span>
                    </a>
                    <button type="button" onClick={() => drop(slug)} aria-label={`Take ${piece.name} off`}>
                      <Icon of="close" />
                    </button>
                  </li>
                ) : null;
              })}
            </ul>
          ) : (
            <p className="drawer__empty">Nothing here yet. The bookmark on a piece puts it by.</p>
          )}
          <p className="drawer__note">
            Umbel is invented, so nothing can be ordered. The list stays in this browser.
          </p>
        </div>
      </dialog>
    </>
  );
}

function Menu() {
  const dialog = useDialog();
  const [words, setWords] = useState("");
  return (
    <>
      <button
        className="head__menu"
        type="button"
        aria-label="Menu and search"
        aria-haspopup="dialog"
        onClick={dialog.open}
      >
        <Icon of="menu" />
        <Icon of="search" />
      </button>
      <dialog className="menu" ref={dialog.ref} {...dialog.on} aria-label="Menu">
        <div className="menu__shade" aria-hidden="true" />
        <div className="menu__top">
          <a className="word" href={href("/")}>
            <Mark />
            Umbel
          </a>
          <button className="x" type="button" aria-label="Close the menu" onClick={dialog.close}>
            <Icon of="close" />
          </button>
        </div>
        <label className="menu__find">
          <input
            value={words}
            onChange={(event) => setWords(event.target.value)}
            placeholder="What are you looking for?"
            aria-label="Search the pieces"
            autoComplete="off"
          />
          <Icon of="search" />
        </label>
        <Results words={words} done={() => setWords("")} />
        <nav className="menu__links t4">
          {LINKS.map(({ name, to }) => (
            <a key={name} href={href(to)}>
              {name}
            </a>
          ))}
        </nav>
        <ul className="menu__small">
          {COLLECTIONS.map(({ id, name }) => (
            <li key={id}>
              <a href={href(`/products/#${id}`)}>{name}</a>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}

export function Header() {
  const router = useRouter();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const nav = useRef<HTMLElement>(null);
  useEffect(() => travel(router), [router]);
  useEffect(() => tones(), []);
  useEffect(() => (nav.current ? goo(nav.current) : undefined), [path]);
  return (
    <header className="head">
      <div className="bar" data-bar="" />
      <a className="word" href={href("/")} aria-label="Umbel, first page">
        <Mark />
        Umbel
      </a>
      <i className="head__rule" aria-hidden="true" />
      <Search />
      <nav className="goo head__links" data-goo="" ref={nav} aria-label="Pages">
        <Neck />
        {LINKS.map(({ name, to, here }) => {
          const on = Boolean(here) && path.startsWith(here);
          return (
            <a
              key={name}
              className="blob"
              data-blob=""
              href={href(to)}
              aria-current={on ? "page" : undefined}
            >
              <span>{name}</span>
            </a>
          );
        })}
      </nav>
      <List />
      <Menu />
    </header>
  );
}

/** What every page has: its content, the footer and the script that moves them. */
export function Page({ name, children }: { name: string; children: ReactNode }) {
  const root = usePage(name);
  return (
    <div className="page" ref={root} data-page={name}>
      <main tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
