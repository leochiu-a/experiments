import { CHAPTERS } from "@/lib/edition";
import { href } from "@/lib/base-path";
import { Feature, Panel, Section, Updates } from "./parts";

const chapter = CHAPTERS[3]!;

export function Watch() {
  return (
    <Section chapter={chapter}>
      <div className="works" data-works="">
        <div className="works-stage">
          <canvas data-works-view="" aria-hidden="true" />
          <img src={href("/works/apart.webp")} alt="" loading="lazy" />
        </div>
        <div className="works-steps">
          <Feature title="An open case">
            The back no longer needs a knife, a steady hand and an uncle. Keep scrolling and it comes apart by
            itself.
          </Feature>
          <Feature title="Nine layers, in order">
            Crystal, bezel, hands, dial, plate, train, cell, balance, case. They go back the same way, which
            is new.
          </Feature>
          <Feature title="One part is younger">
            The green one. The watch has been keeping much better time since it was put in, and we prefer not
            to say how.
          </Feature>
        </div>
      </div>
      <Panel plain>
        <Updates of={chapter.updates} />
      </Panel>
    </Section>
  );
}
