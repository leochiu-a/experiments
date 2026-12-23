import { useId } from "react";
import { CircleLink, Picture, Spray } from "@/components/ui";
import { Mark } from "@/components/marks";
import { href } from "@/lib/base-path";

// Days on the wing from the house, along the way south and the way north.
const STOPS = [
  { x: 40, y: 118, name: "Java", time: "24 days" },
  { x: 236, y: 60, name: "Borneo", time: "17 days" },
  { x: 398, y: 88, name: "Palawan", time: "12 days" },
  { x: 610, y: 62, name: "", time: "" },
  { x: 800, y: 84, name: "Luzon", time: "5 days" },
  { x: 968, y: 48, name: "Ishigaki", time: "1 day" },
  { x: 1140, y: 92, name: "Kyushu", time: "6 days" },
];

function Route() {
  const id = useId();
  return (
    <svg className="route" viewBox="0 0 1200 200" role="img" aria-labelledby={id}>
      <title id={id}>
        The way here: Java 24 days, Borneo 17, Palawan 12, Luzon 5, the house, Ishigaki 1, Kyushu 6
      </title>
      <path
        data-route=""
        className="route__line"
        d="M40 152C110 146 190 128 226 112C252 100 196 96 236 92C300 86 372 132 398 122C424 112 352 108 398 104C470 98 560 142 606 128C640 118 560 116 612 108C690 96 730 124 800 128C880 134 866 180 912 176C940 174 930 104 968 94C1020 82 1080 120 1160 134"
      />
      {STOPS.map(({ x, y, name, time }) =>
        name ? (
          <g key={name} transform={`translate(${x} ${y})`} data-stop="">
            <text className="route__name" y="-24">
              {name}
            </text>
            <text className="route__time" y="-8">
              {time}
            </text>
            <circle cy="10" r="2.6" />
          </g>
        ) : (
          <g key="house" transform={`translate(${x} ${y})`} data-stop="">
            <foreignObject x="-22" y="-44" width="44" height="44">
              <Mark />
            </foreignObject>
            <circle cy="14" r="2.6" />
          </g>
        ),
      )}
    </svg>
  );
}

/** Three screens side by side that pass from right to left while the page goes down. */
export function Track() {
  return (
    <section className="track light" data-scene="track" data-zone="light">
      <div className="track__screen">
        <div className="track__row" data-track="">
          <div className="panel idea" data-idea="">
            <div className="idea__body" data-idea-body="">
              <h2 className="l1 motto" data-part="text">
                The idea
              </h2>
              <p className="h4 idea__lead" data-part="text">
                Eave is a stone house by the sea with twenty-five homes under its roof, each about the size of
                a soup bowl
              </p>
              <div className="idea__foot">
                <p className="p1" data-part="text">
                  The people who look after it live downstairs. They sweep twice a day in season, walk with
                  one hand over the coffee, and stopped asking why some time ago.
                </p>
                <div className="stamp" data-part="box">
                  <Mark />
                </div>
              </div>
            </div>
            <Spray n={1} place="idea" drift="down" />
          </div>
          <div className="panel shore">
            <p className="c1 shore__cap" data-reveal="head">
              East
            </p>
            <h2 className="h1 shore__title">
              {["The", "quiet", "side"].map((line) => (
                <span key={line} data-shift="">
                  <span data-reveal="head">{line}</span>
                </span>
              ))}
            </h2>
            <div className="shore__picture" data-reveal="slide">
              <Picture
                name="terrace"
                sizes="(min-width: 992px) 38vw, 70vw"
                alt="A terrace set for breakfast under a pergola of bougainvillea, the sea behind it"
              />
            </div>
            <div className="shore__text">
              <h3 className="h5" data-reveal="text">
                Between the mountain and the mud
              </h3>
              <p className="p1" data-reveal="text">
                The mountains keep the winter wind off. The current keeps the evenings warm, and warm evenings
                are full of midges. A place chosen the way swallows choose: by flying past it twice, slowly,
                and then coming in.
              </p>
            </div>
            <div className="shore__go" data-reveal="box">
              <CircleLink to="/nests/" text={"See the\nfree nests"} />
            </div>
            <Spray n={3} place="shore" />
          </div>
          <div className="panel way">
            <h2 className="h3 way__title">
              <span data-reveal="head">The beam you left</span>
              <span className="a2" data-reveal="script">
                yours
              </span>
              <span data-reveal="head">this spring</span>
            </h2>
            <div className="way__route" tabIndex={-1} data-pan="">
              <Route />
            </div>
            <div className="way__spray">
              <Spray n={3} place="way" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const CLOUDS = [1, 2, 3];

export function Aerial() {
  return (
    <section className="aerial" data-scene="aerial" data-zone="picture">
      <div className="aerial__haze" />
      {CLOUDS.map((n) => (
        <div className="clouds" key={n} data-cloud={n} aria-hidden="true">
          <div className="clouds__track">
            {[0, 1, 2, 3].map((i) => (
              <img
                key={i}
                src={href(`/media/cloud-${n}.webp`)}
                width={2400}
                height={840}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
        </div>
      ))}
      <div className="aerial__view" data-pan="">
        <div className="aerial__zoom" data-aerial="">
          <Picture
            name="coast"
            sizes="(min-width: 992px) 115vw, 200vw"
            alt="A bay from the air: green mountains, a small white town along the beach and a few boats"
          />
          <div className="shade shade--foot" />
        </div>
      </div>
      <div className="aerial__text on-picture">
        <div className="wide-only">
          <i className="line-v" data-reveal="line" />
          <h2 className="l1" data-reveal="text">
            The bay, seen from about where you would see it
          </h2>
          <p className="p1" data-reveal="text">
            East coast
          </p>
          <p className="p1" data-reveal="text">
            Taiwan, more or less
          </p>
        </div>
        <p className="l1 small-only">‹ Drag to look along the coast ›</p>
      </div>
      <div className="aerial__edge sky" />
    </section>
  );
}
