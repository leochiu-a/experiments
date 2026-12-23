import type { CSSProperties, ReactNode } from "react";
import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { needleMask } from "@/lib/needles";
import { Footer } from "./footer";
import { Button, Mark, Roll, Scene, Wordmark } from "./ui";

const EDGE = { "--edge": needleMask(3) } as CSSProperties;

const MENU = [
  ["The lodge", "/#lodge"],
  ["Where it lies", "/#where"],
  ["Why they stay", "/#stay"],
  ["Rooms", "/#rooms"],
  ["Figures of the night", "/#figures"],
  ["Pictures", "/#pictures"],
  ["The keeper's notes", "/notes/"],
  ["Questions", "/#questions"],
];

function Header() {
  return (
    <header className="head" data-head="">
      <button className="head__menu s1" type="button" data-open="menu" aria-haspopup="dialog">
        <i aria-hidden="true" />
        <Roll>Menu</Roll>
      </button>
      <button className="head__dream s1" type="button" data-open="dream" aria-haspopup="dialog">
        <Roll>The dream</Roll>
      </button>
      <a className="head__name" href={href("/")} aria-label="Tethera, first page">
        <Wordmark small />
      </a>
      <div className="head__call">
        <Button open="letter">Count me in</Button>
      </div>
    </header>
  );
}

function Close({ name }: { name: string }) {
  return (
    <button className="close h6" type="button" data-close="" aria-label={`Close ${name}`}>
      [<span>x</span>]
    </button>
  );
}

function Menu() {
  return (
    <dialog className="over over--menu dark" data-dialog="menu" style={EDGE} aria-label="Menu">
      <Scene name="menu" className="over__scene" />
      <div className="over__bar">
        <Close name="the menu" />
        <Wordmark small />
      </div>
      <nav className="menu">
        <ul>
          {MENU.map(([name, to]) => (
            <li key={to}>
              <a className="h5" href={href(to)} data-part="head">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p className="menu__foot s1" data-part="box">
        An invented place. A study of the motion of sondaven.com
      </p>
    </dialog>
  );
}

function Dream() {
  return (
    <dialog className="over over--dream dark" data-dialog="dream" style={EDGE} aria-label="The dream">
      <Scene
        name="dream"
        className="over__scene"
        label="A sheep in a boat with a lantern, drifting under the moon"
      />
      <div className="over__bar">
        <Close name="the dream" />
      </div>
      <p className="dream__text h6" data-part="head">
        Tethera has rowed out to see where the counting goes
      </p>
    </dialog>
  );
}

/** A card with two sides. What is written on it goes nowhere: the form only turns it over. */
function Letter() {
  return (
    <dialog className="letter" data-dialog="letter" aria-labelledby="letter-title">
      <div className="letter__card" data-card="">
        <div className="letter__side light" data-side="front">
          <div className="letter__top">
            <h2 className="h6" id="letter-title">
              Tell the keeper how many there are of you
            </h2>
            <Close name="the letter" />
          </div>
          <form data-letter="">
            <label className="field s1">
              <span>What are you called</span>
              <input name="called" autoComplete="off" required maxLength={40} />
            </label>
            <label className="field s1">
              <span>How far do you usually get</span>
              <input name="far" autoComplete="off" inputMode="numeric" required maxLength={12} />
            </label>
            <p className="s1 faint">Nothing is sent. The card is turned over and that is all.</p>
            <button className="button s1" type="submit">
              <Roll>Turn it over</Roll>
            </button>
          </form>
        </div>
        <div className="letter__side letter__side--back dark" data-side="back" aria-live="polite" inert>
          <Mark className="letter__mark" />
          <p className="h5">
            Good night, <span data-called="">you</span>
          </p>
          <p className="s1">We will begin with yan.</p>
          <button className="button s1" type="button" data-close="">
            <Roll>Close the gate</Roll>
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Every page: header, content, footer and what can lie over them. */
export function Page({ name, children }: { name: string; children: ReactNode }) {
  const root = usePage(name);
  return (
    <div className="page" ref={root} data-page={name}>
      <Header />
      <main tabIndex={-1}>{children}</main>
      <Footer />
      <Menu />
      <Dream />
      <Letter />
      <button className="hum" type="button" data-hum="" aria-pressed="false" aria-label="Wind over the hill">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} />
        ))}
      </button>
    </div>
  );
}
