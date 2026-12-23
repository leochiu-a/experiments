// Lead between the lines. The story's legs are set solid, and as each line reaches the reading line a
// strip of lead (yellow) slides in under it and pushes the lines below apart. The bands of the sheet
// do the same: the space between them closes up, then opens as a bar of lead is driven in.
// Ported from the original bundle (`hn`, lines 6997–7224).

/** The reading line, as a share of the viewport height from the top. */
const READING_LINE = 0.68;
/** Lead is the line height less this many ems of type. */
const TYPE_EMS = 1;
/** Pixels of scroll over which a bar of lead slides in, holds, and is cut away. */
const BAR_IN = 110;
const BAR_HOLD = 70;
const BAR_OUT = 120;

const smoothstep = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

/** A run of the sheet's parts that sit side by side, and the gap of lead above it. */
type Band = { parts: HTMLElement[]; thick: number; at: number; bar: HTMLDivElement | null; off: number };

/** How far down the screen the page's press run pushes it, while the press run is showing. */
function pressRunOffset(view: HTMLElement): number {
  const pressRun = view.querySelector<HTMLElement>(":scope > [data-pressrun]");
  if (!pressRun || pressRun.offsetHeight === 0) return 0;
  const head = view.querySelector(":scope > .press-margin") ?? view;
  return Math.max(0, head.getBoundingClientRect().top);
}

