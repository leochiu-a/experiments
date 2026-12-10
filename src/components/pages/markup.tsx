// Converted from the original page markup by scripts/html-to-jsx.mjs.
import { Halftone } from "@/components/halftone";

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
              <a href="/markup/" aria-current="page" data-story="markup">
                <span className="patch patch--m" />
                <span className="label">
                  Markup
                </span>
              </a>
            </li>
            <li>
              <a href="/leading/" data-story="leading">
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
            Page 3 · Markup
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
            <div className="legs">
              <p>
                <span className="dateline">
                  {"Chicago, 1906. "}
                </span>
                {"The University of Chicago Press has printed the marks an editor is to use on copy. One straight line under a word means "}
                <i data-obey="italic">
                  italic
                </i>
                {". Three mean "}
                <span data-obey="caps">
                  capitals
                </span>
                {". A wavy line means "}
                <b data-obey="bold">
                  bold
                </b>
                {". A caret shows where "}
                <span data-obey="caret">
                  something
                </span>
                {" is to go in. A "}
                <span data-obey="stet">
                  word
                </span>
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
                <i data-obey="italic">
                  word
                </i>
                , in other words. The pencil is on the desk below.
              </p>
            </div>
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
            <section className="markup desk" data-markup="" aria-labelledby="markup-title">
              <header className="markup__head">
                <h2 className="label" id="markup-title">
                  The desk · Pick up the blue pencil
                </h2>
                <p className="desk__title hed-1" aria-hidden="true">
                  Pick up the blue pencil
                </p>
                <p className="agate">
                  Choose a mark, then tap a word. The HTML it stands for is set underneath. Tap a marked word with the same mark to rub it out. There are four things wrong with this copy.
                </p>
              </header>
              <div className="markup__tools" role="group" aria-label="Marks">
                <button type="button" className="markup__tool" data-mark="strike" aria-pressed="false" title="A line through the word. Take it out">
                  <svg viewBox="0 0 44 18" aria-hidden="true" className="markup__sign markup__sign--strike">
                    <path d="M2 10 C14 7, 30 12, 42 8" />
                  </svg>
                  <span>
                    <b>
                      Strike
                    </b>
                    {" "}
                    <code>
                      {"<del>"}
                    </code>
                  </span>
                </button>
                <button type="button" className="markup__tool" data-mark="italic" aria-pressed="false" title="One line under. Set it in italic">
                  <svg viewBox="0 0 44 18" aria-hidden="true" className="markup__sign markup__sign--italic">
                    <path d="M3 14 C16 13, 28 15, 41 14" />
                  </svg>
                  <span>
                    <b>
                      Underline
                    </b>
                    {" "}
                    <code>
                      {"<em>"}
                    </code>
                  </span>
                </button>
                <button type="button" className="markup__tool" data-mark="bold" aria-pressed="false" title="A wavy line under. Set it in bold">
                  <svg viewBox="0 0 44 18" aria-hidden="true" className="markup__sign markup__sign--bold">
                    <path d="M3 13 q4.75 -5 9.5 0 q4.75 5 9.5 0 q4.75 -5 9.5 0 q4.75 5 9.5 0" />
                  </svg>
                  <span>
                    <b>
                      Wavy line
                    </b>
                    {" "}
                    <code>
                      {"<strong>"}
                    </code>
                  </span>
                </button>
                <button type="button" className="markup__tool" data-mark="insert" aria-pressed="false" title="A word is missing before this one. Write it in">
                  <svg viewBox="0 0 44 18" aria-hidden="true" className="markup__sign markup__sign--insert">
                    <path d="M15 16 L22 4 L29 16" />
                  </svg>
                  <span>
                    <b>
                      Caret
                    </b>
                    {" "}
                    <code>
                      {"<ins>"}
                    </code>
                  </span>
                </button>
                <button type="button" className="markup__tool markup__tool--reset" data-markup-reset="">
                  Clean copy
                </button>
              </div>
              <div className="markup__sheet">
                <p className="markup__copy" data-markup-copy="" tabIndex={0} aria-describedby="markup-keys">
                  An editor marks the copy before it it goes to the typesetter. A line through a word tells the typesetter to take it out. One line under a word asks for italic and a wavy line asks for bold. Where a word is the editor draws a caret and writes it in.
                </p>
                <p className="agate visually-hidden" id="markup-keys">
                  With a keyboard: the left and right arrows move the pencil from word to word. Enter makes the mark. The keys 1 to 4 choose the mark.
                </p>
              </div>
              <p className="agate markup__said" data-markup-said="" aria-live="polite">
                Clean copy. Nothing is marked.
              </p>
              <div className="markup__source">
                <p className="label">
                  What the pencil wrote
                </p>
                <pre>
                  <code data-markup-source="" />
                </pre>
              </div>
            </section>
          </div>
        </section>
        <hr className="rule-cutoff" />
        <nav className="band" aria-label="Other pages">
          <div className="span-6 turns agate">
            <a href="/web/">
              <span className="manicule" aria-hidden="true">
                ☜
              </span>
              {" Page 2: Web"}
            </a>
            <a href="/leading/" data-next="page 4, Leading">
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
