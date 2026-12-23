import { COUNTS, GALLERY, QUESTIONS } from "@/lib/lodge";
import { KINDS, NOTES } from "@/lib/notes";
import { NoteCard } from "../notes";
import { Button, Circle, Label, Mark, Needles, Pager, Picture, Rule, Scene } from "../ui";

export function Keeper() {
  return (
    <section className="keeper dark" data-zone="dark" aria-labelledby="keeper-title">
      <Scene name="keeperBehind" className="keeper__behind wide-only" />
      <div className="keeper__lead">
        <Label>The keeper</Label>
        <h2 className="h3" id="keeper-title" data-reveal="head">
          Kept by somebody who has not slept since the day it opened and does not mind
        </h2>
      </div>
      <div className="keeper__card light" data-reveal="box">
        <p className="s1">
          The keeper lights the lanterns, counts nobody and writes a little. Every morning the gate is left as
          it was found, which is open. Every evening there is one more pair of slippers than there are guests,
          and nobody has gone into it.
        </p>
        <Mark />
        <p className="s1">
          <span>The keeper</span>
          <span>of Tethera</span>
        </p>
      </div>
      <Scene name="keeperOver" className="keeper__over wide-only" />
      <dl className="counts">
        {COUNTS.map(([number, what]) => (
          <div key={what}>
            <dd className="h1" data-reveal="head">
              {number}
            </dd>
            <dt className="s1" data-reveal="text">
              {what}
            </dt>
          </div>
        ))}
      </dl>
      <div className="river">
        <Scene name="river" label="Sheep wading a river, one of them in a boat with a lantern" />
        <Needles tone="heather" seed={9} low={0.35} className="edge" count={80} />
      </div>
    </section>
  );
}

export function Pictures() {
  return (
    <section className="pictures light" id="pictures" data-zone="light" aria-labelledby="pictures-title">
      <h2 className="spread h2" id="pictures-title">
        <span data-reveal="head">Pictures</span> <span data-reveal="head">from the hill</span>
      </h2>
      <div className="pictures__view" data-slider="">
        <ul className="stack" data-stack="">
          {GALLERY.map(({ picture, alt }) => (
            <li key={picture} data-part="slide">
              <Picture name={picture} alt={alt} />
            </li>
          ))}
        </ul>
        <Pager count={GALLERY.length} name="Pictures from the hill" />
      </div>
      <div className="pictures__card light">
        <Circle>Count yourself in</Circle>
        <Mark />
        <p className="s1" data-reveal="text">
          Taken in one evening, between the first yawn in the valley and the last. Nobody was asked to stand
          still. Everybody did.
        </p>
      </div>
    </section>
  );
}

export function Latest() {
  const kinds = Object.keys(KINDS) as (keyof typeof KINDS)[];
  return (
    <section className="latest dark" data-zone="dark" aria-labelledby="latest-title">
      <Label>Notes</Label>
      <h2 className="h2" id="latest-title" data-reveal="head">
        From the keeper&apos;s night book
      </h2>
      <div className="latest__bar" data-tabs="">
        <p className="s3">Last written</p>
        <div className="pill s1" role="tablist" aria-label="Kinds of note">
          <i data-tab-mark="" />
          {kinds.map((kind, i) => (
            <button
              key={kind}
              type="button"
              role="tab"
              id={`tab-${kind}`}
              aria-controls={`latest-${kind}`}
              aria-selected={i === 0}
              tabIndex={i ? -1 : 0}
            >
              {KINDS[kind]}
            </button>
          ))}
        </div>
        <p className="s3">30/11</p>
      </div>
      {kinds.map((kind, i) => (
        <ul
          key={kind}
          role="tabpanel"
          id={`latest-${kind}`}
          aria-labelledby={`tab-${kind}`}
          className="latest__row"
          hidden={i > 0}
        >
          {NOTES.filter((note) => note.kind === kind).map((note) => (
            <NoteCard key={note.slug} note={note} />
          ))}
        </ul>
      ))}
      <div className="latest__all s3">
        <Button to="/notes/" line>
          All of them
        </Button>
      </div>
    </section>
  );
}

export function Invitation() {
  return (
    <section className="invite" aria-labelledby="invite-title">
      <i className="zone" data-zone="dark" />
      <div className="invite__view" data-drift="">
        <Picture name="meadow" alt="The lodge across the meadow in the last light, sheep in the foreground" />
      </div>
      <Needles tone="plum" seed={3} down className="invite__top" low={0.3} />
      <Needles tone="plum" seed={11} className="invite__foot" low={0.3} />
      <div className="invite__card light">
        <Mark />
        <h2 className="h5" id="invite-title" data-reveal="head">
          There is a bed left, and nobody has asked for it
        </h2>
        <Rule />
        <p className="s1" data-reveal="text">
          Say how far you usually get. The keeper will turn down the blanket and leave the gate as it is.
        </p>
        <Button open="letter">Tell the keeper</Button>
      </div>
    </section>
  );
}

export function Questions() {
  return (
    <section className="asked dark" id="questions" data-zone="dark" aria-labelledby="asked-title">
      <Scene name="letters" className="asked__birds" />
      <h2 className="asked__title h1" id="asked-title" aria-label="Why">
        {["W", "H", "Y"].map((letter) => (
          <span key={letter} data-reveal="head" aria-hidden="true">
            {letter}
          </span>
        ))}
      </h2>
      <ul className="asked__list">
        {QUESTIONS.map(([question, answer], i) => (
          <li key={question} data-fold="">
            <Rule />
            <h3>
              <button className="s3" type="button" aria-expanded="false" aria-controls={`answer-${i}`}>
                <span className="s1 faint">{`${i + 1}`.padStart(2, "0")}</span>
                <span>{question}</span>
                <i aria-hidden="true" />
              </button>
            </h3>
            <div className="asked__answer" id={`answer-${i}`}>
              <p className="s2" data-part="text">
                {answer}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
