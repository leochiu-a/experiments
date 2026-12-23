import { createFileRoute } from "@tanstack/react-router";
import { EXPERIMENTS } from "@/experiments";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="home">
      <header className="home-head">
        <h1>Experiments</h1>
        <p>Motion and WebGL studies, each built and deployed as its own small site.</p>
      </header>
      <ol className="home-list">
        {EXPERIMENTS.map((experiment) => (
          <li key={experiment.path}>
            {/* Another Worker: a plain link, so the browser loads that app afresh. */}
            <a className="card" href={experiment.path}>
              <img
                className="card-poster"
                src={experiment.poster}
                alt=""
                width={1440}
                height={900}
                loading="lazy"
                decoding="async"
              />
              <span className="card-title">{experiment.title}</span>
              <span className="card-summary">{experiment.summary}</span>
              <span className="card-tools">{experiment.tools}</span>
            </a>
          </li>
        ))}
      </ol>
    </main>
  );
}
