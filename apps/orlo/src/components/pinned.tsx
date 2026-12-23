import { useState } from "react";
import { Film } from "@/components/film";
import { Icon, Logo, Photo, Show, Split, still } from "@/components/ui";
import type { Story } from "@/engine/story";
import { href } from "@/lib/base-path";
import { FEATURES, WORN } from "@/lib/copy";

type Props = { story: React.RefObject<Story | undefined> };

/** The first forty windows: one screen that stands still while the scene behind it changes. */
export function Pinned({ story }: Props) {
  return (
    <section className="story" id="intro">
      <Hero />
      <div className="pin">
        <Powered />
        <Wearable />
        <Features />
        <Flip story={story} />
        <Grip />
      </div>
    </section>
  );
}

function Hero() {
  return (
    <div className="hero beat" {...still("hero")}>
      <div className="hero-head on" data-in>
        <p className="h5 hero-line">
          <Split text="The dry sill starts here." from={4} />
        </p>
        <h1 className="hero-logo">
          <Logo />
        </h1>
      </div>
      <p className="body1 hero-copy" data-in>
        <Split
          text="It goes under the pot and stays there. Orlo has thought about very little else."
          from={8}
        />
      </p>
      <div className="hero-card frost" data-in>
        <p className="h4">
          Turned
          <br />
          by nobody,
          <br />
          for a product
          <br />
          that isn’t.
        </p>
        <p className="body3">
          Eighty grams of clay,
          <br />
          announced at length.
        </p>
      </div>
      <Film />
    </div>
  );
}

function Powered() {
  return (
    <div className="beat powered" {...still("powered")}>
      <Show at="0.86 2.95" className="h2 just">
        <Split text={"clay, with\nideas."} by="word" />
      </Show>
      <Show at="1 3" className="body2 just-copy">
        <Split text="For eight thousand years a saucer was a saucer. Then somebody spilled some AI* on this one, and it soaked it up." />
      </Show>
      <Show at="3.85 7.7" className="powered-title">
        <h2 className="h1">
          <Split text="Handled by AI" by="char" />
          <sup aria-hidden="true">*</sup>
        </h2>
        <p className="h5 hot">Orlo-1</p>
      </Show>
      <Show at="5.8 7.6" className="powered-try sub2">
        <Icon of="hand" />
        <span>Try to tickle the hand</span>
      </Show>
      <Show at="4.7 7.9" className="powered-copy sub1">
        <Split text={"The brief said green thumb.\nThe rest of the hand\ncame free."} by="line" />
      </Show>
      <Show at="1.3 8.3" className="powered-star sub2">
        <span>* Absorbed</span> <span>Irrigation</span>
      </Show>
    </div>
  );
}

