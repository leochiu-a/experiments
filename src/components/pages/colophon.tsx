// Converted from the original page markup by scripts/html-to-jsx.mjs.
export function ColophonPage() {
  return (
    <div data-taxi-view="" data-page="Last page Colophon" data-path="/colophon/" data-order="10">
      <div className="pressrun" data-pressrun="line" aria-hidden="true" />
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
          Last page Colophon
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
              <a href="/puzzles/" data-story="puzzles">
                <span className="patch patch--cy" />
                <span className="label">
                  Puzzles
                </span>
              </a>
            </li>
            <li>
              <a href="/colophon/" aria-current="page" data-story="colophon">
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
      <div className="sheet page colophon">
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
            Last page · Colophon
          </span>
          <a href="/">
            <span className="manicule" aria-hidden="true">
              ☜
            </span>
            {" Front page"}
          </a>
        </header>
        {/* The note. The page is held while it is scrolled through, and its type runs out (scripts/pie.ts). */}
        <section className="pie" data-pie="">
          <div className="pie__stage" data-pie-stage="">
            <h1 className="label pie__title">
              Colophon
            </h1>
            <p className="pie__text" data-pie-text="">
              <i className="pie__side pie__side--left" aria-hidden="true" />
              <i className="pie__side pie__side--right" aria-hidden="true" />
              This paper was printed in a browser, on one continuous roll, by a press that is drawn and not filmed. Its pictures are dots at forty-five degrees. Its words are stamped one at a time in cyan, magenta, yellow and black, and its headlines are fitted to their columns. Every story in it is true and none of it is new, except the weather. The run is over, and this type is not kept. Scroll on, and it is let go.
            </p>
            <svg className="reg pie__device" aria-hidden="true">
              <use href="#reg" />
            </svg>
          </div>
        </section>
        {/* The last screen. It is laid out to be folded: what is above the middle is what shows when it is (scripts/lastcopy.ts). */}
        <section className="lastcopy" data-lastcopy="">
          <div className="lastcopy__half">
            <p className="label">
              The last copy
            </p>
            <p className="lastcopy__mast">
              The Fold
            </p>
            <p className="dek">
              The run is over
            </p>
          </div>
          <div className="lastcopy__half">
            <p className="agate lastcopy__by">
              <b>
                Made by
              </b>
              {" "}
              <a href="https://itsoffbrand.com" target="_blank" rel="noopener">
                OFF+BRAND.
              </a>
            </p>
            <p className="lastcopy__again">
              <a href="/" data-taxi-ignore="">
                {"Read it again from the top "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
            </p>
            <p className="turns agate">
              <a href="/puzzles/">
                <span className="manicule" aria-hidden="true">
                  ☜
                </span>
                {" Back page: Puzzles"}
              </a>
              <a href="/design/#printed">
                {"How it is printed: the proof sheet "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
              <a href="/">
                {"Front page "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
            </p>
          </div>
          {/* Shown when the last copy has been cut and folded. */}
          <div className="endroll__panel" data-endroll-panel="">
            <a className="spike__key spike__key--go" href="/" data-taxi-ignore="">
              {"Read it again "}
              <span className="manicule" aria-hidden="true">
                ☞
              </span>
            </a>
            <button type="button" className="spike__key" data-endroll-open="">
              Open it out
            </button>
            <button type="button" className="spike__key" data-endroll-throw="">
              Throw it away
            </button>
            <a className="spike__key" href="https://itsoffbrand.com" target="_blank" rel="noopener">
              {"Made by OFF+BRAND. "}
              <span className="manicule" aria-hidden="true">
                ☞
              </span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
