import { useState } from "react";
import { Icon, Logo, Split, still } from "@/components/ui";
import type { Story } from "@/engine/story";
import { href } from "@/lib/base-path";
import { MODELS, REPO } from "@/lib/copy";

export function Product({ story }: { story: React.RefObject<Story | undefined> }) {
  const [pick, setPick] = useState(0);
  const m = MODELS[pick];
  const rows: [string, string[]][] = [
    ["Stack", ["1", "2", "3"]],
    ["Lift", ["1 saucer", "2 saucers", "3 saucers"]],
    ["Material", ["Dirt", "Dirt", "Dirt"]],
    ["Company", ["Alone", "The other one", "The other two"]],
    ["Goes under", ["Any pot", "Any pot", "Any pot, carefully"]],
    ["Moving parts", ["0", "0", "0, if you are careful"]],
    ["Best for", MODELS.map((x) => x.best)],
  ];
  return (
    <section className="product" id="product">
      <div className="product-stage" data-box="product" {...still("product")} data-pick={pick}>
        <div className="product-head">
          <p className="h4">How high? One, two or three</p>
          <h2>
            <Logo />
          </h2>
          <div className="product-picks" role="radiogroup" aria-label="Model">
            {MODELS.map((x, i) => (
              <label key={x.name} className="btn">
                <input
                  type="radio"
                  name="model"
                  checked={pick === i}
                  onChange={() => {
                    setPick(i);
                    story.current?.pile(i + 1);
                  }}
                />
                {x.name}
              </label>
            ))}
          </div>
        </div>
        <div className="product-more" aria-live="polite">
          <div key={m.name} className="product-text on" data-in>
            <h3 className="h4">{m.name}</h3>
            <p className="body3">
              <Split text={m.text} />
            </p>
          </div>
          <ul key={pick} className="product-good body3">
            {m.good.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </div>
      <table className="compare">
        <caption className="sr">The three models compared</caption>
        <thead>
          <tr>
            <td />
            {MODELS.map((x) => (
              <th key={x.name} scope="col">
                <span className="hot">New</span>
                <span className="h4">{x.name}</span>
                <span className="body3">{x.lead}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, cells]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {cells.map((c, i) => (
                <td key={i}>
                  <span aria-hidden="true">{name}</span>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const BIB = `@misc{orlo1,
  title        = {Orlo-1: An Open-Weight
                  Plant Saucer},
  author       = {Nobody in particular},
  howpublished = {OBJ, 1 file},
  note         = {Weights: 96 facets round.
                  Biases: against tables.}
}`;

export function Model() {
  return (
    <section className="model" id="model" data-box="open">
      <div className="model-in">
        <header>
          <p className="sub2">The whole thing, to take away</p>
          <h2>
            <Logo />
            <span>-1</span>
          </h2>
          <p className="model-links">
            <a className="btn" href={href("/models/orlo-1.obj")} download="orlo-1.obj">
              Model (.obj)
            </a>
            <a className="btn" href={REPO} target="_blank" rel="noreferrer">
              Code
            </a>
          </p>
        </header>
        <h3 className="h5">In short</h3>
        <p className="body3">
          <b>Orlo-1</b> is a plant saucer drawn with 96 corners, which from a chair looks like none. Print it,
          render it, or leave it on the desktop, where it does what it would do on a sill. In our tests it was
          put down and it stayed down. Elbows and cats remain unsolved.
        </p>
        <h3 className="h5">With thanks</h3>
        <p className="body3">To the clay, for its patience.</p>
        <h3 className="h5">A second opinion</h3>
        <p className="body3">
          “It is a saucer. <b>Please stop writing to me.</b>”
          <br />
          <small>A botanist we also made up</small>
        </p>
        <h3 className="h5">BibTeX</h3>
        <pre>{BIB}</pre>
      </div>
    </section>
  );
}

export function Foot() {
  const [copied, setCopied] = useState(false);
  const [said, setSaid] = useState("");
  return (
    <footer className="foot" id="contact" data-box="footer">
      <div className="foot-top">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 0a12 12 0 1 1 0 24a12 12 0 1 1 0-24zm0 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14z"
            fill="currentColor"
            fillRule="evenodd"
          />
        </svg>
        <h2 className="h2" data-in>
          <Split text={"Sixty windows of scrolling\nfor a dish of baked mud."} />
          <Split text={"The plant still needs\nwater, by the way."} from={8} />
        </h2>
      </div>
      <a className="btn foot-go" href={REPO} target="_blank" rel="noreferrer">
        See how it is made
      </a>
      <div className="foot-grid">
        <div className="foot-love">
          <p className="hot">
            Water something <Icon of="arrow" />
          </p>
          <p>
            Tell a friend
            <br />
            who has a plant
          </p>
          <button
            type="button"
            data-copied={copied ? "" : undefined}
            onClick={() => {
              navigator.clipboard?.writeText(location.href.split("#")[0]).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              });
            }}
          >
            {copied ? "Copied" : "Copy URL"}
          </button>
        </div>
        <form
          className="foot-letter"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const field = e.currentTarget.elements.namedItem("post") as HTMLInputElement;
            const good = field.value && field.checkValidity();
            field.setAttribute("aria-invalid", String(!good));
            setSaid(
              good ? "Lovely. It has been sent nowhere at all." : "That is not an address we could ignore.",
            );
            if (good) field.value = "";
          }}
        >
          <label className="sub2" htmlFor="post">
            A newsletter that is never sent
          </label>
          <span>
            <input
              id="post"
              name="post"
              type="email"
              placeholder="Your email"
              autoComplete="off"
              aria-describedby="said"
            />
            <button type="submit" aria-label="Sign up for nothing">
              <Icon of="arrow" />
            </button>
          </span>
          <p id="said" className="sub2" role="status">
            {said}
          </p>
        </form>
        <dl className="foot-from">
          <div>
            <dt>A motion study of</dt>
            <dd>
              <a href="https://oryzo.ai" target="_blank" rel="noreferrer">
                Oryzo AI, by Lusion
              </a>
            </dd>
          </div>
          <div>
            <dt>Drawn with</dt>
            <dd>
              <a href="https://threejs.org" target="_blank" rel="noreferrer">
                three.js
              </a>{" "}
              and{" "}
              <a href="https://www.blender.org" target="_blank" rel="noreferrer">
                Blender
              </a>
            </dd>
          </div>
        </dl>
        <p className="foot-fine sub2">
          Orlo is made up. There is no such saucer, nothing on this page is for sale, and none of the claims,
          numbers, plants or reviews are real.
        </p>
      </div>
    </footer>
  );
}
