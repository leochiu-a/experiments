import { href } from "@/lib/base-path";
import { KINDS, type Note, NOTES } from "@/lib/notes";
import { Button, Label, Mark, Needles, Picture, Rule, Scene } from "./ui";

export function NoteCard({ note }: { note: Note }) {
  return (
    <li className="note">
      <a href={href(`/notes/${note.slug}/`)}>
        <span className="note__view" data-part="slide">
          <Picture name={note.picture} sizes="(min-width: 992px) 24vw, 80vw" />
        </span>
        <i className="rule" data-part="rule" />
        <h3 className="h5" data-part="head">
          {note.title}
        </h3>
        <i className="rule rule--short" data-part="rule" />
        <span className="s1 note__lead" data-part="box">
          {note.lead}
        </span>
        <span className="s1 faint" data-part="box">
          {note.date}
        </span>
      </a>
    </li>
  );
}

/** All the notes, under two tabs. */
export function NotesPage() {
  const kinds = Object.keys(KINDS) as (keyof typeof KINDS)[];
  return (
    <section className="notes light" data-zone="light" aria-labelledby="notes-title">
      <Label>The night book</Label>
      <h1 className="h2" id="notes-title" data-reveal="head">
        The keeper&apos;s notes
      </h1>
      <div className="latest__bar" data-tabs="">
        <p className="s3">Last written</p>
        <div className="pill s1" role="tablist" aria-label="Kinds of note">
          <i data-tab-mark="" />
          {kinds.map((kind, i) => (
            <button
              key={kind}
              type="button"
              role="tab"
              id={`tab-${kind}`}
              aria-controls={`latest-${kind}`}
              aria-selected={i === 0}
              tabIndex={i ? -1 : 0}
            >
              {KINDS[kind]}
            </button>
          ))}
        </div>
        <p className="s3">30/11</p>
      </div>
      {kinds.map((kind, i) => (
        <ul
          key={kind}
          role="tabpanel"
          id={`latest-${kind}`}
          aria-labelledby={`tab-${kind}`}
          className="notes__grid"
          hidden={i > 0}
        >
          {NOTES.filter((note) => note.kind === kind).map((note) => (
            <NoteCard key={note.slug} note={note} />
          ))}
        </ul>
      ))}
      <Needles tone="plum" seed={6} className="edge" low={0.35} />
    </section>
  );
}

/** One note: the ones about guests on the light ground, the ones about the building on the dark. */
export function NotePage({ note }: { note: Note }) {
  const same = NOTES.filter(({ kind }) => kind === note.kind);
  const next = same[(same.findIndex(({ slug }) => slug === note.slug) + 1) % same.length];
  const dark = note.kind === "building";
  return (
    <article className={`story ${dark ? "dark" : "light"}`} data-zone={dark ? "dark" : "light"}>
      <div className="story__head">
        <a className="s1 link" href={href("/notes/")}>
          ← All notes
        </a>
        <Label>{`${KINDS[note.kind]}, ${note.date}`}</Label>
        <h1 className="h2" data-reveal="head">
          {note.title}
        </h1>
        <p className="s4" data-reveal="text">
          {note.lead}
        </p>
      </div>
      <div className="story__view" data-drift="">
        <Picture name={note.picture} alt={note.alt} eager />
      </div>
      <div className="story__body">
        {note.body.map((block, i) =>
          "text" in block ? (
            <p key={i} className="s3" data-reveal="text">
              {block.text}
            </p>
          ) : "quote" in block ? (
            <blockquote key={i} className="h4" data-reveal="head">
              {block.quote}
            </blockquote>
          ) : "list" in block ? (
            <div key={i} className="story__list">
              <h2 className="h5" data-reveal="head">
                {block.title}
              </h2>
              <ul className="lines s1">
                {block.list.map((line) => (
                  <li key={line} data-reveal="box">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <figure key={i} className="story__picture" data-reveal="slide">
              <Picture name={block.picture} alt={block.alt} />
            </figure>
          ),
        )}
        <Mark />
      </div>
      <div className="story__next">
        <Rule />
        <p className="s1 faint">The next one</p>
        <a className="h3" href={href(`/notes/${next.slug}/`)} data-reveal="head">
          {next.title}
        </a>
      </div>
      {!dark && <Needles tone="plum" seed={8} className="edge" low={0.35} />}
    </article>
  );
}

export function Lost() {
  return (
    <section className="lost dark" data-zone="dark" aria-labelledby="lost-title">
      <Scene name="lost" className="lost__scene" />
      <div className="lost__text light-ink">
        <p className="h1">Four, oh, four</p>
        <h1 className="s2" id="lost-title">
          That is methera, nothing, methera. You have lost count.
        </h1>
        <Button to="/">Begin again at yan</Button>
      </div>
    </section>
  );
}
