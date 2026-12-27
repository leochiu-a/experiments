import { bear, scarf } from "./heads.ts";
import {
  at,
  box,
  C,
  type Drawing,
  oval,
  path,
  paw,
  pen,
  pulse,
  type Shape,
  shoe,
  sway,
  tube,
} from "./kit.ts";
import { THINGS } from "./things.ts";

/** The room, with the armchair. It stands still. 1440 × 900 */
export const parlour = (): Shape[] => [
  box(0, 0, 1440, 900, 0, "#cfe6ff"),
  box(0, 660, 1440, 240, 0, C.pink),
  // A window with somebody else's street in it.
  box(120, 90, 300, 360, 18, C.white),
  box(142, 112, 256, 316, 6, C.sky),
  path("M142 330C200 280 250 330 300 300C340 276 370 290 398 270V428H142Z", C.mint),
  oval(330, 180, 34, 34, C.sun),
  pen("M270 112V428M142 270H398", C.white, 12),
  // Unpacked so far: a plant.
  at(1090, 210, 0, 4.4, THINGS.plant),
  at(1270, 560, 0, 2.6, THINGS.crate),
  at(40, 540, 0, 2.9, THINGS.crate),
  at(170, 430, 6, 1.9, THINGS.clock),
  path("M420 520C400 300 560 250 760 262C940 262 1050 330 1030 520L1040 760H404Z", C.mint),
  path("M330 560C330 470 470 470 470 560V800H350C336 800 330 780 330 760Z", C.mint),
  path("M970 560C970 470 1110 470 1110 560V760C1110 780 1104 800 1090 800H970Z", C.mint),
  box(440, 690, 560, 130, 20, C.mint),
  pen("M470 700H970M360 540q40 -34 80 0M1000 540q40 -34 80 0"),
];

/** Who sits in it. A tape runs between them and the chair (components/home.tsx draws it). */
export const evening: Drawing = (t) => {
  const nod = sway(t, 5);
  const big: Shape[] = [
    tube([640, 690], [520, 760], [560, 860], [150, 130, 100], C.blue),
    tube([800, 690], [930, 770], [880, 860], [150, 130, 100], C.blue),
    at(556, 846, 0, 1.5, shoe(C.lime, C.ink)),
    at(886, 846, 0, 1.5, shoe(C.lime, C.ink)),
    path("M540 480C560 370 860 370 890 480C920 620 900 740 716 750C530 744 512 610 540 480Z", C.tomato),
    pen("M616 408q100 50 204 -2"),
    at(690, 392, -5 + nod * 2, 1.9, bear(C.brown, C.sand, 0.25, pulse(t, 4.4, 0.05))),
  ];
  const small: Shape[] = [
    tube([760, 640], [690, 740], [640, 700], [66, 60, 50], C.lilac),
    tube([850, 640], [830, 760], [770, 740], [66, 60, 50], C.lilac),
    path("M744 560C750 500 890 500 900 560C908 640 890 690 822 692C752 690 738 640 744 560Z", C.white),
    pen("M748 580q72 20 150 -4M746 606q76 20 154 -4M748 632q74 20 150 -4", C.blue, 7),
    at(820, 532, 6 - nod * 3, 1.2, bear(C.sand, C.white, 0.6, pulse(t, 3.7, 0.06, 0.4))),
    at(820, 520, 0, 1, scarf(C.pink, t / 3)),
    // The book about the van.
    at(
      700,
      590,
      -4 + nod,
      2.1,
      THINGS.book,
      box(16, 56, 26, 12, 3, C.tomato),
      pen("M22 71h.1M36 71h.1", C.ink, 6),
    ),
    tube([560, 500], [520, 660], [690, 700], [104, 94, 74], C.tomato),
    at(690, 700, -8, 1.3, paw(C.brown, "flat", C.sand)),
    tube([880, 580], [930, 660], [880, 700], [52, 46, 38], C.white),
    at(882, 700, 176, [0.9, -0.9], paw(C.sand, "fist")),
  ];
  return [...big, ...small];
};
