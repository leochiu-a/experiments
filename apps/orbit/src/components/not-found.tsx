import { useEffect } from "react";
import { Clock, HOME, Name, Year } from "@/components/chrome";
import { motionOn } from "@/lib/motion";

// The original's 404: three lines of title, which the page module redraws on a canvas that blurs
// toward the pointer.
export function NotFound() {
  useEffect(() => {
    if (motionOn()) import("@/engine/entry-not-found.js");
  }, []);

  return (
    <>
      <h1 className="nf-title">
        <span className="nf-line nf-sorry" data-reveal="0">
          <span className="nf-s">s</span>
          <span className="nf-o">o</span>
          <span className="nf-r nf-r1">r</span>
          <span className="nf-r nf-r2">r</span>
          <span className="nf-y">y</span>,
        </span>
        <span className="nf-line nf-page" data-reveal="1">
          page not
        </span>
        <span className="nf-line nf-found" data-reveal="2">
          found
        </span>
      </h1>
      <canvas className="nf-gl" data-gl />

      <p className="blend h3 nf-note" data-reveal="3">
        This page isn’t available anymore or an error occurred.
      </p>

      <div className="veil" data-veil />
      <Name />
      <p className="blend h3 corner corner--tr nf-code" data-ui>
        404
      </p>
      <Clock />
      <p className="blend h3 corner nf-back" data-reveal="5" data-ui>
        <a className="nf-link" href={HOME} data-back>
          Take me back
        </a>
      </p>
      <Year />
    </>
  );
}
