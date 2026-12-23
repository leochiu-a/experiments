import { Link } from "@tanstack/react-router";
import type { CSSProperties, ReactNode } from "react";
import { href } from "@/lib/base-path";
import { ALTS, type Project } from "@/lib/projects";

/** Small type set in square brackets, which flips in like a board. */
export function Label({
  children,
  className = "",
  as: Tag = "p",
}: {
  children: string;
  className?: string;
  as?: "p" | "h2" | "h3";
}) {
  return (
    <Tag className={`mono ${className}`} data-mono="">
      {`[ ${children} ]`}
    </Tag>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 8 8" aria-hidden="true">
      <path d="M1 1h6v6M7 1 1 7" />
    </svg>
  );
}

type ButtonProps = {
  children: string;
  /** A page of this site. */
  to?: string;
  /** Opens a dialog ("reel" or "deck"), or the letter in the header. */
  opens?: "reel" | "deck" | "letter";
  look?: "line" | "light" | "dark";
  small?: boolean;
  arrow?: boolean;
  className?: string;
};
export function Button({
  children,
  to,
  opens,
  look = "line",
  small,
  arrow = true,
  className = "",
}: ButtonProps) {
  const inside = (
    <>
      <span data-flip="">{children}</span>
      {arrow && <Arrow />}
    </>
  );
  const style = `button button--${look} ${small ? "button--small" : ""} mono ${className}`;
  if (to)
    return (
      <Link className={style} to={to}>
        {inside}
      </Link>
    );
  return (
    <button
      type="button"
      className={style}
      {...(opens === "letter" ? { "data-write": "" } : { "data-open": opens })}
    >
      {inside}
    </button>
  );
}

/** A picture the canvas draws in place of its <img> (engine/gl/backstage.ts). */
export function Picture({
  name,
  alt,
  film,
  parallax,
  ghost,
  eager,
  className = "",
  style,
}: {
  name: string;
  alt: string;
  /** Colours and dance of a moving picture. The photograph is what shows without the canvas. */
  film?: string;
  parallax?: boolean;
  /** Stays a coarse drawing until it is pointed at. */
  ghost?: boolean;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={`picture ${className}`}
      style={style}
      data-pic=""
      data-film={film}
      data-parallax={parallax ? "" : undefined}
      data-ghost={ghost ? "" : undefined}
    >
      <img
        src={href(`/photos/${name}.webp`)}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        draggable={false}
      />
    </span>
  );
}

export const filmOf = ({ film, dance }: Project) => `${film.join(" ")} ${dance}`;
export const altOf = ({ slug, name }: Project, shot: number) =>
  shot ? ALTS[slug][shot - 1] : `The board for ${name}, its discs turning`;
export const nameOf = ({ slug }: Project, shot: number) => `${slug}-${shot}`;

/** The workshop's face, and a way to write to it. */
export function Card({
  children,
  look = "dark",
  className = "",
}: {
  children: string;
  look?: "dark" | "light";
  className?: string;
}) {
  return (
    <button type="button" className={`card card--${look} mono ${className}`} data-write="">
      <img src={href("/photos/shop-5.webp")} alt="" width={28} height={28} />
      <span data-flip="">{children}</span>
    </button>
  );
}

export function Clients({ children }: { children: string }) {
  const names = [
    "Slow Tide",
    "Rye&Shine",
    "quiet, please",
    "THE BIG DARK",
    "cold feet",
    "Spin/Cycle",
    "LEEK WEEK",
    "FM nowhere",
  ];
  return (
    <section
      className="clients"
      data-say="They let us in|Friends with ladders|Blame these people"
      data-mark="disc"
    >
      <Label as="h2">{children}</Label>
      <div className="rule" data-rule="" />
      <div className="clients__band" data-marquee="">
        <div className="clients__track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy ? true : undefined}>
              {names.map((name, i) => (
                <li key={name} className={`client client--${i}`}>
                  {name}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The line at the foot of the window: at the end of the first screen and of the page. */
export function FootLine() {
  return (
    <div className="footline mono">
      <div className="rule rule--full" data-rule="" />
      <span data-mono="" className="footline__a">
        5 people, 1 ladder
      </span>
      <span data-mono="" className="footline__b">
        No fixed address
      </span>
      <span className="footline__clock wide-only" aria-hidden="true">
        [ <i /> <span data-clock="">00 : 00 : 00</span> ]
      </span>
      <span data-mono="" className="footline__c wide-only">
        Look around
      </span>
      <Link to="/work/" className="footline__d wide-only">
        <span data-flip="" data-mono="">
          The work
        </span>
        <b aria-hidden="true">+</b>
      </Link>
      <button type="button" data-open="deck" className="footline__e wide-only">
        <span data-flip="" data-mono="">
          The deck
        </span>
        <b aria-hidden="true">+</b>
      </button>
    </div>
  );
}

export function Page({
  children,
  theme = "dark",
  root,
  name,
}: {
  children: ReactNode;
  theme?: "dark" | "light";
  root: React.Ref<HTMLDivElement>;
  name: string;
}) {
  return (
    <div className={`page page--${name}`} data-theme={theme} ref={root}>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="end" data-say="Say something short|Your turn|We read everything" data-mark="flap">
      <div className="end__left">
        <h2 className="display" data-lines="">
          Tell us
          <br />
          something.
        </h2>
        <Card>Write to the workshop</Card>
      </div>
      <div className="end__right">
        <Label>Get in touch</Label>
        <p className="body" data-lines="">
          Seven words or fewer, please. If it fits on a board we can probably build it.
        </p>
        <div className="buttons">
          <Button opens="letter">Start a board</Button>
          <Button opens="deck">Read the deck</Button>
        </div>
      </div>
      <FootLine />
    </footer>
  );
}
