import { useEffect } from "react";
import { PROOF_EVENT } from "@/lib/proof";

// Headlines marked [data-fit] are set to fit their lines: first a little smaller, step by step,
// until they take no more than their lines; then as wide as the face allows and still fit.
const SHRINK = 0.93;
const SHRINK_STEPS = 8;
const WIDTH_STEPS = 7;

function lineCount(element: Element): number {
  const range = document.createRange();
  range.selectNodeContents(element);
  const tops = new Set<number>();
  for (const rect of range.getClientRects()) if (rect.width > 0) tops.add(Math.round(rect.top));
  return tops.size;
}

const overflows = (element: HTMLElement) => element.scrollWidth > element.clientWidth + 1;

function fit(element: HTMLElement) {
  const style = getComputedStyle(element);
  const lines = Number(style.getPropertyValue("--fit-lines")) || Number(element.dataset.fit) || 2;
  const narrowest = parseFloat(style.getPropertyValue("--hed-wdth-min")) || 100;
  const widest = parseFloat(style.getPropertyValue("--hed-wdth-max")) || 100;
  const fits = () => lineCount(element) <= lines && !overflows(element);

  element.style.setProperty("--fit-wdth", `${narrowest}%`);
  let scale = 1;
  element.style.setProperty("--fit-scale", "1");
  for (let step = 0; step < SHRINK_STEPS && !fits(); step += 1) {
    scale *= SHRINK;
    element.style.setProperty("--fit-scale", scale.toFixed(3));
  }

  const hasWidth = widest > narrowest;
  if (hasWidth) {
    let low = narrowest;
    let high = widest;
    for (let step = 0; step < WIDTH_STEPS; step += 1) {
      const middle = (low + high) / 2;
      element.style.setProperty("--fit-wdth", `${middle}%`);
      if (fits()) low = middle;
      else high = middle;
    }
    element.style.setProperty("--fit-wdth", `${low.toFixed(1)}%`);
  } else {
    element.style.removeProperty("--fit-wdth");
  }

  const width = element.style.getPropertyValue("--fit-wdth");
  const size = Math.round(scale * 100);
  element.dataset.fitted = `${lines} lines, width ${hasWidth ? width : "fixed"}, size ${size}%`;
  const readout = element.parentElement?.querySelector("[data-fit-readout]");
  if (readout) {
    readout.textContent = `${lineCount(element)} of ${lines} ${lines === 1 ? "line" : "lines"} · ${
      hasWidth ? `width ${width}` : "no width axis"
    } · size ${size}%`;
  }
}

/** Fit every [data-fit] headline on the roll, again whenever its width, the fonts or the settings change. */
export function useFitText() {
  useEffect(() => {
    const headlines = [...document.querySelectorAll<HTMLElement>("#stories [data-fit]")];
    if (headlines.length === 0) return;
    let frame = 0;
    let alive = true;
    let widths = new WeakMap<Element, number>();
    const fitAll = () => {
      if (!alive) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => headlines.forEach(fit));
    };
    const resizes = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const width = Math.round(entry.contentRect.width);
        if (widths.get(entry.target) !== width) {
          widths.set(entry.target, width);
          changed = true;
        }
      }
      if (changed) fitAll();
    });
    headlines.forEach((headline) => resizes.observe(headline));

    let later = 0;
    const onProof = () => {
      widths = new WeakMap();
      void document.fonts.ready.then(fitAll);
      window.clearTimeout(later);
      later = window.setTimeout(() => void document.fonts.ready.then(fitAll), 300);
    };
    const root = document.documentElement;
    root.addEventListener(PROOF_EVENT, onProof);
    void document.fonts.ready.then(fitAll);
    document.fonts.addEventListener("loadingdone", fitAll);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(later);
      resizes.disconnect();
      root.removeEventListener(PROOF_EVENT, onProof);
      document.fonts.removeEventListener("loadingdone", fitAll);
    };
  }, []);
}
