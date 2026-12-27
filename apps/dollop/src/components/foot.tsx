import { HUTS } from "@/lib/copy";
import { Go, PAGES } from "./chrome";
import { Mark } from "./type";

export const Foot = () => (
  <footer className="foot" data-ink="dark">
    <div className="foot__grid">
      <ul className="foot__nav">
        {PAGES.map(({ path, name }) => (
          <li key={path}>
            <Go to={path}>{name}</Go>
          </li>
        ))}
      </ul>
      {HUTS.map(({ name, place, open }) => (
        <section key={name}>
          <h2>{name}</h2>
          <p>
            {place[0]}
            <br />
            {place[1]}
          </p>
          <p className="foot__open">{open}</p>
        </section>
      ))}
    </div>
    <div className="foot__end">
      <p className="foot__mark">
        <Mark />
        Dollop
      </p>
      <p>An invented club on an invented plate. There is nothing to join and nobody to write to.</p>
    </div>
  </footer>
);
