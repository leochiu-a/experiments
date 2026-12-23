import type { ReactNode } from "react";
import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { PROJECTS } from "@/lib/projects";
import { SERVICES } from "@/lib/services";
import { Cases, CursorLabel } from "./cases";
import { REEL } from "./chrome";
import { Button, Card, Clients, Footer, FootLine, Label, Page, Picture } from "./ui";

export function Home() {
  const root = usePage("home");
  return (
    <Page root={root} name="home">
      <section
        className="hero"
        data-say="Click, click, click|Looking flat today|Mind your fingers"
        data-mark="flap"
      >
        <div
          className="backdrop"
          data-backdrop=""
          data-hero=""
          data-film="#ff5a2a #1a1c2c #6a1a22 0"
          data-gain="0.85"
        >
          <img src={href("/photos/slow-tide-3.webp")} alt="" />
        </div>
        <div className="hero__text">
          <Label>We are Flapjack</Label>
          <h1 className="display display--hero" data-lines="">
            A sign workshop for boards that flip and never glow.
          </h1>
        </div>
        <p className="hero__aside body" data-lines="">
          We build flip-dot boards for stations, shops and people who miss the sound. With paint, with
          magnets, and with a team that claps when they turn.
        </p>
        <FootLine />
        <Dock title="This is us" at={70} opens="reel" label="Watch the film">
          <span className="dock__film">
            {REEL.slice(0, 6).map((name, i) => (
              <img
                key={name}
                src={href(`/photos/${name}.webp`)}
                alt=""
                style={{ "--i": i } as React.CSSProperties}
              />
            ))}
          </span>
        </Dock>
      </section>

      <section
        className="work"
        data-say="Things we hung up|Our loudest clicks|Boards, mostly"
        data-mark="flap"
      >
        <div className="work__head">
          <h2 className="statement" data-lines="">
            We work for places where people wait. Here is a wall of boards we were fond of making and someone,
            somewhere, is still reading.
          </h2>
          <Label>Featured boards</Label>
        </div>
        <Cases projects={PROJECTS.slice(0, 8)} />
        <div className="work__all" data-all-work="">
          <Button to="/work/" look="light" arrow={false}>
            All boards ( + )
          </Button>
        </div>
      </section>

      <section
        className="services"
        data-say="Our party tricks|What the ladder is for|Paint, magnets, patience"
        data-mark="smile"
      >
        <div className="backdrop" data-backdrop="" data-gain="0.8">
          <img src={href("/photos/shop-1.webp")} alt="" loading="lazy" />
        </div>
        <h2 className="display" data-lines="">
          What we do.
        </h2>
        <div className="services__buttons wide-only">
          {SERVICES.map(({ slug, name }) => (
            <Button key={slug} to={`/services/${slug}/`} small>
              {name}
            </Button>
          ))}
        </div>
        <p className="services__lead wide-only" data-lines="">
          We draw letters out of dots, build the boards that show them and come round when one sticks. Good
          paint, small magnets and lines short enough to flip. From the first sketch to the last screw, the
          same five people.
        </p>
        <div className="rule wide-only" data-rule="" />
        <div className="services__foot">
          <div className="services__call wide-only">
            <p className="small">Too long? Same here. Write to us:</p>
            <Card>Write to the workshop</Card>
          </div>
          <div className="services__lists">
            {SERVICES.map(({ slug, name, list }) => (
              <div key={slug} className="list">
                <Label as="h3">{name}</Label>
                <ul className="small">
                  {list.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <Button to={`/services/${slug}/`} small className="small-only">
                  {name}
                </Button>
              </div>
            ))}
          </div>
        </div>
        <Dock title="Our deck" at={0} opens="deck" label="Read the deck">
          <span className="dock__deck">
            <i />
            <i />
            <b>
              Five people.
              <br />
              One ladder.
              <img src={href("/photos/shop-2.webp")} alt="" loading="lazy" />
              <img src={href("/photos/shop-4.webp")} alt="" loading="lazy" />
            </b>
          </span>
        </Dock>
      </section>

      <Clients>They still talk to us</Clients>

      <section className="shop" data-say="The good hands|Five of us|Mostly paint" data-mark="heart">
        <div className="shop__small">
          <Picture name="shop-2" alt="Stacks of discs, painted orange, red and white" parallax />
          <Picture name="shop-3" alt="An orange F on a board, close enough to touch" parallax />
          <p className="mono" data-mono="">
            Above a bakery, which explains the name
          </p>
        </div>
        <div className="shop__text">
          <p className="statement statement--small" data-lines="">
            We are five people who like small noises. No screens on the bench, no hurry on the wall. We cut,
            we paint, we listen for the click. When a whole board turns over at once, everyone stops for a
            second. Then we do it again.
          </p>
          <Button opens="reel">The workshop</Button>
        </div>
        <Picture
          className="shop__tall"
          name="shop-4"
          alt="The workbench: a yellow lamp, stacks of discs, and boards on the wall showing the letter F"
          parallax
        />
        <Dock title="Smile test" at={0} opens="reel" label="Watch the film">
          <img src={href("/photos/shop-5.webp")} alt="" loading="lazy" className="dock__face" />
        </Dock>
      </section>
      <Footer />
      <CursorLabel />
    </Page>
  );
}

/** A card that rides up with its section and docks at the right edge (engine/docks.ts). */
export function Dock({
  title,
  at,
  opens,
  label,
  children,
}: {
  title: string;
  at: number;
  opens: "reel" | "deck";
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="dock-home wide-only">
      <aside className="dock" data-dock={at}>
        <div className="dock__sheet" />
        <button type="button" className="dock__head mono" data-dock-toggle="" aria-expanded="true">
          {title}
          <span aria-hidden="true">
            ( <i /> )
          </span>
        </button>
        <div data-dock-body="" className="dock__body">
          <button type="button" className="dock__open" data-open={opens} aria-label={label}>
            {children}
          </button>
        </div>
      </aside>
    </div>
  );
}
