import { type FormEvent, useState } from "react";
import { Icon, Mark, Ring } from "./marks";
import { Roll } from "./ui";

const FIELDS = [
  { name: "name", label: "Name" },
  { name: "from", label: "Flying in from" },
  { name: "party", label: "How many of you" },
];

/** The card that turns in to write to the house. What is written on it goes nowhere. */
export function Letter() {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.currentTarget.reset();
    setSent(true);
  };
  return (
    <dialog
      className="letter"
      data-dialog="letter"
      aria-labelledby="letter-title"
      onClose={() => setSent(false)}
    >
      <div className="letter__card sky" data-card="">
        <button type="button" className="round" data-close="" aria-label="Close">
          <Icon name="plus" className="icon icon--turned" />
        </button>
        {sent ? (
          <div className="letter__sent" role="status">
            <p className="l1">The house has your word</p>
            <h2 className="a2" id="letter-title" tabIndex={-1} ref={(node) => node?.focus()}>
              Thank you
            </h2>
            <p className="p1">
              That is a manner of speaking. Eave is an invented house, so nothing was sent, kept or read.
            </p>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="letter__left">
              <h2 className="a2" id="letter-title">
                Send word
              </h2>
              <p className="l1">
                Tell us when to leave the top window open. Nothing you write leaves this page.
              </p>
            </div>
            <div className="letter__middle" aria-hidden="true">
              <i />
              <div className="seal">
                <Mark />
                <Ring />
              </div>
              <i />
            </div>
            <div className="letter__right">
              <div className="letter__fields">
                {FIELDS.map(({ name, label }) => (
                  <label key={name} className="field l1">
                    <span>{label}:</span>
                    <input name={name} autoComplete="off" required maxLength={80} />
                  </label>
                ))}
                <label className="field field--area l1">
                  <span>Message:</span>
                  <textarea name="message" autoComplete="off" maxLength={500} />
                </label>
              </div>
              <div className="letter__end">
                <p className="p2">A drawing of a form. It has no address on it.</p>
                <button type="submit" className="button l1">
                  <Roll text="Let go" />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
