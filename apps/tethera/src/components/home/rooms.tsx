import { FIGURES, ROOMS, SEASONS } from "@/lib/lodge";
import { Button, Icon, Label, Needles, Pager, Picture, Rule, Scene } from "../ui";

export function Rooms() {
  return (
    <section className="rooms light" id="rooms" data-zone="light" aria-labelledby="rooms-title">
      <Rule className="rooms__rule" />
      <div className="rooms__lead">
        <Label as="h2">Rooms</Label>
        <p className="h5" id="rooms-title" data-lead="">
          Rooms for one, for two and for a whole pen. Larch, stone and heather, a window on the hill, and a
          door that has never been locked because nobody could remember which way round it went.
        </p>
        <p className="s3" data-reveal="text">
          They are named in the shepherds&apos; way. There is no Tethera: that is the house.
        </p>
      </div>
      <div className="rooms__tabs" data-tabs="">
        <p className="s1">Kinds</p>
        <div role="tablist" aria-label="Kinds of room" className="s3">
          {ROOMS.map(({ id, name }, i) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-controls={`room-${id}`}
              aria-selected={i === 0}
              tabIndex={i ? -1 : 0}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="rooms__panels">
        {ROOMS.map(({ id, name, size, note, tags, text, pictures }, i) => (
          <div
            key={id}
            role="tabpanel"
            id={`room-${id}`}
            aria-labelledby={`tab-${id}`}
            className="room"
            hidden={i > 0}
          >
            <div className="room__info" data-room-info="">
              <p className="room__size">
                <span className="h5">from</span> <span className="h2">{size} paces</span>
              </p>
              <p className="s3">{note}</p>
              <ul className="room__tags s1">
                {tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <p className="s1 room__text">{text}</p>
              <div className="room__go">
                <Button open="letter">Ask for this one</Button>
                <button className="watch s1" type="button" data-open="dream">
                  <span className="round">
                    <Icon name="play" />
                  </span>
                  See what
                  <br />
                  they dream
                </button>
              </div>
            </div>
            <div className="room__view" data-slider="" data-room-view="">
              <ul className="stack" data-stack="">
                {pictures.map((picture, k) => (
                  <li key={picture} data-part="slide">
                    <Picture
                      name={picture}
                      sizes="(min-width: 992px) 40vw, 94vw"
                      alt={k ? `A corner of ${name}` : `The room ${name}`}
                    />
                  </li>
                ))}
              </ul>
              <Pager count={pictures.length} name={`Pictures of ${name}`} />
            </div>
          </div>
        ))}
      </div>
      <div className="rooms__edge">
        <Needles tone="plum" seed={4} low={0.34} count={90} />
      </div>
    </section>
  );
}

const Belt = () => (
  <span className="belt__part h5" aria-hidden="true">
    {Array.from({ length: 4 }, (_, i) => (
      <span key={i}>
        Figures of the night <i>✦</i>{" "}
      </span>
    ))}
  </span>
);

export function Figures() {
  return (
    <section className="figures dark" id="figures" data-zone="dark" aria-labelledby="figures-title">
      <h2 className="sr-only" id="figures-title">
        Figures of the night
      </h2>
      <div className="belt" data-belt="">
        <div>
          <Belt />
          <Belt />
        </div>
      </div>
      <Scene name="ricks" className="figures__ricks" label="Two hayricks" />
      <div className="figures__left">
        <p className="s1 faint" data-reveal="box">
          Since the first night
        </p>
        <p className="h3" data-reveal="head">
          No count lost
        </p>
      </div>
      <dl className="figures__data">
        {FIGURES.data.map(([name, value]) => (
          <div key={name} data-reveal="box">
            <dt className="s1 faint">{name}</dt>
            <dd className="s3">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="figures__guess">
        <h3 className="s3" data-reveal="box">
          What we expect
        </h3>
        <dl className="lines s1">
          {FIGURES.forecast.map(([name, value]) => (
            <div key={name} data-reveal="box">
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="figures__more">
        <h3 className="s3" data-reveal="box">
          And besides
        </h3>
        <ul className="lines s1">
          {FIGURES.more.map((line) => (
            <li key={line} data-reveal="box">
              {line}
            </li>
          ))}
        </ul>
        <div data-reveal="box">
          <Button open="letter">Count me in</Button>
        </div>
      </div>
    </section>
  );
}

/** Wool off, wool on: a knob on a dotted arc. Underneath it is an ordinary range input. */
export function Seasons() {
  return (
    <section className="seasons dark" data-zone="dark" data-seasons="summer" aria-label="Summer and winter">
      <Scene name="seasons" className="seasons__scene" />
      <Needles tone="plum" seed={12} className="edge" low={0.2} />
      <div className="seasons__switch">
        <p className="s1">Hold and pull</p>
        <svg viewBox="0 0 448 104" fill="none" stroke="currentColor" aria-hidden="true">
          <path
            d="M56 36Q224 104 392 36"
            strokeDasharray="1 7"
            strokeLinecap="round"
            strokeWidth="1.6"
            data-arc=""
          />
        </svg>
        <span className="seasons__end seasons__end--l">
          <Icon name="sun" />
        </span>
        <span className="seasons__end seasons__end--r">
          <Icon name="snow" />
        </span>
        <span className="seasons__knob" data-knob="">
          <Icon name="sun" />
          <Icon name="snow" />
        </span>
        <input type="range" min={0} max={100} defaultValue={0} aria-label="Season" aria-valuetext="Summer" />
      </div>
      <div className="seasons__text" aria-live="polite">
        {(["summer", "winter"] as const).map((season) => (
          <p key={season} className="h5" data-season={season} hidden={season === "winter"}>
            {SEASONS[season]}
          </p>
        ))}
        <Button open="letter">Count me in</Button>
      </div>
    </section>
  );
}
