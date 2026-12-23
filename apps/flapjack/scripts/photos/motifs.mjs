// What the boards show, one cell per disc. Runs in the page, on a small 2D canvas read back as ones and noughts.

export const FONT = {
  0: "3E5149453E",
  1: "00427F4000",
  2: "4261514946",
  3: "2141454B31",
  4: "1814127F10",
  5: "2745454539",
  6: "3C4A494930",
  7: "0171090503",
  8: "3649494936",
  9: "064949291E",
  A: "7E1111117E",
  B: "7F49494936",
  C: "3E41414122",
  D: "7F4141221C",
  E: "7F49494941",
  F: "7F09090901",
  G: "3E4149497A",
  H: "7F0808087F",
  I: "00417F4100",
  J: "2040413F01",
  K: "7F08142241",
  L: "7F40404040",
  M: "7F020C027F",
  N: "7F0408107F",
  O: "3E4141413E",
  P: "7F09090906",
  Q: "3E4151215E",
  R: "7F09192946",
  S: "4649494931",
  T: "01017F0101",
  U: "3F4040403F",
  V: "1F2040201F",
  W: "3F4038403F",
  X: "6314081463",
  Y: "0708700807",
  Z: "6151494543",
  ".": "0060600000",
  ":": "0036360000",
  "-": "0808080808",
  "+": "08083E0808",
  "!": "00005F0000",
  "?": "0201510906",
};

