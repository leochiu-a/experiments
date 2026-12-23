import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { PROJECTS, type Project } from "@/lib/projects";
import { SERVICES, STEPS } from "@/lib/services";
import { Cases, CursorLabel, Filters } from "./cases";
import { altOf, Arrow, Button, Clients, filmOf, Footer, Label, nameOf, Page, Picture } from "./ui";
import { Link } from "@tanstack/react-router";

export function WorkPage() {
  const root = usePage("work");
  return (
    <Page root={root} name="work">
      <section className="all" data-say="Everything we hung|Still turning" data-mark="flap">
        <h1 className="unseen">All boards</h1>
        <Cases projects={PROJECTS} />
        <Filters total={PROJECTS.length} />
      </section>
      <Footer />
      <CursorLabel />
    </Page>
  );
}

function Back() {
  return (
    <Link to="/work/" className="back button button--dark mono">
      <Arrow />
      <span data-flip="">Back to work</span>
    </Link>
  );
}

export function CasePage({ project }: { project: Project }) {
  const root = usePage(`work/${project.slug}`);
  const at = PROJECTS.indexOf(project);
  const next = [1, 2, 3].map((n) => PROJECTS[(at + n) % PROJECTS.length]);
  const shots = [...project.strip].sort((a, b) => (a === 0 ? -1 : b === 0 ? 1 : a - b));
  return (
    <Page root={root} name="case">
      <Back />
      <article data-say="Go on, touch it|Hold a picture down" data-mark="arrow">
        <header className="case-top">
          <h1 className="display" data-lines="">
            {project.name}
          </h1>
          <ul className="case__kinds">
            {project.kinds.map((kind) => (
              <li key={kind} className="tag mono">
                {kind}
              </li>
            ))}
          </ul>
        </header>
        <div className="rule rule--page" data-rule="" />
        <div className="case-grid">
          <div className="case-grid__text">
            <p className="small">{project.text}</p>
            <Label as="h2">What went in</Label>
            <ul className="case-grid__facts">
              {project.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
          {shots.map((shot, i) => (
            <Picture
              key={shot}
              className={`case-shot case-shot--${i}`}
              name={nameOf(project, shot)}
              alt={altOf(project, shot)}
              film={shot ? undefined : filmOf(project)}
              eager={i < 2}
              parallax={i > 0}
            />
          ))}
        </div>
      </article>
      <section className="more" data-say="More like this|One more, then lunch" data-mark="steps">
        <div className="more__head">
          <Label as="h2">Hung nearby</Label>
          <Button to="/work/" look="dark" arrow={false}>
            All boards ( + )
          </Button>
        </div>
        <Cases projects={next} />
      </section>
      <Footer />
      <CursorLabel />
    </Page>
  );
}

const NUMBERS = [
  ["more people looking up", "+38%"],
  ["the noise of a screen", "x0"],
  ["repainted, not replaced", "30 yrs"],
  ["power while it says nothing", "0 W"],
  ["fewer passwords", "-100%"],
];

export function ServicePage({ service }: { service: (typeof SERVICES)[number] }) {
  const root = usePage(`services/${service.slug}`);
  return (
    <Page root={root} name="service" theme="light">
      <section className="offer" data-say="Dots, in rows|Sharper than it looks" data-mark="checks">
        <Label>{service.name}</Label>
        <h1 className="display" data-lines="">
          {service.title}
        </h1>
        <ul className="case__kinds">
          {service.tags.map((tag) => (
            <li key={tag} className="tag mono">
              {tag}
            </li>
          ))}
        </ul>
        <div className="offer__lead">
          <div>
            <p className="statement" data-lines="">
              {service.lead}
            </p>
            <p className="offer__small" data-lines="">
              {service.small}
            </p>
            <Button opens="letter">Start a board</Button>
          </div>
          <Picture name="shop-3" alt="Orange discs on a board, up close" film="#ffb03a #17181c #4a3a2a 2" />
        </div>
      </section>
      <section className="numbers">
        <figure className="quote">
          <Picture name="shop-5" alt="A small board showing a smile" />
          <figcaption>
            <Label>The ladder holder</Label>
          </figcaption>
          <blockquote className="small">
            “People think a board is about the letters. It is about the second before them, when every disc is
            in the air.”
          </blockquote>
        </figure>
        <dl>
          {NUMBERS.map(([what, how]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd className="mono">{how}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Clients>They still talk to us</Clients>
      <section className="aside" data-say="Not a screen in sight|Ask us about magnets" data-mark="spark">
        <div className="aside__pictures">
          <figure>
            <Picture name="shop-2" alt="Stacks of painted discs" parallax />
            <figcaption className="mono">Painted by hand</figcaption>
          </figure>
          <figure>
            <Picture name="shop-4" alt="The workbench under a yellow lamp" parallax />
            <figcaption className="mono">Hung by Friday</figcaption>
          </figure>
        </div>
        <div>
          <h2 className="statement" data-lines="">
            {service.aside}
          </h2>
          <p className="body" data-lines="">
            It is old technology and we have stopped apologising for that. It can be read in full sun, from
            far away and by people who are late.
          </p>
          <Button opens="deck">Read the deck</Button>
        </div>
      </section>
      <section className="steps" data-say="No magic, just magnets|One step at a time" data-mark="steps">
        <p className="offer__small" data-lines="">
          Every board goes the same way: we listen, we draw, it flips, we hang it. The stairs come last.
        </p>
        <ol>
          {STEPS.map(({ name, note, list, text }, i) => (
            <li key={name} className="step" style={{ "--i": i } as React.CSSProperties}>
              <div className="rule" data-rule="" />
              <span className="step__no" aria-hidden="true">
                0{i + 1}
              </span>
              <h3 className="step__name">{name}</h3>
              <div className="step__list">
                <Label>{note}</Label>
                <ul>
                  {list.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
              <p className="step__text">{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <Footer />
    </Page>
  );
}

export function NotFound() {
  const root = usePage("lost");
  const row = ["shop-1", "drizzle-1", "spin-cycle-3", "slow-tide-2", "quiet-please-1", "fm-nowhere-2"];
  return (
    <Page root={root} name="lost">
      <section className="lost" data-say="Nobody hung this one|Wrong ladder" data-mark="disc">
        <div className="lost__row" data-endless="">
          <div>
            {[...row, ...row].map((name, i) => (
              <Picture key={i} name={name} alt="" ghost eager className={i % 2 ? "is-tall" : ""} />
            ))}
          </div>
        </div>
        <div className="lost__text">
          <Label>404</Label>
          <h1 className="display" data-lines="">
            No board here, only the hooks.
          </h1>
          <Button to="/" look="dark">
            Back to the shop
          </Button>
        </div>
        <div className="lost__line">
          <i data-endless-line="" />
        </div>
      </section>
      <noscript>
        <a href={href("/")}>Back to the shop</a>
      </noscript>
    </Page>
  );
}
