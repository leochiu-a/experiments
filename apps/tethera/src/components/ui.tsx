import { href } from "@/lib/base-path";
import { needles } from "@/lib/needles";
import { picture } from "@/lib/media";
import { type PictureName, PICTURES, SMALL } from "@/lib/pictures";
import type { SceneName } from "@/lib/scenes";
import { LARGE, SMALL as SMALL_MARK } from "./wordmark-path";

// Small parts every page is set with. What moves them is in engine/; `data-reveal` names how a part
// comes in: head, text, box, rule or slide (engine/reveal.ts).

export function Wordmark({ small, className }: { small?: boolean; className?: string }) {
  const { box, path } = small ? SMALL_MARK : LARGE;
  return (
    <svg className={className} viewBox={box} fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** Yan, tan, tethera, and the gate shut: the mark of the house. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M15 6v36M24 4v39M33 6v35" strokeWidth="4" />
      <path d="M3 30 45 17" strokeWidth="4" />
    </svg>
  );
}

const ICONS = {
  left: "M10 3 5 8l5 5",
  right: "m6 3 5 5-5 5",
  plus: "M8 2v12M2 8h12",
  play: "M5 3v10l8-5z",
  sun: "M8 4.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8ZM8 .8v2M8 13.2v2M.8 8h2M13.2 8h2M2.9 2.9l1.4 1.4M11.7 11.7l1.4 1.4M13.1 2.9l-1.4 1.4M4.3 11.7l-1.4 1.4",
  snow: "M8 1v14M2 4.5l12 7M14 4.5l-12 7M8 4 6 2M8 4l2-2M8 12l-2 2M8 12l2 2",
};
export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <path d={ICONS[name]} fill={name === "play" ? "currentColor" : undefined} />
    </svg>
  );
}

/** Text that is pushed out by a copy of itself on hover. */
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll" data-text={children}>
      <span>{children}</span>
    </span>
  );
}

export function Button({
  to,
  open,
  children,
  line,
}: {
  to?: string;
  open?: string;
  children: string;
  line?: boolean;
}) {
  const className = line ? "under s1" : "button s1";
  return to ? (
    <a className={className} href={href(to)}>
      <Roll>{children}</Roll>
    </a>
  ) : (
    <button className={className} type="button" data-open={open}>
      <Roll>{children}</Roll>
    </button>
  );
}

/** The large round button that leans towards the pointer. */
export function Circle({ children, open = "letter" }: { children: string; open?: string }) {
  return (
    <button className="circle" type="button" data-open={open} data-reveal="box">
      <span className="circle__in" data-magnet="">
        <span className="circle__label s1" data-magnet-inner="">
          <Roll>{children}</Roll>
        </span>
        <svg viewBox="0 0 176 176" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="88" cy="88" r="87.5" />
        </svg>
      </span>
    </button>
  );
}

export function Round({
  name,
  label,
  ...rest
}: { name: keyof typeof ICONS; label: string } & Record<`data-${string}`, string>) {
  return (
    <button className="round" type="button" aria-label={label} {...rest}>
      <Icon name={name} />
    </button>
  );
}

/** The small line over a heading, between two counts. */
export function Label({ children, as: Tag = "p" }: { children: string; as?: "p" | "h1" | "h2" }) {
  return (
    <Tag className="label s1" data-reveal="box">
      <span className="tally" aria-hidden="true" />
      {children}
      <span className="tally" aria-hidden="true" />
    </Tag>
  );
}

export function Rule({ className = "" }: { className?: string }) {
  return <i className={`rule ${className}`} data-reveal="rule" />;
}

export function Picture({
  name,
  alt = "",
  sizes = "100vw",
  className,
  eager,
}: {
  name: PictureName;
  alt?: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}) {
  const [width, height] = PICTURES[name];
  return (
    <img
      className={className}
      src={picture(name)}
      srcSet={`${picture(name, true)} ${SMALL}w, ${picture(name)} ${width}w`}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/** A picture woven out of threads (engine/weave.ts). */
export function Scene({
  name,
  className = "",
  label,
}: {
  name: SceneName;
  className?: string;
  label?: string;
}) {
  return (
    <canvas
      className={`scene ${className}`}
      data-scene={name}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

/** The edge between two colours of the page: a stand of needles, each as wide as its foot, over a wave.
    `down` hangs them from above. A second, shorter row fills the gaps so that they close into one colour. */
export function Needles({
  seed = 1,
  count = 110,
  down,
  className = "",
  tone,
  low = 0.15,
}: {
  seed?: number;
  count?: number;
  down?: boolean;
  className?: string;
  tone: "heather" | "plum";
  /** How high the shortest stand, as a part of the box. */
  low?: number;
}) {
  const [long, short] = needles({ seed, count, low });
  return (
    <svg
      className={`needles needles--${tone} ${className}`}
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
      fill="currentColor"
      aria-hidden="true"
      style={{ transform: down ? "scaleY(-1)" : undefined }}
    >
      <path d={long} />
      <path d={short} />
    </svg>
  );
}

export function Pager({ count, name }: { count: number; name: string }) {
  return (
    <div className="pager" role="group" aria-label={name}>
      <p className="pager__at s1">
        <span data-now="">1</span>
        <i />
        <span>{count}</span>
      </p>
      <Round name="left" label="Previous" data-prev="" />
      <Round name="right" label="Next" data-next="" />
    </div>
  );
}
