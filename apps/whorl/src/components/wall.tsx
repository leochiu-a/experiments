import { useEffect, useState } from "react";
import { Footer } from "@/components/footer";
import { GoButton, Img, Spiral, Title } from "@/components/ui";
import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { NIGHTS, NUMBERS, SEASONS } from "@/lib/copy";

const FRAMES = 36;

/** Time left until the last night of October, nine in the evening. The server leaves the places empty. */
function useCountdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const day = new Date(now.getFullYear(), 9, 31, 21);
      if (day < now) day.setFullYear(day.getFullYear() + 1);
      setLeft(Math.floor((day.getTime() - now.getTime()) / 1000));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return left;
}

function Countdown() {
  const left = useCountdown();
  const parts: [number, string, string][] = [
    [86400, "D", "days"],
    [3600, "H", "hours"],
    [60, "M", "minutes"],
    [1, "S", "seconds"],
  ];
  return (
    <p className="countdown" role="timer" aria-label="Time until the Egg Cup">
      {parts.map(([size, letter, name], i) => {
        const above = i ? parts[i - 1][0] : Infinity;
        const value = left === null ? "00" : String(Math.floor((left % above) / size)).padStart(2, "0");
        return (
          <span key={letter} aria-label={`${value} ${name}`}>
            {value}
            <i>{letter}</i>
          </span>
        );
      })}
    </p>
  );
}

