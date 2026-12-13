import {
  ABOUT_COPY,
  ABOUT_LINK,
  ABOUT_ROWS,
  BAND_WORDS,
  CAPTIONS,
  CREDITS,
  LECTURES,
  picture,
  RIGHTS,
  RIGHTS_LINK,
  SAYING,
  TITLE,
  TRAILER_CARD,
} from "@/engine/content.js";
import { LOGO_MODULES } from "@/engine/logo.js";

const pad = (n: number) => String(n).padStart(2, "0");
const BOX = {
  width: Math.max(...LOGO_MODULES.map((m) => m.x + m.w)),
  height: Math.max(...LOGO_MODULES.map((m) => m.y + m.h)),
};
const CARDS = [TRAILER_CARD, ...LECTURES.slice(0, 17)];
const out = { target: "_blank", rel: "noreferrer" } as const;

/** The modular word, drawn from the same modules as the preloader, in percentages of its box. */
export function Word({ className }: { className?: string }) {
  return (
    <div className={`still-word ${className ?? ""}`} role="img" aria-label={TITLE[0]}>
      {LOGO_MODULES.map((m, i) => (
        <i
          key={i}
          style={{
            left: `${(m.x / BOX.width) * 100}%`,
            top: `${(m.y / BOX.height) * 100}%`,
            width: `${(m.w / BOX.width) * 100}%`,
            height: `${(m.h / BOX.height) * 100}%`,
          }}
        />
      ))}
    </div>
  );
}

// With motion off (reduced motion), the whole page as one still, readable document: the word, the
// lectures on their rules, every card with its picture, the saying, and the about table. Hidden
// while motion is on (styles/still.css), when the page module builds all of this itself.
export function Still() {
  return (
    <div className="still">
      <header className="still-head">
        <Word />
        <h1 className="still-title">
          <span>{TITLE[0]}</span>
          <span>{TITLE[1]}</span>
        </h1>
      </header>

      <ol className="still-list" aria-label="Lectures">
        {LECTURES.map((lecture, i) => (
          <li key={i}>
            <span className="still-n">{pad(i + 1)}</span>
            <span className="still-lines">
              {lecture.title.map((line, j) => (
                <span key={j}>{line}</span>
              ))}
            </span>
            <span className="still-time">{lecture.time}</span>
          </li>
        ))}
      </ol>

      <ul className="still-cards" aria-label="Pictures">
        {CARDS.map((card, i) => (
          <li key={i}>
            <img src={picture(pad(i))} alt="" loading="lazy" />
            <span className="still-n">{pad(i)}</span>
            <span className="still-lines">
              {card.title.map((line, j) => (
                <span key={j}>{line}</span>
              ))}
            </span>
            <span className="still-time">{card.time}</span>
          </li>
        ))}
      </ul>

      <section className="still-saying" aria-label="Saying">
        <p className="still-big">
          {SAYING.word} {SAYING.are} {SAYING.just} {SAYING.tools}
        </p>
        <p className="still-small">
          {BAND_WORDS[0]} {BAND_WORDS[1]} {BAND_WORDS[2]}
        </p>
        <p className="still-big">{SAYING.power}</p>
        <p className="still-small">{CAPTIONS.map((pair) => pair.join(" ")).join(" · ")}</p>
      </section>

      <section className="still-about" aria-label="About">
        <div className="still-copy">
          <p className="still-quiet">About Project:</p>
          <p>
            {ABOUT_COPY.map((line, i) =>
              line === "" ? (
                <br key={i} />
              ) : i === 0 ? (
                <span key={i}>
                  <a href={ABOUT_LINK.href} {...out}>
                    {ABOUT_LINK.word}
                  </a>
                  {line.slice(ABOUT_LINK.word.length)}{" "}
                </span>
              ) : (
                <span key={i}>{line} </span>
              ),
            )}
          </p>
        </div>
        <ul className="still-rows">
          {ABOUT_ROWS.map((row) => (
            <li key={row.n}>
              <span className="still-n">{row.n}</span>
              <span className="still-lines">
                {row.lines.map((line, j) => (
                  <span key={j}>{line}</span>
                ))}
              </span>
              <a href={row.href} {...out}>
                {row.say}
              </a>
            </li>
          ))}
        </ul>
        <dl className="still-credits">
          {CREDITS.map(([role, name]) => (
            <div key={role}>
              <dt>{role}</dt>
              <dd>{name}</dd>
            </div>
          ))}
        </dl>
        <p className="still-quiet">
          {RIGHTS}
          <a href={RIGHTS_LINK.href} {...out}>
            {RIGHTS_LINK.word}
          </a>
        </p>
      </section>
    </div>
  );
}
