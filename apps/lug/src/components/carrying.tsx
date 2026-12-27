import { Cover, Figure, Thing } from "@/components/figure";
import { Footer } from "@/components/footer";
import { QuoteButton } from "@/components/ui";
import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { STAGES } from "@/lib/copy";

/** The one inner page, for the ones the original has per service. */
export function Carrying() {
  const page = usePage();
  return (
    <main ref={page} className="carrying">
      <section className="opener">
        <p className="opener__kicker">How we carry</p>
        <h1>
          Lift with
          <br />
          the goat.
        </h1>
        <div className="opener__text">
          <p>
            A move is six small jobs in a row, and each of them belongs to somebody who likes it. That is the
            whole method. We have tried swapping. The frog wrapped a cup once and it is still in there.
          </p>
          <QuoteButton>What have you got?</QuoteButton>
        </div>
        <div className="opener__goat">
          <Figure name="climber" label="A goat with a standard lamp over her shoulder." />
        </div>
        <div className="opener__frog">
          <Figure name="lost" label="A frog with a map, shrugging." />
        </div>
      </section>
      <section className="pair">
        <article data-rise>
          <Thing name="crate" />
          <h2>The whole house</h2>
          <p>
            Everything, including the loft. We begin when you have had breakfast and we end when your bed is
            made at the other side, corners folded. The cat travels on the sofa and is not to be spoken to
            before noon.
          </p>
        </article>
        <article data-rise>
          <Thing name="lamp" />
          <h2>One awkward thing</h2>
          <p>
            A wardrobe that went in before the stairs did. A mirror your aunt is still fond of. Two of us
            come, walk round it slowly in both directions, and usually it turns out to come apart.
          </p>
        </article>
      </section>
      <section className="stages">
        <h2>
          One move. <br />
          <span className="wave">Six jobs.</span>
        </h2>
        <nav className="stages__nav" aria-label="Jobs">
          <ol>
            {STAGES.map(({ id, name }, i) => (
              <li key={id}>
                <a href={`${href("/carrying/")}#${id}`}>
                  <b>{i + 1}</b>
                  {name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {STAGES.map(({ id, title, text, cover }, i) => (
          <article className="stage" id={id} key={id}>
            <p className="stage__number">Job {i + 1}</p>
            <h3>{title}</h3>
            <p>{text}</p>
            <div className="stage__cover">
              <div data-tilt>
                <Cover name={cover} />
              </div>
            </div>
          </article>
        ))}
      </section>
      <Footer />
    </main>
  );
}
