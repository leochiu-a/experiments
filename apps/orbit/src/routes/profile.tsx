import { createFileRoute } from "@tanstack/react-router";
import { type CSSProperties, type ReactNode, useEffect } from "react";
import { Clock, Menu, Name, Year } from "@/components/chrome";
import { motionOn } from "@/lib/motion";

export const Route = createFileRoute("/profile")({ component: Profile });

const REPO = "https://github.com/leochiu-a/experiments";
const SITE = "https://experiments.leochiu.com";

// Position on the original's 1440 grid: --x, --y and the mobile margin --mg (profile.css).
const at = (x: number, y: number, mg: number, w?: number) =>
  ({ "--x": x, "--y": y, "--mg": mg, ...(w ? { "--w": w } : {}) }) as CSSProperties;

/** A word set in the serif, as the original sets names and places. */
const Ph = ({ children }: { children: ReactNode }) => <span className="ph ph--77">{children}</span>;

const Arrow = () => (
  <svg className="p-out-arrow" viewBox="0 0 8 8" aria-hidden="true">
    <path d="M6.3876 6.3876L6.2739 2.96641L1.24031 8L0 6.75969L5.03359 1.7261L1.6124 1.6124L1.59173 0L7.76227 0.237726L8 6.40827L6.3876 6.3876Z" />
  </svg>
);

const Ln = ({ href, children }: { href: string; children: string }) => (
  <a className="p-ln" href={href} target="_blank" rel="noopener noreferrer">
    <span>{children}</span>
    <span />
  </a>
);

const OTHER = [
  ["herasymenkox.com – the original", "https://herasymenkox.com/"],
  ["thefold.news – another original", "https://thefold.news"],
  ["three.js – library", "https://threejs.org"],
  ["GSAP – library", "https://gsap.com"],
  ["Lenis – library", "https://lenis.darkroom.engineering"],
];

