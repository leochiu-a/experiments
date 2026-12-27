import { useState } from "react";
import { clearBook, FEATS, useBook } from "@/lib/book";
import { setMotion } from "@/lib/motion";
import { type Island, useIsland } from "@/lib/state";
import { Dialog } from "./dialog";
import { HowMade, KEYS, TOUCH } from "./shared";
import { clock } from "./island";

const TABS = [
  ["home", "Island"],
  ["keys", "Driving"],
  ["book", "Round book"],
  ["made", "How it is made"],
] as const;
type Tab = (typeof TABS)[number][0];

export function Menu({ island, tab }: { island: Island; tab: Tab }) {
  const [at, setAt] = useState<Tab>(tab);
  const { sound } = useIsland();
  const close = () => island.open(null);
  return (
    <Dialog name="menu" label="Menu" close={close}>
      <div className="tabs" role="tablist" aria-label="Menu">
        {TABS.map(([id, name], n) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={at === id}
            aria-controls="tab-panel"
            tabIndex={at === id ? 0 : -1}
            onClick={() => setAt(id)}
            onKeyDown={(e) => {
              const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!by) return;
              const next = TABS[(n + by + TABS.length) % TABS.length]![0];
              setAt(next);
              document.getElementById(`tab-${next}`)?.focus();
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        className="tab-panel"
        role="tabpanel"
        id="tab-panel"
        aria-labelledby={`tab-${at}`}
        tabIndex={0}
        key={at}
      >
        {at === "home" && (
          <>
            <h2>Float</h2>
            <p>
              It is early. The van is charged, the crates are full, and the island has six doors, one cheese
              and a noticeboard.
            </p>
            <p>
              Drive around and bump into things. Whatever falls over can be set up again. The van swims,
              slowly.
            </p>
            <div className="row wrap">
              <button type="button" className="small solid" onClick={close}>
                Keep driving
              </button>
              <button type="button" className="small" onClick={island.mute}>
                Sound {sound ? "off" : "on"}
              </button>
              <button type="button" className="small" onClick={() => (close(), island.setRight())}>
                Set the van upright
              </button>
              <button type="button" className="small" onClick={() => setMotion(false)}>
                Read it on paper
              </button>
            </div>
            <p className="links">
              <a href="/">All experiments</a>
              <a href="https://bruno-simon.com" target="_blank" rel="noreferrer">
                The original, by Bruno Simon
              </a>
            </p>
          </>
        )}
        {at === "keys" && <Driving />}
        {at === "book" && <Book />}
        {at === "made" && (
          <>
            <h2>How it is made</h2>
            <HowMade />
          </>
        )}
      </div>
    </Dialog>
  );
}

function Driving() {
  const { touch } = useIsland();
  const lists = [
    <Keys key="keys" />,
    <dl key="touch" className="keys">
      {TOUCH.map(([what, how]) => (
        <div key={what}>
          <dt>{how}</dt>
          <dd>{what}</dd>
        </div>
      ))}
    </dl>,
  ];
  return (
    <>
      <h2>Driving</h2>
      {touch ? lists.reverse() : lists}
    </>
  );
}

export function Keys() {
  return (
    <dl className="keys">
      {KEYS.map(([keys, what]) => (
        <div key={what}>
          <dt>
            {keys.map((key) => (
              <kbd key={key}>{key}</kbd>
            ))}
          </dt>
          <dd>{what}</dd>
        </div>
      ))}
    </dl>
  );
}

function Book() {
  const book = useBook();
  const had = (id: string) => book.feats[id]?.length ?? 0;
  const full = FEATS.filter((f) => had(f.id) >= f.of).length;
  return (
    <>
      <h2>Round book</h2>
      <p>
        {full} of {FEATS.length} done.{book.best !== null && ` Best round ${clock(book.best)}.`} Kept in this
        browser only.
      </p>
      <ul className="feats">
        {FEATS.map((feat) => (
          <li key={feat.id} data-done={had(feat.id) >= feat.of ? "" : undefined}>
            <b>{feat.title}</b>
            <span>{feat.text}</span>
            <em>
              {had(feat.id)}/{feat.of}
            </em>
            <progress value={had(feat.id)} max={feat.of} aria-label={feat.title} />
          </li>
        ))}
      </ul>
      <button type="button" className="small" onClick={clearBook}>
        Start a new book
      </button>
    </>
  );
}
