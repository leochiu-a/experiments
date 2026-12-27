import { useState } from "react";
import { Thing } from "@/components/figure";
import type { ThingName } from "@/figures/things.ts";

const LOAD: { name: string; thing: ThingName; paws: number }[] = [
  { name: "A lamp", thing: "lamp", paws: 2 },
  { name: "Some chairs", thing: "chair", paws: 4 },
  { name: "Boxes marked MISC", thing: "crate", paws: 6 },
  { name: "Plants", thing: "plant", paws: 2 },
  { name: "A fish", thing: "fish", paws: 1 },
  { name: "The bath", thing: "bath", paws: 12 },
];

/** What a move would take. It is worked out here and sent nowhere. */
export function Quote() {
  const [load, setLoad] = useState<string[]>(["A lamp"]);
  const [km, setKm] = useState(6);
  const paws = LOAD.reduce((sum, item) => sum + (load.includes(item.name) ? item.paws : 0), 0);
  const movers = Math.max(1, Math.ceil(paws / 2));
  const hours = Math.max(1, Math.round(km / 3 + paws / 6));
  const sandwiches = Math.ceil(hours / 3) * movers;
  const count = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
  return (
    <dialog
      id="quote"
      className="quote"
      aria-labelledby="quote-title"
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
    >
      <form method="dialog" className="quote__sheet">
        <button className="quote__close" aria-label="Close">
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 2l8 8M10 2l-8 8" />
          </svg>
        </button>
        <h2 id="quote-title">What have you got?</h2>
        <fieldset>
          <legend>Tick whatever is coming along.</legend>
          <div className="quote__load">
            {LOAD.map(({ name, thing }) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={load.includes(name)}
                  onChange={() =>
                    setLoad((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]))
                  }
                />
                <Thing name={thing} />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="quote__far">
          <span>How far is it?</span>
          <output>{km} km</output>
          <input
            type="range"
            min={1}
            max={40}
            value={km}
            onChange={(event) => setKm(Number(event.target.value))}
          />
        </label>
        <p className="quote__sum" aria-live="polite">
          {paws
            ? `${count(movers, "mover", "movers")}, ${count(hours, "hour", "hours")}, ${count(sandwiches, "sandwich", "sandwiches")}.`
            : "Then you could simply walk over."}
        </p>
        <p className="quote__note">Lug is invented and nobody will come. This sum stays on the page.</p>
      </form>
    </dialog>
  );
}
