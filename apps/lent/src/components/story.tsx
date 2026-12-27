import { useState } from "react";
import { usePage } from "@/engine/use-page";
import {
  AFTER_LEDGER,
  CHAIRS,
  CORKSCREW,
  DEALERS,
  END,
  LEDGER,
  LIFE,
  LOANS,
  OPEN,
  OPENING,
  REST,
} from "@/lib/copy";
import { THINGS } from "@/lib/register";
import { Barrow } from "./barrow";
import { Header, Opening, Picture, RecordCard } from "./chrome";
import { Crowd } from "./crowd";
import { img, Painting, Scene } from "./scene";
import { Cue, Words } from "./words";

export function Story() {
  const [record, show] = useState<number | null>(null);
  const page = usePage(show);
  return (
    <>
      <Header />
      <Opening />
      <div className="crowd-canvas" data-crowd="" aria-hidden="true" />
      <main ref={page} id="top">
        <section className="hero" data-scene="hero" data-ground="white">
          <div data-clear="">
            <p className="kicker">{OPENING.kicker}</p>
            <h1 className="title">{OPENING.title}</h1>
            <a className="pill" href="#casserole">
              <span aria-hidden="true">↓</span> Scroll down
            </a>
          </div>
          <Strip show={show} />
        </section>

        <Scene name="pot" id="casserole" windows={19.6}>
          <h2 className="unseen">The Blue Casserole</h2>
          <figure className="framed" data-clear="">
            <Painting
              name="pot"
              alt="A still life: a big blue casserole with its lid askew, three lemons, a curl of peel and a candle on a dark table"
            />
            <figcaption>
              <button type="button" onClick={() => show(0)}>
                The Blue Casserole, 1961
              </button>
            </figcaption>
          </figure>
          <div className="under">
            {LIFE.map(({ text }, i) => (
              <Cue key={text} from={i ? i * 1.04 - 0.28 : -0.6} to={i * 1.04 + 0.56}>
                <Words text={text} />
              </Cue>
            ))}
          </div>
          <div className="years" data-years="" data-clear="" aria-hidden="true">
            <i />
            <b>1961</b>
          </div>
          <div className="over">
            <Cue from={10.7} to={12.9}>
              {LEDGER.first}
            </Cue>
            <Cue from={13.2} to={14.7}>
              {LEDGER.second}
            </Cue>
            {AFTER_LEDGER.map((text, i) => (
              <Cue key={text} from={15 + i * 0.9} to={15.65 + i * 0.9}>
                {text}
              </Cue>
            ))}
          </div>
          <div className="ledger" data-ledger="">
            <div>
              <img
                src={img("ledger")}
                srcSet={`${img("ledger-small")} 1300w, ${img("ledger")} 2600w`}
                sizes="(max-width: 999px) 260vw, 110vw"
                width="2600"
                height="1960"
                alt={LEDGER.row}
                loading="lazy"
              />
              <span />
            </div>
          </div>
        </Scene>

        <section className="chapter" id="street" data-scene="street" data-ground="white">
          <h2 data-clear="">
            <span>
              <em>the</em> Rest
            </span>
            <span>
              <em>of the</em> Street
            </span>
          </h2>
        </section>

        <Scene name="rest" windows={3.4}>
          <div className="middle">
            <Cue from={-0.35} to={0.9}>
              {REST[0]}
            </Cue>
            <Cue from={1.2} to={2.5}>
              {REST[1]}
            </Cue>
          </div>
        </Scene>

        <Scene name="corkscrew" windows={4.8} ground="#c9e0de">
          <div className="middle">
            <Cue from={-0.3} to={1.1}>
              <Words text={CORKSCREW.text[0]} />
            </Cue>
          </div>
          <Hands from={CORKSCREW.from} to={CORKSCREW.to}>
            <img
              src={img("corkscrew")}
              width="900"
              height="873"
              alt="A corkscrew with a wooden handle"
              loading="lazy"
            />
          </Hands>
        </Scene>

        <Scene name="chairs" windows={6} ground="#d9d3c9">
          <div className="middle">
            {CHAIRS.text.map((text, i) => (
              <Cue key={text} from={-0.3 + i * 1.5} to={1 + i * 1.5}>
                {text}
              </Cue>
            ))}
          </div>
          <Hands from={CHAIRS.from} to={CHAIRS.to}>
            <img
              src={img("chair-a")}
              width="720"
              height="960"
              alt="A deck chair with blue stripes"
              loading="lazy"
            />
            <img
              src={img("chair-b")}
              width="900"
              height="937"
              alt="A deck chair with red and yellow stripes"
              loading="lazy"
            />
          </Hands>
        </Scene>

        <Scene name="dealers" windows={5.6}>
          <div className="middle">
            <Cue from={-0.35} to={0.8}>
              {DEALERS.text}
            </Cue>
          </div>
          <div className="doors" data-doors="">
            <figure>
              <img
                src={img("door14")}
                width="900"
                height="1219"
                alt="A green front door, number 14, with a sun hat on its handle and a watering can by the step"
                loading="lazy"
              />
              <figcaption>Odile Marrack, No. 14</figcaption>
            </figure>
            <figure>
              <img
                src={img("door16")}
                width="900"
                height="1219"
                alt="A red front door, number 16, with an open umbrella and a pair of green boots beside it"
                loading="lazy"
              />
              <figcaption>Percy Marrack, No. 16</figcaption>
            </figure>
          </div>
          <div className="sides" data-sides="" aria-hidden="true">
            {["hat", "umbrella2", "clock2", "chess"].map((name) => (
              <img key={name} src={img(`side-${name}`)} alt="" width="512" height="480" loading="lazy" />
            ))}
          </div>
          <Cue from={3.1} to={4.62} className="pair">
            <Words text={DEALERS.pair} />
          </Cue>
        </Scene>

        <Barrow show={show} />
        <Crowd />

        <Scene name="open" windows={2.2}>
          <div className="middle">
            <Cue from={-0.35} to={0.95}>
              {OPEN}
            </Cue>
          </div>
        </Scene>

        <End />
      </main>
      <RecordCard index={record} show={show} />
    </>
  );
}

