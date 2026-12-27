import { useId, useState } from "react";
import { QUESTIONS } from "@/lib/copy";
import { Tabs } from "./tabs";

export function Questions() {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return (
    <section className="ask" id="questions">
      <div>
        <h2 className="mid">Questions</h2>
        <p>Pushed through the gap on folded paper. We answer in chalk, so read them while they last.</p>
      </div>
      <div>
        <Tabs
          id={id}
          label="Questions about"
          names={QUESTIONS.map(({ tab: name }) => name)}
          now={tab}
          pick={(i) => {
            setTab(i);
            setOpen(null);
          }}
        />
        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${tab}`}>
          {QUESTIONS[tab].list.map(([question, answer], i) => (
            <div key={question} className="ask__one" data-open={open === i ? "" : undefined}>
              <h3>
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`${id}-a${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                >
                  {question}
                  <i aria-hidden="true" />
                </button>
              </h3>
              <div className="ask__answer" id={`${id}-a${i}`} inert={open !== i}>
                <p>{answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
