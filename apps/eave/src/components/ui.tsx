import type { CSSProperties, ReactNode } from "react";
import { href } from "@/lib/base-path";
import { type PictureName, PICTURES, picture, SMALL } from "@/lib/pictures";
import { Icon, Mark } from "./marks";

// Small parts every page is set with. What moves them is in engine/; `data-reveal` names how a part
// comes in: script, head, text, box, line or slide (engine/reveal.ts).

/** Text that rolls over to a copy of itself on hover, letter by letter (styles/parts.css). */
export function Roll({ text, kind = "up" }: { text: string; kind?: "up" | "turn" }) {
  const lines = text.split("\n");
  const total = text.length;
  const layer = (n: number) => {
    let at = 0;
    return (
      <span className="roll__layer" data-layer={n} aria-hidden="true">
        {lines.map((line) => (
          <span className="roll__line" key={line}>
            {line.split(" ").map((word, w) => (
              <span className="roll__word" key={`${word}${w}`}>
                {[...word].map((letter, i) => (
                  <span key={i} style={{ "--at": (at++ / total).toFixed(2) } as CSSProperties}>
                    {letter}
                  </span>
                ))}
              </span>
            ))}
          </span>
        ))}
      </span>
    );
  };
  return (
    <span className={`roll roll--${kind}`}>
      <span className="sr-only">{text.replace("\n", " ")}</span>
      {layer(1)}
      {layer(2)}
    </span>
  );
}

type Action = { to?: string; call?: boolean };

/** A link to a page of the house, or the button that opens the letter (`call`). */
export function Go({
  to,
  call,
  className,
  children,
  ...rest
}: Action & { className?: string; children: ReactNode; "aria-current"?: "page" }) {
  if (call)
    return (
      <button type="button" className={className} data-open="letter" {...rest}>
        {children}
      </button>
    );
  return (
    <a className={className} href={href(to ?? "/")} {...rest}>
      {children}
    </a>
  );
}

export function CircleLink({ text, ...action }: Action & { text: string }) {
  return (
    <Go className="circle" {...action}>
      <span className="circle__body" data-magnet="">
        <span className="circle__label l1" data-magnet-inner="">
          <Roll text={text} />
        </span>
        <svg viewBox="0 0 208 208" fill="none" aria-hidden="true">
          <circle cx="104" cy="104" r="103.5" className="circle__rim" />
          <circle
            cx="104"
            cy="104"
            r="103.5"
            className="circle__arc"
            pathLength="1"
            transform="rotate(20 104 104)"
          />
          <circle
            cx="104"
            cy="104"
            r="103.5"
            className="circle__arc"
            pathLength="1"
            transform="rotate(200 104 104)"
          />
        </svg>
      </span>
    </Go>
  );
}

export function Button({ text, ...action }: Action & { text: string }) {
  return (
    <Go className="button l1" {...action}>
      <Roll text={text} />
    </Go>
  );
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

/** A branch of bougainvillea over an edge of the page. engine/sway.ts lets the wind into it. */
export function Spray({ n, place, drift }: { n: number; place: string; drift?: "up" | "down" }) {
  return (
    <div className={`spray spray--${place}`} data-drift={drift} aria-hidden="true">
      <div className="spray__in" data-sway={n}>
        <img
          src={href(`/media/spray-${n}.webp`)}
          width={1200}
          height={1200}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  );
}

/** The mark standing in a text. */
export function Stamp({ reveal = "box" }: { reveal?: string }) {
  return (
    <div className="stamp" data-reveal={reveal}>
      <Mark />
    </div>
  );
}

export function Divider() {
  return (
    <div className="divider">
      <div className="line-v" data-reveal="line" />
    </div>
  );
}

/** Previous, how long this slide still has, next. */
export function Pager({ count, label }: { count: number; label: string }) {
  return (
    <div className="pager" data-reveal="box" role="group" aria-label={label}>
      <button type="button" className="pager__side" data-slide="prev" aria-label="Previous">
        <Icon name="left" />
        <span className="l1" data-slide="now">
          1
        </span>
      </button>
      <span className="pager__track">
        <span data-slide="time" />
      </span>
      <button type="button" className="pager__side" data-slide="next" aria-label="Next">
        <span className="l1" data-slide="then">
          {count > 1 ? 2 : 1}
        </span>
        <Icon name="right" />
      </button>
    </div>
  );
}

/** Says which colours the header takes while it is over this part of the page (engine/chrome.ts). */
export function Zone({ tone, className }: { tone: Tone; className?: string }) {
  return <i className={`zone ${className ?? ""}`} data-zone={tone} />;
}
export type Tone = "picture" | "light" | "dark";
