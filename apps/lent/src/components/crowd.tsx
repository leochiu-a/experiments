import { useState } from "react";
import { BETWEEN, BORROWERS, CROWD, PLACES, type Person } from "@/lib/copy";
import { Scene } from "./scene";
import { Cue } from "./words";

/** When each of the texts beside the crowd is there, in windows (engine/crowd.ts moves the pictures to match). */
const TIMES = [
  [0.1, 1.7],
  [2, 3.1],
  [3.4, 5.2],
  [5.9, 8.1],
  [9.8, 11.5],
  [12, 13.3],
  [13.8, 15.1],
  [15.5, 16.8],
  [17.1, 18.2],
];

/** A thousand and more pictures: who borrowed, who passed on, where it all is. */
export const Crowd = () => (
  <Scene name="loans" id="loans" windows={20.7}>
    <h2 className="unseen">4,211 loans</h2>
    <div className="side">
      {CROWD.map((text, i) => (
        <Cue key={text} from={TIMES[i][0]} to={TIMES[i][1]}>
          {text}
        </Cue>
      ))}
    </div>
    <Ring title="The ten front doors" people={BORROWERS} from={2.2} to={5.3} />
    <Ring title="The five go-betweens" people={BETWEEN} from={6.7} to={8.2} />
    <ol className="places" data-cue="9.9 11.5" data-clear="">
      {PLACES.map(([place, count]) => (
        <li key={place}>
          {place} <span>{count}</span>
        </li>
      ))}
    </ol>
  </Scene>
);

/** Names round the ring. To look at one, or reach it with Tab, dims everybody else's pictures. */
function Ring({ title, people, from, to }: { title: string; people: Person[]; from: number; to: number }) {
  const [chosen, choose] = useState<number | null>(null);
  const person = chosen === null ? null : people[chosen];
  return (
    <div className="ring" data-cue={`${from} ${to}`} data-ring={people.length}>
      <h3>{title}</h3>
      <ul onPointerLeave={(event) => event.pointerType === "mouse" && choose(null)}>
        {people.map(({ name, at, note }, i) => (
          <li key={name}>
            <button
              type="button"
              data-group={i}
              aria-pressed={chosen === i}
              onPointerEnter={(event) => event.pointerType === "mouse" && choose(i)}
              onFocus={() => choose(i)}
              onBlur={() => choose(null)}
              onClick={() => choose(i)}
            >
              <b aria-hidden="true">{i + 1}</b>
              <span>
                {name}
                <small>
                  {at}. {note}
                </small>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="ring__who" aria-hidden="true" data-clear="">
        {person ? `${person.name}, ${person.at}. ${person.note}` : "Tap a number to see one door"}
      </p>
    </div>
  );
}
