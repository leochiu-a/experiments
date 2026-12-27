import { CHAPTERS, COUNT } from "@/lib/edition";
import { go } from "@/lib/go";

/**
 * The title page and the contents. It opens as a card in the middle of the first painting; as the reader leaves, its
 * parts walk to the corners and stay there (engine/nav.ts). On narrow screens the card stays behind instead.
 */
export function IndexCard() {
  return (
    <div className="card" data-card="">
      <svg className="frame" data-frame="" aria-hidden="true">
        <rect className="frame-line" x="0.5" y="0.5" pathLength="1" />
      </svg>
      <h1 data-dock="title">
        <a href="#top" onClick={(e) => (e.preventDefault(), go("top"))}>
          <span className="unseen">The Still Life Edition</span>
          <span aria-hidden="true">
            The
            <br />
            Still <em>L</em>ife
            <br />
            Edition
          </span>
        </a>
      </h1>
      <p className="tag" data-tag="">
        {COUNT} updates to things
        <br />
        that do not move
      </p>
      <nav aria-label="Contents">
        <ol>
          {CHAPTERS.map((c) => (
            <li key={c.id} data-row={c.id}>
              <a href={`#${c.id}`} onClick={(e) => (e.preventDefault(), go(c.id))}>
                <span data-dock="name">{c.name}</span>
                <span data-line="" aria-hidden="true" />
                <i data-dock="numeral">{c.numeral}</i>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

/** What the loader draws: how a picture like this is laid out before there is any paint. */
export function Lines() {
  return (
    <svg className="lines" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" pathLength="1">
        <path pathLength="1" d="M0 0 1440 900M1440 0 0 900" />
        <path pathLength="1" d="M720 0v900M0 450h1440" />
        <path pathLength="1" d="M550 218v464h340V218Z M550 218l340 464M890 218 550 682" />
        <circle pathLength="1" cx="720" cy="450" r="288" />
        <circle pathLength="1" cx="720" cy="450" r="450" />
        <path pathLength="1" d="M0 740h1440M0 218h1440" />
        <path pathLength="1" d="M556 0v900M884 0v900" />
        <path
          pathLength="1"
          d="M601 658a110 110 0 1 0 .1 0M400 300a120 180 0 0 0 0 330 120 180 0 0 0 0-330"
        />
      </g>
    </svg>
  );
}