/** Run the leads on `legs` (the story's `.legs`) inside `view` (its `[data-taxi-view]`). Returns the clean-up. */
export function runLeads(view: HTMLElement, legs: HTMLElement): () => void {
  legs.setAttribute("data-leads", "");
  let alive = true;
  const root = document.documentElement;
  const sheet = view.querySelector<HTMLElement>(".sheet");
  let bands: Band[] = [];
  let layer: HTMLDivElement | null = null;
  let firstLine = 0;
  let lineHeight = 1;
  let lineCount = 0;
  let frameId = 0;
  let buildTimer = 0;
  let shown = -1;

  const clearBands = () => {
    bands.forEach((band) => {
      band.bar?.remove();
      band.parts.forEach((part) => part.style.removeProperty("translate"));
    });
    bands = [];
  };

  /** Group the sheet's parts into bands, and lay a bar of lead in each gap between them. */
  const measureBands = () => {
    clearBands();
    if (!sheet) return;
    const sheetBox = sheet.getBoundingClientRect();
    const parts = [
      ...sheet.querySelectorAll<HTMLElement>(
        ":scope > .folio, :scope > section.band > *, :scope > hr:not(.rule-cutoff)",
      ),
    ]
      .map((part) => ({ part, box: part.getBoundingClientRect() }))
      .filter(({ box }) => box.height > 0)
      .sort((a, b) => a.box.top - b.box.top);
    let bottom = 0;
    let left = Infinity;
    let right = -Infinity;
    for (const { part, box } of parts) {
      left = Math.min(left, box.left);
      right = Math.max(right, box.right);
      const last = bands[bands.length - 1];
      if (last && box.top < bottom - 4) last.parts.push(part);
      else
        bands.push({
          parts: [part],
          thick: last ? Math.max(0, box.top - bottom) : 0,
          at: bottom - sheetBox.top,
          bar: null,
          off: 0,
        });
      bottom = Math.max(bottom, box.bottom);
    }
    for (const band of bands) {
      if (band.thick < 6) {
        band.thick = 0;
        continue;
      }
      const bar = document.createElement("div");
      bar.className = "lead__bar";
      bar.setAttribute("aria-hidden", "true");
      bar.style.cssText = `left:${left - sheetBox.left}px;top:${band.at}px;width:${right - left}px;height:${band.thick}px`;
      bar.append(document.createElement("i"));
      sheet.append(bar);
      band.bar = bar;
    }
  };

  /** Set the legs again line by line: each line a window on a copy of the legs, with a strip of lead under it. */
  const build = () => {
    if (!alive) return;
    layer?.remove();
    layer = null;
    measureBands();
    const legsBox = legs.getBoundingClientRect();
    const firstParagraph = legs.querySelector("p");
    if (!firstParagraph || legsBox.width < 2) return;
    const type = getComputedStyle(firstParagraph);
    lineHeight = parseFloat(type.lineHeight) || 24;
    const gap = Math.max(2, lineHeight - parseFloat(type.fontSize) * TYPE_EMS);
    const columns = getComputedStyle(legs);
    const columnCount = Math.max(1, parseInt(columns.columnCount, 10) || 1);
    const columnGap = (columnCount > 1 && parseFloat(columns.columnGap)) || 0;
    const columnWidth = (legsBox.width - columnGap * (columnCount - 1)) / columnCount;

    // The middle of every line, column by column.
    const range = document.createRange();
    const lines: number[][] = Array.from({ length: columnCount }, () => []);
    for (const paragraph of legs.querySelectorAll(":scope > p")) {
      range.selectNodeContents(paragraph);
      for (const rect of range.getClientRects()) {
        if (rect.width < 1) continue;
        const column = Math.min(
          columnCount - 1,
          Math.max(0, Math.floor((rect.left - legsBox.left + columnGap / 2) / (columnWidth + columnGap))),
        );
        const middle = (rect.top + rect.bottom) / 2 - legsBox.top;
        if (!lines[column].some((y) => Math.abs(y - middle) < lineHeight * 0.5)) lines[column].push(middle);
      }
    }
    lines.forEach((column) => column.sort((a, b) => a - b));
    lineCount = Math.max(...lines.map((column) => column.length));
    if (lineCount === 0) return;
    firstLine =
      Math.min(...lines.filter((column) => column.length > 0).map((column) => column[0])) - lineHeight / 2;

    const copy = legs.cloneNode(true) as HTMLElement;
    copy.removeAttribute("data-leads");
    copy.classList.add("lead__copy");
    copy.style.width = `${legsBox.width}px`;
    copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));

    const next = document.createElement("div");
    next.className = "leads";
    next.setAttribute("aria-hidden", "true");
    next.inert = true;
    next.style.setProperty("--gap", gap.toFixed(2));
    lines.forEach((column, c) => {
      const x = c * (columnWidth + columnGap);
      column.forEach((middle, index) => {
        const y = middle - lineHeight / 2;
        const line = document.createElement("div");
        line.className = "lead__line";
        line.style.cssText = `left:${x}px;top:${y}px;width:${columnWidth}px;height:${lineHeight}px;--line:${index}`;
        const pane = copy.cloneNode(true) as HTMLElement;
        pane.style.left = `${-x}px`;
        pane.style.top = `${-y}px`;
        line.append(pane);
        next.append(line);
        if (index === 0) return;
        const strip = document.createElement("div");
        strip.className = "lead__strip";
        strip.style.cssText = `left:${x}px;top:${y - gap / 2}px;width:${columnWidth}px;height:${gap}px;--k:${index}`;
        strip.append(document.createElement("i"));
        next.append(strip);
      });
    });
    legs.append(next);
    layer = next;
    update();
  };

  /** Move the bands and the lines for this scroll position. */
  const update = () => {
    frameId = 0;
    const offset = pressRunOffset(view);
    if (sheet && bands.length > 0) {
      const sheetTop = sheet.getBoundingClientRect().top - offset;
      const readingLine = window.innerHeight * READING_LINE;
      let closed = 0;
      for (const band of bands) {
        if (band.bar) {
          const past = readingLine - (sheetTop + band.at + band.thick / 2);
          const slid = smoothstep(past / BAR_IN);
          const cut = smoothstep((past - BAR_IN - BAR_HOLD) / BAR_OUT);
          closed += band.thick * (1 - slid);
          const lead = band.bar.firstElementChild as HTMLElement;
          lead.style.transform = `translateX(${((slid - 1) * 100).toFixed(2)}%)`;
          lead.style.clipPath = `inset(0 0 0 ${(cut * 100).toFixed(2)}%)`;
        }
        const off = Math.round(closed * 2) / 2;
        if (off !== band.off) {
          band.off = off;
          band.parts.forEach((part) =>
            off ? (part.style.translate = `0 ${-off}px`) : part.style.removeProperty("translate"),
          );
        }
      }
    }
    if (!layer) return;
    const top = legs.getBoundingClientRect().top + firstLine - offset;
    const reached = (window.innerHeight * READING_LINE - top) / lineHeight;
    const turning = root.hasAttribute("data-turning");
    const target = turning ? lineCount + 5 : Math.min(lineCount + 5, Math.max(-1, reached));
    shown = turning || Math.abs(target - shown) < 0.02 ? target : shown + (target - shown) * 0.3;
    layer.style.setProperty("--in", shown.toFixed(3));
    if (shown !== target) requestUpdate();
  };

  const requestUpdate = () => {
    if (!frameId && alive) frameId = requestAnimationFrame(update);
  };

  const scheduleBuild = (delay = 200) => {
    clearTimeout(buildTimer);
    buildTimer = window.setTimeout(build, delay);
  };

  let lastSize = 0;
  const resizeObserver = new ResizeObserver(() => {
    const size =
      Math.round(legs.getBoundingClientRect().width) +
      Math.round(sheet?.offsetWidth ?? 0) * 1e4 +
      Math.round(sheet?.offsetHeight ?? 0) * 1e9;
    if (size === lastSize) return;
    lastSize = size;
    scheduleBuild();
  });
  resizeObserver.observe(legs);
  if (sheet) resizeObserver.observe(sheet);
  document.fonts.ready.then(() => scheduleBuild(120));
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  // A page turn shows the whole story set at once.
  const turnObserver = new MutationObserver(requestUpdate);
  turnObserver.observe(root, { attributes: true, attributeFilter: ["data-turning"] });

  return () => {
    alive = false;
    turnObserver.disconnect();
    clearTimeout(buildTimer);
    cancelAnimationFrame(frameId);
    resizeObserver.disconnect();
    window.removeEventListener("scroll", requestUpdate);
    window.removeEventListener("resize", requestUpdate);
    layer?.remove();
    clearBands();
    legs.removeAttribute("data-leads");
  };
}
