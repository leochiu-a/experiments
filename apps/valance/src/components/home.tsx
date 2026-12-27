import { useRef } from "react";
import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { KIT, POSTS, QUOTE, SAID, SIZES, STEPS } from "@/lib/copy";
import { motionOn } from "@/lib/motion";
import { Footer } from "./chrome";
import { Late } from "./late";
import { Posts } from "./posts";
import { Questions } from "./questions";
import { Stops, Tools } from "./stops";
import { Ticket } from "./ticket";
import { Arrow, Go, Head, Img, Notch } from "./ui";

export function Home() {
  const page = usePage();
  const steps = useRef<HTMLOListElement>(null);
  const turn = (way: number) =>
    steps.current?.scrollBy({
      left: way * steps.current.clientWidth * 0.8,
      behavior: motionOn() ? "smooth" : "instant",
    });

  return (
    <main ref={page}>
      <section className="opening" data-opening="">
        <div className="opening__stage">
          <picture className="opening__still">
            <source media="(max-aspect-ratio: 85/100)" srcSet={href("/img/opening-tall.webp")} />
            <img
              src={href("/img/opening.webp")}
              alt="A red toy steam engine pulls its wagons across a wooden floor at sunset, under the hem of a bed’s valance"
              width={1440}
              height={900}
              fetchPriority="high"
            />
          </picture>
          <div className="opening__film" data-film="" />
          <div className="opening__shade" />
          <h1>
            {SAID.map((line) => (
              <span key={line} data-said="">
                {line}{" "}
              </span>
            ))}
          </h1>
          <p className="opening__hint" aria-hidden="true">
            Scroll to look under
          </p>
        </div>
        <Notch at="bottom" />
      </section>

      <section className="stops" id="stops">
        <Head>Calling at every stop between the wall and the rug</Head>
        <Stops />
      </section>

      <section className="sizes" id="size">
        <Head>Start with one loop. Lose the floor later.</Head>
        <ul>
          {SIZES.map(({ mark, title, text, img, alt, link }) => (
            <li key={mark} data-rise="">
              <p className="over over--mono">{mark}</p>
              <h3>{title}</h3>
              <p>{text}</p>
              <Img name={img} alt={alt} width={1200} height={800} />
              <Go link={link} className="btn" />
            </li>
          ))}
        </ul>
      </section>

      <section className="sums" id="late">
        <Head over="Lateness, worked out">How long will you be under there?</Head>
        <Late />
      </section>

      <section className="office" id="office">
        <Head over="The yard office">Four of us lie on the floor so the trains do not have to</Head>
        <p className="intro">
          From up here it is one evening and a few toys. From down there it is the busiest junction in the
          house. This is the same work, seen from the bedsprings.
        </p>
        <div className="office__pair">
          <div className="office__view">
            <Img
              name="yard"
              alt="The yard from above: a shoebox shed, two main lines and three curved roads on a wooden floor"
              width={1000}
              height={1200}
            />
            <canvas data-board="" aria-hidden="true" />
            <div className="turns">
              <button type="button" aria-label="The step before" onClick={() => turn(-1)}>
                <Arrow back />
              </button>
              <button type="button" aria-label="The next step" onClick={() => turn(1)}>
                <Arrow />
              </button>
            </div>
          </div>
          {/* On a phone this is a row to swipe, and has to take the arrow keys. */}
          <ol className="office__steps" data-steps="" ref={steps}>
            {STEPS.map(({ title, text }, i) => (
              <li key={title} data-step="">
                <span className="office__no">{`0${i + 1}`}</span>
                <div>
                  <h3 data-lit="">{title}</h3>
                  <p data-lit="long">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="work" id="posts">
        <header className="head">
          <p className="over">Posts</p>
          <h2 className="title title--mid" data-lit="">
            One floor, {["no", "one", "two", "three", "four"][POSTS.length]} posts
          </h2>
        </header>
        <p className="intro">
          Take them in any order. A railway will run with one of them manned, badly, and with all of them
          manned it will run badly in several places at once.
        </p>
        <Posts />
      </section>

      <section className="kit">
        <Head over="Issued to everybody">Built with whatever was in the drawer already</Head>
        <Tools names={KIT} />
      </section>

      <section className="quote">
        <Notch at="top" />
        <Img name="night" alt="" width={2000} height={1200} />
        <blockquote>
          <p>“{QUOTE.text}”</p>
          <footer>
            <b>{QUOTE.by}</b>
            <span>{QUOTE.post}</span>
          </footer>
        </blockquote>
        <Notch at="rise" />
      </section>

      <section className="booking" id="ticket">
        <header className="head">
          <h2 className="title title--small" data-lit="">
            Write yourself a ticket and be at Penny before the potatoes
          </h2>
        </header>
        <Ticket />
      </section>

      <Questions />
      <Footer />
    </main>
  );
}
