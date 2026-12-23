import { Link } from "@tanstack/react-router";
import { href } from "@/lib/base-path";
import { KINDS } from "@/lib/projects";
import { SERVICES } from "@/lib/services";
import { Arrow, Button, Card } from "./ui";

/** What stays for the whole visit: the bar with its menu and letter, the film, the deck, the two canvases. */
export function Chrome() {
  return (
    <>
      <a className="skip mono" href="#main">
        Skip to the page
      </a>
      <canvas className="backstage" data-backstage="" aria-hidden="true" />
      <header className="bar" data-header="">
        <div className="bar__sheet" />
        <div className="bar__top">
          <button
            type="button"
            className="bar__press"
            data-menu-toggle=""
            aria-expanded="false"
            aria-controls="drawer"
            aria-label="Open the menu"
          />
          <Link to="/" className="bar__mark" aria-label="Flapjack, home">
            <canvas data-mark="" width={72} height={72} />
          </Link>
          <p className="bar__message mono" data-message="" aria-hidden="true" />
          <span className="burger" data-burger="" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="drawer" id="drawer" data-drawer="" inert>
          <nav data-nav="" aria-label="Pages">
            <Item to="/work/">Work</Item>
            <button type="button" className="item" data-fold="" aria-expanded="false" data-rise="">
              What we do
              <span className="item__dots" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
            </button>
            <div className="folded" data-folded="" inert>
              {SERVICES.map(({ slug, name }) => (
                <Link key={slug} to="/services/$slug/" params={{ slug }} className="item item--small">
                  {name}
                </Link>
              ))}
            </div>
            <button type="button" className="item" data-open="reel" data-rise="">
              This is us
              <Arrow />
            </button>
            <button type="button" className="item" data-write="" data-rise="">
              Contact
              <Arrow />
            </button>
            <div className="drawer__buttons" data-rise="">
              <Button opens="deck" arrow={false} className="button--wide">
                Our deck
              </Button>
              <Button to="/work/" look="light" arrow={false}>
                See the work
              </Button>
              <Button opens="letter" look="light" arrow={false}>
                Start a board
              </Button>
            </div>
          </nav>
          <Letter />
        </div>
      </header>
      <Card look="light" className="corner wide-only">
        Get in touch
      </Card>
      <Reel />
      <Deck />
      <div className="intro mono" data-intro-sheet="" aria-hidden="true">
        <span data-count="">0%</span>
      </div>
      <canvas className="sheet" data-sheet="" aria-hidden="true" hidden />
    </>
  );
}

function Item({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="item" data-rise="">
      {children}
    </Link>
  );
}

function Letter() {
  return (
    <form className="letter" data-letter="" hidden noValidate aria-label="Start a board">
      <fieldset data-step="">
        <legend data-rise="">What kind of board?</legend>
        <div className="letter__kinds" data-rise="">
          {KINDS.map((kind) => (
            <label key={kind} className="chip">
              <input type="checkbox" name="kind" value={kind} />
              <span>{kind}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div data-step="" hidden>
        <label data-rise="" htmlFor="letter-name">
          What do we call you?
        </label>
        <input
          data-rise=""
          id="letter-name"
          name="name"
          required
          maxLength={40}
          autoComplete="off"
          placeholder="Any name will do"
        />
      </div>
      <div data-step="" hidden>
        <label data-rise="" htmlFor="letter-words">
          What should it say? <span>(seven words)</span>
        </label>
        <textarea
          data-rise=""
          id="letter-words"
          name="words"
          required
          maxLength={90}
          rows={3}
          placeholder="Back in ten minutes"
        />
      </div>
      <div data-step="" hidden>
        <p data-rise="" tabIndex={-1} data-read="" className="letter__read" />
        <p data-rise="" className="letter__note">
          That is a good letter. It has not been sent: Flapjack is an experiment and there is nobody at the
          workshop.
        </p>
      </div>
      <div className="letter__line">
        <i data-progress="" />
      </div>
      <div className="drawer__buttons">
        <button type="button" className="button button--line mono" data-back="">
          <span data-flip="">Cancel</span>
        </button>
        <button type="button" className="button button--light mono" data-next="">
          <span data-flip="">Next</span>
        </button>
      </div>
    </form>
  );
}

export const REEL = [
  "shop-1",
  "slow-tide-3",
  "shop-2",
  "rye-and-shine-1",
  "the-big-dark-3",
  "cold-feet-3",
  "shop-3",
  "quiet-please-1",
  "spin-cycle-1",
  "leek-week-4",
  "shop-4",
  "fm-nowhere-1",
  "zugzwang-1",
  "drizzle-2",
  "shop-5",
];

function Reel() {
  return (
    <dialog className="reel" data-dialog="reel" aria-label="This is us, a film without sound">
      {REEL.map((name) => (
        <img key={name} src={href(`/photos/${name}.webp`)} alt="" loading="lazy" data-reel-shot="" />
      ))}
      <button type="button" className="close" data-close="" aria-label="Close">
        <Cross />
      </button>
      <div className="reel__controls mono">
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          defaultValue={0}
          data-reel-line=""
          aria-label="Where in the film"
        />
        <button type="button" data-reel-play="">
          Play
        </button>
        <span>
          [ <i /> <span data-reel-time="">0:00</span> ] <span data-reel-total="">0:00</span>
        </span>
        <span className="reel__mute">No sound</span>
      </div>
    </dialog>
  );
}

function Cross() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="m2 2 12 12M14 2 2 14" />
    </svg>
  );
}

function Deck() {
  return (
    <dialog className="deck" data-dialog="deck" aria-label="Our deck">
      <div className="deck__track" data-sheets="" tabIndex={0} role="group" aria-label="Sheets">
        <section className="slide slide--picture">
          <img src={href("/photos/shop-1.webp")} alt="" loading="lazy" />
          <h2 className="display">A small workshop for boards that flip.</h2>
          <p className="mono">[ Flapjack, all of it ]</p>
          <p className="slide__text">We cut, paint and hang the discs. The boards do the talking.</p>
        </section>
        <section className="slide slide--light">
          <h2 className="display">Five people. One ladder.</h2>
          <p className="mono">[ Who we are ]</p>
          <p className="slide__text">
            A painter, a clockmaker, a poet, someone who is good with magnets and someone who holds the
            ladder.
          </p>
          <div className="slide__row">
            {["shop-2", "shop-3", "shop-4"].map((name) => (
              <img key={name} src={href(`/photos/${name}.webp`)} alt="" loading="lazy" />
            ))}
          </div>
        </section>
        <section className="slide slide--light">
          <h2 className="display">What we do.</h2>
          <div className="slide__lists">
            {SERVICES.map(({ name, list }) => (
              <div key={name}>
                <h3 className="mono">[ {name} ]</h3>
                <ul>
                  {list.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section className="slide slide--pink">
          <h2 className="display">What a board costs.</h2>
          <p className="slide__text">
            Less than a screen, more than a sign. It uses power only while it is changing its mind, and after
            thirty years it still works in the sun.
          </p>
          <p className="mono">[ We round down ]</p>
        </section>
        <section className="slide slide--picture">
          <img src={href("/photos/the-big-dark-3.webp")} alt="" loading="lazy" />
          <h2 className="display">That was all. Your turn.</h2>
          <p className="mono">[ The end ]</p>
        </section>
      </div>
      <p className="deck__count mono" data-sheet-count="" aria-live="polite" />
      <button type="button" className="close" data-close="" aria-label="Close">
        <Cross />
      </button>
    </dialog>
  );
}
