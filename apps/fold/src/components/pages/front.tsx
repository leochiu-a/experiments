import { withBase } from "@/lib/base-path";
// Converted from the original page markup by scripts/html-to-jsx.mjs.
import { Today } from "@/components/front/today";
import { WeatherEar } from "@/components/front/weather-ear";
import { Halftone } from "@/components/halftone";

export function FrontPage() {
  return (
    <div data-taxi-view="" data-page="A1 Front page" data-path="/" data-order="1">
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
          A1 Front page
        </span>
      </div>
      {/* Every page carries its own colour bar at its head, as each page on a web does. */}
      <div className="press-margin">
        <nav className="colour-bar colour-bar--all" aria-label="Pages">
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
      <div className="sheet">
        <svg className="crop crop--tl" aria-hidden="true">
          <use href="#crop" />
        </svg>
        <svg className="crop crop--tr" aria-hidden="true">
          <use href="#crop" />
        </svg>
        <svg className="crop crop--bl" aria-hidden="true">
          <use href="#crop" />
        </svg>
        <svg className="crop crop--br" aria-hidden="true">
          <use href="#crop" />
        </svg>
        {/* Above the fold */}
        <div className="half--top">
          <header className="flag">
            <WeatherEar />
            <h1 className="masthead">
              <a href={withBase("/")}>
                <span className="visually-hidden">
                  The Fold
                </span>
                <span className="masthead__half masthead__half--top" aria-hidden="true">
                  The Fold
                </span>
                <span className="masthead__half masthead__half--low" aria-hidden="true">
                  The Fold
                </span>
              </a>
            </h1>
            <div className="ear ear--right">
              <span className="label">
                Edition
              </span>
              <span className="numeral">
                No.1
              </span>
              <span className="agate">
                Free. Unfold to read.
              </span>
            </div>
          </header>
          <div className="edition-line agate">
            <Today />
            <span className="motto">
              Every story true. None of it new.
            </span>
            <span>
              First edition
            </span>
          </div>
          <section className="band front" aria-label="Above the fold">
            <header className="front__head span-6">
              <h2 id="lead-hed" className="billhed">
                <a href="#fold" aria-label="Best stories move to the top half">
                  <span className="billhed__wide" aria-hidden="true">
                    <span className="fit">
                      <span className="bill" style={{ "--w": "5.894" }}>
                        Best stories move
                      </span>
                    </span>
                    <span className="slab" data-arrive="slab">
                      <span className="fit">
                        <span className="bill" style={{ "--w": "4.65", "--a": "0.766", "--d": "0.225", "--l": "0.01", "--r": "4.707" }}>
                          to the top half
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="billhed__narrow" aria-hidden="true">
                    <span className="fit">
                      <span className="bill" style={{ "--w": "3.838" }}>
                        Best stories
                      </span>
                    </span>
                    <span className="fit">
                      <span className="bill" style={{ "--w": "3.956" }}>
                        move to the
                      </span>
                    </span>
                    <span className="slab" data-arrive="slab">
                      <span className="fit">
                        <span className="bill" style={{ "--w": "2.602", "--a": "0.766", "--d": "0.225", "--l": "0.01", "--r": "2.659" }}>
                          top half
                        </span>
                      </span>
                    </span>
                  </span>
                </a>
              </h2>
              <p className="dek">
                Papers go on sale folded, and editors notice what shows
              </p>
            </header>
            <article className="story lead span-4" id="fold" aria-labelledby="lead-hed">
              <figure className="halftone" style={{ "--deep": "3" }}>
                <div className="halftone__plate">
                  <Halftone scene="front" duo="yellow" label="A copy of The Fold, folded in half, lying on another. Only the top half of its front page shows, and the picture on that page is of the paper itself." />
                </div>
                <figcaption className="caption">
                  {"\n          This newspaper, folded. The story is below the fold. "}
                  <a href="#lead-turn">
                    {"Unfold to read it "}
                    <span className="manicule" aria-hidden="true">
                      ☞
                    </span>
                  </a>
                </figcaption>
              </figure>
            </article>
            <div className="span-2 berliner-wide front__side">
              <article className="story quick quick--web" id="web">
                <a className="mini mini--web slab" href={withBase("/web/")} aria-hidden="true" tabIndex={-1}>
                  <span className="mini__word" style={{ "--w": "1.439", "--a": "0.765", "--d": "0.02", "--l": "-0.01", "--r": "1.441" }}>
                    Web
                  </span>
                  <span className="plate-tag label">
                    <i className="patch patch--solid patch--c" />
                    Page 2
                  </span>
                </a>
                <h2 className="hed-2" data-fit="2">
                  <a href={withBase("/web/")}>
                    Paper now arrives on the web
                  </a>
                </h2>
                <p>
                  <span className="dateline">
                    Philadelphia, 1865.
                  </span>
                  {" William Bullock has built a press that does not take its paper by the sheet. It is fed from one continuous roll, which printers call a web, and it prints both sides as the paper passes."}
                </p>
                <p className="agate jump">
                  <a href={withBase("/web/")}>
                    {"Continued on page 2 "}
                    <span className="manicule" aria-hidden="true">
                      ☞
                    </span>
                  </a>
                </p>
              </article>
              <nav className="box bx" aria-label="Index">
                <h2 className="label bx__bar">
                  Index
                </h2>
                <ol className="index index--legs agate">
                  <li>
                    <a href="#lead-turn">
                      Fold
                    </a>
                    <span className="page">
                      1
                    </span>
                  </li>
                  <li>
                    <a href={withBase("/web/")}>
                      Web
                    </a>
                    <span className="page">
                      2
                    </span>
                  </li>
                  <li>
                    <a href={withBase("/markup/")}>
                      Markup
                    </a>
                    <span className="page">
                      3
                    </span>
                  </li>
                  <li>
                    <a href={withBase("/leading/")}>
                      Leading
                    </a>
                    <span className="page">
                      4
                    </span>
                  </li>
                  <li>
                    <a href={withBase("/cut-and-paste/")}>
                      Cut and paste
                    </a>
                    <span className="page">
                      5
                    </span>
                  </li>
                  <li className="later">
                    <span>
                      Case
                    </span>
                    <span className="page">
                      2nd ed.
                    </span>
                  </li>
                  <li className="later">
                    <span>
                      cc
                    </span>
                    <span className="page">
                      2nd ed.
                    </span>
                  </li>
                  <li className="later">
                    <span>
                      Cliché
                    </span>
                    <span className="page">
                      2nd ed.
                    </span>
                  </li>
                  <li>
                    <a href={withBase("/puzzles/")}>
                      Puzzles
                    </a>
                    <span className="page">
                      Back
                    </span>
                  </li>
                  <li>
                    <a href={withBase("/colophon/")}>
                      Colophon
                    </a>
                    <span className="page">
                      Last
                    </span>
                  </li>
                </ol>
              </nav>
            </div>
          </section>
        </div>
        <div className="fold" role="separator" aria-label="The fold">
          <span className="fold__mark label">
            Fold
          </span>
        </div>
        {/* Below the fold */}
        <section className="band turn" id="lead-turn" aria-label="The lead story, continued">
          <p className="label span-6">
            From above the fold · Best stories move to the top half
          </p>
          <div className="story span-2">
            <p>
              <span className="dateline">
                {"On the newsstand. "}
              </span>
              A broadsheet goes on sale folded across the middle, and only the top half of its front page shows on the stand. Editors have noticed. The story they most want read now goes on that half, above the fold. A search of newspaper archives found the phrase in print no earlier than 1941.
            </p>
          </div>
          <div className="story span-2 ruled">
            <p>
              The lower half is seen only by those who pay. It carries what can wait until the paper is open. This story is an example. A page of The New York Times is 22 inches long. The fold leaves 11 of them to sell the paper.
            </p>
          </div>
          <div className="story span-2 ruled">
            <p>
              The phrase has outlived the newsstand. Web designers use it for whatever a visitor sees before scrolling. In 2018 the usability firm Nielsen Norman Group found readers spending 57% of their viewing time above the fold. A screen has no fold. This one has been given one.
            </p>
            <p className="agate jump">
              <a href={withBase("/web/")}>
                {"Turn to page 2 "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
            </p>
          </div>
        </section>
        <section className="band band--figures" aria-label="The lead story in figures">
          <div className="span-6">
            <dl className="figures" style={{ "--figures": "4" }} aria-label="The lead story in figures">
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  22
                </dt>
                <dd className="label">
                  Inches in a page of the Times
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  11
                </dt>
                <dd className="label">
                  Of them left to sell the paper
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  57%
                </dt>
                <dd className="label">
                  Of viewing time above the fold
                </dd>
              </div>
              <div className="figure" style={{ "--len": "2.24" }}>
                <dt className="figure__n hed-1">
                  1941
                </dt>
                <dd className="label">
                  Earliest found in print
                </dd>
              </div>
            </dl>
          </div>
        </section>
        <section className="band" aria-label="Below the fold">
          <article className="story quick span-2" id="markup">
            <figure className="halftone" style={{ "--deep": "2" }}>
              <div className="halftone__plate">
                <Halftone scene="markup" duo="cyan" label="A blue pencil lying across a typed manuscript." />
              </div>
              <figcaption className="caption">
                {"\n          Pick up the pencil and mark the story.\n        "}
              </figcaption>
            </figure>
            <a className="mini mini--markup" href={withBase("/markup/")} aria-hidden="true" tabIndex={-1}>
              <span className="mini__word" style={{ "--w": "2.866", "--a": "0.766", "--d": "0.225", "--l": "-0.01", "--r": "2.863" }}>
                Markup
              </span>
              <span className="plate-tag label">
                <i className="patch patch--solid patch--m" />
                Page 3
              </span>
            </a>
            <h2 className="hed-2" data-fit="2">
              <a href={withBase("/markup/")}>
                Editor takes blue pencil to manuscript
              </a>
            </h2>
            <p>
              <span className="dateline">
                Chicago, 1906.
              </span>
              {" One straight line under a word means italic. Three mean capitals. A wavy one means bold. The University of Chicago Press has printed the marks an editor is to use, and the compositor is to obey them."}
            </p>
            <p className="agate jump">
              <a href={withBase("/markup/")}>
                {"Continued on page 3 "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
            </p>
          </article>
          <article className="story quick span-2 ruled" id="leading">
            <figure className="halftone" style={{ "--deep": "2" }}>
              <div className="halftone__plate">
                <Halftone scene="leading" label="Four lines of metal type with thin strips of lead between them. One strip is half drawn out." />
              </div>
              <figcaption className="caption">
                {"\n          Put a strip of lead between the lines, or take one out.\n        "}
              </figcaption>
            </figure>
            <a className="mini mini--leading" href={withBase("/leading/")} aria-hidden="true" tabIndex={-1}>
              <i className="leadbar">
                <i />
              </i>
              <span className="mini__row">
                <span className="mini__word" style={{ "--w": "2.74", "--a": "0.76", "--d": "0.205", "--l": "-0.01", "--r": "2.746" }}>
                  Leading
                </span>
                <span className="plate-tag label">
                  <i className="patch patch--solid patch--y" />
                  Page 4
                </span>
              </span>
              <i className="leadbar">
                <i />
              </i>
            </a>
            <h2 className="hed-2" data-fit="2">
              <a href={withBase("/leading/")}>
                Printers put lead between the lines
              </a>
            </h2>
            <p>
              <span className="dateline">
                In the composing room.
              </span>
              {" A compositor who wants more room between two lines of type puts a strip of metal between them. The strip is called a lead. Type with none is said to be set solid."}
            </p>
            <p className="agate jump">
              <a href={withBase("/leading/")}>
                {"Continued on page 4 "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
            </p>
          </article>
          <article className="story quick span-2 ruled berliner-wide" id="cut-and-paste">
            <figure className="halftone" style={{ "--deep": "2" }}>
              <div className="halftone__plate">
                <Halftone scene="cut" label="A pair of editor's scissors, open, on a page with a dashed line to cut along." />
              </div>
              <figcaption className="caption">
                {"\n          Cut words out of this paper and paste up a note.\n        "}
              </figcaption>
            </figure>
            <a className="mini mini--cut" href={withBase("/cut-and-paste/")} aria-hidden="true" tabIndex={-1}>
              <span className="pieces">
                <span className="piece piece--cut" style={{ "--w": "1.145", "--a": "0.661", "--d": "0.016", "--l": "-0.01", "--r": "1.151" }}>
                  Cut
                </span>
                <span className="piece piece--and" style={{ "--w": "1.307", "--a": "0.76", "--d": "0.014", "--l": "-0.01", "--r": "1.324" }}>
                  and
                </span>
                <span className="piece piece--paste" style={{ "--w": "1.751", "--a": "0.58", "--d": "0.225", "--l": "0.015", "--r": "1.756" }}>
                  paste
                </span>
              </span>
              <span className="plate-tag label">
                <i className="patch patch--solid patch--cm" />
                Page 5
              </span>
            </a>
            <h2 className="hed-2" data-fit="2">
              <a href={withBase("/cut-and-paste/")}>
                Editors’ scissors reach the screen
              </a>
            </h2>
            <p>
              <span className="dateline">
                Palo Alto, 1975.
              </span>
              {" Two researchers at Xerox have finished an editor in which text is moved in two steps, called cut and paste. The words come from publishing, where the work is done with blades and glue."}
            </p>
            <p className="agate jump">
              <a href={withBase("/cut-and-paste/")}>
                {"Continued on page 5 "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
            </p>
          </article>
        </section>
        <hr className="rule-section" />
        {/* Furniture: every thing in its own ruled box, under a bar of ink */}
        <section className="band furniture" aria-label="The rest of the paper">
          <div className="box bx span-2 furniture__second">
            <h2 className="label bx__bar">
              In the second edition
            </h2>
            <figure className="halftone" style={{ "--deep": "1.5" }}>
              <div className="halftone__plate">
                <Halftone scene="clock" pitch={4} loop={24} label="A clock over a column of type. Its hands are going round: the hours are passing." />
              </div>
            </figure>
            <article className="teaser" id="case">
              <h3 className="hed-2">
                Capitals move upstairs
              </h3>
              <p className="agate">
                Compositors split the alphabet between two cases.
              </p>
            </article>
            <article className="teaser" id="cc">
              <h3 className="hed-2">
                One letter, two readers
              </h3>
              <p className="agate">
                A sheet of carbon makes the copy. The initials outlive the paper.
              </p>
            </article>
            <article className="teaser" id="cliche">
              <h3 className="hed-2">
                Printers coin new word, everyone repeats it
              </h3>
              <p className="agate">
                A plate that prints the same thing every time.
              </p>
            </article>
          </div>
          <div className="box bx span-1 berliner-two" id="puzzles">
            <h2 className="label bx__bar">
              Puzzles
            </h2>
            <a className="puzzles__go" href={withBase("/puzzles/")}>
              <p className="agate puzzles__today">
                <b>
                  Crossword, sudoku, Spot the typo.
                </b>
                {" A new one of each every day."}
              </p>
              <div className="crossword" aria-hidden="true">
                <div className="cell">
                  <span className="n agate">
                    1
                  </span>
                </div>
                <div className="cell" />
                <div className="cell">
                  <span className="n agate">
                    2
                  </span>
                </div>
                <div className="cell" />
                <div className="cell">
                  <span className="n agate">
                    3
                  </span>
                </div>
                <div className="cell" />
                <div className="cell cell--block" />
                <div className="cell" />
                <div className="cell cell--block" />
                <div className="cell" />
                <div className="cell">
                  <span className="n agate">
                    4
                  </span>
                </div>
                <div className="cell" />
                <div className="cell" />
                <div className="cell" />
                <div className="cell" />
                <div className="cell" />
                <div className="cell cell--block" />
                <div className="cell" />
                <div className="cell cell--block" />
                <div className="cell" />
                <div className="cell">
                  <span className="n agate">
                    5
                  </span>
                </div>
                <div className="cell" />
                <div className="cell" />
                <div className="cell" />
                <div className="cell" />
              </div>
            </a>
            <ul className="puzzles agate">
              <li>
                <b>
                  Sudoku
                </b>
                {" "}
                <span>
                  Nine by nine
                </span>
              </li>
              <li>
                <b>
                  Crossword
                </b>
                {" "}
                <span>
                  Five by five
                </span>
              </li>
              <li>
                <b>
                  Spot the typo
                </b>
                {" "}
                <span>
                  Blue pencil, against the clock
                </span>
              </li>
            </ul>
            <p className="agate jump">
              <a href={withBase("/puzzles/")}>
                {"Play them on the back page "}
                <span className="manicule" aria-hidden="true">
                  ☞
                </span>
              </a>
            </p>
          </div>
          <div className="box bx span-1 berliner-first">
            <h2 className="label bx__bar">
              Corrections
            </h2>
            <figure className="halftone" style={{ "--deep": "1.5" }}>
              <div className="halftone__plate">
                <Halftone scene="correct" duo="cyan" pitch={4} loop={5} label="A column of type. One word is struck out in blue pencil and the right one written in above it." />
              </div>
            </figure>
            <div className="correction">
              <span className="dateline">
                Lorem ipsum
              </span>
              <p>
                It is often said that printers have used this filler text since the 1500s. A study in 2012 traced it to Letraset sheets of the 1960s, taken from a 1914 edition of Cicero in which the word dolorem breaks across two pages.
              </p>
            </div>
            <div className="correction">
              <span className="dateline">
                P’s and Q’s
              </span>
              <p>
                Minding them is often said to come from compositors, who read their type in mirror image. The Oxford English Dictionary gives the origin as unknown. No early use has been found in a printing house.
              </p>
            </div>
          </div>
          <div className="span-2 berliner-wide furniture__last">
            <div className="box bx bx--ink obits">
              <h2 className="label bx__bar">
                Obituaries
              </h2>
              <figure className="halftone" style={{ "--deep": "1.5" }}>
                <div className="halftone__plate">
                  <Halftone scene="candle" duo="yellow" pitch={4} loop={6} label="A candle burning in the dark. Its flame moves." />
                </div>
              </figure>
              <div className="obit">
                <h3 className="hed-3">
                  Flash Player
                </h3>
                <p className="agate">
                  May 1996 to 31 December 2020. Aged 24. Survived by HTML5, WebGL and WebAssembly.
                </p>
              </div>
              <div className="obit">
                <h3 className="hed-3">
                  The blink tag
                </h3>
                <p className="agate">
                  1994 to 6 August 2013. Aged 18. Went quietly, then loudly, then quietly. Survived by CSS animations.
                </p>
              </div>
              <div className="obit">
                <h3 className="hed-3">
                  Internet Explorer
                </h3>
                <p className="agate">
                  August 1995 to 15 June 2022. Aged 26. Survived by Microsoft Edge, which still does an impression.
                </p>
              </div>
              <div className="obit">
                <h3 className="hed-3">
                  Google Reader
                </h3>
                <p className="agate">
                  7 October 2005 to 1 July 2013. Aged 7. Mourned out of all proportion to its size.
                </p>
              </div>
              <p className="agate obits__last">
                <b>
                  Not dead:
                </b>
                {" the marquee tag. It is out of favour, but every browser must still run it."}
              </p>
            </div>
            <div className="box bx lost">
              <h2 className="label bx__bar">
                Lost and found
              </h2>
              <figure className="halftone" style={{ "--deep": "1.5" }}>
                <div className="halftone__plate">
                  <Halftone scene="glass" pitch={4} loop={7} label="A reading glass going to and fro over a column of type, looking for something." />
                </div>
              </figure>
              <p className="agate">
                <b>
                  FOUND.
                </b>
                {" One widow, the last line of a paragraph, alone at the top of column three. Owner may claim it with proof of the paragraph."}
              </p>
              <p className="agate">
                <b>
                  LOST.
                </b>
                {" An orphan, a first line left behind at the foot of a column. Answers to "}
                <code>
                  orphans: 2
                </code>
                .
              </p>
            </div>
          </div>
        </section>
        <section className="band" aria-label="Classified">
          <div className="span-6 box bx">
            <h2 className="label bx__bar">
              Classified
            </h2>
            <div className="classifieds classifieds--display agate">
              <div className="classified classified--display">
                <figure className="halftone" style={{ "--deep": "1.5" }}>
                  <div className="halftone__plate">
                    <Halftone scene="bell" duo="yellow" pitch={4} loop={4} label="A handbell being rung, and the sound of it going out to both sides." />
                  </div>
                </figure>
              </div>
              <p className="classified">
                <b>
                  Type found.
                </b>
                {" Four faces for steady work on a daily paper: Pavilion for the masthead, Atelier Fleur for headlines, Newsreader for text, Britti Sans for small print. Thanks to all who applied."}
              </p>
              <p className="classified">
                <b>
                  Printed on
                </b>
                {" the web, a continuous roll. See page 2."}
              </p>
              <p className="classified">
                <b>
                  How it was made.
                </b>
                {" The type, the pictures and the press are set out on the last page. "}
                <a href={withBase("/colophon/")}>
                  {"Colophon "}
                  <span className="manicule" aria-hidden="true">
                    ☞
                  </span>
                </a>
              </p>
              <p className="classified">
                <b>
                  No photographs.
                </b>
                {" Every picture in this paper is a halftone, screened at 45 degrees. Dots may be inspected on request."}
              </p>
              <p className="classified">
                <b>
                  Four inks,
                </b>
                {" one owner. Cyan, magenta, yellow and black, used daily. Will not separate."}
              </p>
              <p className="classified">
                <b>
                  Checked.
                </b>
                {" Every fact in this paper was read in a source before it was set."}
              </p>
              <p className="classified">
                <b>
                  Night edition.
                </b>
                {" Printed on dark paper for those who read late. Ask at the foot of the page."}
              </p>
              <p className="classified">
                <b>
                  Weather.
                </b>
                {" The forecast in the corner is for where you are, from Open-Meteo. It is the one thing in this paper that is new."}
              </p>
              <p className="classified">
                <b>
                  Press run.
                </b>
                {" This page came off the press as you arrived. "}
                <a href={withBase("/?intro")} data-taxi-ignore="">
                  {"Run it again "}
                  <span className="manicule" aria-hidden="true">
                    ☞
                  </span>
                </a>
              </p>
              <p className="classified">
                <b>
                  Proof sheet.
                </b>
                {" The colours, type and marks of this paper are set out for inspection. "}
                <a href={withBase("/design/")}>
                  {"See the proof sheet "}
                  <span className="manicule" aria-hidden="true">
                    ☞
                  </span>
                </a>
              </p>
            </div>
          </div>
        </section>
        <nav className="band" aria-label="Other pages">
          <div className="span-6 turns agate">
            <a href={withBase("/colophon/")}>
              Last page: Colophon
            </a>
            <a href={withBase("/web/")} data-next="page 2, Web">
              {"Page 2: Web "}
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
