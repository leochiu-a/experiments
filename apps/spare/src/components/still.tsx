import { HOURS, PANES, PLACES, SCRAPS, TOLD } from "@/engine/content";
import { BASE_PATH } from "@/lib/base-path";

/** The story as a page: a picture for each act and its words. It is what the server sends, what is
 *  shown without motion or WebGL2, and what a screen reader reads while the canvas plays. */
export function Still() {
  return (
    <main className="still">
      <h1>Spare</h1>
      <p className="still__lead">The hour nobody booked.</p>
      {TOLD.map(({ title, text }, i) => (
        <section key={title}>
          <img
            src={`${BASE_PATH}/stills/${i + 1}.webp`}
            alt=""
            width={1440}
            height={900}
            loading={i ? "lazy" : "eager"}
          />
          <div>
            <p className="still__hour">{HOURS[i]}</p>
            <h2>{title}</h2>
            <p>{text}</p>
            {i === 1 && (
              <ul>
                {PANES.map((p) => (
                  <li key={p.big}>
                    <b>{p.big}</b> {p.lines.join(" ")}
                  </li>
                ))}
              </ul>
            )}
            {i === 2 && (
              <ul>
                {SCRAPS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
            {i === 4 && (
              <dl>
                {PLACES.map((p) => (
                  <div key={p.id}>
                    <dt>{p.name}</dt>
                    <dd>{p.line}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      ))}
    </main>
  );
}
