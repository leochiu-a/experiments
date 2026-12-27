import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Registering starts GSAP's ticker, and a Worker may not set timers while it loads its modules. The error is
// silent: the page is prerendered empty and React draws it again in the browser (error 419).
if (typeof document !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.config({ nullTargetWarn: false });
}

export { gsap, ScrollTrigger, SplitText };
