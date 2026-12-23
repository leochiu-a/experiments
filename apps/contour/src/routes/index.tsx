import { ConditionLoop } from "@/components/ConditionLoop";
import { CoverMap } from "@/components/CoverMap";
import { Profile } from "@/components/Profile";
import { RidgeScene } from "@/components/RidgeScene";
import { Shell } from "@/components/Shell";
import { km, metres, PEAKS, RIDGE_ROUTE, TRAILS, elevation } from "@/lib/terrain";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

const MASTHEAD = "Contour";

const TRAIL_NOTES: Record<string, string> = {
  ridge: "From the Lowe valley over two huts to the summit cairn. Exposed above Grat Hut; start before dawn.",
  tarn: "A loop around Tarnkopf's shoulder past three tarns. The kindest day in the range.",
  kessel: "Crest walking from the Kessel saddle eastward. Short scrambles, long views.",
};

const CONDITIONS = [
  {
    kind: "wind",
    title: "Wind",
    text: "Westerlies cross the Ostgrat shoulder at 30–50 km/h most afternoons.",
  },
  {
    kind: "snowline",
    title: "Snowline",
    text: "The line moves daily between 1 600 and 2 300 m through the shoulder season.",
  },
  {
    kind: "cloud",
    title: "Cloud shadow",
    text: "Cumulus builds over Kessel Horn by noon; its shadow is a fair clock.",
  },
] as const;

function Home() {
  const top = RIDGE_ROUTE.heights[0];
  const summit = RIDGE_ROUTE.heights[RIDGE_ROUTE.heights.length - 1];
  const summary = `${km(RIDGE_ROUTE.length)} · ${metres(top)} → ${metres(summit)}`;

  return (
    <>
      {/* In the page's route, not the root: its effects then run once the page they change has hydrated. */}
      <Shell />
      <main>
        <section id="cover" className="cover">
          <h1 className="masthead" aria-label={MASTHEAD}>
            {[...MASTHEAD].map((letter, i) => (
              <span
                key={i}
                className="masthead-letter"
                style={{ "--i": i } as React.CSSProperties}
                aria-hidden="true"
              >
                {letter}
              </span>
            ))}
          </h1>
          <p className="cover-line">
            <span>An atlas of the Varden Range</span>
            <span>1:25 000 · Winter edition</span>
          </p>
          <figure className="cover-figure">
            <CoverMap />
            <figcaption>
              Sheet 1. The range from the Lowe valley to Ostgrat. Contours every 100 m, index contours every
              500 m.
            </figcaption>
          </figure>
        </section>

        <section id="range" className="section range">
          <div className="range-text">
            <h2>The range</h2>
            <p>
              The Varden is a short, steep range: twenty-four kilometres of granite between the Lowe valley
              and the Ostgrat shoulder. Its contours crowd together on the north faces and loosen into meadow
              on the south, which is where every trail in this atlas begins.
            </p>
            <p>
              The maps here are drawn from a single survey of the range. Every sheet, profile and relief model
              reads the same heights, so a line on one page is the same line on the next.
            </p>
          </div>
          <dl className="range-figures">
            <div>
              <dt>Highest point</dt>
              <dd>{metres(elevation(PEAKS[0].at))}</dd>
              <dd className="range-figure-note">{PEAKS[0].name}</dd>
            </div>
            <div>
              <dt>Marked trails</dt>
              <dd>{km(TRAILS.reduce((sum, trail) => sum + trail.length, 0))}</dd>
              <dd className="range-figure-note">{TRAILS.length} routes</dd>
            </div>
            <div>
              <dt>Huts</dt>
              <dd>2</dd>
              <dd className="range-figure-note">Lowe and Grat, staffed June–September</dd>
            </div>
          </dl>
        </section>

        <section id="ridge" className="ridge" aria-labelledby="ridge-title">
          <div className="section ridge-intro">
            <h2 id="ridge-title">The Ridge Route</h2>
            <p>
              {km(RIDGE_ROUTE.length)} from the trailhead at {metres(top)} to the summit of Mt. Varden at{" "}
              {metres(summit)}, with {metres(RIDGE_ROUTE.ascent)} of climbing. Scroll to walk it.
            </p>
          </div>
          <RidgeScene summary={summary} />
        </section>

        <section id="trails" className="section trails">
          <h2>Trails</h2>
          <ul className="trail-list">
            {TRAILS.map((trail) => (
              <li key={trail.slug} className="trail-card">
                <h3>{trail.name}</h3>
                <p className="trail-stats">
                  <span>{km(trail.length)}</span>
                  <span>↑ {metres(trail.ascent)}</span>
                  <span>top {metres(Math.max(...trail.heights))}</span>
                </p>
                <Profile slug={trail.slug} />
                <p className="trail-note">{TRAIL_NOTES[trail.slug]}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="conditions" className="section conditions">
          <h2>Conditions</h2>
          <ul className="condition-list">
            {CONDITIONS.map((item) => (
              <li key={item.kind} className="condition">
                <ConditionLoop kind={item.kind} label={`${item.title} over the range`} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <footer className="section colophon">
          <p>
            Contour is a fictional atlas. The Varden Range, its trails and huts are drawn from a seeded height
            field; no route here exists.
          </p>
          <p className="colophon-small">Set in Fraunces, Source Serif 4 and IBM Plex Mono.</p>
        </footer>
      </main>
    </>
  );
}
