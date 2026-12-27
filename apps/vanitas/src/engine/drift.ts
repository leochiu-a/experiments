// Cards that float at different depths over the paper: the nearer ones overtake the page a little.
type Leaf = { e: HTMLElement; middle: number; depth: number };

export function createDrift(root: HTMLElement) {
  let leaves: Leaf[] = [];
  const measure = () => {
    leaves = [...root.querySelectorAll<HTMLElement>("[data-drift] [data-depth]")].map((e) => {
      e.style.translate = "";
      const r = e.getBoundingClientRect();
      return { e, middle: r.top + scrollY + r.height / 2, depth: Number(e.dataset.depth) };
    });
  };
  const place = (scroll: number, vh: number, pointer: { x: number; y: number }) => {
    for (const l of leaves) {
      const off = l.middle - scroll - vh / 2;
      if (Math.abs(off) > vh) continue;
      l.e.style.translate = `${(-pointer.x * l.depth * 14).toFixed(1)}px ${(off * l.depth * 0.22 - pointer.y * l.depth * 9).toFixed(1)}px`;
    }
  };
  return { measure, place };
}
