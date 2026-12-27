import { useState, type CSSProperties } from "react";
import { href } from "@/lib/base-path";
import { CHAPTERS } from "@/lib/edition";
import { Panel, Section, Tile, Updates } from "./parts";

const chapter = CHAPTERS[1]!;
const DAYS = [
  ["Mon", "Ask again tomorrow"],
  ["Tue", "Nearly. Do not press"],
  ["Wed", "Now"],
  ["Thu", "Now, and hurry"],
  ["Fri", "It would have been lovely"],
] as const;

function Ripeness() {
  const [day, setDay] = useState(2);
  return (
    <div className="ripeness" style={{ "--day": day } as CSSProperties}>
      <img src={href("/cut/pear.webp")} alt="" loading="lazy" />
      <p role="status">{DAYS[day]![1]}</p>
      <div role="group" aria-label="Day">
        {DAYS.map(([name], n) => (
          <button key={name} type="button" aria-pressed={n === day} onClick={() => setDay(n)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

function Bruises() {
  return (
    <ol className="bruises">
      {[
        ["Pressed, left side", "a guest", "19:42"],
        ["Pressed again", "the same guest", "19:43"],
        ["Put back stem down", "nobody", "19:43"],
        ["Turned to face the wall", "the host", "20:10"],
      ].map(([what, who, when]) => (
        <li key={what}>
          <b>{what}</b>
          <span>
            {who}, {when}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Ball() {
  return (
    <div className="audit">
      <img src={href("/cut/ball.webp")} alt="" loading="lazy" />
      <dl>
        {[
          ["Round", "Yes"],
          ["Ripe", "Always"],
          ["Fruit", "Under review since 1974"],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Fruit() {
  return (
    <Section chapter={chapter}>
      <Panel>
        <div className="tiles three">
          <Tile
            title="Ripeness window"
            text="Pick a day and see what the pear thinks of it. It is open for about forty hours a year."
            ground="fruit"
          >
            <Ripeness />
          </Tile>
          <Tile
            title="Bruise history"
            text="Everything that has happened to one pear, in order."
            ground="skull"
          >
            <Bruises />
          </Tile>
          <Tile
            title="Tennis ball"
            text="Checked every spring along with the other fruit, and passed."
            ground="flowers"
          >
            <Ball />
          </Tile>
        </div>
      </Panel>
      <Panel plain>
        <Updates of={chapter.updates} />
      </Panel>
    </Section>
  );
}
