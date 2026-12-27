import { useState } from "react";
import { href } from "@/lib/base-path";
import { CHAPTERS, TOASTS } from "@/lib/edition";
import { Feature, Panel, Paper, Section, Tile, Updates } from "./parts";

const chapter = CHAPTERS[2]!;

function HalfAndHalf() {
  const [side, setSide] = useState<"full" | "empty">("full");
  return (
    <div className="half" data-side={side}>
      <div className="half-view">
        <img src={href("/cut/half.webp")} alt="A glass of wine, filled to the middle" loading="lazy" />
        <p className="half-label" aria-hidden="true">
          <span>Half full</span>
          <span>Half empty</span>
        </p>
        <div className="half-switch" role="group" aria-label="What the guest sees">
          {(["full", "empty"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)}>
              Half {s}
            </button>
          ))}
        </div>
      </div>
      <ol className="half-line">
        <li>
          <b>19:00</b>
          <span>Everyone sees half full</span>
        </li>
        <li>
          <b>21:30</b>
          <span>Every other guest sees half empty</span>
        </li>
        <li>
          <b>23:00</b>
          <span>{side === "full" ? "Full leads by one guest" : "Empty leads by the same guest"}</span>
        </li>
      </ol>
    </div>
  );
}

function Toasts() {
  return (
    <ul className="toasts" data-drift="">
      {TOASTS.map((t, n) => (
        <li key={t.to} data-depth={[0, 0.7, 0.3, 1.2, 0.5, 0.9, 0.2, 1][n]} data-state={t.state}>
          <b>To {t.to}</b>
          <span>{t.by}</span>
          <i>{t.state}</i>
        </li>
      ))}
    </ul>
  );
}

const LOOP =
  "M70 330 92 214C100 172 96 150 74 128 48 102 62 58 100 58s56 40 30 68c-18 20-42 14-50-6C66 84 110 40 176 22L236 8";

function Straw() {
  const [sips, setSips] = useState(0);
  return (
    <div className="straw">
      <svg viewBox="0 0 260 340" aria-hidden="true">
        <path className="straw-tube" d={LOOP} />
        {sips > 0 && <path className="straw-juice" key={sips} pathLength="1" d={LOOP} />}
        <path className="straw-shine" d={LOOP} />
      </svg>
      <p role="status">
        {["Untouched", "One sip", "Two sips", "Three sips"][sips] ?? `${sips} sips. It is your glass`}
      </p>
      <button type="button" onClick={() => setSips(sips + 1)}>
        Take a sip
      </button>
    </div>
  );
}

export function Glass() {
  return (
    <Section chapter={chapter}>
      <Paper>
        <Feature title="Settle it with half and half">
          Show one half of the table a glass that is half full, and the other half the same glass half empty.
          By eleven you will know which party was better.
        </Feature>
        <HalfAndHalf />
        <div className="beside">
          <Feature title="Toasts in order">
            Speeches line up on their own. Short ones go first, and anything about Thursday is held at the
            door.
          </Feature>
          <Toasts />
        </div>
      </Paper>
      <Panel>
        <div className="tiles two">
          <Tile
            title="Loop straw"
            text="The long way up. The wine arrives a little later and a little prouder."
            ground="glass"
          >
            <Straw />
          </Tile>
          <Tile
            title="Window reflections"
            text="There is a window in the glass, whether or not there is one in the room. You are welcome."
            ground="oak"
          >
            <img
              className="window"
              src={href("/cut/window.webp")}
              alt="The window's reflection in the glass, enlarged"
              loading="lazy"
            />
          </Tile>
        </div>
      </Panel>
      <Panel plain>
        <Updates of={chapter.updates} />
      </Panel>
    </Section>
  );
}
