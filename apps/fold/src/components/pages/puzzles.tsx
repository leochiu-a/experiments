import { withBase } from "@/lib/base-path";
// Converted from the original page markup by scripts/html-to-jsx.mjs. The three puzzles are client
// islands, made from the reader’s date.
import { GridPuzzle } from "@/components/puzzles/grid-puzzle";
import { PuzzleDayWords } from "@/components/puzzles/puzzle-day-words";
import { TypoPuzzle } from "@/components/puzzles/typo-puzzle";

export function PuzzlesPage() {
  return (
    <div data-taxi-view="" data-page="Back page Puzzles" data-path="/puzzles/" data-order="9">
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
          Back page Puzzles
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
              <a href={withBase("/cut-and-paste/")} data-story="cut-and-paste">
                <span className="patch patch--cm" />
                <span className="label">
                  Cut and paste
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/puzzles/")} aria-current="page" data-story="puzzles">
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
            Back page · Puzzles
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
            <div className="opener opener--web opener--puzzles slab" data-arrive="slab">
              <div className="opener__word fit">
                <h1 className="bill" style={{ "--w": "2.534", "--a": "0.766", "--d": "0.016", "--l": "-0.01", "--r": "2.531" }}>
                  Puzzles
                </h1>
              </div>
              <div className="opener__side">
                <p className="plate-tag label">
                  <i className="patch patch--solid patch--cy" />
                  Back page
                </p>
                <p className="dek">
                  {"For "}
                  <PuzzleDayWords />
                  . All are new at midnight. Play them here, or set them in metal
                </p>
              </div>
            </div>
          </header>
          <GridPuzzle name="sudoku" />
          <GridPuzzle name="crossword" />
          <TypoPuzzle />
        </section>
        <nav className="band" aria-label="Other pages">
          <div className="span-6 turns agate">
            <a href={withBase("/")}>
              <span className="manicule" aria-hidden="true">
                ☜
              </span>
              {" Front page"}
            </a>
            <a href={withBase("/colophon/")} data-next="the last page, the colophon">
              {"Last page: Colophon "}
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
