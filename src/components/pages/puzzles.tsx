// Converted from the original page markup by scripts/html-to-jsx.mjs.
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
              <a href="/puzzles/" aria-current="page" data-story="puzzles">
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
            Back page · Puzzles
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
                  <span data-puzzle-day="">
                    today
                  </span>
                  . All are new at midnight. Play them here, or set them in metal
                </p>
              </div>
            </div>
          </header>
          <section className="puzzle span-3 box bx" data-puzzle="sudoku" aria-labelledby="sudoku-title">
            <p className="label bx__bar">
              Nine by nine
            </p>
            <header className="puzzle__head">
              <h2 className="hed-1" id="sudoku-title">
                Sudoku
              </h2>
              <p className="agate puzzle__time">
                <span className="visually-hidden">
                  {"Time taken "}
                </span>
                <span data-puzzle-time="">
                  0:00
                </span>
              </p>
            </header>
            <p className="agate puzzle__how">
              Every row, every column and every box of nine takes each figure from 1 to 9 once. Tap a square, then a figure.
            </p>
            <div className="pgrid" data-puzzle-board="" role="group" aria-label="Sudoku grid">
              <noscript>
                <p className="agate">
                  The puzzles are made by a script from today’s date, and need it to run.
                </p>
              </noscript>
            </div>
            <div className="puzzle__desk" data-puzzle-desk="">
              <div className="pkeys" data-puzzle-keys="" />
            </div>
            <p className="agate puzzle__said" data-puzzle-said="" aria-live="polite" />
            <p className="puzzle__turns">
              <button type="button" className="puzzle__stone" data-puzzle-stone="">
                {"Set it in metal "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </button>
              <button type="button" className="puzzle__again" data-puzzle-again="" hidden>
                Start again
              </button>
            </p>
          </section>
          <section className="puzzle span-3 box bx" data-puzzle="crossword" aria-labelledby="crossword-title">
            <p className="label bx__bar">
              Five by five
            </p>
            <header className="puzzle__head">
              <h2 className="hed-1" id="crossword-title">
                Crossword
              </h2>
              <p className="agate puzzle__time">
                <span className="visually-hidden">
                  {"Time taken "}
                </span>
                <span data-puzzle-time="">
                  0:00
                </span>
              </p>
            </header>
            <p className="agate puzzle__how">
              Tap a square, then a letter. Tap the square again to turn from across to down.
            </p>
            <div className="pgrid" data-puzzle-board="" role="group" aria-label="Crossword grid">
              <noscript>
                <p className="agate">
                  The puzzles are made by a script from today’s date, and need it to run.
                </p>
              </noscript>
            </div>
            <div className="puzzle__desk" data-puzzle-desk="">
              <p className="puzzle__clue" data-puzzle-clue="" aria-live="polite" />
              <div className="pkeys" data-puzzle-keys="" />
            </div>
            <p className="agate puzzle__said" data-puzzle-said="" aria-live="polite" />
            <p className="puzzle__turns">
              <button type="button" className="puzzle__stone" data-puzzle-stone="">
                {"Set it in metal "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </button>
              <button type="button" className="puzzle__again" data-puzzle-again="" hidden>
                Start again
              </button>
            </p>
            <div className="puzzle__clues agate">
              <div>
                <h3 className="label">
                  Across
                </h3>
                <ol data-puzzle-clues="across" />
              </div>
              <div>
                <h3 className="label">
                  Down
                </h3>
                <ol data-puzzle-clues="down" />
              </div>
            </div>
          </section>
          <section className="puzzle puzzle--typo span-6 box bx" data-puzzle="typo" aria-labelledby="typo-title">
            <p className="label bx__bar">
              Blue pencil, against the clock
            </p>
            <header className="puzzle__head">
              <h2 className="hed-1" id="typo-title">
                Spot the typo
              </h2>
              <p className="agate puzzle__time">
                <span data-typo-left="">
                  5 to find
                </span>
                {" · "}
                <span className="visually-hidden">
                  {"Time taken "}
                </span>
                <span data-puzzle-time="">
                  0:00
                </span>
              </p>
            </header>
            <p className="agate puzzle__how">
              Five slips have been set into this paragraph of the paper. Tap each word that is wrong, and the blue pencil puts it right. A word that was right costs five seconds.
            </p>
            <div className="markup__sheet">
              <p className="markup__copy typo__copy" data-typo-copy="" />
            </div>
            <script type="application/json" data-typo-bank="" dangerouslySetInnerHTML={{ __html: "[\"A broadsheet goes on sale folded across the middle, and only the top half of its front page shows on the stand. Editors have noticed. The story they most want read now goes on that half, above the fold. A search of newspaper archives found the phrase in print no earlier than 1941.\",\"The lower half is seen only by those who pay. It carries what can wait until the paper is open. This story is an example. A page of The New York Times is 22 inches long. The fold leaves 11 of them to sell the paper.\",\"The phrase has outlived the newsstand. Web designers use it for whatever a visitor sees before scrolling. In 2018 the usability firm Nielsen Norman Group found readers spending 57% of their viewing time above the fold. A screen has no fold. This one has been given one.\",\"William Bullock has built a press that does not take its paper by the sheet. It is fed from one continuous roll, which printers call a web, and it prints both sides as the paper passes. Knives on the cylinders cut the sheets off afterwards. Mr Bullock was granted a patent on 14 April 1863 for feeding paper “from a continuous roll or web”.\",\"The inventor did not see what followed. On 3 April 1867 his leg was injured in a press he was setting up for the Public Ledger in this city. He died on 12 April, during the operation to remove it. The web kept running. A newspaper press now delivers 110,000 copies an hour.\",\"A second web arrived in 1990. Tim Berners-Lee, writing the code for a system he had first called Mesh, named it the World Wide Web. His reason was mathematical: pages joined by links form a graph, or web. He did not have paper in mind. This newspaper is printed on both.\",\"Computers were taught the same habit. In 1969 three men at IBM, Charles Goldfarb, Edward Mosher and Raymond Lorie, made a language that kept what a document says apart from how it is to look. They gave it their initials: GML.\",\"A compositor who wants more room between two lines of type puts a strip of metal between them. The strip is called a lead, and the word is said as the metal is. Type with leads between its lines is leaded. Type with none is set solid.\",\"A printer would count it differently. Twelve-point type with three points of lead makes fifteen points from line to line, and the leading is the three. No lead was used in the setting of this story. The strips on the desk below are drawn.\",\"Larry Tesler and Tim Mott have finished an editor in which text is moved in two steps. The first is called cut and the second paste. The words are not new. Before computers, Mr Tesler says, cut and paste was publishing jargon, and he knows the work. From 1968 to 1970 he pasted up a catalogue with blades and glue.\",\"The commands have travelled. At Apple, for the Lisa of 1983, Mr Tesler chose the keys himself. Cut went on X, because X was a standard mark of deletion, with C and V beside it and Z for undo. Mr Tesler died in February 2020, aged 74. The scissors were unavailable for comment.\"]" }} />
            <p className="agate puzzle__said" data-puzzle-said="" aria-live="polite" />
            <p className="puzzle__turns">
              <button type="button" className="puzzle__again" data-puzzle-again="" hidden>
                Start again
              </button>
            </p>
          </section>
        </section>
        <nav className="band" aria-label="Other pages">
          <div className="span-6 turns agate">
            <a href="/">
              <span className="manicule" aria-hidden="true">
                ☜
              </span>
              {" Front page"}
            </a>
            <a href="/colophon/" data-next="the last page, the colophon">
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
