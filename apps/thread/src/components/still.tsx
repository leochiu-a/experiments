import { CHAPTERS, FINALE, FOOTER, INTRO, PERSON, WORKS } from "@/engine/content";

// The page with motion off (reduced motion, or no WebGL2): no scene, no gate. The same words in
// reading order: the intro, each chapter with its line and numbers, the four works with their
// pictures, the finale and the footer. Styled by styles/still.css on the original's palette.
export function Still() {
  return (
    <div className="still">
      <header className="still-top">
        <span className="mark-pic" aria-hidden="true">
          <b>{PERSON.initials}</b>
        </span>
        <span className="mark-word">{PERSON.name}</span>
      </header>

      <main>
        <h1 className="still-intro">{INTRO}</h1>

        <ol className="still-chapters">
          {CHAPTERS.map((chapter, i) => (
            <li key={chapter.id} className="still-chapter">
              <p className="still-num mono">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span className="ch-rule" />
                <span>Chapter</span>
              </p>
              <h2>{chapter.title}</h2>
              {chapter.line ? <p className="still-line">{chapter.line}</p> : null}
              {chapter.stats ? (
                <dl className="still-stats">
                  {chapter.stats.map(([value, label]) => (
                    <div key={label}>
                      <dt>{value}</dt>
                      <dd>{label}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {chapter.id === "work" ? (
                <ul className="still-works">
                  {WORKS.map((work) => (
                    <li key={work.id}>
                      <a href={work.href}>
                        <img
                          src={
                            (work.cover.type === "image"
                              ? work.cover
                              : work.media.find((m) => m.type === "image")
                            )?.src
                          }
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="still-tag mono">{work.tag}</span>
                        <span className="still-name">{work.name}</span>
                        <span className="still-desc">{work.desc}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ol>

        <section className="still-finale">
          <p className="mono">{FINALE.kicker}</p>
          <h2>
            {FINALE.title[0]} <em>{FINALE.title[1]}</em>
          </h2>
        </section>
      </main>

      <footer className="still-footer">
        <p className="mono">{FOOTER.kicker}</p>
        <p className="still-footer-title">
          {FOOTER.title[0]}
          <em>{FOOTER.title[1]}</em>
        </p>
        <nav className="mono" aria-label="Elsewhere">
          <a href={FOOTER.link.href}>{FOOTER.link.label} →</a>
          {FOOTER.links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <p className="mono still-rights">{FOOTER.rights}</p>
      </footer>
    </div>
  );
}
