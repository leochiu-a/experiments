import { useArrival } from "@/engine/use-tour";
import { href } from "@/lib/base-path";
import { HOME, PEAKS, type Peak } from "@/lib/copy";
import { Go } from "./chrome";
import { Foot } from "./foot";
import { Arrow } from "./home";
import { Diamond, Lit, Mark, More } from "./type";

const still = (name: string, alt: string) => (
  <img className="still" src={href(`/img/${name}.webp`)} alt={alt} loading="lazy" decoding="async" />
);

export function PeakPage({ peak }: { peak: Peak }) {
  const at = PEAKS.indexOf(peak);
  const next = PEAKS[at + 1];
  useArrival(at + 1);
  return (
    <main id="top" data-page={peak.name.toLowerCase()} className={`peak peak--${peak.name.toLowerCase()}`}>
      <section className="hero" data-ink="dark">
        {still(peak.picture, peak.short)}
        <h1 tabIndex={-1} data-read="">
          <Mark />
          <span>{peak.title}</span>
        </h1>
        <p className="hero__hint">{peak.claim}</p>
      </section>

      <div
        className="sea"
        data-scene="sea"
        data-ink={peak.ink}
        style={{ "--deep": peak.deep.map((part) => Math.round(part * 255)).join(" ") } as React.CSSProperties}
      >
        <section className="sea__open">
          <Lit text={peak.opening} />
          <More text={peak.lead} more={peak.more} />
        </section>
        {still(peak.vessel, peak.vesselAlt)}
        <section className="points" aria-label="Good to know">
          {peak.points.map(({ title, text }, i) => (
            <article key={title} data-read="">
              <Diamond n={i + 1} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </section>
        <section className="saying">
          <Lit text={peak.saying} />
          <p className="lead" data-read="">
            {peak.after}
          </p>
        </section>
        <section className="log">
          <h3 data-read="">{peak.log.title}</h3>
          {peak.log.notes.map((note) => (
            <p key={note} data-read="">
              {note}
            </p>
          ))}
          <Go to={(next ?? HOME).path} className="go go--next">
            <span data-read="">{next ? `Next: ${next.title}` : "Back to the mash"}</span>
            <Arrow />
          </Go>
        </section>
      </div>
      <Foot />
    </main>
  );
}
