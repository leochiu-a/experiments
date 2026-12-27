import { type CSSProperties, useState } from "react";
import { clock, type Evening, lateness, TYPICAL } from "@/lib/lateness";

const FIELDS: [keyof Evening, string, number][] = [
  ["engines", "Engines to wind up", 6],
  ["wagons", "Wagons", 12],
  ["books", "Tunnels made of books", 6],
  ["marbles", "Marbles, whereabouts unknown", 20],
  ["cats", "Cats in the house", 5],
  ["supper", "Minutes until supper", 120],
];

/** The reference has a savings calculator here. This one says how late a train that does not exist will be. */
export function Late() {
  const [evening, setEvening] = useState(TYPICAL);
  const { late, causes, spare } = lateness(evening);
  const set = (key: keyof Evening, value: number, most: number) =>
    setEvening((now) => ({ ...now, [key]: Math.min(most, Math.max(0, Math.round(value) || 0)) }));
  const most = Math.max(...causes.map(([, , minutes]) => minutes), 1);

  return (
    <div className="late">
      <form className="late__ask" onSubmit={(event) => event.preventDefault()} aria-labelledby="late-ask">
        <h3 className="mid" id="late-ask">
          Tell us about the floor:
        </h3>
        <div className="late__fields">
          {FIELDS.map(([key, label, max]) => (
            <label key={key} className="field">
              <span>{label}</span>
              <span className="count">
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={max}
                  value={evening[key]}
                  onChange={(event) => set(key, event.target.valueAsNumber, max)}
                />
                <button
                  type="button"
                  aria-label={`Fewer: ${label}`}
                  onClick={() => set(key, evening[key] - 1, max)}
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label={`More: ${label}`}
                  onClick={() => set(key, evening[key] + 1, max)}
                >
                  +
                </button>
              </span>
            </label>
          ))}
        </div>
        <label className="field range">
          <span>How long since anybody swept?</span>
          <input
            type="range"
            min={1}
            max={10}
            value={evening.dust}
            style={{ "--at": (evening.dust - 1) / 9 } as CSSProperties}
            onChange={(event) => set("dust", event.target.valueAsNumber, 10)}
          />
          <span className="range__ends" aria-hidden="true">
            <span>1 — Sunday</span>
            <span>10 — nobody knows</span>
          </span>
        </label>
      </form>
      <div className="late__say">
        <h3 className="mid">
          The 18:42 <span>is running</span>
        </h3>
        <p className="late__sum" aria-live="polite">
          <b>{late}</b> {late === 1 ? "minute" : "minutes"} late
        </p>
        <p className="late__board">
          <span>Due {clock(0)}</span>
          <span>Now {clock(late)}</span>
        </p>
        <h4>Because of:</h4>
        <dl>
          {causes.map(([name, note, minutes]) => (
            <div key={name} style={{ "--share": minutes / most } as CSSProperties}>
              <dt>
                {name} <small>({note})</small>
              </dt>
              <dd>{minutes} min</dd>
            </div>
          ))}
        </dl>
        <div className="late__supper">
          <h4>{spare > 0 ? "You will make supper" : spare === 0 ? "It will be close" : "Supper is off"}</h4>
          <p>
            {spare > 0
              ? `With ${spare} ${spare === 1 ? "minute" : "minutes"} to wash the dust off your elbows.`
              : spare === 0
                ? "The train and the potatoes arrive together."
                : `They will have called you for ${-spare} ${spare === -1 ? "minute" : "minutes"}. Bring the wagon with the sugar as a peace offering.`}
          </p>
        </div>
      </div>
    </div>
  );
}
