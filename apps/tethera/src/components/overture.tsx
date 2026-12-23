import { Scene, Wordmark } from "./ui";

/** What a visit starts behind: a sheep on its way, a count, the name (engine/overture.ts). The sheet itself is
    the grid of cells that also closes and opens between pages. */
export function Overture() {
  return (
    <div className="overture" data-overture="" aria-hidden="true">
      <div className="cells" data-cells="">
        {Array.from({ length: 240 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="overture__in">
        <p className="overture__top s1" data-part="box">
          Yan. Tan. Tethera.
          <br />
          Lie still and look at the hill.
        </p>
        <div className="overture__walk" data-overture-walk="">
          <Scene name="overture" />
        </div>
        <p className="overture__left s1" data-part="box">
          A rest house
          <br />
          for counted sheep
        </p>
        <p className="overture__right s1" data-part="box">
          Counting
          <br />
          <span data-count="">0</span>
        </p>
        <div className="overture__name" data-overture-name="">
          <Wordmark />
        </div>
      </div>
    </div>
  );
}
