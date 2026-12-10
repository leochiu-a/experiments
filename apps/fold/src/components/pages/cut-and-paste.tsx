import { withBase } from "@/lib/base-path";
// Converted from the original page markup by scripts/html-to-jsx.mjs.
import { Halftone } from "@/components/halftone";
import { CutDesk } from "@/components/cut/cut-desk";

export function CutAndPastePage() {
  return (
    <div data-taxi-view="" data-page="Page 5 Cut and paste" data-path="/cut-and-paste/" data-order="5">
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
          Page 5 Cut and paste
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
              <a href={withBase("/markup/")} data-story="markup">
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
              <a href={withBase("/cut-and-paste/")} aria-current="page" data-story="cut-and-paste">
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
            Page 5 · Cut and paste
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
            <div className="opener opener--cut fit" aria-hidden="true">
              <div className="pieces">
                <span className="piece piece--cut" style={{ "--w": "1.145", "--a": "0.661", "--d": "0.016", "--l": "-0.01", "--r": "1.151" }} data-arrive="piece">
                  Cut
                </span>
                <span className="piece piece--and" style={{ "--w": "1.307", "--a": "0.76", "--d": "0.014", "--l": "-0.01", "--r": "1.324" }} data-arrive="piece">
                  and
                </span>
                <span className="piece piece--paste" style={{ "--w": "1.751", "--a": "0.58", "--d": "0.225", "--l": "0.015", "--r": "1.756" }} data-arrive="piece">
                  paste
                </span>
              </div>
            </div>
            <div className="opener__split">
              <div className="opener__side">
                <p className="plate-tag label">
                  <i className="patch patch--solid patch--cm" />
                  Page 5 · Cyan over magenta
                </p>
                <h1 className="banner" data-fit="2">
                  Editors’ scissors reach the screen
                </h1>
                <p className="dek">
                  Xerox borrows two words from publishing. The glue stays behind
                </p>
              </div>
              <figure className="halftone" style={{ "--deep": "3" }}>
                <div className="halftone__plate">
                  <Halftone scene="cut" label="A pair of editor’s scissors, open, on a page with a dashed line to cut along." />
                </div>
                <figcaption className="caption">
                  Publishing had the words first, and the glue.
                </figcaption>
              </figure>
            </div>
          </header>
          <article className="story page__body span-4">
            <div className="legs">
              <p>
                <span className="dateline">
                  {"Palo Alto, 1975. "}
                </span>
                Larry Tesler and Tim Mott have finished an editor in which text is moved in two steps. The first is called cut and the second paste. The words are not new. Before computers, Mr Tesler says, cut and paste was publishing jargon, and he knows the work. From 1968 to 1970 he pasted up a catalogue with blades and glue.
              </p>
              <p>
                The editor is called Gypsy. It was built at the Xerox research centre here for a textbook publisher that Xerox owns, and it has a key each for cut, copy, paste and undo.
              </p>
              <p>
                The commands have travelled. At Apple, for the Lisa of 1983, Mr Tesler chose the keys himself. Cut went on X, because X was a standard mark of deletion, with C and V beside it and Z for undo. Mr Tesler died in February 2020, aged 74. The scissors were unavailable for comment.
              </p>
            </div>
          </article>
          <aside className="span-2 berliner-wide defs" aria-label="The word: Cut and paste">
            <dl className="word">
              <div className="def">
                <dt className="label">
                  In print
                </dt>
                <dd>
                  To cut a piece from one page with a blade and stick it to another with glue.
                </dd>
              </div>
              <div className="def def--web">
                <dt className="label">
                  On the web
                </dt>
                <dd>
                  To take text from one place and put it in another. Two commands and two keys.
                </dd>
              </div>
            </dl>
            <figure className="halftone" style={{ "--deep": "2" }}>
              <div className="halftone__plate">
                <Halftone scene="paste" duo="magenta" pitch={4} loop={6} label="Two paragraphs of type. A word is marked, lifted out of one and set down in a space in the other, and then taken back." />
              </div>
            </figure>
          </aside>
        </section>
        <section className="band">
          <div className="span-6">
            <dl className="figures" style={{ "--figures": "4" }} aria-label="The story in figures">
              <div className="figure" style={{ "--len": "2.20" }}>
                <dt className="figure__n hed-1">
                  X
                </dt>
                <dd className="label">
                  Cut
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.20" }}>
                <dt className="figure__n hed-1">
                  C
                </dt>
                <dd className="label">
                  Copy
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.20" }}>
                <dt className="figure__n hed-1">
                  V
                </dt>
                <dd className="label">
                  Paste
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.20" }}>
                <dt className="figure__n hed-1">
                  Z
                </dt>
                <dd className="label">
                  Undo
                </dd>
              </div>
            </dl>
          </div>
        </section>
        <section className="band">
          <div className="span-6">
            <CutDesk>
              <header className="markup__head">
                <h2 className="label" id="cut-title">
                  The desk · Take the scissors
                </h2>
                <p className="desk__title hed-1" aria-hidden="true">
                  Take the scissors
                </p>
                <p className="agate">
                  Draw the scissors along a line to cut its words out, or tap one word. They are pasted on the note in the order you cut. Tap a word on the note, or its hole, to put it back. Then send the note.
                </p>
              </header>
            </CutDesk>
          </div>
        </section>
        <hr className="rule-cutoff" />
        <nav className="band" aria-label="Other pages">
          <div className="span-6 turns agate">
            <a href={withBase("/leading/")}>
              <span className="manicule" aria-hidden="true">
                ☜
              </span>
              {" Page 4: Leading"}
            </a>
            <a href={withBase("/puzzles/")} data-next="the back page, Puzzles">
              {"Back page: Puzzles "}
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
