import {
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { clampLeads, describeLeads, GAP_EMPTY, GAP_FULL, gapLabel, setLines, type Tool } from "./leads";

const COPY =
  "This paragraph is set solid. There is no lead between its lines, and each one sits on the back of the one below. Put a strip between any two lines and they move apart. Take it out and they close up again. Every strip here stands for a two-point lead, and the type is twelve-point.";
const WORDS = COPY.split(/\s+/);

type Forme = {
  /** The copy broken into the lines the forme sets; null until it has been measured on the page. */
  lines: string[] | null;
  /** Leads in each gap between two lines, from the top. */
  leads: number[];
  /** Bumped each time the forme is made up again: every strip is laid in afresh. */
  makeup: number;
  /** A word from the desk that stands until the forme is next made up. */
  notice: string | null;
};

type FormeAction =
  | { type: "set"; lines: string[] }
  | { type: "adjust"; gap: number; by: 1 | -1 }
  | { type: "all"; lead: boolean };

function makeUp(forme: Forme, action: FormeAction): Forme {
  const makeup = forme.makeup + 1;
  switch (action.type) {
    case "set":
      return {
        lines: action.lines,
        leads: action.lines.slice(0, -1).map((_, gap) => forme.leads[gap] ?? 0),
        makeup,
        notice: null,
      };
    case "adjust": {
      const before = forme.leads[action.gap] ?? 0;
      const after = clampLeads(before + action.by);
      const leads = [...forme.leads];
      leads[action.gap] = after;
      const notice = after === before ? (action.by > 0 ? GAP_FULL : GAP_EMPTY) : null;
      return { ...forme, leads, makeup, notice };
    }
    case "all":
      return {
        ...forme,
        leads: forme.leads.map((n) => (action.lead ? clampLeads(n + 1) : 0)),
        makeup,
        notice: null,
      };
  }
}

/** The desk: put leads in or take them out between the lines of a paragraph. */
export function LeadingDesk({ head }: { head: ReactNode }) {
  const [tool, setTool] = useState<Tool>("in");
  const [forme, dispatch] = useReducer(makeUp, { lines: null, leads: [], makeup: 0, notice: null });
  const formeRef = useRef<HTMLDivElement>(null);
  const gapToFocus = useRef<number | null>(null);

  // Set the copy in lines at the forme's measure, and again whenever the measure or the fonts change.
  useEffect(() => {
    const el = formeRef.current;
    if (!el) return;
    let measure = 0;
    let live = true;
    const fit = () => {
      const width = Math.round(el.getBoundingClientRect().width);
      if (width === measure || width === 0) return;
      measure = width;
      dispatch({ type: "set", lines: setLines(el, WORDS) });
    };
    const resize = new ResizeObserver(fit);
    resize.observe(el);
    document.fonts.ready.then(() => {
      if (!live) return;
      measure = 0;
      fit();
    });
    fit();
    return () => {
      live = false;
      resize.disconnect();
    };
  }, []);

  // The gaps are new after each make-up; keep the reader's place on the one they worked.
  useLayoutEffect(() => {
    const gap = gapToFocus.current;
    if (gap === null) return;
    gapToFocus.current = null;
    formeRef.current?.querySelector<HTMLElement>(`[data-gap="${gap}"]`)?.focus({ preventScroll: true });
  }, [forme.makeup]);

  const adjust = (gap: number, by: 1 | -1) => {
    gapToFocus.current = gap;
    dispatch({ type: "adjust", gap, by });
  };

  const onGapKey = (event: KeyboardEvent<HTMLButtonElement>, gap: number) => {
    const { key } = event;
    if (key === "ArrowDown" || key === "ArrowUp") {
      const next = Math.min(forme.leads.length - 1, Math.max(0, gap + (key === "ArrowDown" ? 1 : -1)));
      formeRef.current?.querySelector<HTMLElement>(`[data-gap="${next}"]`)?.focus();
      event.preventDefault();
    } else if (key === "+" || key === "=" || key === "ArrowRight") {
      adjust(gap, 1);
      event.preventDefault();
    } else if (key === "-" || key === "ArrowLeft") {
      adjust(gap, -1);
      event.preventDefault();
    }
  };

  const { said, source } = describeLeads(forme.leads);
  const lines = forme.lines;

  return (
    <section className="leading desk" data-leading="" data-tool={tool} aria-labelledby="leading-title">
      {head}
      <div className="markup__tools" role="group" aria-label="Leads">
        <button
          type="button"
          className="markup__tool leading__tool"
          data-lead="in"
          aria-pressed={tool === "in"}
          onClick={() => setTool("in")}
        >
          <span className="leading__sign" aria-hidden="true">
            <i />
            <i />
          </span>
          <span>
            <b>Put lead in</b>
          </span>
        </button>
        <button
          type="button"
          className="markup__tool leading__tool"
          data-lead="out"
          aria-pressed={tool === "out"}
          onClick={() => setTool("out")}
        >
          <span className="leading__sign leading__sign--out" aria-hidden="true">
            <i />
          </span>
          <span>
            <b>Take lead out</b>
          </span>
        </button>
        <button
          type="button"
          className="markup__tool markup__tool--reset"
          data-lead-all="1"
          onClick={() => dispatch({ type: "all", lead: true })}
        >
          Lead every line
        </button>
        <button
          type="button"
          className="markup__tool markup__tool--reset leading__solid"
          data-lead-all="0"
          onClick={() => dispatch({ type: "all", lead: false })}
        >
          Set solid
        </button>
      </div>
      <div className="markup__sheet">
        <div
          ref={formeRef}
          className="leading__forme"
          data-leading-forme=""
          role="group"
          aria-label="A paragraph of type. The gaps between its lines are buttons"
        >
          {lines === null ? (
            <p data-leading-copy="">{COPY}</p>
          ) : (
            lines.map((line, i) => {
              const last = i === lines.length - 1;
              const leads = forme.leads[i] ?? 0;
              return (
                <Fragment key={`${forme.makeup}:${i}`}>
                  <span className="leading__line" data-last={last ? "" : undefined}>
                    {line}
                  </span>
                  {last ? null : (
                    <button
                      type="button"
                      className="leading__gap"
                      data-gap={i}
                      aria-label={gapLabel(i, leads)}
                      onClick={() => adjust(i, tool === "in" ? 1 : -1)}
                      onKeyDown={(event) => onGapKey(event, i)}
                    >
                      {Array.from({ length: leads }, (_, n) => (
                        <i key={n} className="leading__lead" />
                      ))}
                    </button>
                  )}
                </Fragment>
              );
            })
          )}
        </div>
      </div>
      <p className="agate markup__said" data-leading-said="" aria-live="polite">
        {forme.notice ?? said}
      </p>
      <div className="markup__source">
        <p className="label">What the leads come to</p>
        <pre>
          <code data-leading-source="">{source}</code>
        </pre>
      </div>
    </section>
  );
}
