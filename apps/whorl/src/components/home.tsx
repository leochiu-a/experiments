import { useState } from "react";
import { Footer, Friends } from "@/components/footer";
import { Go, GoButton, Img, Said, Spiral, Title, Trail } from "@/components/ui";
import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { COATS, CREED, FAN, MESSAGE, QUOTES, SHOTS, SIDES } from "@/lib/copy";

const img = (name: string) => href(`/img/${name}.webp`);

const SIGN =
  "M14 214C70 226 96 150 82 112C70 78 34 92 42 132C54 190 150 196 178 122C192 84 168 48 144 62C116 78 140 158 204 168C268 178 306 112 292 72C280 40 244 50 250 84C258 128 330 146 372 112C404 84 392 40 362 42C338 44 338 74 358 76C372 77 376 62 366 58";
const LOOP =
  "M10 150C90 190 190 160 210 90C222 44 176 20 154 52C124 98 200 176 300 150C380 128 400 60 366 40C336 24 312 60 340 92C380 136 480 130 560 60";

const vars = (at: [number, number, number]) =>
  ({ "--x": at[0], "--y": at[1], "--w": at[2] }) as React.CSSProperties;

function Hero() {
  const [dressed, setDressed] = useState(false);
  return (
    <section className="hero" data-hero aria-label="Otis Whorl">
      <i className="hero__dusk" data-ground="moss" />
      <div className="hero__stage">
        <div className="message" aria-hidden="true">
          {(["soft", "loud"] as const).map((voice) => (
            <div key={voice} className={`message__${voice}`} data-rail>
              <div>
                {[0, 1, 2, 3].map((i) => (
                  <span key={i}>{MESSAGE[voice]}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="sr-only">
          {MESSAGE.soft}. {MESSAGE.loud}.
        </p>
        <div className="card" data-card data-ghost={img("hero-ghost")} data-dressed={dressed}>
          <picture>
            <source media="(max-width: 700px)" srcSet={img("hero-bare-small")} />
            <img
              data-bare
              data-first
              src={img("hero-bare")}
              width={1700}
              height={1700}
              fetchPriority="high"
              alt="Otis, a garden snail with amber eyes and a striped scarf, looking straight at you"
            />
          </picture>
          <picture>
            <source media="(max-width: 700px)" srcSet={img("hero-race-small")} />
            <img data-kit data-first src={img("hero-race")} width={1700} height={1700} alt="" />
          </picture>
          <div className="card__shade" data-shade />
          <Trail className="card__sign" path={SIGN} box="0 0 410 240" data-sign="" />
        </div>
        <div className="hero__ui" data-hero-ui>
          <h1 className="hero__name">
            <em>Otis</em> <span>Whorl</span>
          </h1>
          <Spiral className="mark" />
          <div className="ticket">
            <p>Next night</p>
            <Spiral className="mark" />
            <p>
              Kettle Street
              <br />2 metres
            </p>
          </div>
          <button type="button" className="btn hero__kit" onClick={() => setDressed(!dressed)}>
            {dressed ? "Take the kit off" : "Put the kit on"}
          </button>
        </div>
      </div>
    </section>
  );
}

const Creed = () => (
  <section className="creed" data-ground="moss">
    <Spiral className="mark" />
    <p className="huge" data-marker>
      <Said words={CREED} />
    </p>
  </section>
);

const Across = () => (
  <section className="across" data-across data-ground="moss" aria-label="Pictures of the season">
    <div className="across__screen">
      <div className="across__row" data-row>
        {SHOTS.map((shot) => (
          <figure key={shot.img} style={vars(shot.at)}>
            <figcaption data-marker>{shot.caption}</figcaption>
            <div className={shot.duo ? "duo" : undefined}>
              <Img name={shot.img} alt={shot.alt} width={shot.size[0]} height={shot.size[1]} />
            </div>
          </figure>
        ))}
        {QUOTES.map((quote) => (
          <blockquote key={quote.at[0]} style={vars(quote.at)}>
            <p data-marker>
              <Said words={quote.words} />
            </p>
          </blockquote>
        ))}
      </div>
    </div>
  </section>
);

const Sides = () => (
  <div className="sides">
    <section className="sides__screen" data-sides data-ground="paper" aria-label="Two halves of a life">
      <div className="sides__on" data-side>
        <Img
          name="on"
          alt="Otis from the side in helmet and goggles, facing right"
          width={1300}
          height={1300}
        />
      </div>
      <Go link={{ label: "On the wall", to: "/wall/" }} className="side side--on">
        <Trail path={LOOP} box="0 0 570 200" width={13} data-lay="" />
        <h2 className="huge">
          <Title {...SIDES.on} />
        </h2>
        <p>{SIDES.on.text}</p>
        <span className="btn btn--icon" aria-hidden="true">
          →
        </span>
      </Go>
      <Go link={{ label: "Off the wall", to: "/", hash: "patio" }} className="side side--off">
        <Trail path={LOOP} box="0 0 570 200" width={13} data-lay="" />
        <h2 className="huge">
          <Title {...SIDES.off} />
        </h2>
        <p>{SIDES.off.text}</p>
        <span className="btn btn--icon" aria-hidden="true">
          ↓
        </span>
      </Go>
      <div className="sides__off" data-side>
        <Img name="off" alt="Otis from the side without his kit, facing left" width={1300} height={1300} />
      </div>
    </section>
    <div className="wide" data-tone="ink">
      <picture>
        <source media="(max-width: 700px)" srcSet={img("wide-small")} />
        <img
          data-drift="-7"
          src={img("wide")}
          width={2200}
          height={1500}
          loading="lazy"
          alt="Otis at night in his workshop, between shelves of painted shells"
        />
      </picture>
    </div>
  </div>
);

function Coat({ coat }: { coat: (typeof COATS)[number] }) {
  const [worn, setWorn] = useState(false);
  return (
    <li>
      <button
        type="button"
        className="coat"
        aria-pressed={worn}
        aria-label={`${coat.name}: ${coat.alt}. See it worn`}
        onClick={() => setWorn(!worn)}
      >
        <svg viewBox="0 0 340 340" aria-hidden="true">
          <path d="M9 1H331a8 8 0 0 1 8 8V301a8 8 0 0 1-8 8H219c-8 0-12 3-17 9l-11 13c-4 6-8 8-15 8H9a8 8 0 0 1-8-8V9a8 8 0 0 1 8-8Z" />
        </svg>
        <Img className="coat__shell" name={`shell-${coat.img}`} alt="" width={560} height={560} />
        <span className="coat__worn">
          <Img name={`worn-${coat.img}`} alt="" width={720} height={720} />
        </span>
        <span className="coat__label">
          {coat.label} <b>{coat.year}</b>
        </span>
      </button>
    </li>
  );
}

const Coats = () => (
  <section className="coats" id="coats" data-tone="ink" aria-labelledby="coats-title">
    <header className="split">
      <h2 className="title" id="coats-title" data-swell>
        <Title loud="Twelve" soft="coats" first="loud" />
      </h2>
      <p data-marker>
        Paint adds four grams, which costs him about a minute. He says nobody ever pointed at a brown one.
      </p>
    </header>
    <ul className="coats__grid">
      {COATS.map((coat) => (
        <Coat key={coat.img} coat={coat} />
      ))}
    </ul>
    <div className="coats__end">
      <Spiral className="mark" />
      <p className="soft" data-marker>
        Seven of these have been first to the lettuce.
      </p>
      <GoButton link={{ label: "See which", to: "/wall/", hash: "won" }} />
    </div>
    <div className="coats__curve" data-curve />
  </section>
);

const Cup = () => (
  <section className="cup" data-ground="paper" aria-labelledby="cup-title">
    <div className="cup__text">
      <p className="eyebrow">31 October, after dark</p>
      <h2 className="huge" id="cup-title" data-swell>
        <Title loud="The Egg" soft="Cup" first="loud" />
      </h2>
      <p data-marker>
        One final a year, on the last wet night of October. The winner may drink from it. Most fall in, and
        are given a minute.
      </p>
      <GoButton link={{ label: "How long until then", to: "/wall/", hash: "nights" }} />
    </div>
    <div className="cup__pictures">
      <div className="cup__main">
        <Img
          name="cup"
          alt="Otis from behind at sunset, his painted shell beside a golden egg cup"
          width={1100}
          height={1450}
        />
      </div>
      <div className="cup__gold" data-drift="28">
        <Img name="worn-brass" alt="Otis wearing the brass shell he won it in" width={720} height={720} />
      </div>
      <div className="cup__pass" data-drift="-40">
        <span>Admit one</span>
        <strong>Chair</strong>
        <em>Bring a coat</em>
      </div>
      <Img name="shell-brass" alt="" className="cup__shell" data-drift="55" width={560} height={560} />
    </div>
  </section>
);

const Lodgers = () => (
  <section className="lodgers" aria-labelledby="lodgers-title">
    <Trail className="lodgers__trail" path={LOOP} box="0 0 570 200" width={15} data-lay="" />
    <header className="split">
      <h2 className="title" id="lodgers-title" data-swell>
        <Title loud="Friends" soft="& lodgers" first="loud" />
      </h2>
      <p data-marker>
        They lend him bricks, shade and the outside leaves. He puts their names on the wall, very slowly.
      </p>
    </header>
    <Friends />
  </section>
);

const Patio = () => (
  <section className="patio" id="patio" aria-labelledby="patio-title">
    <Spiral className="mark" />
    <h2 className="title" id="patio-title" data-swell>
      <Title loud="Meanwhile," soft="on the patio" first="loud" />
    </h2>
    <ul className="fan" data-fan>
      {FAN.map((card) => (
        <li key={card.img}>
          <Img name={card.img} alt={card.alt} />
        </li>
      ))}
    </ul>
    <p className="soft" data-marker>
      He does not post. He leaves a trail; follow that.
    </p>
  </section>
);

export function Home() {
  const page = usePage();
  return (
    <main ref={page} className="home">
      <div data-ground="paper">
        <Hero />
      </div>
      <Creed />
      <Across />
      <Sides />
      <Coats />
      <Cup />
      <Lodgers />
      <Patio />
      <Footer />
    </main>
  );
}
