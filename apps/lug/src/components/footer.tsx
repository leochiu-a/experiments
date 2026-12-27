import { Go, QuoteButton } from "@/components/ui";
import { DEPOTS, MENUS } from "@/lib/copy";

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot__ask">
        <p>
          If you are standing in a room full of things and wondering how, that is the right moment. Tell us
          what there is. We will tell you how many of us it takes, and whether to make sandwiches.
        </p>
        <QuoteButton>What have you got?</QuoteButton>
      </div>
      <ul className="foot__links">
        {MENUS.flatMap(({ links }) => links).map((link) => (
          <li key={link.label}>
            <Go link={link} />
          </li>
        ))}
      </ul>
      <p className="foot__big">
        Leave it
        <br />
        <span className="wave">by the door</span>
      </p>
      <div className="foot__depots" id="depots">
        {DEPOTS.map(({ place, lines }) => (
          <p key={place}>
            <strong>{place}</strong>
            {lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        ))}
        <p>
          <strong>Or shout up the stairs</strong>
        </p>
      </div>
      <p className="foot__small">Lug, its movers and both Hobbles are invented. No cat was woken.</p>
    </footer>
  );
}
