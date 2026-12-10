import { withBase } from "@/lib/base-path";
// The review panel, shown only with html[data-review] (?review in the address): what is new to
// judge, settings to try, and the proof sheet. Converted from the original markup.
import { ProofControls, ProoferPanel } from "@/components/shell/proof-controls";

export function Proofer() {
  return (
    <ProoferPanel>
      <summary>
        <span className="label">
          Review
        </span>
      </summary>
      <div className="proofer__body" data-lenis-prevent="">
        <fieldset>
          <legend className="label">
            To judge
          </legend>
          <ol className="proofer__list">
            <li>
              <a href={withBase("/markup/")}>
                <span>
                  <b>
                    Contents
                  </b>
                  <br />
                  New. The page’s name in the bar below is a button. Press it and the contents come up from behind the bar: every page with its colour, its word and its headline, and on a phone the three switches. Press it again, press anywhere else, or on a phone draw them down, and they go back. This menu is now off the page unless the address has ?review
                </span>
                <span className="proofer__go">
                  {"Try it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/")} data-taxi-ignore="">
                <span>
                  <b>
                    One roll
                  </b>
                  <br />
                  Scroll from the front page to the puzzles without a stop. Each page is joined to the foot of the one before, with a cut line and its own colour bar between them, and the address changes as you cross. A link still runs the press
                </span>
                <span className="proofer__go">
                  {"Scroll it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/leading/")}>
                <span>
                  <b>
                    Lead between the lines
                  </b>
                  <br />
                  New, and in use. The Leading page comes on to the screen set solid. As it is scrolled past a line two thirds of the way down the screen, a lead slides in between each of its rows, and over each line of its story, and what is below moves down
                </span>
                <span className="proofer__go">
                  {"Scroll it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/markup/")}>
                <span>
                  <b>
                    Markup to Leading, down the press
                  </b>
                  <br />
                  Changed. At the foot of Markup, keep scrolling: one move, with the camera facing the same way throughout. It draws straight back from the page, out over the deck below, then comes straight down past the lip of the deck and in to the page. The paper goes up as it does under a scroll, and what is on it is the paper so far: Leading under Markup, then the front page, Web and Markup again. Scrolled back it goes back
                </span>
                <span className="proofer__go">
                  {"Scroll on "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/puzzles/")}>
                <span>
                  <b>
                    The end of the paper
                  </b>
                  <br />
                  Changed. The colophon is on the roll now. At the foot of the puzzles, keep scrolling: you are on the press, and your scroll moves the camera on down the line to the colophon while the whole paper runs past. Scroll back and it all goes back. At the foot of the colophon the last copy is cut, folded and left hanging, and can be thrown in the basket
                </span>
                <span className="proofer__go">
                  {"Scroll on "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/?intro")} data-taxi-ignore="">
                <span>
                  <b>
                    The intro
                  </b>
                  <br />
                  Changed. The web is printed from its first frame, and a click no longer skips it: a scroll or Escape does. It plays every time a page is loaded
                </span>
                <span className="proofer__go">
                  {"Play it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/?intro=folded")} data-taxi-ignore="">
                <span>
                  <b>
                    The intro, cut and folded
                  </b>
                  <br />
                  The other ending, to compare: it stops on the whole sheet, cuts it, folds it and closes in
                </span>
                <span className="proofer__go">
                  {"Play it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href="#press-view" data-press-view="">
                <span>
                  <b>
                    Press view
                  </b>
                  <br />
                  New. Step back and see the whole paper on the press. Drag to run it, tap to read the page in front. Also the Press button in the bar below
                </span>
                <span className="proofer__go">
                  {"Step back "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/?fold")}>
                <span>
                  <b>
                    The hero, in the round
                  </b>
                  <br />
                  New. Scroll slowly from the top: the paper in the picture turns, and its lower half comes down
                </span>
                <span className="proofer__go">
                  {"Front page "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/web/")}>
                <span>
                  <b>
                    Web story: the reels
                  </b>
                  <br />
                  Changed for the roll. Each roller curls only while the Web page alone lies on it, and lies flat again as the page before or after comes near
                </span>
                <span className="proofer__go">
                  {"Run it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/#puzzles")}>
                <span>
                  <b>
                    Section pictures
                  </b>
                  <br />
                  New. A small moving halftone at the head of each box on the front page: a clock, pencil marks, a candle, a reading glass and a handbell. They stop under a mouse so the dots can be looked at
                </span>
                <span className="proofer__go">
                  {"See them "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/")} data-taxi-ignore="">
                <span>
                  <b>
                    Over the fold
                  </b>
                  <br />
                  New. Scroll the front page down to the fold: the camera steps back and to one side, into the press room, and the lower half swings down from behind. Scroll back up and it folds away again
                </span>
                <span className="proofer__go">
                  {"Scroll it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/?fold=plain")} data-taxi-ignore="">
                <span>
                  <b>
                    The unfold, as it was
                  </b>
                  <br />
                  The earlier one, to compare: seen square on, and it stays open once it has landed
                </span>
                <span className="proofer__go">
                  {"Fold it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/markup/")}>
                <span>
                  <b>
                    Markup story
                  </b>
                  <br />
                  New. The story obeys its own marks. Scroll its first paragraph up the screen: a blue pencil underlines a word and it goes italic, three lines and one goes to capitals, a wavy line and one goes bold, a caret and the missing word drops in, and a word struck out falls from its line until stet is written over it
                </span>
                <span className="proofer__go">
                  {"Scroll it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/")}>
                <span>
                  <b>
                    Colour bar
                  </b>
                  <br />
                  Changed. Case, cc and Cliché have no pages and all led to one box. Their patches are now Puzzles and Colophon
                </span>
                <span className="proofer__go">
                  {"See it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/leading/#leading-title")}>
                <span>
                  <b>
                    Leading story
                  </b>
                  <br />
                  Put strips of lead between lines of type and take them out
                </span>
                <span className="proofer__go">
                  {"Try it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/#puzzles")}>
                <span>
                  <b>
                    Content printing in
                  </b>
                  <br />
                  Reworked. As you scroll, each headline prints in three passes, and all the text is stamped a word at a time: a block of cyan, magenta, yellow or black, cut away to leave the word. Now on every kind of text, not only story paragraphs
                </span>
                <span className="proofer__go">
                  {"Scroll it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/markup/")}>
                <span>
                  <b>
                    Pictures that move
                  </b>
                  <br />
                  New. Scroll past a story picture: the pencil draws its line, the leads go in, the scissors cut
                </span>
                <span className="proofer__go">
                  {"Scroll it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/leading/#leading-title")}>
                <span>
                  <b>
                    The cut
                  </b>
                  <br />
                  New. Scroll from Leading on to Cut and paste: a pair of scissors runs along the cut line between the two pages, snipping, and the paper parts behind them. Scroll back and it is whole again
                </span>
                <span className="proofer__go">
                  {"Scroll on "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/cut-and-paste/#cut-title")}>
                <span>
                  <b>
                    Cut and paste story
                  </b>
                  <br />
                  Changed. The scissors are in your hand. Over the clippings a mouse carries them: press and draw them along a line and every word they cross is cut out and pasted on the note. A finger drawn sideways does the same. A tap still cuts one word
                </span>
                <span className="proofer__go">
                  {"Try it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/no-such-page")} data-taxi-ignore="">
                <span>
                  <b>
                    The 404 page
                  </b>
                  <br />
                  Changed. A page smoothed out is flat paper with thin creases, and Read it runs the press to its page with no intro. Pick the balls up and throw them. Tap one to smooth it out and read it
                </span>
                <span className="proofer__go">
                  {"See it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/markup/")} data-taxi-ignore="">
                <span>
                  <b>
                    The intro on any page
                  </b>
                  <br />
                  Changed. Open any page in a new tab, or refresh it: the press runs and stops on that page, not only on the front page
                </span>
                <span className="proofer__go">
                  {"Try Markup "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/colophon/")} data-taxi-ignore="">
                <span>
                  <b>
                    Colophon: the last page
                  </b>
                  <br />
                  Rebuilt again. One paragraph, centred and set to a point. Scroll, and its letters run out through the point and fall in a heap at the foot of the screen. Scroll back and they go home. The nine boxes on how the paper is printed are on the proof sheet
                </span>
                <span className="proofer__go">
                  {"Read it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/")} data-taxi-ignore="">
                <span>
                  <b>
                    Weather
                  </b>
                  <br />
                  New. The weather in the corner of the front page is for where you are: the town, the temperature and a line of forecast. The date under the masthead is your own today
                </span>
                <span className="proofer__go">
                  {"Front page "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/puzzles/#typo-title")}>
                <span>
                  <b>
                    Spot the typo
                  </b>
                  <br />
                  Third puzzle on the back page: five slips in a paragraph of the paper. Tap each wrong word and the blue pencil puts it right. New: a finished puzzle is stamped Passed for press, with its time
                </span>
                <span className="proofer__go">
                  {"Play "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/puzzles/")}>
                <span>
                  <b>
                    Puzzles
                  </b>
                  <br />
                  New. The back page: today’s sudoku and crossword, new at midnight. Tap a square, then a key. Then press Set it in metal: the same puzzle as metal type in the press room. Solve it and a proof is pulled
                </span>
                <span className="proofer__go">
                  {"Play "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/design/#motion")}>
                <span>
                  <b>
                    Press motion
                  </b>
                  <br />
                  Five small samples. Tap each to play it
                </span>
                <span className="proofer__go">
                  {"Samples "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/#puzzles")}>
                <span>
                  <b>
                    Puzzles box
                  </b>
                  <br />
                  The box that sends readers to the back page
                </span>
                <span className="proofer__go">
                  {"See it "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/design/#type")}>
                <span>
                  <b>
                    Type
                  </b>
                  <br />
                  Pavilion over Atelier, as chosen
                </span>
                <span className="proofer__go">
                  {"Specimen "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={withBase("/design/#decisions")}>
                <span>
                  <b>
                    Still to decide
                  </b>
                  <br />
                  Capitals, dot size, day or night, the crease, the marks
                </span>
                <span className="proofer__go">
                  {"The list "}
                  <span aria-hidden="true">
                    ☞
                  </span>
                </span>
              </a>
            </li>
            <li>
              <div className="proofer__turn">
                <span>
                  <b>
                    Page change
                  </b>
                  <br />
                  The press runs the web on by one page. To see the other way of doing it, set Page change to “Along the press line” under To try, then go to the other page
                </span>
                <span className="proofer__pair">
                  <a href={withBase("/")} className="proofer__go">
                    {"Front page "}
                    <span aria-hidden="true">
                      ☞
                    </span>
                  </a>
                  <a href={withBase("/design/")} className="proofer__go">
                    {"Proof sheet "}
                    <span aria-hidden="true">
                      ☞
                    </span>
                  </a>
                </span>
              </div>
            </li>
          </ol>
        </fieldset>
        <ProofControls />
        <fieldset>
          <legend className="label">
            Proof sheet, by section
          </legend>
          <div className="proofer__sections">
            <a href={withBase("/design/#colour")}>
              Colour
            </a>
            <a href={withBase("/design/#type")}>
              Type
            </a>
            <a href={withBase("/design/#grid")}>
              Grid
            </a>
            <a href={withBase("/design/#marks")}>
              Marks
            </a>
            <a href={withBase("/design/#pictures")}>
              Pictures
            </a>
            <a href={withBase("/design/#components")}>
              Components
            </a>
            <a href={withBase("/design/#motion")}>
              Motion
            </a>
            <a href={withBase("/design/#printed")}>
              How it is printed
            </a>
            <a href={withBase("/design/#decisions")}>
              Decisions
            </a>
          </div>
        </fieldset>
      </div>
    </ProoferPanel>
  );
}
