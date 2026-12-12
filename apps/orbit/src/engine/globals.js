// The original loads GSAP as a classic script and reads `window.gsap`; every page entry imports
// this first, so the modules after it find it there.
import { gsap } from 'gsap';

window.gsap = gsap;
