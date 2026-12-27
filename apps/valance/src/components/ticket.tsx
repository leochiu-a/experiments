import { useState } from "react";
import { STOPS } from "@/lib/copy";
import { clock } from "@/lib/lateness";
import { Mark } from "./ui";

/** Where the reference has its contact form. Nothing is sent anywhere: the ticket beside it is the whole result. */
export function Ticket() {
  const [name, setName] = useState("");
  const [from, setFrom] = useState(STOPS[2]);
  const [to, setTo] = useState(STOPS[18]);
  const [luggage, setLuggage] = useState("");
  const [punched, setPunched] = useState(false);
  const changed =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPunched(false);
    };
  const planks = Math.abs(STOPS.indexOf(from) - STOPS.indexOf(to));

  return (
    <div className="ticket">
      <div className="ticket__left">
        <p className="lead">
          Fill it in and the ticket fills itself. It stays on this page: there is no counter for it to go to.
        </p>
        <ul className="ticks">
          <li>Good for one journey</li>
          <li>Any amount of dust</li>
          <li>Not to be shown to the cat</li>
        </ul>
        <div className="stub" data-punched={punched ? "" : undefined} aria-live="polite">
          <div className="stub__top">
            <Mark />
            <span>Under-bed railway</span>
            <span>{clock(0)}</span>
          </div>
          <p className="stub__way">
            <span>{from}</span>
            <i aria-label="to" role="img" />
            <span>{to}</span>
          </p>
          <dl>
            <div>
              <dt>Passenger</dt>
              <dd>{name.trim() || "Somebody small"}</dd>
            </div>
            <div>
              <dt>Luggage</dt>
              <dd>{luggage.trim() || "One button"}</dd>
            </div>
            <div>
              <dt>Fare</dt>
              <dd>{planks ? `${planks} ${planks === 1 ? "crumb" : "crumbs"}` : "Stay where you are"}</dd>
            </div>
          </dl>
          <span className="stub__hole" aria-hidden="true" />
          {punched && <span className="sr-only">Punched.</span>}
        </div>
      </div>
      <form
        className="ticket__form"
        onSubmit={(event) => {
          event.preventDefault();
          setPunched(true);
        }}
      >
        <label className="field">
          <span>Passenger</span>
          <input
            autoComplete="off"
            maxLength={24}
            placeholder="Somebody small"
            value={name}
            onChange={(event) => changed(setName)(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Luggage</span>
          <input
            autoComplete="off"
            maxLength={24}
            placeholder="One button"
            value={luggage}
            onChange={(event) => changed(setLuggage)(event.target.value)}
          />
        </label>
        {(
          [
            ["From", from, setFrom],
            ["To", to, setTo],
          ] as const
        ).map(([label, value, set]) => (
          <label key={label} className="field">
            <span>{label}</span>
            <select value={value} onChange={(event) => changed(set)(event.target.value)}>
              {STOPS.map((stop) => (
                <option key={stop}>{stop}</option>
              ))}
            </select>
          </label>
        ))}
        <button type="submit" className="btn btn--lamp">
          {punched ? "Punched" : "Punch it"}
        </button>
        <p className="ticket__note">Nothing is sent or kept.</p>
      </form>
    </div>
  );
}
