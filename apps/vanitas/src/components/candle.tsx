import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { href } from "@/lib/base-path";
import { CHAPTERS, WAYS_OUT } from "@/lib/edition";
import { Feature, Paper, Section, Swash, Tile, Updates } from "./parts";

const chapter = CHAPTERS[0]!;
const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Lit at seven; a centimetre of beeswax burns for about 23 minutes. */
function Forecast() {
  const [left, setLeft] = useState(11);
  const out = 19 * 60 + Math.round((left * 23) / 5) * 5;
  const share = left / 20;
  return (
    <div className="collage" data-drift="">
      <div className="slip slip-draught" data-depth="0.5">
        <b>Draught</b>
        <span>From the door, 0.2 m/s</span>
        <svg viewBox="0 0 120 34" aria-hidden="true">
          <path d="M0 22c12-14 20 8 32-2s18-12 30 0 20 10 30-2 16-6 28 2" />
        </svg>
      </div>
      <div className="slip slip-wax" data-depth="0.25">
        <b>Wax</b>
        <span>61 °C, still thinking</span>
      </div>
      <img className="cut cut-lemon" src={href("/cut/lemon.webp")} alt="" loading="lazy" data-depth="0.9" />
      <div className="sheet-card" data-depth="0">
        <header>
          <b>Burn forecast</b>
          <span>Tonight</span>
        </header>
        <div className="burn" style={{ "--left": share } as CSSProperties}>
          <div className="burn-candle" aria-hidden="true">
            <i />
          </div>
          <div className="burn-time">
            <span>The evening ends at</span>
            <output htmlFor="wax">{clock(out)}</output>
          </div>
          <svg className="burn-curve" viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 8C90 10 180 26 300 84" />
          </svg>
        </div>
        <label htmlFor="wax">
          Candle left <b>{left} cm</b>
        </label>
        <input
          id="wax"
          type="range"
          min={2}
          max={20}
          value={left}
          onChange={(e) => setLeft(Number(e.target.value))}
        />
      </div>
      <span className="tab" data-depth="0.7">
        Lit
      </span>
      <img className="cut cut-pear" src={href("/cut/pear.webp")} alt="" loading="lazy" data-depth="1.2" />
      <div className="slip slip-guest" data-depth="0.6">
        <b>Guests</b>
        <span>Two have looked at the clock</span>
      </div>
    </div>
  );
}

function WaysOut() {
  const [at, setAt] = useState<number | null>(null);
  const way = at === null ? null : WAYS_OUT[at]!;
  return (
    <div className="ways" data-drift="">
      <ul>
        {WAYS_OUT.map((w, n) => (
          <li key={w.name} data-depth={[0.1, 0.8, 0.35, 1.1, 0.5, 0.2, 0.9, 0.3, 0.7, 0.45, 1][n]}>
            <button
              type="button"
              aria-pressed={at === n}
              onPointerEnter={(e) => e.pointerType === "mouse" && setAt(n)}
              onFocus={() => setAt(n)}
              onClick={() => setAt(n)}
            >
              {w.name}
            </button>
          </li>
        ))}
      </ul>
      <p className="way" role="status" data-shown={way ? "" : undefined}>
        {way && (
          <>
            <b>{way.name}</b>
            {way.text}
          </>
        )}
      </p>
    </div>
  );
}

/** A page in the dark; the light goes where the pointer goes. */
function Reading() {
  const page = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent) => {
    const r = page.current!.getBoundingClientRect();
    page.current!.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
    page.current!.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
    page.current!.dataset.held = "";
  };
  return (
    <div className="reading" ref={page} onPointerMove={move} aria-hidden="true">
      <p>
        The table was laid before anyone arrived, and it has stayed laid. Bread was cut. A lemon was begun and
        left with its peel over the edge. Someone put a glass down and meant to come back for it. That was
        some time ago. The light has not changed, the bread has not hardened, and the fly on the pear has been
        about to leave since the first of March.
      </p>
    </div>
  );
}

function Brighter() {
  const [on, setOn] = useState(false);
  return (
    <div className="brighter" data-on={on ? "" : undefined}>
      <button type="button" role="switch" aria-checked={on} onClick={() => setOn(!on)}>
        <span>Bright</span>
        <i />
        <span>Brighter</span>
      </button>
    </div>
  );
}

function Film() {
  const dialog = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  return (
    <>
      <button
        type="button"
        className="film"
        onClick={() => {
          dialog.current?.showModal();
          film.current?.play().catch(() => {});
        }}
      >
        <img src={href("/film/pear.webp")} alt="" loading="lazy" />
        <span>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M6 4v12l10-6Z" />
          </svg>
          Watch a pear, 0:12
        </span>
      </button>
      <dialog
        ref={dialog}
        className="cinema"
        aria-label="A pear, uncut"
        onClose={() => film.current?.pause()}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        <video ref={film} src={href("/film/pear.mp4")} controls playsInline loop preload="none" />
        <p>
          One pear, one take. Nothing has been cut.
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </p>
      </dialog>
    </>
  );
}

export function Candle() {
  return (
    <Section chapter={chapter} aside={<Film />}>
      <Paper>
        <h3 className="flourish">
          <Swash cap="E">venings, measured</Swash>
        </h3>
        <Feature title="Burn forecast" level={4}>
          Light the wick and the candle works out when everyone will go home. Move the slider to see how much
          evening is left in it.
        </Feature>
        <Forecast />
        <h3 className="flourish">
          <Swash cap="D">arkness, by choice</Swash>
        </h3>
        <Feature title="Eleven ways to put it out" level={4}>
          We tried each of them on the same candle over one long week. Point at one to read the notes.
        </Feature>
        <WaysOut />
        <div className="tiles two">
          <Tile
            title="Reading radius"
            text="Move over the page to see how far the light carries. Print outside it does not count as read."
            ground="oak"
          >
            <Reading />
          </Tile>
          <Tile
            title="Second setting"
            text="For evenings that need more than one kind of light. The first setting has not changed."
            ground="candle"
          >
            <Brighter />
          </Tile>
        </div>
        <Updates of={chapter.updates} />
      </Paper>
    </Section>
  );
}
