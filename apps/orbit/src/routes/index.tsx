import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Clock, Menu, Name, Year } from "@/components/chrome";
import { WorksStill } from "@/components/works-still";
import { motionOn } from "@/lib/motion";

export const Route = createFileRoute("/")({ component: Work });

// The original's index.html body. Everything in it but the corners is built by the page module
// (engine/main.js) on the WebGL canvas; with motion off, the works are listed instead.
function Work() {
  useEffect(() => {
    if (motionOn()) import("@/engine/entry-main.js");
  }, []);

  return (
    <>
      <canvas className="orbit" data-orbit />
      <canvas className="gl" data-gl />

      <Name />
      <Menu page="work" />

      <nav className="blend h3 view-switch" aria-label="View" data-ui data-swap>
        <a className="view-switch-item is-active" href="#" data-view="slider" aria-current="page">
          01
        </a>
        <span aria-hidden="true">||</span>
        <a className="view-switch-item" href="#" data-view="gallery">
          02
        </a>
        <span aria-hidden="true">||</span>
        <a className="view-switch-item" href="#" data-view="orbit">
          03
        </a>
      </nav>

      <div data-texts />
      <div data-gallery />
      <div className="blend h3 cursor" data-cursor aria-hidden="true">
        View case
      </div>

      <Clock />

      <div className="ruler" data-ruler aria-hidden="true">
        <div className="ruler-track" data-ruler-track />
      </div>

      <Year />

      <div className="work" data-work />
      <WorksStill />
      <div className="veil" data-veil />

      <div className="load" data-load>
        <div className="load-bg" data-load-bg />
        <div className="load-no h3">
          <div data-load-no>0%</div>
        </div>
      </div>
    </>
  );
}