/** A giant name over the pictures gets small while the one beneath grows: the thing has changed hands. */
const Hands = ({ from, to, children }: { from: string; to: string; children: React.ReactNode }) => (
  <div className="hands" data-hands="">
    <p>{from}</p>
    <div>{children}</div>
    <p>
      <span className="unseen">lent to </span>
      {to}
    </p>
  </div>
);

/** With motion off, or without WebGL, a shelf of things stands in for the ones that drift past. */
const Strip = ({ show }: { show: (index: number) => void }) => (
  <ul className="strip">
    {[1, 4, 11, 7, 24, 27, 43, 17].map((index) => (
      <li key={index}>
        <button type="button" aria-label={THINGS[index].title} onClick={() => show(index)}>
          <Picture index={index} />
        </button>
      </li>
    ))}
  </ul>
);

const End = () => (
  <footer className="end" id="rules" data-scene="end" data-ground="white">
    <div className="end__head">
      <p className="kicker">{END.kicker}</p>
      <h2 className="title">
        {END.before}{" "}
        <span className="turning" data-turning="">
          {END.words.map((word, i) => (
            <em key={word} aria-hidden={i > 0 || undefined}>
              {word}
            </em>
          ))}
        </span>{" "}
        {END.after}
      </h2>
    </div>
    <div className="end__body">
      <div>
        <h3>Rules of the register</h3>
        <ol>
          {END.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
      </div>
      <div>
        <h3>What is true here</h3>
        <p>
          Nothing. The street, the people, the {LOANS.toLocaleString("en")} loans and everything lent in them
          are invented, and the pictures were modelled for this page.
        </p>
        <h3>After</h3>
        <p>
          This page is a study of{" "}
          <a href="https://www.getty.edu/tracingart/" target="_blank" rel="noreferrer">
            Tracing Art
          </a>
          , made by Resn with the Getty, which follows real pictures through real sales. None of its pictures,
          words or records are used here.
        </p>
      </div>
    </div>
    <a className="end__mark" href="#top" aria-label="Lent, back to the beginning">
      Lent
    </a>
  </footer>
);
