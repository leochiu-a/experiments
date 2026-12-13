import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Still } from "@/components/still";
import { ABOUT_LINES, SEASON, SERIES } from "@/engine/content.js";
import { motionOn } from "@/lib/motion";

export const Route = createFileRoute("/")({ component: Syllabus });

// The original's body: the preloader, and the two corners of the intro. Everything else is built by
// the page module (engine/main.js) once motion is on; with motion off, <Still> shows the page.
function Syllabus() {
  useEffect(() => {
    if (motionOn()) import("@/engine/main.js");
  }, []);

  return (
    <>
      <div className="preloader" data-preloader>
        <div className="preloader__ground" data-ground />
        <div className="preloader__bar" data-bar />
      </div>

      <main className="page">
        <section className="intro" data-intro>
          <p className="intro__series intro__mask-line" data-series>
            <i>
              {SERIES[0]}
              <svg className="intro__cross" viewBox="0 0 4 4" aria-hidden="true" focusable="false">
                <path d="M0.0003 0.4924L0.4927 0L4.0002 3.5075L3.5078 3.9999Z" />
                <path d="M3.5075 0L3.9999 0.4924L0.4924 3.9999L0 3.5075Z" />
              </svg>
              {SERIES[1]}
            </i>
          </p>

          <div className="intro__about" data-about>
            <span className="intro__mask-line">
              <i>
                <a className="intro__link" data-season>
                  {SEASON.word}
                </a>
                {ABOUT_LINES[0]}
              </i>
            </span>
            <span className="intro__mask-line">
              <i>{ABOUT_LINES[1]}</i>
            </span>
          </div>
        </section>

        <Still />
      </main>
    </>
  );
}
