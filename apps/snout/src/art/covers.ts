// The labels of the five matchboxes, 1000 x 1000, and the tray of matches that slides out of a box.
import { CHAPTERS } from "@/lib/story";
import { dotHead, klopp, morris, morrisHead, YELLOW } from "./cast";
import { FAT, HAND } from "./letters";
import { arch, blob, box, curve, INK, oval, PAPER, poly, tube, type Pen, type Pt } from "./pen";
import { button, GRASS, GRASS_DARK, hill, ladder, moon, stars, wisp } from "./places";

function rays(p: Pen, x: number, y: number, count: number, color: string) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    const wide = Math.PI / count;
    p.shape(
      [
        [x, y],
        [x + Math.cos(a) * 1200, y + Math.sin(a) * 1200],
        [x + Math.cos(a + wide) * 1200, y + Math.sin(a + wide) * 1200],
      ],
      color,
      { lw: 0 },
    );
  }
}

const PICTURES: { ground: string; ink: string; plate: string; draw: (p: Pen) => void }[] = [
  {
    ground: "#58c7a2",
    ink: PAPER,
    plate: "#c5402f",
    draw(p) {
      rays(p, 500, 420, 15, "#8fe0c0");
      p.shape(oval(500, 440, 330), YELLOW, { lw: 9 });
      p.at(500, 420, 2.05, Math.PI + 0.06, () => dotHead(p, { look: [0.1, -0.7], mouth: "grin", brow: 1 }));
    },
  },
  {
    ground: "#5b3fae",
    ink: YELLOW,
    plate: "#ff8b97",
    draw(p) {
      p.glow(500, 440, 520, "#ffe788", 0.9);
      p.line(arch(500, 190, 96, 104), 16, INK, 0);
      p.shape(
        poly([
          [390, 230],
          [610, 230],
          [680, 320],
          [320, 320],
        ]),
        "#c5402f",
        { lw: 9 },
      );
      p.shape(box(345, 320, 310, 330), "#fff0a8", {
        lw: 9,
        inside: () =>
          p.shape(
            blob([
              [500, 390],
              [560, 520],
              [500, 610],
              [440, 520],
            ]),
            "#ff7f50",
            { shade: { color: YELLOW, dx: 0, dy: 60 } },
          ),
      });
      p.shape(box(310, 650, 380, 62), "#c5402f", { lw: 9 });
      const moths: [number, number, number][] = [
        [190, 300, 1],
        [800, 240, 0.8],
        [830, 520, 1.15],
        [210, 580, 0.75],
      ];
      for (const [x, y, s] of moths)
        p.at(x, y, s, 0.3 * Math.sign(500 - x), () => {
          for (const side of [-1, 1]) {
            p.shape(
              blob([
                [0, 0],
                [side * 60, -64],
                [side * 96, -30],
                [side * 40, 16],
              ]),
              PAPER,
              { lw: 7 },
            );
            p.shape(
              blob([
                [0, 6],
                [side * 56, 20],
                [side * 48, 60],
                [side * 10, 34],
              ]),
              PAPER,
              { lw: 7 },
            );
            p.dot(side * 60, -30, 9);
          }
          p.shape(oval(0, 8, 12, 34), "#8f3f63", { lw: 6 });
        });
    },
  },
  {
    ground: "#ff8b97",
    ink: INK,
    plate: "#3a55e0",
    draw(p) {
      p.shape(oval(500, 430, 372), "#ffd6cf", { lw: 9 });
      // One worm, wound inwards.
      const turns: Pt[] = Array.from({ length: 30 }, (_, i) => {
        const a = 0.6 + (i / 29) * Math.PI * 4.3;
        const r = 330 - (i / 29) * 232;
        return [500 + Math.cos(a) * r, 430 + Math.sin(a) * r];
      });
      morris(p, turns, { width: 46, hat: false, look: [9, 9] });
      p.at(490, 420, 3.1, 0, () => morrisHead(p, { lids: 0.5, look: [-0.6, 0.3] }));
    },
  },
  {
    ground: "#ff7f50",
    ink: PAPER,
    plate: "#177a72",
    draw(p) {
      rays(p, 500, 560, 18, "#ff9a6b");
      for (const [x, y, r] of [
        [160, 330, 62],
        [846, 330, 70],
        [130, 610, 54],
        [866, 640, 60],
      ])
        button(p, x, y, r);
      p.at(500, 1000, 1.86, 0, () =>
        klopp(p, { left: [-128, -250], right: [134, -250], lids: 0.4, mouth: "flat" }),
      );
    },
  },
  {
    ground: "#2f3fc4",
    ink: "#ffe9a8",
    plate: YELLOW,
    draw(p) {
      stars(p, 1000, 700, 46, 6);
      moon(p, 540, 400, 270);
      p.shape(oval(760, 250, 96), "#2f3fc4", { lw: 0 });
      p.shape(oval(690, 170, 62), "#2f3fc4", { lw: 0 });
      ladder(p, [250, 850], [430, 380], 38, 9);
      wisp(p, 760, 560, 460, "#8d9bff", 8);
      hill(
        p,
        [
          [-20, 760],
          [260, 700],
          [560, 760],
          [1020, 690],
        ],
        1020,
        GRASS,
        GRASS_DARK,
      );
    },
  },
];

