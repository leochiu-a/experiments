import { meta, SLIDES } from "@/engine/data.js";

type Row = { key: string; label: string; value: string; href?: string };
type Picture = { src: string; width: number; height: number };
type Slide = {
  id: string;
  title: string[];
  work: { overview: string; cover: Picture; info: Row[]; media: Picture[] };
};

/**
 * The work page with motion off: every work as it reads on its case page (title, cover, overview,
 * the info table), one after another down a page that scrolls. Hidden while motion is on.
 */
export function WorksStill() {
  return (
    <main className="still" aria-label="Work">
      {(SLIDES as Slide[]).map((slide) => (
        <article className="still-work" key={slide.id}>
          <h2 className="still-title">
            {slide.title.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <p className="mono still-meta">{meta(slide)}</p>
          <img
            className="still-cover"
            src={slide.work.cover.src}
            alt=""
            width={slide.work.cover.width}
            height={slide.work.cover.height}
            loading="lazy"
          />
          <div className="still-side">
            <p className="mono still-label">Overview</p>
            <p className="still-overview">{slide.work.overview}</p>
            <dl className="still-info">
              {slide.work.info.map((row) => (
                <div className="still-row" key={row.key}>
                  <dt>
                    <span className="mono">{row.key}</span> {row.label}
                  </dt>
                  <dd>{row.href ? <a href={row.href}>{row.value} ↗</a> : row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
      ))}
    </main>
  );
}
