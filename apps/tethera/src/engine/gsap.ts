import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Registering starts GSAP's ticker, and a Worker may not set timers while it loads its modules. The error
// is silent: the page is prerendered empty and React draws it again in the browser (error 419).
if (typeof document !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText);

  // Not every page has every part.
  gsap.config({ nullTargetWarn: false });

  CustomEase.create("InOut", "0.76,0,0.24,1");
  CustomEase.create("Out", "0.25,1,0.5,1");
  CustomEase.create("In", "0.5,0,0.75,0");
}

/** The three lengths everything on the page takes, in seconds. */
export const FAST = 0.4;
export const MID = 0.8;
export const SLOW = 1.2;

export { gsap, ScrollTrigger, SplitText };
