import { href } from "@/lib/base-path";
import type { Drawing } from "@/lib/drawings";
import table from "@/lib/drawings/clover-table.json" with { type: "json" };
import lamp from "@/lib/drawings/moth-lamp.json" with { type: "json" };
import chair from "@/lib/drawings/frog-chair.json" with { type: "json" };
import bin from "@/lib/drawings/leaf-bin.json" with { type: "json" };
import { COLLECTIONS, KINDS } from "@/lib/pieces";
import { View } from "./drawing";
import { Mark } from "./ui";

const view = (drawing: Drawing, side: keyof Drawing) => drawing[side];

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot__mark">
        <Mark className="foot__glyph" />
        <span className="foot__mm">mm</span>
      </div>
      <div className="foot__shelf foot__shelf--1">
        <View of={view(table, "side")} className="foot__table" />
      </div>
      <div className="foot__shelf foot__shelf--2">
        <div className="foot__text">
          <section>
            <h2 className="t9">Workshop</h2>
            <p>
              Under the third flowerpot
              <br />
              Left of the tap
              <br />
              Open from dew to dusk
            </p>
          </section>
          <section>
            <h2 className="t9">Drying loft</h2>
            <p>
              Inside the hollow fence post
              <br />
              Knock twice, wait for the spider
            </p>
          </section>
          <section>
            <h2 className="t9">Umbel is invented</h2>
            <p>
              Nothing here is for sale and nobody lives at these addresses. The page is a study of the motion
              of{" "}
              <a href="https://www.floema.com/en" target="_blank" rel="noreferrer">
                floema.com
              </a>
              .
            </p>
          </section>
        </div>
        <View of={view(lamp, "front")} className="foot__lamp" />
      </div>
      <div className="foot__shelf foot__shelf--3">
        <View of={view(chair, "side")} className="foot__chair" />
        <nav className="foot__text" aria-label="All pages">
          <ul className="t9">
            <li>
              <a href={href("/products/")}>Products</a>
            </li>
            <li>
              <a href={href("/#about")}>About</a>
            </li>
            <li>
              <a href={href("/#care")}>Care</a>
            </li>
            <li>
              <a href={href("/#journal")}>Journal</a>
            </li>
          </ul>
          <ul className="foot__small">
            {[...COLLECTIONS, ...KINDS.filter(({ id }) => id !== "signs")].map(({ id, name }) => (
              <li key={id}>
                <a href={href(`/products/#${id}`)}>{name}</a>
              </li>
            ))}
          </ul>
        </nav>
        <View of={view(bin, "front")} className="foot__bin" />
      </div>
      <p className="foot__strip">
        <span>Tested by beetles</span>
        <span>Approved by nobody</span>
        <span>Scale 1 : 1</span>
        <span>Level on moss</span>
        <span>Wipe with a damp leaf</span>
      </p>
    </footer>
  );
}
