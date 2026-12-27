import { type CSSProperties, Fragment } from "react";
import { Cover, Figure, Thing } from "@/components/figure";
import { Footer } from "@/components/footer";
import { Go, GoButton, QuoteButton } from "@/components/ui";
import { usePage } from "@/engine/use-page";
import type { FigureName } from "@/figures/index.ts";
import type { ThingName } from "@/figures/things.ts";
import { CARDS, CARRIED, type Card, COUNTED, NOTES } from "@/lib/copy";

export function Home() {
  const page = usePage();
  return (
    <main ref={page} className="home">
      <div className="start">
        <section className="hero" data-hero>
          <div className="hero__title" data-hero-title>
            <h1>
              We walk
              <br />
              it over
            </h1>
            <p>Removals, entirely on foot</p>
          </div>
          <Cloud className="hero__cloud" />
        </section>
        <div className="crew">
          <Figure
            name="crew"
            label="A goose, a hare and a bear carry a blue sofa over their heads. A black cat is asleep on it."
          />
        </div>
        <div className="sheet" data-sheet>
          <div className="intro">
            <p>
              Lug moves households without a van. Fourteen animals in good shoes pick up what you own, walk it
              to where you are going, and put it down the same way up. It takes longer. You arrive with your
              things instead of waiting for them.
            </p>
            <QuoteButton>What have you got?</QuoteButton>
          </div>
          <Road />
        </div>
      </div>
      <Arrived />
      <Evening />
      <Counted />
      <Notebook />
      <Footer />
    </main>
  );
}

const Cloud = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 200 80" aria-hidden="true">
    <path d="M10 70C0 48 22 40 34 46C36 22 66 14 78 32C92 4 134 8 136 38C154 28 176 40 172 56C188 54 196 62 192 72C130 62 70 62 10 70Z" />
  </svg>
);

// Where each thing lies on the wide road, in the units of its drawing (1440 across). On a narrow window they
// follow one another as they are written (styles/home.css).
type Place = readonly [x: number, y: number, w: number];
const place = ([x, y, w]: Place) => ({ "--x": x, "--y": y, "--w": w }) as CSSProperties;

const Actor = ({ name, at, label }: { name: FigureName; at: Place; label: string }) => (
  <div className={`actor actor--${name}`} style={place(at)}>
    <div data-pop>
      <Figure name={name} label={label} />
    </div>
  </div>
);
const Prop = ({ name, at, drift }: { name: ThingName; at: Place; drift: number }) => (
  <div className="prop" style={place(at)}>
    <div data-drift={drift}>
      <div data-pop>
        <Thing name={name} />
      </div>
    </div>
  </div>
);
const Note = ({ card: { id, title, text, link, colour }, at }: { card: Card; at: Place }) => (
  <article className="note" id={id} style={place(at)}>
    <h2>{title}</h2>
    <p>{text}</p>
    <GoButton link={link} colour={colour} />
  </article>
);

