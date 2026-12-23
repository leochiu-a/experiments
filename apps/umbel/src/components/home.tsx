import { type CSSProperties, Fragment } from "react";
import { href } from "@/lib/base-path";
import { pieceImage } from "@/lib/media";
import { NOTES } from "@/lib/notes";
import { COLLECTIONS, type CollectionId, PIECES, pieceOf } from "@/lib/pieces";
import { Dots, Glyph, Icon, Pair, Photo, Tag } from "./ui";

export function Opening() {
  return (
    <section className="open">
      <div className="open__stage">
        <div className="open__tunnel" data-tunnel="" />
        <h1 className="t2" data-opening="">
          Furniture for the small, made for the garden.
        </h1>
      </div>
    </section>
  );
}

const SCENES: Record<CollectionId, string> = {
  border:
    "A small bus shelter and a street lamp among tall flowers at dusk, with a snail waiting beside them",
  compost: "A beetle hotel and a slatted bin among dead leaves and mushrooms",
  pond: "A red deck chair on a small jetty between lily pads",
  lawn: "A ladybird on a bench in tall grass",
  signs: "A roofed map board and a finger post on moss",
};

export function Collections() {
  return (
    <section className="coll" data-collections="" data-tone="light" aria-label="The collections">
      <div className="coll__stage">
        {COLLECTIONS.map(({ id }, i) => (
          <article className="coll__one" key={id} style={{ zIndex: i }}>
            <div className="coll__shot" data-shot="">
              <Photo name={id} alt={SCENES[id]} sizes={[2400, 1500]} />
            </div>
          </article>
        ))}
        {COLLECTIONS.map(({ id, name, line, booklet }, i) => (
          <div className="coll__words" data-words="" key={id} style={{ "--n": i } as CSSProperties}>
            <span className="coll__number" data-number="">
              0{i + 1}
            </span>
            <span className="coll__tag" data-tag="">
              <Tag of={id} />
            </span>
            <div className="coll__say">
              <h2 className="t4" data-line="">
                {line}
              </h2>
              <span className="coll__button" data-button="">
                <Pair to={`/products/#${id}`} icon={<Glyph of={id} />}>
                  See {name.toLowerCase()} products
                </Pair>
              </span>
            </div>
            {booklet ? (
              <a className="booklet" data-booklet="" href={href(`/products/#${id}`)}>
                <span className="t9">{name} booklet</span>
                <small>
                  Leaf through <Icon of="right" />
                </small>
                <span className="booklet__cover" data-of={id} aria-hidden="true">
                  <b>Umbel</b>
                  <Glyph of={id} />
                </span>
              </a>
            ) : null}
          </div>
        ))}
        <div className="coll__rule" aria-hidden="true">
          <i data-progress="" />
        </div>
        <p className="coll__label">Made to be stood on</p>
        <p className="coll__scroll" aria-hidden="true">
          Scroll to explore <Icon of="down" />
        </p>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section className="about" id="about" data-tone="dark">
      <div className="about__main">
        <i className="rule" data-reveal="rule" data-group="about" />
        <p className="t9 about__est" data-reveal="text">
          Umbel
          <br />
          Est. after
          <br />
          the thaw
        </p>
        <div className="about__text">
          <div className="shot about__shot" data-reveal="shot">
            <Photo
              name="bench"
              alt="A drill in a wooden slat, with curls of wood round it"
              sizes={[728, 1008]}
            />
          </div>
          <p className="t3" data-reveal="text">
            We build for visitors who weigh less than a stamp. They sit down hard, they arrive wet, and they
            never write to complain. So we watch. A bench that stays empty goes back to the workshop, and what
            is still in use after a winter goes into the catalogue.
          </p>
        </div>
      </div>
      <div className="about__news" id="journal" data-above="90">
        <i className="rule" data-reveal="rule" data-group="about" />
        <p className="small">
          From the journal <Icon of="down" />
        </p>
        <div className="about__cards">
          {NOTES.map((note) => (
            <a
              className="note"
              key={note.slug}
              href={href(`/journal/${note.slug}/`)}
              data-reveal="box"
              data-group="notes"
            >
              <span className="note__shot">
                <Photo name={note.picture} alt={note.alt} sizes={[900, 1100]} />
              </span>
              <span className="t9">{note.title}</span>
              <span className="note__foot">
                <time>{note.date}</time>
                <Icon of="right" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Additions() {
  return (
    <section className="adds" data-tone="dark">
      <p className="small adds__label">
        New this season <Icon of="down" />
      </p>
      {["longlegs-bench", "dusk-clock"].map((slug) => {
        const piece = pieceOf(slug);
        return piece ? (
          <a className="add" key={slug} href={href(`/products/${slug}/`)}>
            <Tag of={piece.collection} />
            <h2 className="t9">{piece.name}</h2>
            <img
              src={pieceImage(slug, true)}
              alt={`${piece.name}, alone on a plain ground`}
              width={1300}
              height={1300}
              loading="lazy"
              data-reveal="box"
            />
            <span className="add__paint">
              <em>Paint</em>
              <Dots show={4} />
            </span>
            <span className="add__go">
              Explore <Icon of="right" />
            </span>
          </a>
        ) : null;
      })}
    </section>
  );
}

/** Where the picture stands in each row: after the name, before it, at the end, at the front. */
const ORDER: ("glyph" | "name" | "shot" | "count")[][] = [
  ["glyph", "name", "shot", "count"],
  ["glyph", "shot", "name", "count"],
  ["glyph", "name", "count", "shot"],
  ["shot", "glyph", "name", "count"],
  ["glyph", "name", "shot", "count"],
];

export function Overview() {
  return (
    <section className="over" data-tone="dark">
      <div className="shade" data-leaves="branches" aria-hidden="true" />
      <p className="small">The collections</p>
      <ul>
        {COLLECTIONS.map(({ id, name, count }, i) => {
          const parts = {
            glyph: <Glyph of={id} />,
            name: <span>{name}</span>,
            count: <span className="over__count">({String(count).padStart(2, "0")})</span>,
            shot: (
              <span className="over__shot" data-of={id}>
                {PIECES.filter((p) => p.collection === id)
                  .toReversed()
                  .map(({ slug }, n) => (
                    <img
                      key={slug}
                      src={pieceImage(slug)}
                      alt=""
                      width={640}
                      height={640}
                      data-slide=""
                      hidden={n > 0}
                    />
                  ))}
              </span>
            ),
          };
          return (
            <li key={id} data-reveal="box">
              <a className="t2" href={href(`/products/#${id}`)} data-row="">
                {ORDER[i].map((part) => (
                  <Fragment key={part}>{parts[part]}</Fragment>
                ))}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Care() {
  return (
    <section className="care" id="care" data-tone="fluor">
      <div className="care__sheet" data-sheet="" />
      <div className="care__who">
        <div className="shot care__face" data-reveal="shot">
          <Photo name="portrait" alt="A snail in the grass, looking to the left" sizes={[720, 720]} />
        </div>
        <p data-reveal="text">
          <span className="t9">H. Aspersa</span>
          <br />
          <span className="care__role">Managing snail</span>
        </p>
      </div>
      <div className="care__what" data-reveal="text">
        <p>
          Umbel uses what falls off a tree or is left over at the end of a fence. Oak and larch come to us as
          offcuts, paint comes by the thimble, and steel is bent cold so that nobody has to light a fire in
          dry grass.
        </p>
        <p>
          A piece is finished when it can be left out. We put it in the bed it was made for, go away for a
          year, and only then write down what it is called.
        </p>
      </div>
      <blockquote className="care__quote">
        <p className="t2" data-reveal="text">
          “If you make a thing slowly enough, somebody will be sitting on it before you are done”
        </p>
        <a className="care__more" href={href(`/journal/${NOTES[0].slug}/`)}>
          What a sign owes a snail <Icon of="right" />
        </a>
      </blockquote>
      <figure className="care__view">
        <div className="shot" data-reveal="shot">
          <Photo
            name="leader"
            alt="A slanted map table on a mossy shore, with a snail on its way to it"
            sizes={[1328, 1386]}
          />
        </div>
        <figcaption>
          North shore,
          <br />
          the pond
        </figcaption>
      </figure>
    </section>
  );
}

const STEPS = [
  [
    "draw",
    "We draw",
    "Every piece starts as a line drawing at full size, so a sheet of paper is always enough",
    "A drawing of a bench beside a pile of round arrow signs",
  ],
  [
    "build",
    "We build",
    "One bit, one jig and a steady hand, with the wood cut along the grain so it can bend",
    "A drill bit standing in a heap of wood curls",
  ],
  [
    "fit",
    "We set down",
    "Placed by hand, levelled on pebbles, and tried by whoever happens to walk past",
    "A blue bench on pebbles, inspected by a ladybird",
  ],
];

export function Steps() {
  return (
    <section className="steps" data-tone="dark">
      {STEPS.map(([name, title, text, alt]) => (
        <div key={name}>
          <div className="shot" data-reveal="shot" data-group="steps">
            <Photo name={name} alt={alt} sizes={[1320, 752]} />
          </div>
          <h3 className="t9">{title}</h3>
          <p className="t9">{text}</p>
        </div>
      ))}
    </section>
  );
}

export function Closing() {
  return (
    <section className="last" data-tone="dark">
      <div className="shade" data-leaves="fronds" aria-hidden="true" />
      <h2 className="t2" data-reveal="text">
        Made to be sat on, and left out in the rain.
      </h2>
      <div className="last__side">
        <p className="t9">Letters come once a year, on a leaf, when the wind is right.</p>
        <a className="last__pill" href={href("/products/")}>
          All {PIECES.length} pieces <Icon of="right" />
        </a>
        <p className="last__note">
          The original has a newsletter form here. Umbel has no post, so nothing is asked.
        </p>
      </div>
    </section>
  );
}
