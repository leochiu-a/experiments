// The arithmetic of the leading desk: how many leads each gap holds, and what they come to.
// Every strip on the desk stands for a two-point lead under twelve-point type.

export const MAX_LEADS = 4;
const TYPE_POINTS = 12;
const LEAD_POINTS = 2;

export type Tool = "in" | "out";

export const GAP_FULL = "That gap is full. Four leads is as many as it will take.";
export const GAP_EMPTY = "There is no lead there to take out.";

const COUNTS = ["no", "one", "two", "three", "four"];
const countWord = (n: number) => COUNTS[n] ?? String(n);

export function clampLeads(n: number): number {
  return Math.min(MAX_LEADS, Math.max(0, n));
}

export function gapLabel(gap: number, leads: number): string {
  return `Between lines ${gap + 1} and ${gap + 2}: ${countWord(leads)} ${leads === 1 ? "lead" : "leads"}`;
}

/** What the desk says about the leads, and the CSS they come to. */
export function describeLeads(leads: number[]): { said: string; source: string } {
  const first = leads[0] ?? 0;
  const even = leads.every((n) => n === first);
  if (even && first === 0) {
    return { said: "Set solid: twelve-point type with no lead.", source: "p { line-height: 1; }" };
  }
  if (even) {
    const points = first * LEAD_POINTS;
    return {
      said: `Twelve-point type with ${points} points of lead: ${TYPE_POINTS + points} points from line to line.`,
      source: `p { line-height: ${Number(((TYPE_POINTS + points) / TYPE_POINTS).toFixed(3))}; }`,
    };
  }
  return {
    said: `Leads between the lines, from the top: ${leads.join(", ")}. A compositor can lead one line and not the next.`,
    source: "/* A paragraph has one line-height. Only its first line can be named apart. */",
  };
}

/**
 * Breaks the copy into the lines the forme sets at its current measure: the words go into a hidden
 * paragraph as wide as the forme, and every change of top is a new line.
 */
export function setLines(forme: HTMLElement, words: string[]): string[] {
  const measure = document.createElement("p");
  measure.className = "leading__line leading__measure";
  words.forEach((word, i) => {
    if (i > 0) measure.append(" ");
    const span = document.createElement("span");
    span.textContent = word;
    measure.append(span);
  });
  forme.append(measure);
  const lines: string[][] = [];
  let top = -1;
  for (const span of measure.querySelectorAll("span")) {
    const spanTop = Math.round(span.getBoundingClientRect().top);
    if (spanTop !== top) {
      lines.push([]);
      top = spanTop;
    }
    lines[lines.length - 1].push(span.textContent ?? "");
  }
  measure.remove();
  return lines.map((line) => line.join(" "));
}
