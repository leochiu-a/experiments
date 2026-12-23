import { picture } from "@/lib/media";
import { Button, Circle, Label, Needles, Picture, Rule, Scene, Wordmark } from "../ui";

/** The hill at dusk. Scrolling flies the camera over the lodge; then the picture is folded small, and the
    woven hill, its sheep and its spruce walk up over it. */
export function Hero() {
  return (
    <section className="hero light" data-hero="" aria-labelledby="hero-title">
      <i className="zone hero__zone--a" data-zone="light" data-for="head" />
      <i className="zone hero__zone--b" data-zone="dark" data-for="hum" />
      <i className="zone hero__zone--c" data-zone="dark" />
      <Scene name="heroBehind" className="hero__behind wide-only" />
      <div className="hero__stage">
        <div className="hero__view" data-view="">
          <picture>
            <source media="(max-width: 991.98px)" srcSet={picture("tall")} />
            <img src={picture("meadow")} alt="" width={1920} height={1200} fetchPriority="high" />
          </picture>
          <canvas data-film="" aria-hidden="true" />
          <i className="hero__shade" />
        </div>
        <div className="hero__text" data-hero-text="">
          <div className="hero__top" data-hero-top="">
            <div className="hero__name">
              <p className="s1" data-hero-part="box">
                A lodge for the uncounted
              </p>
              <h1 id="hero-title">
                <span className="sr-only">Tethera</span>
                <span className="hero__mark" data-hero-name="">
                  <Wordmark />
                </span>
              </h1>
            </div>
            <dl className="hero__facts">
              <div data-hero-part="box">
                <dd className="h5">
                  as few as <b>3</b>
                </dd>
                <dt className="s1">needed for a good night</dt>
              </div>
              <div data-hero-part="box">
                <dd className="h5">
                  up to <b>300</b>
                </dd>
                <dt className="s1">for the other kind</dt>
              </div>
            </dl>
          </div>
          <p className="hero__title h5" data-hero-part="head">
            A rest house for counted sheep
          </p>
          <ul className="hero__info s1">
            <li data-hero-part="box">
              <mark>Up the hill</mark>
              <br />
              behind the seven stones
            </li>
            <li data-hero-part="box">
              Kept by
              <br />
              <mark>somebody awake</mark>
            </li>
            <li data-hero-part="box">
              Doors open
              <br />
              from <mark>dusk to light</mark>
            </li>
          </ul>
          <div className="hero__go" data-hero-part="box">
            <Circle>Count yourself in</Circle>
          </div>
        </div>
      </div>
      <Scene name="heroOver" className="hero__over" />
    </section>
  );
}

export function Prologue() {
  return (
    <section className="prologue dark" data-zone="dark">
      <Scene name="prologue" className="prologue__plants wide-only" />
      <div className="prologue__in">
        <Label>Prologue</Label>
        <p className="h5" data-lead="">
          “Every night somebody shuts their eyes and sends us over a wall. One, and two, and three. Nobody has
          ever asked where the third one goes. She comes here, wipes her feet and asks what there is to eat”
        </p>
        <div data-reveal="box">
          <Button to="/notes/how-to-count-to-three/">How to count to three</Button>
        </div>
      </div>
      <Needles tone="heather" seed={2} className="edge" low={0.4} />
    </section>
  );
}

export function About() {
  return (
    <section className="about light" id="lodge" data-zone="light" aria-label="The lodge">
      <Scene name="about" className="about__birds" />
      <div className="about__title">
        <h2 className="h1" data-reveal="head">
          The third sheep
        </h2>
        <p className="s3" data-reveal="box">
          and all the others
        </p>
      </div>
      <div className="about__text">
        <div className="about__one">
          <h3 className="h4" data-reveal="head">
            The lodge
          </h3>
          <Rule />
          <p className="s2" data-reveal="text">
            Tethera is where counted sheep go afterwards. It began as a stone ring on a hill, built to keep
            the wind off a flock. Somebody added a roof, somebody else a bath, and it has been five storeys
            high for as long as anyone has lain awake.
          </p>
          <div data-reveal="box">
            <Button open="letter">Count me in</Button>
          </div>
        </div>
        <div className="about__two">
          <h3 className="h4" data-reveal="head">
            The idea
          </h3>
          <Rule />
          <p className="s2" data-reveal="text">
            Jumping a wall is light work, but it is the same wall every time and somebody is always watching.
            So the house has no straight corridor, no queue and no wall you have to go over. The rooms stand
            in a ring and look at a pond. The roofs are grass, and guests may eat them.
          </p>
          <p className="s2" data-reveal="text">
            There are thirty-three rooms, because nobody was counting.
          </p>
          <button className="dream" type="button" data-open="dream" data-reveal="box">
            <span className="dream__view">
              <Scene name="dream" />
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M4 2v12l10-6z" />
              </svg>
            </span>
            <span className="s1">See where the counting goes</span>
          </button>
        </div>
      </div>
      <div className="about__view">
        <Picture
          name="terraces"
          alt="Timber terraces stepping down to the gate, sheep looking over the edge"
        />
        <Needles tone="plum" seed={7} className="edge" low={0.3} />
      </div>
    </section>
  );
}