export function drawCover(p: Pen, index: number) {
  const { ground, ink, plate, draw } = PICTURES[index];
  const { ctx } = p;
  p.lw = 9;
  p.shape(box(0, 0, 1000, 1000), ground, { lw: 0, inside: () => draw(p) });
  // The printed border, then the plate with the name.
  p.trace(box(26, 26, 948, 948));
  ctx.lineWidth = 10;
  ctx.strokeStyle = ink;
  ctx.stroke();
  p.shape(
    blob([
      [70, 800],
      [500, 772],
      [930, 800],
      [948, 868],
      [930, 938],
      [500, 962],
      [70, 938],
      [52, 868],
    ]),
    plate,
    { lw: 10 },
  );
  ctx.fillStyle = plate === YELLOW || plate === "#ff8b97" ? INK : PAPER;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const title = CHAPTERS[index].title;
  ctx.font = `400 100px ${FAT}`;
  const size = Math.min(100, (100 * 800) / ctx.measureText(title).width);
  ctx.font = `400 ${size}px ${FAT}`;
  ctx.fillText(title, 500, 850);
  ctx.font = `700 25px ${HAND}`;
  ctx.fillText("STRIKE AWAY FROM NOSE", 500, 934);
  p.shape(oval(112, 112, 62), PAPER, { lw: 8 });
  ctx.fillStyle = INK;
  ctx.font = `400 76px ${FAT}`;
  ctx.fillText(String(index + 1), 112, 118);
  if (CHAPTERS[index].ready) return;
  p.at(806, 128, 1, 0.1, () => {
    p.shape(box(-140, -36, 280, 72), PAPER, { lw: 7 });
    ctx.fillStyle = INK;
    ctx.font = `700 34px ${HAND}`;
    ctx.fillText("NOT LIT YET", 0, 3);
  });
}

/** The open tray from above, 1000 x 1000: heads up. */
export function drawTray(p: Pen, head: string) {
  p.shape(box(0, 0, 1000, 1000), "#ead3a4", { lw: 0 });
  p.shape(box(40, 40, 920, 1000), "#8a6a45", { lw: 8 });
  for (let i = 0; i < 12; i += 1) {
    const [x, y] = [92 + i * 74, 92 + ((i * 37) % 60)];
    p.shape(
      tube(
        [
          [x, y],
          [x + ((i * 13) % 9) - 4, 1100],
        ],
        () => 19,
      ),
      "#f6dfae",
      { lw: 6 },
    );
    p.shape(
      curve(
        [
          [x - 27, y + 10],
          [x, y - 34],
          [x + 27, y + 10],
          [x, y + 52],
        ],
        true,
      ),
      head,
      { lw: 6 },
    );
  }
}
