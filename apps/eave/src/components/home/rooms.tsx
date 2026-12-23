import { Button, CircleLink, Divider, Pager, Picture, Spray, Stamp, Zone } from "@/components/ui";
import { Icon } from "@/components/marks";
import { NESTS, type NestType, TYPES } from "@/lib/nests";

const span = (values: number[]) => {
  const [low, high] = [Math.min(...values), Math.max(...values)];
  return low === high ? `${low}` : `${low} — ${high}`;
};

export function Kinds() {
  return (
    <section className="kinds sky" data-snap="" data-zone="light">
      <div
        className="kinds__slider"
        data-slider=""
        aria-roledescription="carousel"
        aria-label="Three kinds of nest"
      >
        <ul className="slides">
          {(Object.keys(TYPES) as NestType[]).map((type) => {
            const nests = NESTS.filter((nest) => nest.type === type);
            return (
              <li className="slide kind" data-slide="item" key={type}>
                <div className="kind__picture" data-reveal="slide">
                  <Picture name={type} sizes="(min-width: 992px) 28vw, 66vw" />
                </div>
                <dl className="kind__data">
                  <div>
                    <dt className="l1 regular" data-reveal="text">
                      Chicks
                    </dt>
                    <dd className="h5" data-reveal="text">
                      {span(nests.map((nest) => nest.chicks))}
                    </dd>
                  </div>
                  <div>
                    <dt className="l1 regular" data-reveal="text">
                      Across the rim
                    </dt>
                    <dd className="h5" data-reveal="text">
                      {span(nests.map((nest) => nest.width))} cm
                    </dd>
                  </div>
                </dl>
                <div className="kind__text">
                  <p className="p1" data-reveal="text">
                    {TYPES[type].short}
                  </p>
                  <div data-reveal="box">
                    <Button to={`/nests/?type=${type}`} text={`See ${TYPES[type].plural.toLowerCase()}`} />
                  </div>
                </div>
                <h2 className="h2 kind__title" data-reveal="head">
                  {TYPES[type].name}
                </h2>
              </li>
            );
          })}
        </ul>
        <Pager count={3} label="Kinds of nest" />
      </div>
    </section>
  );
}

export function Sizes() {
  return (
    <section className="sizes sky" data-zone="light">
      <Divider />
      <p className="l1 motto" data-reveal="text">
        A house for swallows, shared with a few people
      </p>
      <h2 className="h4 lead" data-reveal="text">
        Nests run from eleven to nineteen centimetres across, lined with feathers, horsehair and, in one case,
        half a sock.
      </h2>
      <Stamp />
      <Spray n={5} place="sizes" drift="down" />
    </section>
  );
}

const GALLERY = [
  { name: "living", alt: "A dining room with beams, straw lamps and a row of nests over four arches" },
  { name: "bedroom", alt: "A bedroom that opens to the terrace through three arches, nests above them" },
  { name: "court", alt: "A courtyard with a tree, a sofa and flowers down the white walls" },
  { name: "garden", alt: "Two chairs on the lawn in front of a wall of bougainvillea" },
] as const;

export function Inside() {
  return (
    <section className="arch inside light" data-scene="inside">
      <div className="inside__title">
        <h2 className="h1" data-reveal="head">
          Small
          <br />
          rooms
          <br />
          to
        </h2>
        <p className="a1" data-reveal="script">
          grow in
        </p>
      </div>
      <div className="inside__pair">
        <div className="inside__left" data-drift="down" data-wide-drift="">
          <div className="inside__panel">
            <div className="inside__garden" data-reveal="slide">
              <Picture name="garden" sizes="(min-width: 992px) 24vw, 60vw" alt={GALLERY[3].alt} />
            </div>
            <Spray n={7} place="inside" drift="up" />
          </div>
          <div className="inside__extras l1" data-reveal="box">
            On request:
            <br />• A saucer of mud in dry weeks
            <br />• A bell on the cat
            <br />• A lamp for late arrivals
          </div>
        </div>
        <div className="inside__right" data-drift="up" data-wide-drift="">
          <div className="inside__terrace" data-reveal="slide">
            <Picture
              name="ledge"
              sizes="(min-width: 992px) 38vw, 70vw"
              alt="A swallow in a nest on a stone shelf, framed by flowers"
            />
          </div>
          <h3 className="h5 indent" data-reveal="text">
            Everything a swallow needs fits in one hand. We got that right first, and put a house around it
            after
          </h3>
          <p className="p1" data-reveal="text">
            Lime plaster left rough so mud can hold. Beams turned to let the rain fall past. Windows that open
            at the top. And under every nest a small board, which is the kindest thing anyone ever did for a
            floor.
          </p>
          <div data-reveal="box">
            <CircleLink to="/nests/" text={"See the\nfree nests"} />
          </div>
        </div>
      </div>
      <div className="gallery" data-slider="" aria-roledescription="carousel" aria-label="Rooms of the house">
        <ul className="slides">
          {GALLERY.map((shot) => (
            <li className="slide" data-slide="item" key={shot.name}>
              <div className="gallery__picture" data-reveal="slide">
                <Picture name={shot.name} alt={shot.alt} sizes="(min-width: 992px) 78vw, 94vw" />
              </div>
            </li>
          ))}
        </ul>
        <Pager count={GALLERY.length} label="Rooms" />
      </div>
      <div className="zones zones--inside">
        <Zone tone="light" className="zone--first" />
        <div className="zones__row zone--panel">
          <Zone tone="dark" className="grow" />
          <Zone tone="light" className="grow" />
        </div>
        <Zone tone="light" className="grow" />
      </div>
    </section>
  );
}

