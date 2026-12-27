import { useId, useRef, useState } from "react";
import { useArrival } from "@/engine/use-tour";
import { href } from "@/lib/base-path";
import { KIT, PEAKS, PHOTOS, PLACES, RULES } from "@/lib/copy";
import { Go } from "./chrome";
import { Foot } from "./foot";
import { Glyph } from "./glyphs";
import { Diamond, Lit, Mark, More } from "./type";

const still = (name: string, alt = "") => (
  <img className="still" src={href(`/img/${name}.webp`)} alt={alt} loading="lazy" decoding="async" />
);

function Kit() {
  const [at, setAt] = useState(0);
  const id = useId();
  const tabs = useRef<HTMLDivElement>(null);
  const choose = (next: number) => {
    setAt(next);
    tabs.current?.querySelectorAll("button")[next].focus();
  };
  return (
    <div className="kit">
      <div
        className="kit__tabs"
        role="tablist"
        aria-label="What to carry"
        ref={tabs}
        onKeyDown={(event) => {
          const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          if (by) choose((at + by + KIT.length) % KIT.length);
        }}
      >
        {KIT.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === at}
            aria-controls={`${id}-${i}`}
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="kit__panels">
        {KIT.map(({ name, text, things }, i) => (
          <div
            key={name}
            role="tabpanel"
            id={`${id}-${i}`}
            aria-labelledby={`${id}-tab-${i}`}
            data-on={i === at ? "" : undefined}
            inert={i !== at}
          >
            <p>{text}</p>
            <ul>
              {things.map((thing, n) => (
                <li key={thing.name} style={{ "--i": n } as React.CSSProperties}>
                  <span className="kit__ring">
                    <Glyph name={thing.icon} />
                  </span>
                  {thing.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Album() {
  const [at, setAt] = useState(1);
  return (
    <div className="album">
      <div className="album__row">
        {PHOTOS.map(({ picture, alt, title }, i) => (
          <button
            key={picture}
            type="button"
            aria-pressed={i === at}
            aria-label={`Show ${title}`}
            onClick={() => setAt(i)}
          >
            <img
              src={href(`/img/${picture}.webp`)}
              alt={alt}
              loading="lazy"
              decoding="async"
              width={860}
              height={1066}
            />
          </button>
        ))}
      </div>
      <div className="album__words" aria-live="polite">
        {PHOTOS.map(({ title, text }, i) => (
          <div key={title} data-on={i === at ? "" : undefined} aria-hidden={i !== at}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Home() {
  useArrival(0);
  return (
    <main id="top" data-page="home">
      <section className="hero" data-scene="hero" data-ink="dark">
        {still("mash", "A mountain of mashed potato with a pat of butter melting on its summit")}
        <h1 tabIndex={-1} data-read="">
          <Mark />
          <span>Dollop</span>
        </h1>
        <p className="hero__hint">Scroll down to set off</p>
      </section>

      <section className="who" data-scene="who" data-ink="dark">
        <Lit text="We are a mountaineering club for people one centimetre tall." />
        <div className="who__text" data-read="">
          <p className="lead">
            Every Sunday at one, a new range is served. We have until it goes cold to get to the top, plant
            the flag, and be back on the rim before somebody picks up a fork.
          </p>
          <a className="go" href="#rules">
            <span>How we climb</span>
            <Arrow />
          </a>
        </div>
      </section>

      <section className="what" data-scene="what" data-ink="dark">
        <Lit text="Four mountains, one plate, about forty minutes." />
        <More
          text="You are looking at the first of them: mash, raked with a fork, butter at the top. The other three lie further round, towards the gravy."
          more="Nobody has done all four in one lunch. Two parties have claimed to, but one was found asleep in the peas, and the other had cream on it before the main course was over."
        />
      </section>

      <section className="cards" data-scene="cards" data-ink="light">
        {still("boat", "A white gravy boat with a blue band, a toothpick for a mast and a red paper flag")}
        {PEAKS.map(({ path, name, title, short }, i) => (
          <article key={path} className="card" data-read="">
            <Diamond n={i + 1} />
            <p className="card__name">{title}</p>
            <h3>{short}</h3>
            <Go to={path} className="go">
              <span>{name === "Greens" ? "To the greens" : `To the ${name.toLowerCase()}`}</span>
              <Arrow />
            </Go>
          </article>
        ))}
      </section>

      <section className="world" data-scene="world" data-ink="light">
        {still("sprout-still", "The world: a Brussels sprout, dark green, with pale veins like rivers")}
        <Lit text="Beyond the rim lies the rest of the world. It is a sprout, and we have been round it on foot." />
        <ul className="pins">
          {PLACES.map(({ name, lon, lat }) => (
            <li key={name} data-pin={`${lon} ${lat}`}>
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section className="night" data-scene="night" data-ink="light">
        <p className="lead" data-read="">
          By half past one somebody turns the big light off. We walk home under the parsley.
        </p>
      </section>

      <div className="herbs" data-scene="herbs" data-ink="light">
        {still("herbs")}
        <section className="part" id="rules">
          <Diamond n={1} />
          <Lit text="Rules of the table" />
          <p className="lead">There are six. Five were written down after the event they are about.</p>
          <ul className="rules">
            {RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>
        <section className="part">
          <Diamond n={2} />
          <Lit text="What to carry" />
          <p className="lead">
            As little as you can. You will be carrying your lunch on the way down as well.
          </p>
          <Kit />
        </section>
        <section className="part">
          <Diamond n={3} />
          <Lit text="From the club album" />
          <p className="lead">
            Taken with a lens the size of a poppy seed. Everybody was told to stand still, peas included.
          </p>
          <Album />
        </section>
      </div>
      <Foot />
    </main>
  );
}

export const Arrow = () => (
  <span className="go__dot" aria-hidden="true">
    <svg viewBox="0 0 12 12">
      <path d="M2.5 6h7M6.5 3l3 3-3 3" />
    </svg>
  </span>
);
