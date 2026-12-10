import { withBase } from "@/lib/base-path";
// Converted from the original page markup by scripts/html-to-jsx.mjs.
import { Halftone } from "@/components/halftone";
import { MarkupDesk } from "@/components/markup/markup-desk";
import { Obey, ObeyLegs } from "@/components/markup/obey";

export function MarkupPage() {
  return (
    <div data-taxi-view="" data-page="Page 3 Markup" data-path="/markup/" data-order="3">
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
          Page 3 Markup
        </span>
      </div>
      {/* Every page carries its own colour bar at its head, as each page on a web does. */}
      <div className="press-margin">
        <nav className="colour-bar" aria-label="Pages">
          <ul>
            <li>
              <a href={withBase("/")} data-story="fold">
                <span className="patch patch--k" />
                <span className="label">
                  Fold
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/web/")} data-story="web">
                <span className="patch patch--c" />
                <span className="label">
                  Web
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/markup/")} aria-current="page" data-story="markup">
                <span className="patch patch--m" />
                <span className="label">
                  Markup
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/leading/")} data-story="leading">
                <span className="patch patch--y" />
                <span className="label">
                  Leading
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/cut-and-paste/")} data-story="cut-and-paste">
                <span className="patch patch--cm" />
                <span className="label">
                  Cut and paste
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/puzzles/")} data-story="puzzles">
                <span className="patch patch--cy" />
                <span className="label">
                  Puzzles
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/colophon/")} data-story="colophon">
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
          <a className="folio__name" href={withBase("/")}>
            The Fold
          </a>
          <span>
            Page 3 · Markup
          </span>
          <a href={withBase("/")}>
            <span className="manicule" aria-hidden="true">
              ☜
            </span>
            {" Front page"}
          </a>
        </header>
        <section className="band">
          <header className="page__head span-6">
            <div className="opener opener--markup">
              <div className="fit">
                <span className="bill" style={{ "--w": "2.866", "--a": "0.766", "--d": "0.225", "--l": "-0.01", "--r": "2.863" }} aria-hidden="true">
                  Markup
                </span>
              </div>
              <div className="marks" aria-hidden="true">
                <i className="marks__caps" data-arrive="mark" />
                <i className="marks__wavy" data-arrive="mark" />
              </div>
              <div className="opener__foot">
                <p className="plate-tag label">
                  <i className="patch patch--solid patch--m" />
                  Page 3 · The magenta plate
                </p>
                <p className="label opener__note">
                  Three lines: capitals. A wavy line: bold.
                </p>
              </div>
            </div>
            <div className="fit">
              <h1 className="banner banner--line" data-fit="2" style={{ "--w": "12.749" }}>
                Editor takes blue pencil to manuscript
              </h1>
            </div>
            <p className="dek">
              Marks in the margin tell the typesetter what each line should be
            </p>
          </header>
          <article className="story page__body span-4">
            <figure className="halftone" style={{ "--deep": "3" }}>
              <div className="halftone__plate">
                <Halftone scene="markup" duo="cyan" label="A blue pencil lying across a typed manuscript. One word has been struck through." />
              </div>
              <figcaption className="caption">
                The pencil does not set the type. It tells someone else how to.
              </figcaption>
            </figure>
            <ObeyLegs>
              <p>
                <span className="dateline">
                  {"Chicago, 1906. "}
                </span>
                {"The University of Chicago Press has printed the marks an editor is to use on copy. One straight line under a word means "}
                <Obey kind="italic" as="i" trail=".">
                  italic
                </Obey>
                {" Three mean "}
                <Obey kind="caps" trail=".">
                  capitals
                </Obey>
                {" A wavy line means "}
                <Obey kind="bold" as="b" trail=".">
                  bold
                </Obey>
                {" A caret shows where "}
                <Obey kind="caret">
                  something
                </Obey>
                {" is to go in. A "}
                <Obey kind="stet">
                  word
                </Obey>
                {" struck out by mistake is saved by writing "}
                <i>
                  stet
                </i>
                {" beside it, which is Latin for let it stand."}
              </p>
              <p>
                The marks are instructions to the compositor, who sets what they say and not what they look like. The trade has a word for instructions written on a manuscript. It calls them markup.
              </p>
              <p>
                Computers were taught the same habit. In 1969 three men at IBM, Charles Goldfarb, Edward Mosher and Raymond Lorie, made a language that kept what a document says apart from how it is to look. They gave it their initials: GML.
              </p>
              <p>
                {"It became an international standard in 1986, as SGML, and Tim Berners-Lee, at CERN in Geneva, based a smaller language on it. One of its tags is "}
                <code>
                  em
                </code>
                {". It asks for emphasis, and a browser sets it in italic. One line under the "}
                <Obey kind="italic" as="i" trail=",">
                  word
                </Obey>
                {" in other words. The pencil is on the desk below."}
              </p>
            </ObeyLegs>
          </article>
          <aside className="span-2 berliner-wide defs" aria-label="The word: Markup">
            <dl className="word">
              <div className="def">
                <dt className="label">
                  In print
                </dt>
                <dd>
                  Instructions to the compositor, written on the manuscript by an editor.
                </dd>
              </div>
              <div className="def def--web">
                <dt className="label">
                  On the web
                </dt>
                <dd>
                  Instructions to the browser, written into the text between angle brackets.
                </dd>
              </div>
            </dl>
            <figure className="halftone" style={{ "--deep": "2" }}>
              <div className="halftone__plate">
                <Halftone scene="tag" duo="cyan" pitch={4} loop={6} label="A line of type. A blue line is drawn under one word. Angle brackets take the place of the line, and the word leans over into italic." />
              </div>
            </figure>
          </aside>
        </section>
        <section className="band">
          <div className="span-6">
            <dl className="figures" style={{ "--figures": "3" }} aria-label="The story in figures">
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  1906
                </dt>
                <dd className="label">
                  The marks are printed
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  1969
                </dt>
                <dd className="label">
                  Three men at IBM: GML
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  1986
                </dt>
                <dd className="label">
                  A standard, as SGML
                </dd>
              </div>
            </dl>
          </div>
        </section>
        <section className="band">
          <div className="span-6">
            <MarkupDesk />
          </div>
        </section>
        <hr className="rule-cutoff" />
        <nav className="band" aria-label="Other pages">
          <div className="span-6 turns agate">
            <a href={withBase("/web/")}>
              <span className="manicule" aria-hidden="true">
                ☜
              </span>
              {" Page 2: Web"}
            </a>
            <a href={withBase("/leading/")} data-next="page 4, Leading">
              {"Page 4: Leading "}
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
