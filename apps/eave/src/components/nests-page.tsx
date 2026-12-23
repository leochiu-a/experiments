import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { swapList } from "@/engine/list";
import { NESTS, type Nest, type NestType, TYPES } from "@/lib/nests";
import type { PictureName } from "@/lib/pictures";
import { Page } from "./chrome";
import { Farewell } from "./farewell";
import { Icon } from "./marks";
import { NestCard } from "./nest-card";
import { MudSymbols } from "./nest-drawing";
import { Picture, Spray, Zone } from "./ui";

type Choice = {
  type: "all" | NestType;
  chicks: "all" | 3 | 4 | 5;
  sort: "number" | "small" | "large" | "old";
};
const ALL: Choice = { type: "all", chicks: "all", sort: "number" };

const OPTIONS = {
  type: {
    label: "Kind",
    values: [["all", "All"], ...Object.entries(TYPES).map(([key, { name }]) => [key, name])],
  },
  chicks: {
    label: "Chicks",
    values: [
      ["all", "All"],
      [3, "Three"],
      [4, "Four"],
      [5, "Five"],
    ],
  },
  sort: {
    label: "Sort by",
    values: [
      ["number", "Number"],
      ["small", "Smallest first"],
      ["large", "Largest first"],
      ["old", "Oldest first"],
    ],
  },
} as { [K in keyof Choice]: { label: string; values: [Choice[K], string][] } };

const SORT: Record<Choice["sort"], (a: Nest, b: Nest) => number> = {
  number: (a, b) => a.no - b.no,
  small: (a, b) => a.width - b.width || a.no - b.no,
  large: (a, b) => b.width - a.width || a.no - b.no,
  old: (a, b) => a.since - b.since || a.no - b.no,
};

const pick = ({ type, chicks, sort }: Choice) =>
  NESTS.filter(
    (nest) => (type === "all" || nest.type === type) && (chicks === "all" || nest.chicks === chicks),
  ).sort(SORT[sort]);

/** Pictures stand between the drawings, one in every second row (see .list in nests.css). */
const BREAKS: { picture: PictureName; title: string; text: string }[] = [
  {
    picture: "terrace",
    title: "Breakfast is outside",
    text: "Yours is in the air over the pool, from about five.",
  },
  {
    picture: "living",
    title: "Company",
    text: "Nine nests over the dining table. The table has moved twice.",
  },
  {
    picture: "garden",
    title: "Out of the wind",
    text: "The garden wall is warm until long after the sun has gone.",
  },
  { picture: "court", title: "Flying school", text: "Four white walls and a sofa to land on." },
];

/** A list of choices behind a button; a native <select> would not take the page's type. */
function Select<K extends keyof Choice>({
  name,
  value,
  onPick,
}: {
  name: K;
  value: Choice[K];
  onPick: (value: Choice[K]) => void;
}) {
  const { label, values } = OPTIONS[name];
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    box.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const away = (event: Event) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, [open]);
  const close = () => {
    setOpen(false);
    box.current?.querySelector<HTMLElement>("button")?.focus();
  };
  return (
    <div
      className="select l2"
      ref={box}
      onKeyDown={(event) => {
        if (!open) return;
        if (event.key === "Escape") return close();
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const items = [...(box.current?.querySelectorAll<HTMLElement>("[role=menuitemradio]") ?? [])];
        const now = items.indexOf(document.activeElement as HTMLElement);
        items[(now + step + items.length) % items.length]?.focus();
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {label} <b>{values.find(([key]) => key === value)?.[1]}</b>
        <Icon name="down" />
      </button>
      {open && (
        <div className="select__list" role="menu" id={id} aria-label={label}>
          {values.map(([key, text]) => (
            <button
              key={String(key)}
              type="button"
              role="menuitemradio"
              aria-checked={key === value}
              onClick={() => {
                onPick(key);
                close();
              }}
            >
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function NestsPage() {
  // The page is prerendered with every nest; a kind in the address narrows it once it runs.
  const asked = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(location.search).get("type"),
    () => null,
  );
  const [chosen, setChoice] = useState<Choice | null>(null);
  const choice = chosen ?? (asked && asked in TYPES ? { ...ALL, type: asked as NestType } : ALL);
  const list = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const change = (next: Choice) => {
    if (!list.current || !count.current) return;
    swapList(list.current, count.current, pick(next).length, () => setChoice(next));
  };
  const nests = pick(choice);
  const rows: (Nest | (typeof BREAKS)[number])[] = [];
  let used = 0;
  nests.forEach((nest, i) => {
    // Rows of three: a picture closes the second row, opens the fourth, and so on.
    if (rows.length % 12 === 5 || rows.length % 12 === 9) {
      const between = BREAKS[used++ % BREAKS.length];
      if (i < nests.length && used <= BREAKS.length) rows.push(between);
    }
    rows.push(nest);
  });
  return (
    <Page name="nests" trail={[{ label: "Pick a nest" }]}>
      <MudSymbols />
      <section className="nests light" data-zone="light">
        <Spray n={4} place="nests" />
        <Zone tone="picture" className="zone--spray" />
        <div className="nests__title h1">
          <h1 data-reveal="head">Nests</h1>
          <span aria-live="polite" data-reveal="box">
            <span ref={count}>{nests.length}</span>
          </span>
        </div>
        <div className="filter" role="group" aria-label="Narrow the list" data-reveal="box">
          <Select name="type" value={choice.type} onPick={(type) => change({ ...choice, type })} />
          <Select name="chicks" value={choice.chicks} onPick={(chicks) => change({ ...choice, chicks })} />
          <Select name="sort" value={choice.sort} onPick={(sort) => change({ ...choice, sort })} />
          <button
            type="button"
            className="l2 filter__reset"
            disabled={choice.type === "all" && choice.chicks === "all" && choice.sort === "number"}
            onClick={() => change(ALL)}
          >
            Reset
          </button>
        </div>
        <div className="list" ref={list} data-reveal="box">
          {rows.map((item) =>
            "no" in item ? (
              <NestCard key={item.no} nest={item} />
            ) : (
              <div className="between on-picture" key={item.title}>
                <Picture name={item.picture} sizes="(min-width: 992px) 28vw, 90vw" />
                <div className="shade shade--foot" />
                <h2 className="h5">{item.title}</h2>
                <p className="p1">{item.text}</p>
              </div>
            ),
          )}
          {nests.length === 0 && (
            <div className="list__empty">
              <p className="h5">No nest like that</p>
              <p className="p1">Somebody could build one. It takes about ten days.</p>
              <button type="button" className="button l1" onClick={() => change(ALL)}>
                Show them all
              </button>
            </div>
          )}
        </div>
      </section>
      <Farewell name="garden" alt="Two chairs on a lawn between flowering walls" />
    </Page>
  );
}