function Wearable() {
  const [grown, setGrown] = useState(false);
  return (
    <div className="beat worn" {...still("worn")}>
      <Show at="8.75 20.8" className="worn-caption h4">
        <p>Off duty,</p>
        <h2 className="h4">it gets around</h2>
      </Show>
      <Show at="8.55 21.3" className="frame-show">
        <div className="frame">
          <i className="frame-dot" />
          <Show at="8.4 11.6" className="frame-circle">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="47" />
              <path d="M50 1v3M50 96v3M1 50h3M96 50h3" />
            </svg>
          </Show>
          <Show at="13.2 20.9" className="reel">
            <ul>
              {WORN.map((w, i) => (
                <li key={w.name} className={`reel-${w.name}`}>
                  <Photo name={w.name} alt={w.alt} width={850} height={1100} />
                  {i === 0 && <Hud />}
                  {i === 1 && (
                    <p className="strip strip-warn">
                      <Icon of="warn" /> This is as far as it bends. The other leg is resting.
                    </p>
                  )}
                  {i === 3 && (
                    <>
                      <div className="hair" data-on={grown ? "" : undefined} aria-live="polite">
                        <Photo
                          name="hair"
                          alt={grown ? "The same saucer with a thick head of grass" : ""}
                          width={850}
                          height={1100}
                        />
                      </div>
                      <div className="strip strip-ask">
                        <p>
                          <b>@orlo</b> has been rained on. Wait a week?
                        </p>
                        <button type="button" data-grow aria-pressed={grown} onClick={() => setGrown(!grown)}>
                          {grown ? "Undo" : "Wait"}
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
              <li className="reel-cover">
                <Cover />
              </li>
            </ul>
          </Show>
        </div>
      </Show>
      <Show at="12.9 19.6" className="thumbs">
        <div className="thumbs-before" aria-hidden="true">
          <ul>
            {WORN.map((w) => (
              <li key={w.name}>
                <Photo name={w.name === "bald" ? "hair" : w.name} alt="" width={850} height={1100} />
              </li>
            ))}
          </ul>
        </div>
        <div className="thumbs-after" aria-hidden="true">
          <ul>
            {[...WORN.slice(1).map((w) => w.name), "cover"].map((name) => (
              <li key={name}>
                <Photo name={name === "bald" ? "hair" : name} alt="" width={850} height={1100} />
              </li>
            ))}
          </ul>
        </div>
      </Show>
    </div>
  );
}

function Hud() {
  return (
    <div className="hud" aria-hidden="true">
      <p>
        <span>
          <Icon of="leaf" /> 1
        </span>
        <span>0 bpm</span>
      </p>
      <p>
        <small>Orlo-1</small>
        You have watered one plant since May. It has noticed.
      </p>
      <p>Refill</p>
    </div>
  );
}

function Cover() {
  return (
    <Show at="13 19.7" className="cover">
      <h3 aria-label="Sill">
        {[..."SILL"].map((c, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties}>
            {c}
          </span>
        ))}
      </h3>
      <p className="cover-issue">Issue no. 00001</p>
      <p className="cover-box">
        <b>28</b>
        things to put
        <br />
        under other
        <br />
        things
      </p>
      <div className="cover-main">
        <p>
          Everything <span>Under!</span>
        </p>
        <p>
          Twelve pages on what stands beneath
          <br />
          the things you look at instead
        </p>
      </div>
      <p className="cover-num">
        N<sup>o</sup>1
      </p>
      <div className="cover-corner">
        <p>Orlo-1</p>
        <p>The saucer on the cover, by the people who put it there.</p>
        <i />
      </div>
    </Show>
  );
}

function Features() {
  const at = ["22 23.65", "24.05 25.3", "26.1 27.45"];
  return (
    <div className="features" id="features">
      <Show at="21.7 27.5" className="panel frost" aria-hidden="true">
        {null}
      </Show>
      {FEATURES.map((f, i) => (
        <div className={`beat feature feature-${f.id}`} key={f.id} {...still(f.id)}>
          <Show at={at[i]} className="feature-top">
            <i>
              <Icon of={f.id as "lift"} />
            </i>
            <p className="h5">
              <Split text={f.line} />
            </p>
            <p className="body3">
              <Split text={f.text} from={3} />
            </p>
          </Show>
          <Show at={at[i]} className="feature-bottom">
            <h2 className="h3">
              <Split text={f.title} />
            </h2>
            <p className="body3 feature-again" aria-hidden="true">
              {f.text}
            </p>
          </Show>
          <Show at={at[i]} className="feature-note">
            <p className="sub2">
              {f.note.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </p>
            <Formula of={f.id} />
          </Show>
          {f.id === "heat" && (
            <Show at={at[i]} className="scale" aria-hidden="true">
              <p className="sub2">
                <span>
                  Kiln
                  <br />T = 950
                </span>
                <span>
                  Tea
                  <br />T = 80
                </span>
                <span>
                  Sill
                  <br />T = 4
                </span>
              </p>
              <i />
            </Show>
          )}
        </div>
      ))}
    </div>
  );
}

function Formula({ of }: { of: string }) {
  if (of === "lift") return <span className="formula">Δh = 1 saucer</span>;
  if (of === "heat") return <span className="formula">ΔT ≈ whatever</span>;
  return (
    <span className="formula" aria-label="C equals 4 pi A over P squared">
      C ={" "}
      <span className="over">
        <span>4πA</span>
        <span>P²</span>
      </span>
    </span>
  );
}

function Flip({ story }: Props) {
  const [word, setWord] = useState("ORLO");
  const [hidden, setHidden] = useState(false);
  return (
    <div className="beat flip" {...still("flip")}>
      <Show at="32.85 34.55" className="headline">
        <p className="h5">The pot on top is the lock</p>
        <h2 className="h2">
          <Split text={"Secrets go\nface down"} />
        </h2>
        <p className="body3">
          <Split
            text={"Scratch a word into the foot and put it back.\nIt has never told anybody."}
            from={3}
          />
        </p>
      </Show>
      <Show at="33.05 34.6" className="flip-field">
        <label>
          <span className="sr">Message on the foot of the saucer</span>
          <input
            type="text"
            maxLength={12}
            value={word}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              setWord(e.target.value);
              story.current?.write(e.target.value);
            }}
          />
        </label>
        <button
          type="button"
          className="btn"
          aria-pressed={hidden}
          onClick={() => {
            setHidden(!hidden);
            story.current?.turn(!hidden);
          }}
        >
          <span className="btn-roll" data-on={hidden ? "" : undefined}>
            <span aria-hidden={hidden}>Turn it up</span>
            <span aria-hidden={!hidden}>Turn it down</span>
          </span>
        </button>
        <output className="flip-still h3">{hidden ? word : "(it is face down)"}</output>
      </Show>
    </div>
  );
}

function Grip() {
  const [value, setValue] = useState(0.5);
  return (
    <div className="beat grip" {...still("grip")}>
      <Show at="36.35 38.35" className="headline">
        <p className="h5">No glaze under there</p>
        <h2 className="h2">
          <Split text={"It stands\nbarefoot"} />
        </h2>
        <p className="body3">
          <Split
            text={
              "Only grit, all the way round. Push the saucer\nand, with some patience,\nthe table comes too."
            }
            from={3}
          />
        </p>
      </Show>
      <Show at="36.6 38.35" className="lens">
        <label>
          <span className="lens-bar sub2">
            <span>Grit, close up</span>
            <span>{(0.7 + value * 0.25).toFixed(2)}</span>
          </span>
          <span
            className="lens-view"
            style={
              { "--at": value, "--cells": `url(${href("/pictures/cells.webp")})` } as React.CSSProperties
            }
          />
          <span className="sr">Slide the magnifier along the foot</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
          />
        </label>
        <span className="lens-wheel" aria-hidden="true">
          <Icon of="hand" />
        </span>
      </Show>
    </div>
  );
}