// The original's profile.html, in its layout, with this site's words.
function Profile() {
  useEffect(() => {
    if (motionOn()) import("@/engine/entry-profile.js");
  }, []);

  return (
    <>
      <canvas className="p-y" data-y3d />
      <canvas className="p-gl" data-gl />

      <main className="page" data-page>
        <p className="p-h3 p-center" style={at(250, 291, 0, 220)} data-group="names" data-step="0">
          [L]
        </p>
        <p className="p-h3" style={at(267.5, 309, 0)} data-group="names" data-step="1">
          LEE-OH. TWO SYLLABLES.
        </p>
        <p className="p-h3 p-center" style={at(970, 291, 20, 220)} data-group="names" data-step="0">
          [C]
        </p>
        <p className="p-h3" style={at(1012, 309, 6.8)} data-group="names" data-step="1">
          CHEW. JUST THE ONE.
        </p>

        <p className="p-big" style={at(16, 602, 0)} data-group="hero-1" data-step="0">
          HEY, I'M <Ph>LEO,</Ph> A FRONTEND ENGINEER
          <br />
          BASED IN <Ph>TAIPEI</Ph> AND TAKING THE
          <br />
          WEB APART. MOST NIGHTS YOU'LL
          <br />
          FIND ME MAPPING{" "}
          <a className="p-uline" href="#" data-stub data-stack="contour">
            <Ph>CONTOUR</Ph>
          </a>
          <Ph>1.</Ph>
        </p>

        <p className="p-big" style={at(372, 886, 20)} data-group="hero-2" data-step="0">
          AND SOMETIMES PRINTING
          <br />
          <a className="p-uline" href="#" data-stub data-stack="fold">
            <Ph>THE FOLD</Ph>
          </a>
          <Ph>2</Ph> ON ONE ROLL,
          <br />
          OR BAKING A{" "}
          <a className="p-uline" href="#" data-stub data-stack="crumb">
            <Ph>CROISSANT</Ph>
          </a>
          <Ph>3.</Ph>
          <br />
          ALL OF IT KEEPS ME SHARP.
        </p>

        <p className="p-h3 p-key" style={at(16, 1001, 44)} data-group="hero-2" data-step="4">
          C:
        </p>
        <p className="p-h3 p-val" style={at(69, 1001, 44)} data-group="hero-2" data-step="4">
          25.0330° N, 121.5654° E
        </p>

        <p className="p-h3 p-key" style={at(16, 1107, 20)} data-group="hero-2" data-step="5">
          W:
        </p>
        <p className="p-h3 p-val" style={at(69, 1107, 20)} data-group="hero-2" data-step="5">
          <a className="p-link" href={SITE}>
            experiments.leochiu.com
          </a>
        </p>
        <p className="p-h3 p-key" style={at(16, 1125, 6.8)} data-group="hero-2" data-step="6">
          G:
        </p>
        <p className="p-h3 p-val" style={at(69, 1125, 6.8)} data-group="hero-2" data-step="6">
          <a className="p-link" href="https://github.com/leochiu-a" target="_blank" rel="noopener noreferrer">
            leochiu-a
          </a>
        </p>
        <p className="p-h3 p-key" style={at(16, 1143, 6.8)} data-group="hero-2" data-step="7">
          R:
        </p>
        <p className="p-h3 p-val" style={at(69, 1143, 6.8)} data-group="hero-2" data-step="7">
          <a className="p-link" href={REPO} target="_blank" rel="noopener noreferrer">
            leochiu-a/experiments
          </a>
        </p>

        <div className="p-photo" style={at(728, 1249, 95)} data-photo />

        <div className="p-notes" style={{ "--mg": 30 } as CSSProperties}>
          <div className="p-note-col">
            <p
              className="p-note p-num"
              style={at(372, 1409, 44)}
              data-group="note-a"
              data-parallax
              data-step="0"
            >
              1
            </p>
            <p
              className="p-note p-txt"
              style={at(397, 1409, 44)}
              data-group="note-a"
              data-parallax
              data-step="0"
            >
              The clone teaches
              <br />
              what the original
              <br />
              never explains.
            </p>
          </div>
          <div className="p-note-col">
            <p
              className="p-note p-num"
              style={at(372, 1497, 44)}
              data-group="note-b"
              data-parallax
              data-step="0"
            >
              2
            </p>
            <p
              className="p-note p-txt"
              style={at(397, 1497, 44)}
              data-group="note-b"
              data-parallax
              data-step="0"
            >
              EVERY EFFECT NEEDS
              <br />
              A STILL STATE
              <br />
              THAT STILL READS.
            </p>
            <p
              className="p-note p-txt"
              style={at(397, 1561, 19)}
              data-group="note-b"
              data-parallax
              data-step="3"
            >
              <a
                className="p-out"
                href={`${REPO}/tree/main/.claude/skills/motion-site`}
                target="_blank"
                rel="noopener noreferrer"
              >
                motion-site, 2026
                <Arrow />
              </a>
            </p>
          </div>
        </div>

        <p className="p-h3" style={at(372, 2113, 95)} data-group="how" data-step="0">
          (APPROACH)
        </p>
        <p className="p-44" style={at(372, 2113, 19)} data-group="how" data-step="0">
          READ THE SOURCE BEFORE GUESSING.
          <br />
          MEASURE IT, THEN SHIP THE STILL STATE FIRST.
          <br />
          WHEN IT BREAKS, I PAUSE, HIT ⌘Z AND GO AGAIN.
          <br />
          UNTIL THE SCREENSHOTS MATCH.
        </p>

        <p className="p-h3" style={at(16, 2476, 95)} data-group="other" data-step="0">
          (THE OTHER 97%)
        </p>
        <ul className="p-97" style={at(372, 2476, 19)}>
          {OTHER.map(([label, href], i) => (
            <li key={href}>
              <a className="p-97-a" href={href} target="_blank" rel="noopener noreferrer">
                <span className="p-97-tx" data-group="other" data-step={i}>
                  {label}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="p-foot" style={{ "--mg": 95 } as CSSProperties}>
          <p className="p-mono" style={at(16, 2911, 95)} data-group="clock" data-step="0">
            ON THE CLOCK
          </p>
          <div className="p-sub">
            <p className="p-mono" style={at(372, 2911, 19)} data-group="clock" data-step="0">
              services
            </p>
            <p className="p-mono p-list" style={at(372, 2942, 21)} data-group="clock" data-step="1">
              frontend engineering
              <br />
              motion
              <br />
              webgl
              <br />
              creative coding
              <br />
              design systems
            </p>
          </div>
          <div className="p-sub">
            <p className="p-mono" style={at(728, 2911, 20)} data-group="clock" data-step="0">
              built with
            </p>
            <p className="p-mono p-list" style={at(728, 2942, 21)} data-group="clock" data-step="1">
              tanstack start
              <br />
              cloudflare workers
              <br />
              turborepo
              <br />
              claude code
            </p>
          </div>
          <div className="p-sub">
            <p className="p-mono" style={at(1084, 2911, 20)} data-group="clock" data-step="0">
              EXPERIMENTS
            </p>
            <p className="p-mono p-list" style={at(1084, 2942, 21)} data-group="clock" data-step="1">
              <Ln href={`${SITE}/contour/`}>(1) contour</Ln>
              <br />
              <Ln href={`${SITE}/fold/`}>(2) the fold</Ln>
              <br />
              <Ln href={`${SITE}/crumb/`}>(3) maison crumb</Ln>
            </p>
          </div>
          <p className="p-mono" style={at(16, 3073, 44)} data-group="off" data-step="0">
            OFF THE CLOCK
          </p>
          <div className="p-sub">
            <p className="p-mono" style={at(372, 3073, 19)} data-group="off" data-step="0">
              areas of interest
            </p>
            <p className="p-mono p-list" style={at(372, 3104, 21)} data-group="off" data-step="1">
              maps
              <br />
              print
              <br />
              type
              <br />
              pastry
              <br />
              motion
              <br />
              webgl
            </p>
          </div>
          <div className="p-sub">
            <p className="p-mono" style={at(728, 3073, 20)} data-group="off" data-step="0">
              elsewhere
            </p>
            <p className="p-mono p-list" style={at(728, 3104, 21)} data-group="off" data-step="1">
              <Ln href="https://github.com/leochiu-a">github</Ln>
              <br />
              <Ln href={SITE}>experiments</Ln>
            </p>
          </div>
          <p className="p-mono" style={at(16, 3248, 44)} data-group="set" data-step="0">
            SET IN
          </p>
          <div className="p-sub">
            <p className="p-mono p-list" style={at(372, 3248, 19)} data-group="set" data-step="0">
              dm mono
              <br />
              colophon foundry
              <br />
              google fonts
            </p>
          </div>
          <div className="p-sub">
            <p className="p-mono p-list" style={at(728, 3248, 20)} data-group="set" data-step="0">
              hanken grotesk
              <br />
              hanken design co.
              <br />
              Alfredo Marco Pradil
            </p>
          </div>
          <div className="p-sub">
            <p className="p-mono p-list" style={at(1084, 3248, 20)} data-group="set" data-step="0">
              cormorant
              <br />
              catharsis fonts
              <br />
              Christian Thalmann
            </p>
          </div>
          <p className="p-mono" style={at(16, 3366, 44)} data-group="made" data-step="0">
            MADE WITH
          </p>
          <div className="p-sub p-sub--wide">
            <p className="p-mono p-para" style={at(372, 3366, 19)} data-group="made" data-step="0">
              NOTHING HERE IS SOLO WORK. THIS PAGE IS A CLONE
              <br />
              OF HERASYMENKOX.COM, BUILT WITH CLAUDE CODE.
              <br />
              EACH EXPERIMENT CREDITS ITS ORIGINAL.
            </p>
            <p className="p-mono" style={at(372, 3421, 19)} data-group="made" data-step="3">
              (с) 2026
            </p>
          </div>
        </div>
      </main>

      <div className="p-stack" data-stack-layer aria-hidden="true" />
      <div className="veil" data-veil />

      <Name />
      <Menu page="profile" />
      <p className="blend h3 corner corner--tr progress" data-ui data-swap>
        <span>P</span>
        <span data-progress>000</span>
      </p>
      <Clock />
      <Year />
    </>
  );
}
