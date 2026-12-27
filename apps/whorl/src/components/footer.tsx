import { Go, Img, Title } from "@/components/ui";
import { FRIENDS, NAV } from "@/lib/copy";

const Names = () => (
  <ul>
    {FRIENDS.map((name) => (
      <li key={name}>{name}</li>
    ))}
  </ul>
);

export const Friends = () => (
  <div className="friends" data-rail>
    <div className="friends__belt">
      <Names />
      <div aria-hidden="true">
        <Names />
      </div>
      <div aria-hidden="true">
        <Names />
      </div>
    </div>
  </div>
);

export const Footer = () => (
  <footer className="foot" data-tone="paper">
    <div className="foot__panel" data-tone="moss">
      <h2 className="huge" data-swell>
        <Title loud="Back by" soft="breakfast" first="loud" />
      </h2>
      <nav className="foot__links" aria-label="Pages">
        <h3>Pages</h3>
        <ul>
          {NAV.map((link) => (
            <li key={link.label}>
              <Go link={link} />
            </li>
          ))}
        </ul>
      </nav>
      <div className="foot__otis" data-foot>
        <Img name="hero-race" alt="Otis from the front, helmet on, goggles down" width={1700} height={1700} />
      </div>
      <div className="foot__words">
        <h3>In person</h3>
        <p>Number 9, back garden, behind the watering can. Knock on the pot, not on him.</p>
      </div>
      <Friends />
    </div>
    <p className="foot__small">
      Otis, his wall and his friends are invented. The motion was studied from landonorris.com by OFF+BRAND.
    </p>
  </footer>
);
