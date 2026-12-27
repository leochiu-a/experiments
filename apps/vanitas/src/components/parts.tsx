import type { ReactNode } from "react";
import { href } from "@/lib/base-path";
import type { Chapter, Update } from "@/lib/edition";

/** The picture of a chapter, for when there is no engine to paint it. Never loaded otherwise. */
export function Wall({ id }: { id: string }) {
  return (
    <div className="wall" aria-hidden="true">
      <picture>
        <source media="(max-width: 760px)" srcSet={href(`/still/${id}-s.webp`)} />
        <img src={href(`/still/${id}.webp`)} alt="" loading="lazy" decoding="async" />
      </picture>
    </div>
  );
}

/** A first letter with a pen's flourish; read as one word. */
export function Swash({ cap, children }: { cap: string; children: string }) {
  return (
    <>
      <span className="unseen">{cap + children}</span>
      <span aria-hidden="true">
        <span className="swash">{cap}</span>
        {children}
      </span>
    </>
  );
}

export function Section({
  chapter,
  children,
  aside,
}: {
  chapter: Chapter;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section
      className="chapter"
      id={chapter.id}
      data-chapter={chapter.id}
      tabIndex={-1}
      aria-labelledby={`${chapter.id}-name`}
    >
      <Wall id={chapter.id} />
      <div className="opener" data-opener="">
        <h2 id={`${chapter.id}-name`} data-title="">
          {chapter.name}
        </h2>
        <p className="statement">
          <Swash cap={chapter.cap}>{chapter.statement}</Swash>
        </p>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** A sheet of paper across the window. The engine paints it, torn edges and all, exactly behind this element. */
export function Paper({ children }: { children: ReactNode }) {
  return (
    <div className="paper" data-paper="">
      {children}
    </div>
  );
}

/** A flat panel over the painting, beside the index. */
export function Panel({ children, plain }: { children: ReactNode; plain?: boolean }) {
  return (
    <div className="panel" data-panel="" data-plain={plain ? "" : undefined}>
      {children}
    </div>
  );
}

export function Feature({
  title,
  children,
  level = 3,
}: {
  title: string;
  children: ReactNode;
  level?: 3 | 4;
}) {
  const Title = `h${level}` as const;
  return (
    <div className="feature">
      <Title>{title}</Title>
      <p>{children}</p>
    </div>
  );
}

/** One product tile: something to look at, and what it is. */
export function Tile({
  title,
  text,
  ground,
  children,
}: {
  title: string;
  text: string;
  ground: string;
  children: ReactNode;
}) {
  return (
    <figure className="tile">
      <div className="tile-view" style={{ backgroundImage: `url(${href(`/ground/${ground}.webp`)})` }}>
        {children}
      </div>
      <figcaption>
        <h4>{title}</h4>
        <p>{text}</p>
      </figcaption>
    </figure>
  );
}

export function Updates({ of }: { of: Update[] }) {
  return (
    <dl className="updates">
      {of.map((u) => (
        <div key={u.name} data-update={u.name}>
          <dt>{u.name}</dt>
          <dd>{u.text}</dd>
        </div>
      ))}
    </dl>
  );
}
