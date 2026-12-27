/** The tennis ball was painted turning, in this many steps, eight to a row. */
export const BALL_FRAMES = 32;

// Which of the seven bars each digit lights: top, upper left, upper right, middle, lower left, lower right, bottom.
const BARS = [
  "1110111",
  "0010010",
  "1011101",
  "1011011",
  "0111010",
  "1101011",
  "1101111",
  "1010010",
  "1111111",
  "1111011",
];

/** Draws the time on the digital watch if the minute or the colon has changed. Returns what it shows. */
export function displayOf(canvas: HTMLCanvasElement, shown: string) {
  const d = new Date();
  const text = `${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}${d.getSeconds() % 2}`;
  if (text === shown) return shown;
  canvas.width = 336;
  canvas.height = 192;
  const c = canvas.getContext("2d");
  if (!c) return shown;
  c.fillStyle = "#8d9a7c";
  c.fillRect(0, 0, 336, 192);
  const bar = (x: number, y: number, w: number, h: number, on: boolean) => {
    c.fillStyle = on ? "#161a10" : "rgba(22,26,16,.07)";
    c.fillRect(x, y, w, h);
  };
  [0, 1, 2, 3].forEach((i) => {
    const x = 34 + i * 66 + (i > 1 ? 22 : 0);
    const on = BARS[Number(text[i])]!;
    const lit = (k: number) => on[k] === "1";
    bar(x + 6, 34, 36, 10, lit(0));
    bar(x, 42, 10, 48, lit(1));
    bar(x + 38, 42, 10, 48, lit(2));
    bar(x + 6, 88, 36, 10, lit(3));
    bar(x, 96, 10, 48, lit(4));
    bar(x + 38, 96, 10, 48, lit(5));
    bar(x + 6, 142, 36, 10, lit(6));
  });
  if (text[4] === "0") {
    bar(166, 66, 10, 12, true);
    bar(166, 112, 10, 12, true);
  }
  return text;
}
