import { Link } from "@tanstack/react-router";
import { KINDS, type Project } from "@/lib/projects";
import { altOf, Button, filmOf, nameOf, Picture } from "./ui";

const isTall = ({ tall }: Project, shot: number) => tall.includes(shot);

/** The list of work. On a wide screen each row opens in place (engine/cases.ts). */
export function Cases({ projects }: { projects: Project[] }) {
  return (
    <div className="cases" data-cases="">
      {projects.map((project, row) => (
        <Case key={project.slug} project={project} row={row} />
      ))}
    </div>
  );
}

function Case({ project, row }: { project: Project; row: number }) {
  const { slug, name, kinds, text, strip } = project;
  // Three or four pictures stand inside the page; the rest run off its right edge.
  const inside = 3 + (row % 2);
  const width = strip
    .slice(0, inside)
    .reduce((sum, shot) => sum + (isTall(project, shot) ? 96 : 180) + 8, -8);
  return (
    <article className="case" data-case="" data-kinds={kinds.join("|")}>
      <div className="rule" data-rule="" />
      <div className="case__body" data-case-body="">
        <h3 className="case__name">
          <button
            type="button"
            className="wide-only"
            data-case-toggle=""
            aria-expanded="false"
            aria-controls={`case-${slug}`}
          >
            {name}
          </button>
          <Link className="small-only" to="/work/$slug/" params={{ slug }}>
            {name}
          </Link>
        </h3>
        <ul className="case__kinds">
          {kinds.map((kind) => (
            <li key={kind} className="tag mono">
              {kind}
            </li>
          ))}
        </ul>
        <p className="case__word mono" aria-hidden="true">
          ({" "}
          <span className="wide-only" data-case-word="">
            +
          </span>
          <span className="small-only">View +</span> )
        </p>
        <div className="case__more" id={`case-${slug}`} data-case-more="" inert>
          <p className="case__text small" data-case-extra="">
            {text}
          </p>
          <div className="case__buttons" data-case-extra="">
            <Button to={`/work/${slug}/`}>View board</Button>
          </div>
        </div>
        <div className="case__strip">
          <ul data-strip="" style={{ "--inside": width } as React.CSSProperties}>
            {strip.map((shot, i) => (
              <li key={shot} className={isTall(project, shot) ? "shot shot--tall" : "shot"}>
                <Picture
                  name={nameOf(project, shot)}
                  alt={altOf(project, shot)}
                  film={shot ? undefined : filmOf(project)}
                  style={{ "--i": i } as React.CSSProperties}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function CursorLabel() {
  return (
    <span className="cursor mono" data-cursor="" aria-hidden="true">
      Open
    </span>
  );
}

export function Filters({ total }: { total: number }) {
  return (
    <div className="filters mono" data-filters="" role="group" aria-label="Kinds of board">
      <div className="filters__sheet" />
      <button type="button" data-filter="" aria-pressed="true">
        All
      </button>
      {KINDS.map((kind) => (
        <button key={kind} type="button" data-filter={kind} aria-pressed="false">
          {kind}
        </button>
      ))}
      <span data-count-shown="" aria-live="polite">{`[ ${String(total).padStart(2, "0")} ]`}</span>
    </div>
  );
}
