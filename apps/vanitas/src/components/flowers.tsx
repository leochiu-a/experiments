import { useState } from "react";
import { href } from "@/lib/base-path";
import { CHAPTERS } from "@/lib/edition";
import { Panel, Section, Tile, Updates } from "./parts";

const chapter = CHAPTERS[4]!;
const MONTHS = ["Tulips", "Asters", "Roses", "Pinwheel"] as const;

function Seasons() {
  const [has, setHas] = useState<string[]>([...MONTHS]);
  return (
    <div className="seasons">
      <img src={href("/cut/vase.webp")} alt="" loading="lazy" />
      <div role="group" aria-label="In the vase">
        {MONTHS.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={has.includes(m)}
            onClick={() => setHas((h) => (h.includes(m) ? h.filter((x) => x !== m) : [...h, m]))}
          >
            {m}
          </button>
        ))}
      </div>
      <p role="status">
        {
          [
            "Out of season",
            "In season somewhere",
            "Two seasons at once",
            "Three seasons at once",
            "In season",
          ][has.length]
        }
      </p>
    </div>
  );
}

function Pinwheel() {
  const [n, setN] = useState(0);
  return (
    <button type="button" className="spin" onClick={() => setN(n + 1)} aria-label="Blow on the pinwheel">
      <img src={href("/cut/pinwheel.webp")} alt="" loading="lazy" style={{ rotate: `${n * 1080}deg` }} />
      <span>{n ? "Again" : "Blow on it"}</span>
    </button>
  );
}

export function Flowers() {
  return (
    <Section chapter={chapter}>
      <Panel>
        <div className="tiles two">
          <Tile
            title="All seasons at once"
            text="Choose what goes in. The calendar has been asked to look away."
            ground="flowers"
          >
            <Seasons />
          </Tile>
          <Tile
            title="Pinwheel"
            text="Keeps for years, needs no water, and turns to face whoever is laughing."
            ground="fruit"
          >
            <Pinwheel />
          </Tile>
        </div>
      </Panel>
      <Panel plain>
        <Updates of={chapter.updates} />
      </Panel>
    </Section>
  );
}