/** Two windows in a wall slide level, become one and open into the picture behind them. */
export function Overhang() {
  return (
    <section className="overhang" data-scene="overhang">
      <div className="overhang__wall wide-only" data-wall="" aria-hidden="true">
        <div className="overhang__left" data-wall-left="" />
        <div className="overhang__right" data-wall-right="" />
        <Spray n={5} place="wall-left" />
        <Spray n={6} place="wall-right" />
      </div>
      <div className="overhang__view" data-overhang="">
        <div className="overhang__text on-picture">
          <h2 className="h1" data-fit="" data-overhang-title="">
            The overhang
          </h2>
          <div className="overhang__foot">
            <blockquote>
              <p className="h5 indent" data-reveal="text">
                The roof runs ninety centimetres past the wall. That is the whole idea; the rest of the house
                holds it up
              </p>
              <footer className="l1">
                <p data-reveal="text">The carpenter</p>
                <p className="regular" data-reveal="text">
                  Who also made the ladder
                </p>
              </footer>
            </blockquote>
            <div className="wide-only" data-reveal="box">
              <CircleLink call text={"Send word\nahead"} />
            </div>
          </div>
        </div>
        <div className="overhang__picture">
          <Picture
            name="up"
            alt="The house from below: arches, stone and flowering terraces stepping up against the sky"
          />
          <div className="shade shade--foot" />
        </div>
      </div>
      <div className="zones">
        <Zone tone="light" className="zone--wall wide-only" />
        <Zone tone="picture" className="grow" />
      </div>
    </section>
  );
}

const FACTS = [
  {
    title: "Builders",
    text: "The first pair came before the roof was finished. They used the mud from the next field and did not wait for a drawing. We have tried to work the same way since.",
  },
  {
    title: "Upkeep",
    text: "One ladder, one soft brush, and one rule: from March to August, nothing under the roof is touched. The gutters know.",
  },
  {
    title: "Papers",
    text: "None. Swallows sign nothing. Whoever is on the beam in April is who lives there.",
  },
  {
    title: "Is it real?",
    text: "No. Eave is an invented house, modelled and rendered for a study of motion. There is nothing here to rent, buy or visit, for people or for birds. The swallows under your own roof are real, and they would like the window open.",
  },
];

export function Facts() {
  return (
    <section className="facts light" data-zone="light">
      <p className="l1 motto" data-reveal="text">
        A house for swallows, shared with a few people
      </p>
      <Divider />
      <div className="facts__list">
        {FACTS.map((fact, i) => (
          <div className="fact" key={fact.title} data-fold="">
            <h2 className="h3">
              <button type="button" aria-expanded="false" aria-controls={`fact-${i}`}>
                <span data-reveal="head">{fact.title}</span>
                <span className="fact__plus" data-reveal="box">
                  <Icon name="plus" />
                </span>
              </button>
            </h2>
            <div className="fact__body" id={`fact-${i}`}>
              <p className="p1" data-part="text">
                {fact.text}
              </p>
              <i data-part="box" />
            </div>
          </div>
        ))}
      </div>
      <Spray n={2} place="facts" drift="down" />
      <Zone tone="picture" className="zone--spray zone--spray-tall" />
    </section>
  );
}
