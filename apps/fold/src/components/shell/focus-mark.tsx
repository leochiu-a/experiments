"use client";

import { useEffect, useRef } from "react";

// A registration mark that sits at the top left of whatever has keyboard focus.
export function FocusMark() {
  const mark = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const element = mark.current;
    if (!element) return;
    let focused: Element | null = null;
    const place = () => {
      if (!focused || !focused.isConnected) {
        element.removeAttribute("data-on");
        return;
      }
      const box = focused.getBoundingClientRect();
      element.style.translate = `${Math.round(box.left - 12)}px ${Math.round(box.top - 12)}px`;
      element.setAttribute("data-on", "");
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      focused = target instanceof Element && target.matches(":focus-visible") ? target : null;
      place();
    };
    const onFocusOut = () => {
      focused = null;
      place();
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", place, { passive: true, capture: true });
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    };
  }, []);

  return (
    <svg ref={mark} className="focus-mark" aria-hidden="true">
      <use href="#reg" />
    </svg>
  );
}