function Road() {
  return (
    <section className="road" id="road" aria-label="How a move goes" data-stage>
      <svg className="road__lane road__lane--wide" viewBox="0 0 1440 4500" data-road aria-hidden="true">
        <Shade id="shade-wide" x={1235} y={1990} r={360} />
        <path
          data-lane
          stroke="url(#shade-wide)"
          strokeWidth="390"
          d="M1010 -230C700 -160 300 20 290 440C280 760 600 840 860 1080C1120 1320 1290 1500 1270 1900C1250 2260 960 2440 620 2420C320 2400 130 2220 190 1980"
        />
        <path
          data-lane
          strokeWidth="390"
          d="M190 1980C250 1740 560 1650 830 1740C1120 1840 1330 2120 1310 2560C1290 2960 1060 3000 820 3240C560 3500 480 3700 500 4700"
        />
      </svg>
      <svg
        className="road__lane road__lane--narrow"
        viewBox="0 0 390 4400"
        preserveAspectRatio="xMidYMin slice"
        data-road
        aria-hidden="true"
      >
        <Shade id="shade-narrow" x={330} y={2060} r={210} />
        <path
          data-lane
          stroke="url(#shade-narrow)"
          strokeWidth="240"
          d="M230 -160C90 -60 20 160 90 380C170 620 360 760 320 1100C290 1360 60 1420 60 1640"
        />
        <path
          data-lane
          strokeWidth="240"
          d="M60 1640C60 1860 330 1900 330 2160C330 2500 40 2560 60 2900C80 3240 330 3300 300 3700C280 4000 200 4100 200 4600"
        />
      </svg>

      <Prop name="clock" at={[250, -60, 130]} drift={0.6} />
      <Prop name="sheet" at={[560, 330, 110]} drift={-0.8} />
      <Prop name="streamer" at={[640, 560, 90]} drift={1} />
      <Prop name="keys" at={[520, 830, 110]} drift={-0.6} />
      <Prop name="peanut" at={[1290, 1290, 70]} drift={1} />
      <Prop name="crate" at={[690, 1010, 130]} drift={0.7} />
      <Prop name="kettle" at={[720, 1660, 120]} drift={-0.8} />
      <Prop name="streamer" at={[860, 1900, 80]} drift={1} />
      <Prop name="plant" at={[1060, 2300, 140]} drift={0.7} />
      <Prop name="book" at={[640, 2760, 130]} drift={-0.7} />
      <Prop name="peanut" at={[860, 2690, 60]} drift={1} />
      <Prop name="fish" at={[690, 3600, 120]} drift={0.6} />
      <Prop name="globe" at={[180, 3720, 130]} drift={-0.6} />

      <Actor
        name="climber"
        at={[20, 260, 470]}
        label="A goat climbs the edge of the road with a standard lamp over her shoulder."
      />
      <Note card={CARDS.stairs} at={[819, 400, 512]} />
      <Actor name="lost" at={[790, 900, 590]} label="A frog holds a map upside down and shrugs." />
      <Note card={CARDS.map} at={[109, 1080, 512]} />
      <Actor name="horns" at={[30, 1610, 540]} label="Two geese in trousers blow long red horns." />
      <Actor
        name="warden"
        at={[980, 1440, 430]}
        label="A badger in a cap and a bright vest directs the traffic with a sign."
      />
      <Note card={CARDS.thumbs} at={[500, 2140, 512]} />
      <Actor name="popper" at={[60, 2180, 420]} label="A brown bear pops bubble wrap with both thumbs." />
      <Actor name="packer" at={[960, 2530, 440]} label="A mole in glasses wraps a large cup in paper." />
      <Note card={CARDS.last} at={[819, 3190, 512]} />
      <Actor name="runner" at={[60, 2880, 620]} label="A blue hare runs by with a suitcase flying behind." />
      <Hills />
    </section>
  );
}

const Shade = ({ id, x, y, r }: { id: string; x: number; y: number; r: number }) => (
  <defs>
    <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
      <stop offset=".45" stopColor="#d97706" data-shade />
      <stop offset="1" stopColor="#ffb22e" />
    </radialGradient>
  </defs>
);

const Hills = () => (
  <div className="hills">
    <svg
      className="hills__row hills__row--far"
      viewBox="0 0 1440 300"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 300V120C60 80 120 90 170 120C220 60 330 50 390 110C450 80 520 90 560 130C640 70 740 70 800 120C860 80 960 70 1010 120C1070 60 1190 60 1240 110C1300 80 1390 80 1440 110V300Z" />
    </svg>
    <Actor name="plates" at={[70, 0, 330]} label="A pink goose balances a tower of plates." />
    <Actor name="piano" at={[540, 0, 350]} label="A red bear rides a unicycle with a piano over his head." />
    <Actor name="house" at={[960, 0, 440]} label="A tortoise carries his house, with the chimney lit." />
    <svg
      className="hills__row hills__row--near"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 201V80C50 40 110 40 160 80C220 30 300 40 350 80C410 40 500 40 540 80C610 30 700 40 750 84C800 50 880 40 930 80C990 30 1090 30 1140 80C1200 40 1270 40 1320 80C1360 50 1410 50 1440 70V201Z" />
    </svg>
  </div>
);

