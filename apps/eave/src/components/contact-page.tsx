import { Page } from "./chrome";
import { Farewell } from "./farewell";
import { HouseMap } from "./house-map";
import { CircleLink } from "./ui";

const LINES = [
  { title: "On the wing", lines: ["Call twice, short", "Somebody always answers"] },
  {
    title: "Front door",
    lines: ["Third beam from the left,", "facing the sea"],
    more: ["Season", "First of March to", "the last chick"],
  },
  { title: "On foot", lines: ["Behind the garden wall", "Mind the ladder"] },
];

export function ContactPage() {
  return (
    <Page name="contact" trail={[{ label: "Find us" }]}>
      <section className="find sky" data-zone="light">
        <h1 className="h1" data-reveal="head">
          Find us
        </h1>
        <div className="find__lines l1">
          {LINES.map(({ title, lines, more }) => (
            <div key={title} data-reveal="box">
              <p className="regular">{title}</p>
              <p>
                {lines[0]}
                <br />
                {lines[1]}
              </p>
              {more && (
                <>
                  <p className="regular">{more[0]}</p>
                  <p>
                    {more[1]}
                    <br />
                    {more[2]}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="find__map">
          <HouseMap />
          <div className="find__go" data-reveal="box">
            <CircleLink call text={"Send word\nahead"} />
          </div>
        </div>
      </section>
      <Farewell name="court" alt="A courtyard with a tree, a sofa and flowers down the white walls" />
    </Page>
  );
}
