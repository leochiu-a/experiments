import { href } from "@/lib/base-path";
import { NOTES, type Note } from "@/lib/notes";
import { pieceOf } from "@/lib/pieces";
import { Icon, Photo, PieceCard } from "./ui";

export function NotePage({ note }: { note: Note }) {
  const next = NOTES[(NOTES.findIndex((n) => n.slug === note.slug) + 1) % NOTES.length];
  return (
    <>
      <article className="story" data-tone="dark">
        <header>
          <a className="back" href={href("/#journal")}>
            <Icon of="left" /> Journal
          </a>
          <time className="small">{note.date}</time>
          <h1 className="t3" data-opening="">
            {note.title}
          </h1>
        </header>
        <div className="shot story__shot" data-reveal="shot">
          <Photo name={note.picture} alt={note.alt} eager sizes={[900, 1100]} />
        </div>
        <div className="story__text">
          <p className="t6" data-reveal="text">
            {note.lead}
          </p>
          {note.body.map(({ heading, text }) => (
            <section key={text}>
              {heading ? <h2 className="t9">{heading}</h2> : null}
              <p>{text}</p>
            </section>
          ))}
        </div>
      </article>
      <section className="near" data-tone="dark">
        <i className="rule" data-reveal="rule" />
        <h2 className="t9">In this story</h2>
        <div className="near__grid near__grid--four">
          {note.pieces.map((slug) => {
            const piece = pieceOf(slug);
            return piece ? <PieceCard key={slug} piece={piece} shape="one" /> : null;
          })}
        </div>
        <a className="story__next t5" href={href(`/journal/${next.slug}/`)}>
          <span className="small">Next</span>
          {next.title} <Icon of="right" />
        </a>
      </section>
    </>
  );
}

export function Lost() {
  return (
    <section className="lost" data-tone="dark">
      <h1 className="t2">This path ends in the grass.</h1>
      <a className="back" href={href("/products/")}>
        <Icon of="left" /> To the pieces
      </a>
    </section>
  );
}
