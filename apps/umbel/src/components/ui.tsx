import type { ReactNode } from "react";
import { href } from "@/lib/base-path";
import { photo, pieceImage } from "@/lib/media";
import { type CollectionId, collectionOf, PAINTS, type Piece } from "@/lib/pieces";

const GLYPHS: Record<CollectionId, ReactNode> = {
  border: (
    <>
      <circle cx="12" cy="8" r="2.4" />
      <path d="M12 5.6C12 2.5 8.4 2 8 4.4M12 5.6c0-3.1 3.6-3.6 4-1.2M9.6 8C6.5 8 6 11.6 8.4 12M14.4 8c3.1 0 3.6 3.6 1.2 4M12 10.4V21M12 21c-3 0-5-1.5-5.5-4M12 21c3 0 5-1.5 5.5-4" />
    </>
  ),
  compost: <path d="M4 20C4 10 9 4 20 4c0 11-6 16-16 16Zm0 0L14 10M9.5 14.5V9.8M9.5 14.5h5" />,
  pond: (
    <path d="M3 13c2.2-1.6 3.8-1.6 6 0s3.8 1.6 6 0 3.8-1.6 6 0M3 18.5c2.2-1.6 3.8-1.6 6 0s3.8 1.6 6 0 3.8-1.6 6 0M12 9.5c2 0 3-1.3 3-2.8C15 5 12 2 12 2S9 5 9 6.7c0 1.5 1 2.8 3 2.8Z" />
  ),
  lawn: <path d="M2.5 21h19M7 21c0-6-1-9.5-4-12M12 21c0-7 .5-12 3-17.5M17 21c0-4.5 1-7.5 4-10" />,
  signs: <path d="M11 21V3M11 5h7l2.5 2.5L18 10h-7M11 12.5H6L3.5 14.8 6 17h5M7.5 21h7" />,
};
export function Glyph({ of }: { of: CollectionId }) {
  return (
    <svg className="glyph" viewBox="0 0 24 24" aria-hidden="true">
      {GLYPHS[of]}
    </svg>
  );
}

const SIGNS = {
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20.5 20.5",
  close: "M5 5l14 14M19 5 5 19",
  right: "M4 12h15M13 6l6 6-6 6",
  left: "M20 12H5M11 6l-6 6 6 6",
  down: "M12 5v13M7 13l5 5 5-5",
  keep: "M7 4h10v16l-5-4-5 4Z",
  filter: "M4 7h16M7 12h10M10 17h4",
  menu: "M3 7h11M3 12h11M3 17h11",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  check: "M5 12.5 10 17.5 19.5 7",
  turn: "M4 9.5C4 7.5 7.6 6 12 6s8 1.5 8 3.5-3.6 3.5-8 3.5M12 13l3-3M12 13l3 3",
};
export function Icon({ of }: { of: keyof typeof SIGNS }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={SIGNS[of]} />
    </svg>
  );
}

/** An umbel: many short stalks from one point, each with its own flower. */
export function Mark({ className = "mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 96 120" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="11"
        strokeLinecap="round"
        d="M48 114V66M48 66 14 34M48 66 30 17M48 66 48 11M48 66 66 17M48 66 82 34"
      />
      <g fill="currentColor">
        <circle cx="13" cy="33" r="11" />
        <circle cx="29" cy="15.5" r="11" />
        <circle cx="48" cy="11" r="11" />
        <circle cx="67" cy="15.5" r="11" />
        <circle cx="83" cy="33" r="11" />
      </g>
    </svg>
  );
}

export function Tag({ of, plain }: { of: CollectionId; plain?: boolean }) {
  return (
    <span className={plain ? "tag tag--plain" : "tag"} data-of={of}>
      <Glyph of={of} />
      {collectionOf(of).name}
    </span>
  );
}

/** The path that joins what stands in a `[data-goo]` row (engine/goo.ts). */
export function Neck() {
  return (
    <svg className="neck" data-neck="" aria-hidden="true">
      <path />
    </svg>
  );
}

/** An icon and its words, stuck together. */
export function Pair({
  to,
  onClick,
  icon,
  children,
  dark,
}: {
  to?: string;
  onClick?: () => void;
  icon: ReactNode;
  children: ReactNode;
  dark?: boolean;
}) {
  const inside = (
    <>
      <Neck />
      <span className="blob blob--icon" data-blob="">
        {icon}
      </span>
      <span className="blob" data-blob="">
        <span>{children}</span>
      </span>
    </>
  );
  const look = { className: dark ? "goo goo--dark" : "goo", "data-goo": "" };
  return to ? (
    <a href={href(to)} {...look}>
      {inside}
    </a>
  ) : (
    <button type="button" onClick={onClick} {...look}>
      {inside}
    </button>
  );
}

/** A photograph out of public/photos, with a smaller one for a phone. */
export function Photo({
  name,
  alt,
  eager,
  sizes,
}: {
  name: string;
  alt: string;
  eager?: boolean;
  sizes?: [number, number];
}) {
  return (
    <picture>
      <source media="(max-width: 743px)" srcSet={photo(name, true)} />
      <img
        src={photo(name)}
        alt={alt}
        width={sizes?.[0]}
        height={sizes?.[1]}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}

export function Dots({ show = 2 }: { show?: number }) {
  return (
    <span className="dots">
      {PAINTS.slice(1, show + 1).map(({ id, hex }) => (
        <i key={id} style={{ background: hex }} />
      ))}
      <small>+{PAINTS.length - show}</small>
    </span>
  );
}

/** A piece in a grid. `shape` overrules how it lies there. */
export function PieceCard({ piece, shape = piece.card }: { piece: Piece; shape?: Piece["card"] }) {
  return (
    <a className={`card card--${shape}`} href={href(`/products/${piece.slug}/`)} data-card="">
      <span className="card__top">
        <span className="t9">{piece.name}</span>
        <Tag of={piece.collection} plain />
      </span>
      <img
        className="card__image"
        src={pieceImage(piece.slug, shape !== "one")}
        alt=""
        width={640}
        height={640}
        loading="lazy"
        decoding="async"
      />
      <span className="card__foot">
        <span>
          <em>Paint</em>
          <Dots />
        </span>
        {piece.fits ? (
          <span>
            <em>Sizes</em>
            <span className="sizes">
              {piece.fits.map((size) => (
                <small key={size}>{size}</small>
              ))}
            </span>
          </span>
        ) : null}
      </span>
    </a>
  );
}
