import { withBase } from "@/lib/base-path";
// Converted from the original page markup by scripts/html-to-jsx.mjs.
import { Halftone } from "@/components/halftone";
import { WebReels } from "@/components/web/web-reels";

export function WebPage() {
  return (
    <>
      <div data-taxi-view="" data-page="Page 2 Web" data-path="/web/" data-order="2">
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
            Page 2 Web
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
                <a href={withBase("/web/")} aria-current="page" data-story="web">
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
        <div className="sheet page" data-reels="">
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
              Page 2 · Web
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
              <div className="opener opener--web slab" data-arrive="slab">
                <div className="opener__word fit">
                  <span className="bill" style={{ "--w": "1.439", "--a": "0.765", "--d": "0.02", "--l": "-0.01", "--r": "1.441" }} aria-hidden="true">
                    Web
                  </span>
                </div>
                <div className="opener__side">
                  <p className="plate-tag label">
                    <i className="patch patch--solid patch--c" />
                    Page 2 · The cyan plate
                  </p>
                  <h1 className="banner" data-fit="2">
                    Paper now arrives on the web
                  </h1>
                  <p className="dek">
                    Presses are fed from one continuous roll. Printers call it a web
                  </p>
                </div>
              </div>
            </header>
            <article className="story page__body span-4">
              <figure className="halftone" style={{ "--deep": "3" }}>
                <div className="halftone__plate">
                  <Halftone scene="web" label="A reel of paper feeding a press. The paper comes off the reel as one continuous web and turns down over a roller." />
                </div>
                <figcaption className="caption">
                  One reel, one sheet, several miles long.
                </figcaption>
              </figure>
              <div className="legs">
                <p>
                  <span className="dateline">
                    {"Philadelphia, 1865. "}
                  </span>
                  William Bullock has built a press that does not take its paper by the sheet. It is fed from one continuous roll, which printers call a web, and it prints both sides as the paper passes. Knives on the cylinders cut the sheets off afterwards. Mr Bullock was granted a patent on 14 April 1863 for feeding paper “from a continuous roll or web”.
                </p>
                <p>
                  The inventor did not see what followed. On 3 April 1867 his leg was injured in a press he was setting up for the Public Ledger in this city. He died on 12 April, during the operation to remove it. The web kept running. A newspaper press now delivers 110,000 copies an hour.
                </p>
                <p>
                  A second web arrived in 1990. Tim Berners-Lee, writing the code for a system he had first called Mesh, named it the World Wide Web. His reason was mathematical: pages joined by links form a graph, or web. He did not have paper in mind. This newspaper is printed on both.
                </p>
              </div>
            </article>
            <aside className="span-2 berliner-wide defs" aria-label="The word: Web">
              <dl className="word">
                <div className="def">
                  <dt className="label">
                    In print
                  </dt>
                  <dd>
                    One continuous roll of paper, fed through a press without stopping.
                  </dd>
                </div>
                <div className="def def--web">
                  <dt className="label">
                    On the web
                  </dt>
                  <dd>
                    Pages joined by links. Named in 1990, for the shape and not for the paper.
                  </dd>
                </div>
              </dl>
              <figure className="halftone" style={{ "--deep": "2" }}>
                <div className="halftone__plate">
                  <Halftone scene="links" duo="cyan" pitch={4} loop={7} label="Five small pages. Lines are drawn from one to the next until all are joined, and a link on each is underlined as it is reached." />
                </div>
              </figure>
            </aside>
          </section>
          <section className="band">
            <div className="span-4">
              <dl className="figures" style={{ "--figures": "3" }} aria-label="The story in figures">
                <div className="figure" style={{ "--len": "3.92" }}>
                  <dt className="figure__n hed-1">
                    1863
                  </dt>
                  <dd className="label">
                    Bullock’s patent
                  </dd>
                </div>
                <div className="figure" style={{ "--len": "3.92" }}>
                  <dt className="figure__n hed-1">
                    110,000
                  </dt>
                  <dd className="label">
                    Copies an hour
                  </dd>
                </div>
                <div className="figure" style={{ "--len": "3.92" }}>
                  <dt className="figure__n hed-1">
                    1990
                  </dt>
                  <dd className="label">
                    The second web is named
                  </dd>
                </div>
              </dl>
            </div>
            <div className="span-2 berliner-wide bx">
              <h2 className="label bx__bar">
                The desk
              </h2>
              <p className="hed-1">
                Run the press
              </p>
              <p className="agate">
                It is running now. This page comes up off the reel at the foot of the screen and winds on to the one at the top. Scroll faster and the press runs faster, until the colours slip out of register.
              </p>
            </div>
          </section>
          <hr className="rule-cutoff" />
          <nav className="band" aria-label="Other pages">
            <div className="span-6 turns agate">
              <a href={withBase("/")}>
                <span className="manicule" aria-hidden="true">
                  ☜
                </span>
                {" Page 1: Fold"}
              </a>
              <a href={withBase("/markup/")} data-next="page 3, Markup">
                {"Page 3: Markup "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
            </div>
          </nav>
        </div>
      </div>
      {/* Keeps the page's place on the roll while the reels hold it. */}
      <WebReels />
    </>
  );
}
