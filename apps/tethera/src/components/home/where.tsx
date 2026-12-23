import { PINS, PLACES } from "@/lib/lodge";
import { Button, Circle, Mark, Pager, Picture } from "../ui";

const TRACKS = [
  "M0 88C70 60 90 120 150 96s80-70 170-52 90 66 190 40 120-60 298-46",
  "M0 260c80-20 120 34 210 10s110-90 190-74 130 80 220 58 100-48 188-40",
  "M0 450c60-40 130-20 180-60s70-110 150-110 110 100 190 90 160-90 288-70",
  "M0 640c90 10 120-70 220-60s120 90 230 70 160-120 358-96",
  "M0 830c120-60 190 20 290-20s150-110 250-90 130 70 268 40",
  "M0 990c140-10 170-80 300-70s200 60 300 30 110-50 208-40",
  "M250 0c-30 120 50 180 20 300s-120 160-90 300 120 180 90 450",
  "M520 0c40 100-40 200 10 320s110 170 70 330-60 240-10 400",
  "M690 0c-20 160 70 230 40 380s-90 220-60 380 60 160 50 290",
];

/** Where the lodge lies: a map of paths, and how long each of them takes a sheep. */
export function Where() {
  return (
    <section className="where dark" id="where" data-zone="dark" aria-labelledby="where-title">
      <h2 className="where__title h1" id="where-title">
        <span>
          <span data-reveal="head">Where</span>
        </span>
        <span>
          <small className="s4" data-reveal="box">
            the
          </small>{" "}
          <span data-reveal="head">wall ends</span>
        </span>
        <span>
          <span data-reveal="head">for tonight</span>
        </span>
      </h2>
      <div className="where__map" data-map="">
        <svg viewBox="0 0 808 1050" fill="none" stroke="currentColor" aria-hidden="true" data-map-tracks="">
          {TRACKS.map((d, i) => (
            <path key={d} d={d} opacity={i % 3 ? 0.22 : 0.4} />
          ))}
          <path
            d="M210 1050C260 900 380 860 372 700s-70-150-20-290 210-160 230-410"
            strokeWidth="7"
            opacity=".12"
          />
        </svg>
        <span className="where__here" style={{ left: "33%", top: "46%" }}>
          <Mark />
        </span>
        {PINS.map(({ name, note, x, y, side }) => (
          <p key={name} className={`pin pin--${side}`} style={{ left: `${x}%`, top: `${y}%` }} data-pin="">
            <i />
            <span>
              {name}
              {note && <small>{note}</small>}
            </span>
          </p>
        ))}
      </div>
      <div className="where__text">
        <p className="s4" data-reveal="text">
          The lodge stands on the far side of the wall that people send us over, a little higher than the last
          thing they remember.
        </p>
        <div data-reveal="box">
          <Button open="letter">Count me in</Button>
        </div>
      </div>
      <div className="where__near" data-slider="wide" data-every="6">
        <div className="where__card light">
          <p className="s1">Close by</p>
          <svg
            className="where__clock"
            viewBox="0 0 360 360"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <circle cx="180" cy="180" r="179" opacity=".2" />
            <circle cx="180" cy="180" r="179" pathLength="1" strokeDasharray="1" data-slide-clock="" />
          </svg>
          <ul className="stack where__stack" data-stack="">
            {PLACES.map(({ minutes, by, to }) => (
              <li key={to}>
                <p className="where__minutes" data-part="head">
                  <span className="h1">{minutes}</span> <span className="h5">min.</span>
                </p>
                <p className="s4" data-part="text">
                  {by} {to}
                </p>
              </li>
            ))}
          </ul>
          <Pager count={PLACES.length} name="Places close by" />
        </div>
        <ul className="stack where__pictures wide-only" data-stack="" aria-hidden="true">
          {PLACES.map(({ picture }) => (
            <li key={picture} data-part="slide">
              <Picture name={picture} sizes="25vw" />
            </li>
          ))}
        </ul>
      </div>
      <div className="where__address">
        <p className="s1 faint" data-reveal="box">
          How to find it
        </p>
        <p className="s1" data-reveal="box">
          Over the wall,
          <br />
          up the hill, left at the stone
          <br />
          that was not there yesterday
        </p>
        <Circle>Count yourself in</Circle>
      </div>
    </section>
  );
}
