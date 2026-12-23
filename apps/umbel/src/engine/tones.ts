/** The header takes the colour of the section behind it: sections say theirs in `data-tone`. */
export function tones() {
  const root = document.documentElement;
  let asked = 0;
  const look = () => {
    asked = 0;
    let tone = "";
    for (const el of document.querySelectorAll<HTMLElement>("main [data-tone]")) {
      const { top, bottom } = el.getBoundingClientRect();
      if (top <= 40 && bottom > 40) tone = el.dataset.tone ?? "";
    }
    if (root.dataset.head !== tone) root.dataset.head = tone;
  };
  const ask = () => {
    asked ||= requestAnimationFrame(look);
  };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  look();
  return () => {
    cancelAnimationFrame(asked);
    removeEventListener("scroll", ask);
    removeEventListener("resize", ask);
  };
}
