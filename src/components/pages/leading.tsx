// Converted from the original page markup by scripts/html-to-jsx.mjs.
import { Halftone } from "@/components/halftone";

export function LeadingPage() {
  return (
    <div data-taxi-view="" data-page="Page 4 Leading" data-path="/leading/" data-order="4">
      <div className="pressrun" data-pressrun="over" aria-hidden="true" />
      {/* Where this page is cut from the one before it on the roll. The first page on the roll has none (global.css). */}
      <div className="cutline agate" aria-hidden="true">
        <span>
          Cut
        </span>
        <span className="cutline__rule" />
        <svg className="reg">
          <use href="#reg" />
        </svg>
        <span className="cutline__rule" />
        <span>
          Page 4 Leading
        </span>
      </div>
      {/* Every page carries its own colour bar at its head, as each page on a web does. */}
      <div className="press-margin">
        <nav className="colour-bar" aria-label="Pages">
          <ul>
            <li>
              <a href="/" data-story="fold">
                <span className="patch patch--k" />
                <span className="label">
                  Fold
                </span>
              </a>
            </li>
            <li>
              <a href="/web/" data-story="web">
                <span className="patch patch--c" />
                <span className="label">
                  Web
                </span>
              </a>
            </li>
            <li>
              <a href="/markup/" data-story="markup">
                <span className="patch patch--m" />
                <span className="label">
                  Markup
                </span>
              </a>
            </li>
            <li>
              <a href="/leading/" aria-current="page" data-story="leading">
                <span className="patch patch--y" />
                <span className="label">
                  Leading
                </span>
              </a>
            </li>
            <li>
              <a href="/cut-and-paste/" data-story="cut-and-paste">
                <span className="patch patch--cm" />
                <span className="label">
                  Cut and paste
                </span>
              </a>
            </li>
            <li>
              <a href="/puzzles/" data-story="puzzles">
                <span className="patch patch--cy" />
                <span className="label">
                  Puzzles
                </span>
              </a>
            </li>
            <li>
              <a href="/colophon/" data-story="colophon">
                <span className="patch patch--my" />
                <span className="label">
                  Colophon
                </span>
              </a>
            </li>
          </ul>
        </nav>
        <svg className="reg" aria-hidden="true">
          <use href="#reg" />
        </svg>
      </div>
      <div className="sheet page">
        <svg className="crop crop--tl" aria-hidden="true">
          <use href="#crop" />
        </svg>
        <svg className="crop crop--tr" aria-hidden="true">
          <use href="#crop" />
        </svg>
        <header className="folio agate">
          <a className="folio__name" href="/">
            The Fold
          </a>
          <span>
            Page 4 · Leading
          </span>
          <a href="/">
            <span className="manicule" aria-hidden="true">
              ☜
            </span>
            {" Front page"}
          </a>
        </header>
        <section className="band">
          <header className="page__head span-6">
            <div className="opener opener--leading">
              <div className="leadbar" data-arrive="lead">
                <i />
                <p className="plate-tag label">
                  Page 4 · The yellow plate · A lead
                </p>
              </div>
              <div className="fit">
                <span className="bill" style={{ "--w": "2.74", "--a": "0.76", "--d": "0.205", "--l": "-0.01", "--r": "2.746" }} aria-hidden="true">
                  Leading
                </span>
              </div>
              <div className="leadbar" data-arrive="lead">
                <i />
              </div>
              <div className="fit">
                <h1 className="banner banner--line" data-fit="2" style={{ "--w": "11.699", "--a": "0.766", "--d": "0.225", "--l": "-0.01", "--r": "11.696" }}>
                  Printers put lead between the lines
                </h1>
              </div>
              <div className="leadbar" data-arrive="lead">
                <i />
              </div>
            </div>
            <p className="dek">
              Thin metal strips open up the page. Readers report relief
            </p>
          </header>
          <article className="story page__body span-4">
            <figure className="halftone" style={{ "--deep": "3" }}>
              <div className="halftone__plate">
                <Halftone scene="leading" label="Four lines of metal type with thin strips of lead between them. One strip is half drawn out." />
              </div>
              <figcaption className="caption">
                Take a strip out and the lines close up.
              </figcaption>
            </figure>
            <div className="legs">
              <p>
                <span className="dateline">
                  {"In the composing room. "}
                </span>
                A compositor who wants more room between two lines of type puts a strip of metal between them. The strip is called a lead, and the word is said as the metal is. Type with leads between its lines is leaded. Type with none is set solid.
              </p>
              <p>
                {"The practice is called leading, which rhymes with wedding. The metal has gone and the word has stayed. On 17 December 1996 the first standard for style sheets on the web gave designers a property called "}
                <code>
                  line-height
                </code>
                , which sets the distance from one line’s baseline to the next.
              </p>
              <p>
                A printer would count it differently. Twelve-point type with three points of lead makes fifteen points from line to line, and the leading is the three. No lead was used in the setting of this story. The strips on the desk below are drawn.
              </p>
            </div>
          </article>
          <aside className="span-2 berliner-wide defs" aria-label="The word: Leading">
            <dl className="word">
              <div className="def">
                <dt className="label">
                  In print
                </dt>
                <dd>
                  Strips of metal put between lines of type to hold them apart. Said “ledding”.
                </dd>
              </div>
              <div className="def def--web">
                <dt className="label">
                  On the web
                </dt>
                <dd>
                  The space between lines of text. In CSS the property is line-height.
                </dd>
              </div>
            </dl>
            <figure className="halftone" style={{ "--deep": "2" }}>
              <div className="halftone__plate">
                <Halftone scene="leads" duo="yellow" pitch={4} loop={7} label="Five lines of type set close. Strips of lead slide in between them and the lines move apart. The strips slide out and the lines close up." />
              </div>
            </figure>
          </aside>
        </section>
        <section className="band">
          <div className="span-6">
            <dl className="figures" style={{ "--figures": "3" }} aria-label="The story in figures">
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  12
                </dt>
                <dd className="label">
                  Points of type
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  + 3
                </dt>
                <dd className="label">
                  Points of lead: the leading
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  = 15
                </dt>
                <dd className="label">
                  From line to line
                </dd>
              </div>
            </dl>
          </div>
        </section>
        <section className="band">
          <div className="span-6">
            <section className="leading desk" data-leading="" aria-labelledby="leading-title">
              <header className="markup__head">
                <h2 className="label" id="leading-title">
                  The desk · Pull the leads
                </h2>
                <p className="desk__title hed-1" aria-hidden="true">
                  Pull the leads
                </p>
                <p className="agate">
                  Choose whether to put lead in or take it out, then tap between two lines. Each line may be leaded on its own, as a compositor would do it.
                </p>
              </header>
              <div className="markup__tools" role="group" aria-label="Leads">
                <button type="button" className="markup__tool leading__tool" data-lead="in" aria-pressed="true">
                  <span className="leading__sign" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                  <span>
                    <b>
                      Put lead in
                    </b>
                  </span>
                </button>
                <button type="button" className="markup__tool leading__tool" data-lead="out" aria-pressed="false">
                  <span className="leading__sign leading__sign--out" aria-hidden="true">
                    <i />
                  </span>
                  <span>
                    <b>
                      Take lead out
                    </b>
                  </span>
                </button>
                <button type="button" className="markup__tool markup__tool--reset" data-lead-all="1">
                  Lead every line
                </button>
                <button type="button" className="markup__tool markup__tool--reset leading__solid" data-lead-all="0">
                  Set solid
                </button>
              </div>
              <div className="markup__sheet">
                <div className="leading__forme" data-leading-forme="" role="group" aria-label="A paragraph of type. The gaps between its lines are buttons">
                  <p data-leading-copy="">
                    This paragraph is set solid. There is no lead between its lines, and each one sits on the back of the one below. Put a strip between any two lines and they move apart. Take it out and they close up again. Every strip here stands for a two-point lead, and the type is twelve-point.
                  </p>
                </div>
              </div>
              <p className="agate markup__said" data-leading-said="" aria-live="polite">
                Set solid: twelve-point type with no lead.
              </p>
              <div className="markup__source">
                <p className="label">
                  What the leads come to
                </p>
                <pre>
                  <code data-leading-source="">
                    {"p { line-height: 1; }"}
                  </code>
                </pre>
              </div>
            </section>
          </div>
        </section>
        <hr className="rule-cutoff" />
        <nav className="band" aria-label="Other pages">
          <div className="span-6 turns agate">
            <a href="/markup/">
              <span className="manicule" aria-hidden="true">
                ☜
              </span>
              {" Page 3: Markup"}
            </a>
            <a href="/cut-and-paste/" data-next="page 5, Cut and paste">
              {"Page 5: Cut and paste "}
              <span className="manicule" aria-hidden="true">
                ☞
              </span>
            </a>
          </div>
        </nav>
      </div>
    </div>
  );
}
