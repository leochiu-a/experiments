import { Link as RouterLink, useLocation } from "@tanstack/react-router";
import type { CSSProperties, ReactNode } from "react";
import { href } from "@/lib/base-path";
import type { Link } from "@/lib/copy";

type GoProps = { link: Link; className?: string; children?: ReactNode; onClick?: () => void };

/** A link to a page or to a place on it. Places on the page one is on are plain anchors: the scroll goes there. */
export function Go({ link, className, children = link.label, onClick }: GoProps) {
  const here = useLocation({ select: ({ pathname }) => pathname });
  if (here === link.to && link.hash)
    return (
      <a className={className} href={`${href(link.to)}#${link.hash}`} onClick={onClick}>
        {children}
      </a>
    );
  return (
    <RouterLink
      className={className}
      to={link.to}
      hash={link.hash}
      onClick={(event) => {
        // Lenis takes clicks on `#` links at the window. By then the router has changed the address, and Lenis would
        // look for the place on the page that is being left.
        event.stopPropagation();
        onClick?.();
      }}
    >
      {children}
    </RouterLink>
  );
}

const Knob = () => (
  <span className="btn__knob" aria-hidden="true">
    <svg viewBox="0 0 12 12">
      <path d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  </span>
);

const label = (text: ReactNode) => (
  <>
    <span className="btn__label">{text}</span>
    <Knob />
  </>
);

export const GoButton = ({ link, colour }: { link: Link; colour?: string }) => (
  <span className="btn-wrap" style={{ "--btn": colour } as CSSProperties}>
    <Go link={link} className="btn">
      {label(link.label)}
    </Go>
  </span>
);

export const openQuote = () => document.querySelector<HTMLDialogElement>("#quote")?.showModal();
export const QuoteButton = ({ children }: { children: ReactNode }) => (
  <button type="button" className="btn" onClick={openQuote}>
    {label(children)}
  </button>
);

/** The road, turned into an L, with a parcel standing on it. */
export const Mark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
    <path className="mark__lane" d="M10 5v20q0 10 10 10h15" pathLength={1} data-cover-lane />
    <rect className="mark__box" x="18" y="13" width="14" height="14" rx="2.5" data-cover-box />
  </svg>
);
