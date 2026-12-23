import { InkBox } from "@/components/ink-box";
import { Quill } from "@/components/marks";

export type Phase = "loading" | "ask" | "no" | "in";

/** The question before the story. "No" is respected: the page stays blank until the reader changes it. */
export function Gate({
  phase,
  loaded,
  answer,
}: {
  phase: Phase;
  loaded: number;
  answer: (yes: boolean) => void;
}) {
  const ready = phase !== "loading";
  return (
    <div className="gate-screen" data-phase={phase} inert={phase === "in"}>
      <h1 className="gate-screen__lines h2">
        <span className="gate-screen__top">May we</span> <span className="gate-screen__low">spill ink?</span>
      </h1>
      <div
        className="gate-screen__choice"
        aria-hidden={!ready || phase === "no"}
        inert={!ready || phase === "no"}
      >
        <button type="button" onClick={() => answer(true)}>
          <InkBox seed={3}>Yes</InkBox>
        </button>
        <Quill />
        <button type="button" onClick={() => answer(false)}>
          <InkBox seed={5}>No</InkBox>
        </button>
      </div>
      <p className="gate-screen__load" role="status">
        {ready ? "" : `${Math.round(loaded * 100)}%`}
      </p>
      <div className="gate-screen__no" inert={phase !== "no"}>
        <p>Page left blank. The story is drawn in ink, so it cannot start without any.</p>
        <button type="button" onClick={() => answer(true)}>
          <InkBox seed={8}>Spill it</InkBox>
        </button>
      </div>
    </div>
  );
}
