import Image from "next/image";
import { EXPERIMENTS } from "@/experiments";

export default function Home() {
  return (
    <main className="home">
      <header className="home-head">
        <h1>Experiments</h1>
        <p>Motion and WebGL studies, each built and deployed as its own small site.</p>
      </header>
      <ol className="home-list">
        {EXPERIMENTS.map((experiment) => (
          <li key={experiment.path}>
            {/* Another zone: a plain link, so the browser loads that app afresh. */}
            <a className="card" href={experiment.path}>
              <Image className="card-poster" src={experiment.poster} alt="" width={1440} height={900} sizes="(min-width: 900px) 50vw, 100vw" />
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
