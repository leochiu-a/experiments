import { BARROW } from "@/lib/copy";
import { THINGS } from "@/lib/register";
import { Painting, Scene } from "./scene";
import { Cue } from "./words";

/** The Red Wheelbarrow goes through seven pairs of hands and into a field. */
export const Barrow = ({ show }: { show: (index: number) => void }) => (
  <Scene name="barrow" windows={13} ground="#b9c4cb">
    <h2 className="unseen">The Red Wheelbarrow</h2>
    <p className="barrow__nobody" data-nobody="">
      {BARROW.nobody}
    </p>
    <figure className="framed">
      <Painting
        name="barrow"
        alt="A red wheelbarrow in long grass under a cloudy sky, full of water, with a duck on it"
      />
      <figcaption>
        <button type="button" onClick={() => show(THINGS.findIndex(({ id }) => id === "barrow"))}>
          The Red Wheelbarrow, 1976
        </button>
      </figcaption>
    </figure>
    <p className="barrow__owner" data-owner="">
      {BARROW.owner}
    </p>
    {/* The same name in white, seen only where it crosses the picture. */}
    <div className="barrow__inside" aria-hidden="true">
      <p className="barrow__owner" data-owner="">
        {BARROW.owner}
      </p>
    </div>
    <ul className="barrow__hands" data-passing="" aria-label="Lent on to">
      {BARROW.hands.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
    <div className="under">
      <Cue from={5.9} to={7.4}>
        {BARROW.text}
      </Cue>
    </div>
    <div className="over">
      {BARROW.full.map((text, i) => (
        <Cue key={text} from={8.8 + i * 1.15} to={9.75 + i * 1.15}>
          {text}
        </Cue>
      ))}
    </div>
  </Scene>
);
