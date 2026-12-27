import { useId, useRef, useState } from "react";
import { POSTS } from "@/lib/copy";
import { motionOn } from "@/lib/motion";
import { Tabs } from "./tabs";
import { Arrow, Go, Img } from "./ui";

/** A row of wide cards. The one in front has its picture, out of focus; the others wait in grey. */
export function Posts() {
  const [now, setNow] = useState(0);
  const row = useRef<HTMLUListElement>(null);
  const id = useId();
  const pick = (i: number) => {
    setNow(i);
    const list = row.current;
    if (!list) return;
    const cards = list.children as HTMLCollectionOf<HTMLElement>;
    // Side by side the cards are still changing their widths; every one before this will be shut (home.css).
    const wide =
      innerWidth < 1000
        ? cards[1].offsetLeft - cards[0].offsetLeft
        : (580 * Math.min(innerWidth, 1800)) / 1440;
    list.scrollTo({ left: i * wide, behavior: motionOn() ? "smooth" : "instant" });
  };
  return (
    <div className="posts">
      <div className="posts__top">
        <Tabs id={id} label="Posts" names={POSTS.map(({ tab }) => tab)} now={now} pick={pick} />
        <div className="turns">
          <button
            type="button"
            aria-label="The post before"
            disabled={now === 0}
            onClick={() => pick(now - 1)}
          >
            <Arrow back />
          </button>
          <button
            type="button"
            aria-label="The next post"
            disabled={now === POSTS.length - 1}
            onClick={() => pick(now + 1)}
          >
            <Arrow />
          </button>
        </div>
      </div>
      <ul
        ref={row}
        className="posts__row"
        id={`${id}-panel`}
        onScroll={({ currentTarget: el }) => {
          // Swiped by hand on a phone: the card at the left edge is the one in front.
          if (innerWidth >= 1000) return;
          const wide =
            (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
          setNow(Math.min(POSTS.length - 1, Math.round(el.scrollLeft / wide)));
        }}
      >
        {POSTS.map(({ tab, title, text, img, link }, i) => (
          <li
            key={tab}
            className="post"
            data-on={i === now ? "" : undefined}
            aria-current={i === now || undefined}
          >
            <Img name={`${img}-soft`} alt="" width={300} height={200} />
            <p className="over">{tab}</p>
            <h3>{title}</h3>
            <div className="post__more" inert={i !== now}>
              <p>{text}</p>
              <Go link={link} className="btn btn--pale" />
            </div>
            {i !== now && (
              <button type="button" className="post__pick" onClick={() => pick(i)}>
                <span className="sr-only">Show: {title}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
