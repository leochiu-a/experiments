import { href } from "@/lib/base-path";
import { BOARD } from "@/lib/board";
import { FEATS } from "@/lib/book";
import { setMotion } from "@/lib/motion";
import { NOTES, PLACES } from "@/lib/places";
import { onMap } from "./map";
import { Keys } from "./menu";
import { HowMade } from "./shared";

/** Everything the island holds, as a page: for reduced motion, for no WebGL, and for whoever would rather read. */
export function Paper() {
  return (
    <main className="paper">
      <header>
        <h1>Float</h1>
        <p className="lead">An island, a milk van, and nobody up yet. This is the round on paper.</p>
        <p className="drive">
          <button type="button" className="go" onClick={() => setMotion(true)}>
            Drive it instead
          </button>
          <span>The drive is a moving 3D scene with sound.</span>
        </p>
      </header>

      <section aria-labelledby="p-map">
        <h2 id="p-map">The island</h2>
        <div className="chart">
          <img
            src={href("/map.webp")}
            alt="The island from above: a loop of road in the north, sandy lanes and gardens in the south, sea all round."
            width={1000}
            height={1000}
          />
          {PLACES.map((place, n) => (
            <span key={place.id} className="pin" style={onMap(...place.at)} aria-hidden="true">
              <span>{n + 1}</span>
            </span>
          ))}
        </div>
        <ol className="places">
          {PLACES.map((place) => (
            <li key={place.id}>
              <b>{place.name}</b>
              {place.line}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="p-board">
        <h2 id="p-board">On the noticeboard</h2>
        <ul className="notices">
          {BOARD.map(({ slug, title, text }) => (
            <li key={slug}>
              <a href={`/${slug}/`}>
                <img src={href(`/board/${slug}.webp`)} alt="" loading="lazy" width={960} height={600} />
                <b>{title}</b>
              </a>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="p-notes">
        <h2 id="p-notes">Notes for the milk</h2>
        <ul className="slips">
          {NOTES.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="p-do" className="two">
        <div>
          <h2 id="p-do">What there is to do</h2>
          <ul className="plain-list">
            {FEATS.map((feat) => (
              <li key={feat.id}>
                <b>{feat.title}</b> {feat.text}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Driving</h2>
          <Keys />
        </div>
      </section>

      <section aria-labelledby="p-made">
        <h2 id="p-made">How it is made</h2>
        <HowMade />
      </section>
    </main>
  );
}
