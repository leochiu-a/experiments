import { useRef, useState } from "react";
import { call } from "@/engine/bus";
import { CHAPTERS } from "@/lib/edition";
import { go } from "@/lib/go";
import { Panel, Section, Updates } from "./parts";

const chapter = CHAPTERS[5]!;

/** The headphones can be touched: everything else falls back to a drawing, and a card says what is on. */
function Headphones() {
  const card = useRef<HTMLDialogElement>(null);
  const hover = (on: boolean) => () => call("hover", { on });
  return (
    <>
      <button
        type="button"
        className="hotspot"
        data-hotspot=""
        aria-haspopup="dialog"
        onPointerEnter={hover(true)}
        onPointerLeave={hover(false)}
        onFocus={hover(true)}
        onBlur={hover(false)}
        onClick={() => {
          card.current?.showModal();
          call("pen", { on: true });
          call("hold", { on: true });
        }}
      >
        <span>Listen in</span>
      </button>
      <dialog
        ref={card}
        className="playing"
        aria-labelledby="playing"
        onClose={() => {
          call("pen", { on: false });
          call("hold", { on: false });
        }}
        onClick={(e) => e.target === card.current && card.current.close()}
      >
        <div>
          <p>Now playing</p>
          <h3 id="playing">Quiet, in one movement</h3>
          <i aria-hidden="true" />
          <p>
            It has been on since 1655 and the best part is still to come. Without the headphones the room is
            only a drawing.
          </p>
          <button type="button" onClick={() => card.current?.close()}>
            Take them off
          </button>
        </div>
      </dialog>
    </>
  );
}

function Closing() {
  const [asked, setAsked] = useState(false);
  return (
    <footer className="closing">
      <h2>Nothing has moved since you arrived.</h2>
      <p role="status">
        {asked
          ? "Noted. You will hear from us the moment something does. Please do not wait up."
          : "Leave no name and no address. We will let you know if anything changes."}
      </p>
      <div>
        <button type="button" className="solid" disabled={asked} onClick={() => setAsked(true)}>
          {asked ? "Asked" : "Tell me when it moves"}
        </button>
        <button type="button" className="hollow" onClick={() => go("top")}>
          Look again
        </button>
      </div>
    </footer>
  );
}

export function Skull() {
  return (
    <Section chapter={chapter} aside={<Headphones />}>
      <Panel plain>
        <Updates of={chapter.updates} />
      </Panel>
      <Closing />
    </Section>
  );
}
