import { CircleLink, Picture, Zone } from "./ui";

const PARTS = [
  {
    name: "Evening",
    picture: "hero-night",
    text: "The lamps go on at dusk and stay low. Anyone coming in late can find the right window by the light under it",
  },
  {
    name: "The pool",
    picture: "side-night",
    text: "Twenty-four metres, kept full to the brim: that is how a swallow drinks, at speed, with its mouth open. People may use it after seven",
  },
  {
    name: "Mud bar",
    picture: "mud",
    text: "Behind the garden wall, watered daily until June. Clay on the left, silt on the right, straw where the hens left it",
  },
  {
    name: "The wire",
    picture: "wire",
    text: "Three lines, sea view, no reservations. Fills up from the left at about five",
  },
  {
    name: "Courtyard",
    picture: "court",
    text: "One tree and four white walls. First flights are held here, because a wall is a kind thing to miss",
  },
] as const;

/** The night picture that stays while the next section comes up over it. */
export function Amenities() {
  return (
    <section className="amen" data-scene="amenities">
      <div className="amen__stage on-picture" data-tabs="">
        <div className="amen__view" data-amen-view="">
          {PARTS.map((part, i) => (
            <div
              className="amen__item"
              key={part.name}
              id={`amen-${i}`}
              role="tabpanel"
              aria-label={part.name}
              data-panel=""
              hidden={i > 0}
            >
              <div className="amen__picture" data-part="slide">
                <div className="amen__inner">
                  <Picture name={part.picture} />
                  <div className="shade shade--top" />
                  <div className="shade shade--foot" />
                </div>
              </div>
              <div className="amen__text">
                <h3 className="l1" data-part="text">
                  {part.name}
                </h3>
                <p className="h5 indent" data-part="text">
                  {part.text}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="amen__tabs h5">
          <h2 className="sr-only">Around the house</h2>
          <div role="tablist" aria-label="Around the house" aria-orientation="vertical">
            {PARTS.map((part, i) => (
              <button
                key={part.name}
                type="button"
                role="tab"
                aria-selected={i === 0}
                aria-controls={`amen-${i}`}
                tabIndex={i ? -1 : 0}
              >
                <span data-reveal="text">{part.name}</span>
              </button>
            ))}
          </div>
          <i className="amen__rail" data-reveal="line">
            <i data-tab-mark="" />
          </i>
        </div>
        <div className="amen__go wide-only" data-reveal="box">
          <CircleLink call text={"Send word\nahead"} />
        </div>
      </div>
      <div className="zones zones--stage">
        <Zone tone="picture" className="grow" />
        <Zone tone="light" className="zone--arch" />
      </div>
    </section>
  );
}
