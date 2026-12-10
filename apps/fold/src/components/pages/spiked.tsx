import { withBase } from "@/lib/base-path";
// Converted from the original 404 page markup by scripts/html-to-jsx.mjs: "This page was spiked".
// The stage and basket, which script brings alive, are the client island SpikeAndBasket.
import { SpikeAndBasket, type SpikedPageLink } from "@/components/front/spike-and-basket";

// The pages of this edition, screwed up in the basket.
const SPIKED: SpikedPageLink[] = [
  { page: "1", hed: "Best stories move to the top half", href: "/" },
  { page: "2", hed: "Paper now arrives on the web", href: "/web/" },
  { page: "3", hed: "Editor takes blue pencil to manuscript", href: "/markup/" },
  { page: "4", hed: "Printers put lead between the lines", href: "/leading/" },
  { page: "5", hed: "Editors’ scissors reach the screen", href: "/cut-and-paste/" },
];

export function SpikedPage() {
  return (
    <div data-taxi-view="" data-page="Spiked" data-path="/404/" data-order="99">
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
          Spiked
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
            No such page
          </span>
          <a href={withBase("/")}>
            <span className="manicule" aria-hidden="true">
              ☜
            </span>
            {" Front page"}
          </a>
        </header>
        {/* The stage and the basket (the client island). */}
        <SpikeAndBasket pages={SPIKED} />
      </div>
    </div>
  );
}
