import { href } from "@/lib/base-path";
import { Needles, Scene } from "./ui";

/** Yan, tan and tethera, one on another. Scrolling carries the reader back until all three are in view. */
export function Footer() {
  return (
    <footer className="end dark" data-end="">
      <div className="end__stage">
        <div className="end__in" data-end-in="">
          <div className="end__ground">
            <Needles tone="heather" seed={5} count={170} low={0.45} className="end__needles" />
            <i />
          </div>
          <Scene
            name="trio"
            className="end__trio"
            label="Three sheep standing on one another's backs, a lamb beside them"
          />
          <div className="end__left">
            <p className="s1 faint">Where</p>
            <p className="s1">
              Up the hill,
              <br />
              past the seven stones,
              <br />
              when it is dark enough
            </p>
          </div>
          <div className="end__right">
            <p className="s1 faint">What this is</p>
            <p className="s1">
              An invented lodge,
              <br />
              made to study how{" "}
              <a className="link" href="https://sondaven.com/en" rel="noreferrer">
                sondaven.com
              </a>{" "}
              moves
            </p>
          </div>
          <p className="end__count end__count--l s3">Yan, tan</p>
          <p className="end__count end__count--r s3">Tethera</p>
          <div className="end__foot s1">
            <p>Good night</p>
            <a className="link" href={href("/notes/")}>
              The keeper&apos;s notes
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
