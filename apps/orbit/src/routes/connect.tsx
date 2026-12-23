import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Clock, Menu, Name, Year } from "@/components/chrome";
import { BASE_PATH } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";

export const Route = createFileRoute("/connect")({ component: Connect });

// The original's connect.html: two big lines and four notes. Its phone and email are this site's
// two addresses here: the source, and the site.
function Connect() {
  useEffect(() => {
    if (motionOn()) import("@/engine/entry-connect.js");
  }, []);

  return (
    <>
      <main className="c-stage" data-stage>
        <section className="c-screen" data-screen>
          <div className="c-center">
            <a
              className="c-row c-row--phone"
              href="https://github.com/leochiu-a"
              target="_blank"
              rel="noopener"
            >
              <span className="c-mask">
                <span className="c-move" data-reveal-block="0">
                  <span className="c-text">
                    <span>@leochiu-a</span>
                  </span>
                  <span className="c-u" aria-hidden="true" />
                </span>
              </span>
            </a>
            <a className="c-row c-row--email" href="https://experiments.leochiu.com">
              <span className="c-mask">
                <span className="c-move" data-reveal-block="1">
                  <span className="c-text">
                    <span>leochiu.com</span>
                  </span>
                  <span className="c-u" aria-hidden="true" />
                </span>
              </span>
            </a>
          </div>

          <div className="c-block c-block--top">
            <p className="blend h3 c-note c-note--l" data-reveal="2">
              No forms
            </p>
            <p className="blend h3 c-note c-note--r" data-reveal="2">
              Open source
            </p>
          </div>

          <div className="c-block c-block--bottom">
            <div className="c-globe">
              <img src={`${BASE_PATH}/globe.svg`} alt="" />
            </div>
            <p className="blend h3 c-foot c-foot--top" data-reveal="3">
              Curious, careful, patient
            </p>
            <p className="blend h3 c-foot c-foot--bottom" data-reveal="4">
              2026 — NOW
            </p>
          </div>
        </section>
      </main>

      <div className="veil" data-veil />
      <Name />
      <Menu page="connect" />
      <Clock />
      <Year />
    </>
  );
}