const Arrived = () => (
  <section className="arrived">
    <h2>
      That’s us
      <br />
      at the gate
    </h2>
    <p>
      Put the kettle on. It is the third box from the front, and somebody will know which way up it goes. By
      the time it boils there will be a chair to sit on.
    </p>
    <QuoteButton>What have you got?</QuoteButton>
    <ul>
      <li>
        <Thing name="keys" />
        No engine to warm up
      </li>
      <li>
        <Thing name="clock" />
        Same faces all day
      </li>
      <li>
        <Thing name="plant" />
        Plants ride in front
      </li>
    </ul>
  </section>
);

/** Two bears at home. The tape comes in from the left, passes behind them, loops round in front, goes behind them
    again and out on the right, with the words where it lies open. */
const Evening = () => (
  <section className="evening" aria-label="It is only a house once somebody sits down.">
    <svg viewBox="0 0 1440 900" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <Figure name="parlour" />
      <path className="tape" d="M-40 560C120 540 270 470 420 400C620 310 900 270 1060 420" />
      <path className="tape" d="M460 640C660 560 860 470 1060 540C1200 590 1300 590 1480 570" />
      <Figure name="evening" />
      <path
        className="tape"
        d="M1059 419C1200 560 1140 760 760 810C420 855 200 790 230 720C260 670 360 680 461 640"
      />
      <path id="tape-in" d="M10 566C140 540 290 476 430 408" fill="none" />
      <path id="tape-out" d="M1092 566C1200 598 1300 600 1440 586" fill="none" />
      <path id="tape-front" d="M320 778C410 826 560 834 760 810C930 790 1060 700 1100 590" fill="none" />
      <text className="tape__narrow">
        <textPath href="#tape-front">Only a house once somebody sits down</textPath>
      </text>
      <text className="tape__wide">
        <textPath href="#tape-in">Only a house once</textPath>
      </text>
      <text className="tape__wide">
        <textPath href="#tape-out">somebody sits down</textPath>
      </text>
    </svg>
  </section>
);

const Counted = () => (
  <section className="counted" id="counted">
    <div className="counted__head">
      <h2>
        We counted <br />
        this <span className="wave">twice</span>
      </h2>
      <p>
        The frog counted first. Then we asked the mole, who took her glasses off, cleaned them, and got
        something quite different. These are the mole’s.
      </p>
    </div>
    <ul className="counted__cards">
      {COUNTED.map(({ figure, text, thing, card }, i) => (
        <li key={figure} style={{ "--i": i } as CSSProperties}>
          <div className="count" data-tilt style={{ background: card }}>
            <Thing name={thing} />
            <p className="count__figure">{figure}</p>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

const Notebook = () => (
  <section className="shelf">
    <div className="notebook" id="notebook">
      <h2 className="sr-only">Notebook</h2>
      <ul>
        {NOTES.map(({ title, tags, cover, to }) => (
          <li key={title} data-rise>
            <Go link={to}>
              <Cover name={cover} />
              <h3>{title}</h3>
            </Go>
            <p className="tags">
              {tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </div>
    <div className="carried" id="carried">
      <h2>
        Things that have
        <br />
        been round with us
      </h2>
      {CARRIED.map((row, i) => (
        <div className="rail" key={i} data-rail>
          <div className="rail__belt">
            {[0, 1, 2, 3].map((copy) => (
              <Fragment key={copy}>
                <ul aria-hidden={copy > 0}>
                  {row.map(({ label, thing }) => (
                    <li key={label}>
                      <Thing name={thing} />
                      {label}
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);
