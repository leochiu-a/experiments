import { Link } from "@tanstack/react-router";
import type { ComponentProps, ImgHTMLAttributes, ReactNode } from "react";
import { href } from "@/lib/base-path";
import type { To } from "@/lib/copy";

export const Mark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
    <path d="M3 3h26v17a4.33 4.33 0 0 1-8.67 0 4.33 4.33 0 0 1-8.66 0A4.33 4.33 0 0 1 3 20Z" />
    <circle cx="16" cy="29" r="2.4" />
  </svg>
);

/** A link inside the site. */
export const Go = ({
  link,
  children,
  ...rest
}: { link: To; children?: ReactNode } & Omit<ComponentProps<"a">, "href" | "ref">) => (
  <Link to={link.to} hash={link.hash} {...rest}>
    {children ?? link.label}
  </Link>
);

export const Img = ({ name, alt, ...rest }: { name: string } & ImgHTMLAttributes<HTMLImageElement>) => (
  <img src={href(`/img/${name}.webp`)} alt={alt} loading="lazy" decoding="async" {...rest} />
);

/** The tab with which one section hangs over the next (or, `rise`, pushes up into the one before). */
export const Notch = ({ at }: { at: "top" | "bottom" | "rise" }) => (
  <div className={`notch notch--${at}`} data-notch={at === "rise" ? undefined : ""} aria-hidden="true">
    <svg viewBox="0 0 60 32" preserveAspectRatio="none">
      <path d="M0 0c22 0 28 32 60 32V0Z" />
    </svg>
    <i />
    <svg viewBox="0 0 60 32" preserveAspectRatio="none">
      <path d="M60 0C38 0 32 32 0 32V0Z" />
    </svg>
  </div>
);

/** Route lines with a light that runs along them. */
export const Routes = ({ className = "" }: { className?: string }) => {
  const ways = [
    "M-20 150 90 262a34 34 0 0 0 58-24V60a40 40 0 0 1 40-40h400a40 40 0 0 0 40-40",
    "M900-20v190a40 40 0 0 0 40 40h330a40 40 0 0 1 40 40v110a40 40 0 0 0 40 40h140",
    "M-20 730h300a34 34 0 0 1 26 56L180 940",
    "M1010 940V780a40 40 0 0 1 40-40h290a40 40 0 0 1 30 14l110 126",
  ];
  return (
    <svg
      className={`routes ${className}`}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {ways.map((d, i) => (
        <g key={d}>
          <path d={d} />
          <path
            d={d}
            pathLength={1000}
            className="routes__light"
            style={{ animationDelay: `${-i * 2.3}s` }}
          />
        </g>
      ))}
    </svg>
  );
};

export const Arrow = ({ back }: { back?: true }) => (
  <svg className="arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path d={back ? "M8 1.5 3.5 6 8 10.5" : "M4 1.5 8.5 6 4 10.5"} />
  </svg>
);

export const Head = ({ over, children, id }: { over?: string; children: ReactNode; id?: string }) => (
  <header className="head" id={id}>
    {over && <p className="over">{over}</p>}
    <h2 className="title" data-rise="">
      {children}
    </h2>
  </header>
);
