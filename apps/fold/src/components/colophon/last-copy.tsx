import { withBase } from "@/lib/base-path";
import { useRef, type ReactNode } from "react";
import { useEndRoll } from "./use-end-roll";

// The last screen. It is laid out to be folded: what is above the middle is what shows when it is.
// `children` are its two halves; the panel is shown when the last copy has been cut and folded.
export function LastCopy({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const endRoll = useEndRoll(section, panel);

  return (
    <section ref={section} className="lastcopy" data-lastcopy="">
      {children}
      <div ref={panel} className="endroll__panel" data-endroll-panel="" inert>
        <a className="spike__key spike__key--go" href={withBase("/")} data-taxi-ignore="">
          {"Read it again "}
          <span className="manicule" aria-hidden="true">
            ☞
          </span>
        </a>
        <button
          type="button"
          className="spike__key"
          data-endroll-open=""
          onClick={() => endRoll.current?.openItOut()}
        >
          Open it out
        </button>
        <button
          type="button"
          className="spike__key"
          data-endroll-throw=""
          onClick={() => endRoll.current?.throwItAway()}
        >
          Throw it away
        </button>
        <a className="spike__key" href="https://itsoffbrand.com" target="_blank" rel="noopener">
          {"Made by OFF+BRAND. "}
          <span className="manicule" aria-hidden="true">
            ☞
          </span>
        </a>
      </div>
    </section>
  );
}
