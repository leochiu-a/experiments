import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Registering starts GSAP's ticker, and a Worker may not set timers while it loads its modules. The error
// is silent: the page is prerendered empty and React draws it again in the browser (error 419).
if (typeof document !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  // Not every page has every part.
  gsap.config({ nullTargetWarn: false });
}

export { gsap, ScrollTrigger, SplitText };

/** Every line that draws itself has a `pathLength` of 1000, because GSAP rounds a dash offset to whole pixels while
    it moves. A dash of no length still shows its round ends, so an undrawn line waits a little before its start. */
export const UNDRAWN = { strokeDashoffset: 1050 };
