import { CARDS, YEAR } from "@/lib/lodge";
import { Icon, Label, Picture, Scene } from "../ui";

/** The moon opens until the page is all light, the heading comes out of it, and the reasons to stay go by. */
export function Stay() {
  return (
    <section className="stay" id="stay" data-stay="" aria-labelledby="stay-title">
      <i className="zone stay__zone--a" data-zone="dark" />
      <i className="zone stay__zone--b" data-zone="light" />
      <div className="stay__stage light">
        <div className="stay__sky">
          <Scene name="stay" className="stay__scene" />
          <Scene name="moon" className="stay__moon" />
          <div className="stay__title" data-stay-title="">
            <Label>Reasons</Label>
            <h2 className="h3" id="stay-title">
              Why nobody hurries back
            </h2>
          </div>
        </div>
        <ul className="stay__row" data-stay-row="">
          {CARDS.map(({ title, text, picture, tilt, rise }, i) => (
            <li key={title} data-tilt={tilt} data-rise={rise}>
              <button className="reason" type="button" aria-expanded="false" data-reason="">
                <Picture name={picture} sizes="(min-width: 992px) 34vw, 94vw" />
                <span className="reason__foot s2">
                  {title}
                  <span className="round">
                    <Icon name="plus" />
                  </span>
                </span>
                <span className="reason__info dark" id={`reason-${i}`}>
                  <span className="h5">{title}</span>
                  <span className="s2">{text}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button className="stay__more s3 under small-only" type="button" data-more="">
        Show the rest
      </button>
    </section>
  );
}

export function Year() {
  return (
    <section className="year light" data-zone="light" aria-labelledby="year-title">
      <h2 className="spread h2" id="year-title">
        <span data-reveal="head">The order</span> <span data-reveal="head">of a night</span>
      </h2>
      <div className="year__view" data-drift="">
        <Picture name="court" alt="The yard of the lodge at dusk, a round pond with sheep around it" />
      </div>
      <div className="year__card dark" data-reveal="box">
        <p className="h2">
          <span>yan</span>
          <i />
          <span>pip</span>
        </p>
        <dl className="s1">
          {YEAR.map(([name, when]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{when}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