/** Draws `lines` of text and maybe a sprite into a grid of w by h, as a flat list of 0..1, bottom row first. */
export function motif(
  { w, h, lines = [], sprite, at = "right", scale = 1, invert = false, noise = 0 },
  FONT,
) {
  const canvas = new OffscreenCanvas(w, h);
  const c = canvas.getContext("2d");
  c.fillStyle = c.strokeStyle = "#fff";
  const px = (x, y, s) => c.fillRect(x, y, s, s);
  const say = (text, x, y, s) => {
    for (const letter of text) {
      const bits = FONT[letter];
      if (bits)
        for (let i = 0; i < 5; i++) {
          const column = parseInt(bits.slice(i * 2, i * 2 + 2), 16);
          for (let j = 0; j < 7; j++) if ((column >> j) & 1) px(x + i * s, y + j * s, s);
        }
      x += (letter === " " ? 3 : 6) * s;
    }
  };
  if (lines.length) {
    const gap = 3 * scale;
    let y = Math.round((h - lines.length * (7 * scale + gap) + gap) / 2);
    for (const line of lines) {
      say(line, at === "middle" && !sprite ? Math.round((w - line.length * 6 * scale) / 2) : 3, y, scale);
      y += 7 * scale + gap;
    }
  }
  if (sprite) {
    const s = Math.min(w, h) - 4;
    c.save();
    c.translate(at === "middle" ? w / 2 : w - s / 2 - 3, h / 2);
    c.scale(s / 2, s / 2);
    c.lineWidth = 0.14;
    c.lineCap = "round";
    const line = (...p) => {
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.stroke();
    };
    const area = (...p) => {
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.fill();
    };
    const dot = (x, y, r, a = 0, b = 7) => {
      c.beginPath();
      c.arc(x, y, r, a, b);
      c.fill();
    };
    const ring = (x, y, r, a = 0, b = 6.3) => {
      c.beginPath();
      c.arc(x, y, r, a, b);
      c.stroke();
    };
    const cut = (draw) => {
      c.globalCompositeOperation = "destination-out";
      draw();
      c.globalCompositeOperation = "source-over";
    };
    const P = Math.PI;
    ({
      boat() {
        area(-0.9, 0.3, 0.9, 0.3, 0.6, 0.72, -0.6, 0.72);
        area(-0.06, 0.18, -0.06, -0.9, 0.7, 0.18);
        area(-0.2, 0.18, -0.2, -0.6, -0.65, 0.18);
        for (let x = -0.9; x < 0.8; x += 0.45) ring(x + 0.12, 0.98, 0.16, P, 2 * P);
      },
      loaf() {
        dot(0, -0.1, 0.86, P, 2 * P);
        c.fillRect(-0.86, -0.12, 1.72, 0.72);
        cut(() => {
          for (const x of [-0.42, 0, 0.42]) {
            c.lineWidth = 0.13;
            line(x - 0.12, 0.05, x + 0.12, -0.55);
          }
        });
      },
      owl() {
        dot(0, -0.1, 0.8);
        area(-0.8, -0.1, -0.8, -0.98, -0.2, -0.7);
        area(0.8, -0.1, 0.8, -0.98, 0.2, -0.7);
        c.fillRect(-0.8, -0.1, 1.6, 0.6);
        dot(0, 0.4, 0.8, 0, P);
        cut(() => {
          dot(-0.34, -0.22, 0.3);
          dot(0.34, -0.22, 0.3);
        });
        dot(-0.34, -0.22, 0.14);
        dot(0.34, -0.22, 0.14);
        cut(() => area(-0.12, 0.1, 0.12, 0.1, 0, 0.36));
      },
      planet() {
        dot(0, 0, 0.55);
        c.save();
        c.rotate(-0.4);
        c.scale(1, 0.3);
        cut(() => {
          c.lineWidth = 0.36;
          ring(0, 0, 0.9, 0, P);
        });
        c.lineWidth = 0.17;
        ring(0, 0, 0.94, -0.45, P + 0.45);
        c.restore();
        dot(-0.75, -0.75, 0.08);
        dot(0.7, 0.8, 0.08);
      },
      skate() {
        area(-0.55, -0.9, 0.05, -0.9, 0.05, -0.1, 0.75, 0.1, 0.75, 0.45, -0.6, 0.45);
        line(-0.4, 0.5, -0.4, 0.75);
        line(0.45, 0.5, 0.45, 0.75);
        line(-0.75, 0.82, 0.8, 0.82);
        cut(() => {
          c.lineWidth = 0.09;
          line(-0.1, -0.62, 0.1, -0.62);
          line(-0.1, -0.35, 0.1, -0.35);
        });
      },
      sock() {
        area(-0.35, -0.9, 0.35, -0.9, 0.35, 0.1, 0.85, 0.4, 0.8, 0.8, 0.3, 0.85, -0.35, 0.45);
        cut(() => c.fillRect(-0.4, -0.62, 0.8, 0.13));
        cut(() => c.fillRect(-0.4, -0.32, 0.8, 0.13));
      },
      leek() {
        c.fillRect(-0.16, -0.05, 0.32, 0.85);
        for (const [x, y] of [
          [-0.85, -0.7],
          [-0.45, -0.95],
          [0, -0.98],
          [0.45, -0.95],
          [0.85, -0.7],
        ]) {
          c.lineWidth = 0.17;
          line(0, 0, x * 0.7, y * 0.7, x, y);
        }
        c.lineWidth = 0.07;
        line(-0.1, 0.8, -0.2, 0.98);
        line(0, 0.8, 0, 0.99);
        line(0.1, 0.8, 0.2, 0.98);
      },
      radio() {
        dot(0, 0, 0.17);
        for (const r of [0.45, 0.75]) {
          ring(0, 0, r, -0.8, 0.8);
          ring(0, 0, r, P - 0.8, P + 0.8);
        }
        line(0, 0.1, -0.3, 0.95);
        line(0, 0.1, 0.3, 0.95);
      },
      knight() {
        area(
          -0.6,
          0.85,
          0.6,
          0.85,
          0.5,
          0.6,
          0.45,
          -0.1,
          0.2,
          -0.6,
          0.05,
          -0.92,
          -0.08,
          -0.62,
          -0.7,
          -0.1,
          -0.62,
          0.14,
          -0.4,
          0.16,
          -0.08,
          0.02,
          -0.5,
          0.6,
        );
        cut(() => dot(-0.12, -0.34, 0.07));
      },
      brolly() {
        dot(0, 0, 0.88, P, 2 * P);
        cut(() => {
          for (const x of [-0.59, 0, 0.59]) dot(x, 0.06, 0.25, P, 2 * P);
        });
        line(0, -0.2, 0, 0.72);
        ring(0.2, 0.7, 0.2, 0, P);
      },
      smile() {
        c.lineWidth = 0.17;
        ring(0, 0, 0.86);
        dot(-0.32, -0.22, 0.13);
        dot(0.32, -0.22, 0.13);
        ring(0, 0.06, 0.46, 0.35, P - 0.35);
      },
      waves() {
        for (let y = -1; y < 1.2; y += 0.42) {
          c.lineWidth = 0.2;
          c.beginPath();
          for (let x = -3; x <= 3; x += 0.05) c.lineTo(x, y + Math.sin(x * 4 + y * 2) * 0.16);
          c.stroke();
        }
      },
      flap() {
        for (const [x, y] of [
          [0, 0],
          [1, 0],
          [2, 0],
          [0, 1],
          [0, 2],
          [1, 2],
          [0, 3],
        ])
          c.fillRect(-0.75 + x * 0.44, -0.88 + y * 0.44, 0.44, 0.44);
      },
    })[sprite]();
    c.restore();
  }
  const { data } = c.getImageData(0, 0, w, h);
  const out = [];
  let seed = w * 31 + h;
  for (let y = h - 1; y >= 0; y--)
    for (let x = 0; x < w; x++) {
      seed = (seed * 16807) % 2147483647;
      const on = data[(y * w + x) * 4 + 3] > 110 !== invert;
      // A few discs are caught on their way over.
      out.push(seed / 2147483647 < noise ? (seed % 1000) / 1000 : on ? 1 : 0);
    }
  return out;
}