/** Every night he won. The picture beside the table is of the row that is being looked at. */
function Won() {
  const [at, setAt] = useState(0);
  return (
    <section className="won" id="won" aria-labelledby="won-title">
      <header className="split">
        <h2 className="title" id="won-title" data-swell>
          <Title loud="Nights" soft="that went to plan" first="loud" />
        </h2>
        <p data-marker>
          Two metres each. The clock is Mrs Abbott’s, from the kitchen, and it is five minutes slow.
        </p>
      </header>
      <div className="won__body">
        <table>
          <thead>
            <tr>
              <th scope="col">Wall</th>
              <th scope="col">Night</th>
              <th scope="col">Weather</th>
              <th scope="col">Minutes</th>
            </tr>
          </thead>
          <tbody>
            {NIGHTS.map((night, i) => (
              <tr key={night.night} data-at={i === at || undefined} onPointerEnter={() => setAt(i)}>
                <th scope="row">{night.wall}</th>
                <td>{night.night}</td>
                <td>{night.weather}</td>
                <td>{night.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="won__picture" aria-hidden="true" style={{ "--at": at } as React.CSSProperties}>
          {NIGHTS.map((night, i) => (
            <Img key={night.night} name={night.img} alt="" data-at={i === at || undefined} />
          ))}
        </div>
      </div>
    </section>
  );
}

// The wall seen from above and a little to the side. The same line twice, once at the foot, with uprights between.
const POINTS: [number, number][] = [
  [60, 250],
  [200, 210],
  [262, 262],
  [420, 214],
  [470, 120],
  [560, 96],
  [612, 150],
  [540, 196],
  [640, 246],
  [790, 200],
  [850, 130],
  [960, 150],
];
const TALL = 64;
/** A smooth line through all points (Catmull-Rom, written as Béziers). */
const lane = (drop: number) => {
  const at = (i: number) => POINTS[Math.min(Math.max(i, 0), POINTS.length - 1)];
  return POINTS.slice(1).reduce(
    (path, [x, y], i) => {
      const [[ax, ay], [bx, by], [dx, dy]] = [at(i - 1), at(i), at(i + 2)];
      const first = [bx + (x - ax) / 6, by + (y - ay) / 6 + drop];
      const second = [x - (dx - bx) / 6, y - (dy - by) / 6 + drop];
      return `${path}C${[...first, ...second, x, y + drop].map(Math.round).join(" ")}`;
    },
    `M${POINTS[0][0]} ${POINTS[0][1] + drop}`,
  );
};
type Place = { at: number; name: string; anchor: "start" | "middle" | "end"; below?: true };
const PLACES: Place[] = [
  { at: 0, name: "Start, by the bins", anchor: "start" },
  { at: 3, name: "Ivy", anchor: "end" },
  { at: 5, name: "In sight of the robin", anchor: "middle" },
  { at: 8, name: "Loose brick", anchor: "middle", below: true },
  { at: 11, name: "Lettuce", anchor: "end" },
];

const Course = () => (
  <section className="course" data-course aria-labelledby="course-title">
    <header className="split">
      <h2 className="title" id="course-title" data-swell>
        <Title loud="Kettle Street" soft="by night" first="loud" />
      </h2>
      <p data-marker>Forty-one bricks, one drainpipe. Rain runs left to right, and so should you.</p>
    </header>
    <svg
      viewBox="0 10 1020 370"
      role="img"
      aria-label="The course: start by the bins, ivy, in sight of the robin, a loose brick, lettuce"
    >
      {[8, 16, 24, 32, 40, 48, 56].map((drop) => (
        <path key={drop} className="course__side" d={lane(drop)} />
      ))}
      <path className="course__foot" data-lane d={lane(TALL)} pathLength={1000} />
      {POINTS.map(([x, y]) => (
        <path key={x} className="course__post" d={`M${x} ${y}v${TALL}`} />
      ))}
      <path className="course__top" data-lane d={lane(0)} pathLength={1000} />
      {PLACES.map(({ at, name, anchor, below }) => {
        const [x, y] = POINTS[at];
        return (
          <g key={name}>
            <path className="course__pin" d={below ? `M${x} ${y + TALL + 8}v26` : `M${x} ${y - 8}v-44`} />
            <text x={x} y={below ? y + TALL + 60 : y - 62} textAnchor={anchor}>
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  </section>
);

export function Wall() {
  const page = usePage();
  return (
    <main ref={page} className="wall" data-ground="ink">
      <section className="top" aria-label="On the wall">
        <h1 className="top__title">
          <em>On the</em> <span>wall</span>
        </h1>
        <div className="top__otis">
          <Img
            name="on"
            alt="Otis from the side in helmet and goggles"
            width={1300}
            height={1300}
            loading="eager"
            data-first=""
          />
        </div>
        <dl className="top__facts">
          <div>
            <dt>Weight</dt>
            <dd>19 g, dry</dd>
          </div>
          <div>
            <dt>Hatched</dt>
            <dd>Under a slab</dd>
          </div>
          <div>
            <dt>Coach</dt>
            <dd>The rain</dd>
          </div>
        </dl>
        <p className="top__text" data-marker>
          He raced for the first time by accident, in 2021, being on the wall already when somebody shouted
          go. <em>He finished on the Thursday.</em>
        </p>
      </section>

      <section className="round" aria-label="How he does it">
        <p className="huge" data-marker>
          Keep <em>low</em>, keep <em>damp</em>,
        </p>
        <canvas
          className="round__turn"
          width={640}
          height={640}
          data-turn={FRAMES}
          data-src={href("/img/turn/00.webp")}
          style={{ backgroundImage: `url(${href("/img/turn/00.webp")})` }}
          aria-hidden="true"
        />
        <p className="huge" data-marker>
          and do not look <em>down</em>.
        </p>
      </section>

      <section className="length" aria-label="Two metres">
        <p className="length__figure">
          2<span>.00</span>
        </p>
        <p className="length__unit" data-swell>
          metres, <em>all of them uphill</em>
        </p>
      </section>

      <section className="numbers" aria-labelledby="numbers-title">
        <h2 className="title" id="numbers-title" data-swell>
          <Title loud="So far" soft="since 2021" first="loud" />
        </h2>
        <ul>
          {NUMBERS.map(({ value, label }) => (
            <li key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </li>
          ))}
        </ul>
        <table>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Finish</th>
              <th scope="col">Nights out</th>
            </tr>
          </thead>
          <tbody>
            {SEASONS.map(([year, place, nights]) => (
              <tr key={year}>
                <th scope="row">{year}</th>
                <td>{place}</td>
                <td>{nights}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Won />
      <Course />

      <section className="nights" id="nights" aria-labelledby="nights-title">
        <Spiral className="mark" />
        <h2 className="eyebrow" id="nights-title">
          The Egg Cup begins in
        </h2>
        <Countdown />
        <GoButton link={{ label: "Choose him a coat", to: "/", hash: "coats" }} />
      </section>
      <Footer />
    </main>
  );
}
