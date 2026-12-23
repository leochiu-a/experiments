import { useId } from "react";
import { CircleLink, Divider, Pager, Picture, Stamp, Zone } from "@/components/ui";
import { Icon, Quote } from "@/components/marks";

const PINS = [
  {
    x: 28.6,
    y: 78.4,
    title: "Built to be stood on",
    text: "Rough lime over stone. Mud holds to it, claws hold to it, and it looks better each year for both.",
  },
  {
    x: 51.6,
    y: 72.6,
    title: "The bell tower",
    text: "There was never a bell. There is a north window without glass, and two nests that have it to themselves.",
  },
  {
    x: 80,
    y: 77.5,
    title: "Ninety centimetres",
    text: "How far the roof runs past the wall. Rain falls on the lavender, not on the family.",
  },
];

/** The house by day and by night, under its name. The page stays here while the picture moves. */
export function Hero() {
  return (
    <section className="hero" id="top" data-scene="hero">
      <div className="hero__stage" data-hero="day">
        <div className="hero__text on-picture" data-hero-text="">
          <div className="hero__title">
            <h1 className="h1" data-reveal="head">
              Under
              <br />
              the eaves
            </h1>
            <p className="a2" data-reveal="script">
              April
            </p>
          </div>
          <div className="hero__row h5">
            <p data-reveal="head">A roof</p>
            <div className="hero__switch l2" role="group" aria-label="The house" data-reveal="box">
              <button type="button" data-time="day" aria-pressed="true">
                by day
              </button>
              <i />
              <button type="button" data-time="night" aria-pressed="false">
                by night
              </button>
            </div>
            <p data-reveal="head">to return to</p>
          </div>
        </div>
        <div className="hero__view" data-hero-view="">
          <div className="hero__zoom" data-hero-zoom="">
            <Picture
              name="hero"
              eager
              alt="A long pool in front of a pale stone house with arches, bougainvillea and palms under a deep blue sky"
            />
            <Picture name="hero-night" className="hero__night" />
            <div className="shade shade--top" />
            <div className="shade shade--foot" />
            <div className="hero__pins on-picture wide-only">
              {PINS.map((pin, i) => (
                <button
                  key={pin.title}
                  type="button"
                  className="pin"
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  data-pin={i}
                  aria-label={pin.title}
                  aria-describedby={`tip-${i}`}
                >
                  <span className="pin__dot">
                    <Icon name="plus" />
                  </span>
                  <i />
                  <i />
                </button>
              ))}
            </div>
          </div>
          <div className="hero__go on-picture" data-reveal="box">
            <CircleLink to="/nests/" text={"See the\nfree nests"} />
          </div>
        </div>
      </div>
      <div className="tips" aria-live="off">
        {PINS.map((pin, i) => (
          <div className="tip" key={pin.title} id={`tip-${i}`} role="tooltip" data-tip={i}>
            <p className="h5">{pin.title}</p>
            <p className="p1">{pin.text}</p>
          </div>
        ))}
      </div>
      <div className="zones zones--stage">
        <Zone tone="picture" className="grow" />
        <Zone tone="light" className="zone--arch" />
      </div>
    </section>
  );
}

function Arc({
  className,
  view,
  r,
  y,
  size,
  text,
}: {
  className: string;
  view: number;
  r: number;
  y: number;
  size: number;
  text: string;
}) {
  const id = useId();
  return (
    <svg className={className} viewBox={`0 0 ${view} ${view / 2}`} aria-hidden="true">
      <path id={id} fill="none" d={`M${view / 2 - r} ${y} A${r} ${r} 0 0 1 ${view / 2 + r} ${y}`} />
      <text fontSize={size} textAnchor="middle" data-arc-text="">
        <textPath href={`#${id}`} startOffset="50%">
          {text}
        </textPath>
      </text>
    </svg>
  );
}

const REASONS = [
  {
    title: "The same beam",
    picture: "rafter",
    text: "A swallow that nested well comes back to the same beam the next spring, after nearly four thousand kilometres of sea and rice. So we have never moved a beam, painted one, or let anybody else have it.",
  },
  {
    title: "Mud next door",
    picture: "mud",
    text: "A nest is about a thousand mouthfuls of mud. Ours is forty wingbeats away, behind the garden wall, and in a dry week somebody goes out with a watering can and a serious face.",
  },
  {
    title: "Open windows",
    picture: "wire",
    text: "From March until the last chick has left, the top pane of every window stays open. The people downstairs wear jumpers. Nobody has complained in a language we speak.",
  },
] as const;

export function Reasons() {
  return (
    <>
      <section className="arch arch--sky sky" data-scene="reasons">
        <h2 className="sr-only">Three reasons to fly back</h2>
        <Arc
          className="arch__text wide-only"
          view={1600}
          r={664}
          y={800}
          size={92}
          text="Three reasons to fly back"
        />
        <Arc
          className="arch__text small-only"
          view={416}
          r={158}
          y={210}
          size={41}
          text="Three reasons to fly back"
        />
        <div className="arch__foot">
          <div className="sides">
            <p className="l1" data-reveal="text">
              East coast
            </p>
            <Stamp />
            <p className="l1" data-reveal="text">
              Taiwan
            </p>
          </div>
          <Divider />
          <p className="l1 motto" data-reveal="text">
            A house for swallows, shared with a few people
          </p>
        </div>
      </section>
      <section className="reasons sky" data-snap="" data-zone="light">
        <div
          className="reasons__slider"
          data-slider=""
          aria-roledescription="carousel"
          aria-label="Three reasons"
        >
          <ul className="slides">
            {REASONS.map((reason) => (
              <li className="slide reason" data-slide="item" key={reason.title}>
                <h3 className="h1 reason__title" data-reveal="head">
                  {reason.title}
                </h3>
                <div className="reason__picture" data-reveal="slide">
                  <Picture name={reason.picture} sizes="(min-width: 992px) 28vw, 90vw" />
                </div>
                <div className="reason__text">
                  <p className="p1" data-reveal="text">
                    {reason.text}
                  </p>
                  <p className="l1" data-reveal="text">
                    Made for a family of six
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Pager count={REASONS.length} label="Reasons" />
        </div>
      </section>
    </>
  );
}

/** A picture whose sky is the page: the render has no background, so the section's colour is it. */
export function WirePicture() {
  return (
    <section className="talk sky" data-scene="talk">
      <blockquote className="talk__quote on-picture wide-only">
        <Quote />
        <p className="h5 indent" data-reveal="text">
          There are no corridors here. There is a wire, and in the evening everybody sits on it and nobody has
          to say very much
        </p>
        <footer className="l1">
          <p data-reveal="text">The people downstairs</p>
          <p className="regular" data-reveal="text">
            Eave
          </p>
        </footer>
      </blockquote>
      <div className="talk__view">
        <Picture
          name="side"
          alt="The long side of the house, two storeys of arches under hanging flowers, beside the pool"
        />
        <div className="shade shade--foot wide-only" />
      </div>
      <div className="zones">
        <div className="zones__row grow">
          <Zone tone="picture" className="grow" />
          <Zone tone="light" className="grow" />
        </div>
        <Zone tone="picture" className="zone--short" />
      </div>
    </section>
  );
}
