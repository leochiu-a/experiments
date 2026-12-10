"use client";

import { Fragment, useRef } from "react";
import { usePie } from "./use-pie";

// The colophon's note. The page is held while it is scrolled through, and its type runs out.
// The note is set letter by letter (one span each) so every letter can be let go; readers get the
// whole note from the paragraph's label.
export function Pie({ text }: { text: string }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLParagraphElement>(null);
  usePie(section, stage, note);

  const words = text.trim().split(/\s+/);
  return (
    <section ref={section} className="pie" data-pie="">
      <div ref={stage} className="pie__stage" data-pie-stage="">
        <h1 className="label pie__title">Colophon</h1>
        <p ref={note} className="pie__text" data-pie-text="" aria-label={words.join(" ")}>
          <i className="pie__side pie__side--left" aria-hidden="true" />
          <i className="pie__side pie__side--right" aria-hidden="true" />
          {words.map((word, w) => (
            <Fragment key={w}>
              {w > 0 && " "}
              <span className="pie__word" aria-hidden="true">
                {[...word].map((letter, l) => (
                  <span key={l} className="pie__letter">
                    {letter}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </p>
        <svg className="reg pie__device" aria-hidden="true">
          <use href="#reg" />
        </svg>
      </div>
    </section>
  );
}
