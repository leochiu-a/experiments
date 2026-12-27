import { badger, bear, cat, frog, goat, goose, hare, mole, scarf, tortoise } from "./heads.ts";
import {
  at,
  box,
  C,
  type Drawing,
  g,
  joint,
  oval,
  path,
  paw,
  pen,
  pulse,
  type Shape,
  shoe,
  stomp,
  sway,
  tube,
  type V,
} from "./kit.ts";

/** Hips to ankle, trousers and all: a thigh, a turn-up, a shoe. */
const leg = (
  hip: V,
  foot: V,
  length: number,
  side: 1 | -1,
  widths: readonly [number, number, number],
  cloth: string,
  turn: number,
  size: number,
  shoes: Shape[],
  flip: 1 | -1 = 1,
): Shape[] => [
  at(foot[0], foot[1], turn, [size * flip, size], shoes),
  tube(hip, joint(hip, foot, length, side), foot, widths, cloth, true),
];

/** Three movers, one sofa and the cat that came with it. 760 × 560 */
export const crew: Drawing = (t) => {
  const step = sway(t, 1.3);
  const lift = sway(t, 1.3, 0.25);
  const bob = Math.abs(step) * 9;
  const sofaY = 84 + bob * 0.8;
  const tilt = -7 + step * 1.2;
  return [
    // The far legs first.
    ...leg(
      [196, 392],
      [118 - lift * 16, 494 - step * 10],
      150,
      -1,
      [54, 46, 40],
      C.lilac,
      38 + step * 8,
      0.8,
      shoe(C.tomato, C.ink),
    ),
    ...leg(
      [350, 400],
      [292 + lift * 14, 500 + step * 8],
      150,
      1,
      [62, 54, 50],
      C.mint,
      24 - step * 10,
      0.86,
      shoe(C.white, C.blue),
    ),
    ...leg(
      [546, 372],
      [470 - lift * 18, 492 - step * 9],
      180,
      1,
      [92, 80, 66],
      C.tomato,
      30 + step * 8,
      1,
      shoe(C.ink, C.lime),
    ),

    // Goose, at the back.
    tube([176, 330], [120, 300], [136, 196 + bob], [26, 24, 20], C.cream),
    path("M150 300C150 262 236 262 244 306C256 356 240 420 200 424C160 424 140 372 150 300Z", C.white),
    path("M150 340C122 344 104 330 92 312C96 350 118 382 156 388Z", C.white),
    path("M146 366C170 384 220 384 248 362C250 400 236 430 200 432C166 432 146 404 146 366Z", C.lilac),
    pen("M172 372l-6 -54M224 370l6 -52", C.lilac, 12),
    ...leg(
      [212, 404],
      [232 + lift * 18, 508 + step * 10],
      132,
      -1,
      [56, 48, 42],
      C.lilac,
      -8 - step * 12,
      0.84,
      shoe(C.tomato, C.ink),
    ),

    // Hare, in the middle.
    tube([334, 306], [296, 250], [310, 180 + bob], [30, 28, 26], C.pink),
    path("M306 300C310 262 402 258 408 306C414 360 408 410 360 418C312 416 300 356 306 300Z", C.pink),
    path("M304 338C330 352 386 350 412 332C420 384 408 426 358 430C310 428 300 384 304 338Z", C.mint),
    pen("M326 342l-4 -52M390 338l4 -52", C.mint, 13),
    oval(326, 344, 4, 4, C.cream),
    oval(390, 340, 4, 4, C.cream),
    ...leg(
      [376, 398],
      [420 - lift * 22, 506 - step * 8],
      140,
      -1,
      [64, 56, 50],
      C.mint,
      -10 + step * 12,
      0.9,
      shoe(C.white, C.blue),
    ),

    // The sofa rides on all of them.
    at(372, sofaY + 40, tilt, 1, [
      path("M-222 -78C-222 -104 -200 -110 -176 -110H170C200 -110 222 -100 222 -74V10H-222Z", C.blue),
      pen("M-2 -108V-30", C.ink),
      path("M-258 -40C-258 -70 -204 -70 -204 -40V46H-240C-252 46 -258 40 -258 28Z", C.blue),
      path("M204 -40C204 -70 258 -70 258 -40V28C258 40 252 46 240 46H204Z", C.blue),
      box(-206, -30, 206, 44, 16, C.sky),
      box(0, -30, 206, 44, 16, C.sky),
      box(-210, 8, 420, 38, 6, C.blue),
      pen("M-190 26H190M-246 -34q14 -12 28 0M216 -34q14 -12 28 0"),
      path("M-232 46l6 26h12l4 -26ZM212 46l4 26h12l6 -26Z", C.brown),
      // Asleep since the first corner.
      tube(
        [-30, -42],
        [-88, -34 + sway(t, 3.4) * 3],
        [-120, -70 + sway(t, 3.4, 0.2) * 14],
        [24, 18, 14],
        C.ink,
      ),
      path("M-52 -28C-58 -78 -10 -88 34 -80C70 -74 78 -48 74 -28Z", C.ink),
      at(72, -36, 8, 0.8, cat(C.ink, sway(t, 3.4))),
      tube([44, -34], [66, -28], [92, -26], [20, 18, 16], C.ink),
    ]),
    tube([206, 304], [222 + step * 3, 252 + bob], [214 + step * 6, 226 + bob], [40, 32, 30], C.white),
    path(`M182 296q30 14 58 -2l4 16q-34 16 -66 2Z`, C.blue),
    at(
      214 + step * 6,
      226 + bob,
      -4 + step * 4,
      0.86,
      goose(C.white, C.tomato, 0.35 + 0.35 * Math.max(0, lift), pulse(t, 3.1, 0.06)),
    ),
    at(
      356 + step * 3,
      292 + bob,
      4 + step * 3,
      0.92,
      hare(C.pink, C.tomato, -step * 0.5, 0.5, pulse(t, 2.7, 0.07, 0.4)),
    ),
    at(312, 180 + bob, -80, 0.62, paw(C.pink, "fist")),
    at(134, 194 + bob, -70, 0.55, paw(C.white, "fist")),

    // Bear, in front, showing the way.
    tube([506, 300], [470, 246], [484, 156 + bob], [48, 46, 40], C.cream),
    path("M478 300C478 244 604 236 616 300C628 352 622 402 556 408C488 410 474 360 478 300Z", C.cream),
    pen("M482 318q66 20 134 -4M480 340q70 20 140 -4M482 362q68 18 138 -4", C.tomato, 7),
    path("M480 368C520 386 588 382 622 358C630 404 606 434 552 436C500 436 478 412 480 368Z", C.tomato),
    at(488, 156 + bob, -74, 0.86, paw(C.lilac, "fist")),
    at(
      556 + step * 3,
      268 + bob,
      3 - step * 2,
      0.98,
      bear(C.lilac, C.cream, 0.55 + 0.3 * lift, pulse(t, 3.7, 0.05, 0.2)),
    ),
    tube([590, 306], [628, 290 - step * 4], [668, 262 - step * 8], [52, 48, 44], C.cream),
    at(668, 262 - step * 8, -22 - step * 3, 1.12, paw(C.lilac, "point")),
    tube([566, 384], [664, 372 - lift * 6], [650 + lift * 6, 446], [100, 92, 70], C.tomato),
    pen("M640 352q18 12 22 34M622 420q20 8 44 4"),
    at(664 + lift * 6, 470, 28 - step * 4, 0.86, stomp(C.ink, C.lime, C.ink)),
  ];
};

/** A goat goes up the side with a standard lamp. 460 × 660 */
export const climber: Drawing = (t) => {
  const pull = sway(t, 2.4);
  const swing = sway(t, 2.4, 0.2);
  return [
    ...leg(
      [214, 380],
      [150 - swing * 8, 596 + pull * 6],
      250,
      -1,
      [86, 72, 62],
      C.pink,
      58 + swing * 6,
      1.02,
      shoe(C.white, C.tomato),
    ),
    // The lamp, over the shoulder.
    at(120, 330, -26 + swing * 4, 1, [
      pen("M0 210V-190", C.ink, 9),
      oval(0, 214, 46, 13, C.ink),
      path("M-44 -260H44L74 -168H-74Z", C.lime),
      pen("M-22 -256l-10 84M22 -256l10 84"),
      oval(0, -160, 12, 9, C.white),
    ]),
    tube([196, 246], [118, 268], [112, 318 + swing * 6], [58, 52, 44], C.cream),
    path("M150 250C152 190 282 188 286 254C290 320 278 392 214 398C152 396 146 320 150 250Z", C.cream),
    path(
      "M150 262C140 206 200 196 214 200L222 392C160 400 148 330 150 262ZM256 204C284 214 294 260 286 318C284 360 270 384 246 392Z",
      C.blue,
    ),
    at(114, 324 + swing * 6, 40, 0.94, paw(C.brown, "fist", C.cream)),
    tube([222, 372], [356, 316 - pull * 6], [332, 440 - pull * 8], [92, 84, 62], C.pink, true),
    pen("M326 318q26 8 36 34M230 352q-10 24 6 44"),
    at(336, 456 - pull * 8, -14 + pull * 5, 1.02, shoe(C.white, C.tomato)),
    at(
      226,
      204,
      -8 + pull * 4,
      1.05,
      goat(C.brown, C.sand, 0.35 + 0.35 * Math.max(0, pull), pulse(t, 3.3, 0.06)),
    ),
    tube([258, 246], [330, 226 - pull * 10], [386, 184 - pull * 16], [60, 54, 46], C.cream),
    pen("M296 222q10 8 10 22"),
    at(386, 184 - pull * 16, -40, 1.05, paw(C.brown, "open", C.cream)),
  ];
};

/** A frog and a map, neither of them any help. 620 × 560 */
export const lost: Drawing = (t) => {
  const shrug = Math.max(0, sway(t, 3.2)) ** 0.7;
  const up = shrug * 22;
  const look = sway(t, 6.4);
  return [
    ...leg([276, 372], [196, 508], 210, 1, [92, 84, 60], C.lime, 10, 1.04, shoe(C.tomato, C.white, C.pink)),
    ...leg(
      [356, 372],
      [430, 520 - shrug * 6],
      210,
      -1,
      [92, 84, 60],
      C.lime,
      -12 - shrug * 8,
      1.04,
      shoe(C.tomato, C.white, C.pink),
    ),
    path("M224 262C230 190 396 188 406 262C414 326 404 392 316 396C228 394 216 326 224 262Z", C.lilac),
    pen("M316 214V300M300 236h2M300 266h2"),
    path("M262 330h108v36q-54 22 -108 0Z", C.blue),
    tube([246, 250 - up * 0.4], [148, 322 - up], [112, 226 - up], [66, 60, 46], C.lilac),
    tube([384, 250 - up * 0.4], [490, 320 - up], [522, 226 - up], [66, 60, 46], C.lilac),
    pen("M150 282q10 14 30 14M452 296q16 0 28 -14"),
    // The map, the wrong way up.
    at(96, 176 - up, -14 + shrug * 5, 1, [
      path("M-78 -64L-30 -78L22 -60L74 -76L78 40L26 58L-26 40L-74 54Z", C.white),
      pen("M-30 -78L-26 40M22 -60L26 58"),
      pen("M-62 28C-40 -20 -6 40 12 -6S50 -30 62 -46", C.tomato, 5),
      pen("M-60 -36q14 -12 26 0M36 26q12 -8 24 2", C.mint, 5),
    ]),
    at(112, 224 - up, 196, [0.98, -0.98], paw(C.mint, "fist")),
    at(522, 226 - up, -76 + shrug * 10, 1.08, paw(C.mint, "open")),
    at(316, 196 - up * 0.55, look * 5, 1.12, frog(C.mint, C.lime, 0.12 + shrug * 0.3, look)),
  ];
};

/** Two geese clearing the way. 560 × 570 */
export const horns: Drawing = (t) => {
  const honk = pulse(t, 1.6, 0.35);
  const answer = pulse(t, 1.6, 0.35, 0.5);
  const horn = (big: number): Shape[] => [
    tube([0, 0], [46, 6], [92, 0], [16, 20, 30], C.tomato),
    path(
      `M84 -16C112 -24 126 -${44 + big * 10} 134 -${56 + big * 12}L134 ${56 + big * 12}C126 ${44 + big * 10} 112 24 84 16Z`,
      C.tomato,
    ),
    oval(134, 0, 15 + big * 3, 56 + big * 12, C.pink),
    oval(-20, 0, 26 - big * 7, 22 - big * 3, C.ink),
  ];
  const puff = (v: number): Shape[] =>
    v > 0.05
      ? [
          pen(
            `M${168 + v * 14} -30l${v * 26} -14M${174 + v * 14} 0h${v * 30}M${168 + v * 14} 30l${v * 26} 14`,
            C.ink,
            4,
          ),
        ]
      : [pen("M170 0h.1", "none", 4)];
  return [
    ...leg(
      [278, 286],
      [262, 398 + honk * 6],
      116,
      1,
      [44, 38, 32],
      C.blue,
      14,
      0.8,
      shoe(C.tomato, C.white, C.lime),
    ),
    ...leg(
      [318, 286],
      [366, 384 - honk * 8],
      124,
      -1,
      [44, 38, 32],
      C.blue,
      -14,
      0.8,
      shoe(C.tomato, C.white, C.lime),
    ),
    path("M236 176C240 116 350 110 372 176C392 246 356 306 296 306C240 304 232 240 236 176Z", C.white),
    path("M232 214C196 214 172 196 160 170C164 230 196 266 240 262Z", C.white),
    path("M240 190C280 212 340 206 374 180C388 240 360 310 298 312C242 308 234 244 240 190Z", C.blue),
    tube([310, 170], [342, 120], [318, 84 - answer * 8], [48, 42, 38], C.white),
    at(318, 86 - answer * 8, -14 - answer * 6, 1.08, goose(C.white, C.lime, 0.1, answer)),
    at(392, 70 - answer * 10, -20 - answer * 5, 0.92, horn(answer), puff(answer)),
    tube([346, 190], [404, 160], [400, 92 - answer * 8], [34, 30, 24], C.white),

    ...leg([112, 416], [84, 524 - answer * 8], 112, 1, [46, 40, 34], C.pink, 12, 0.82, shoe(C.lime, C.ink)),
    ...leg(
      [160, 416],
      [212, 516 + answer * 6],
      122,
      -1,
      [46, 40, 34],
      C.pink,
      -12,
      0.82,
      shoe(C.lime, C.ink),
    ),
    path("M62 318C64 256 190 250 212 318C228 372 206 436 138 438C70 436 58 380 62 318Z", C.sky),
    path("M60 350C30 346 12 324 6 300C2 354 26 396 70 398Z", C.sky),
    path("M64 334C104 356 172 352 214 322C230 380 204 440 138 440C72 438 58 386 64 334Z", C.pink),
    tube([146, 312], [180, 262], [158, 222 - honk * 8], [52, 46, 42], C.sky),
    at(158, 224 - honk * 8, 4 - honk * 6, 1.16, goose(C.sky, C.tomato, 0.1, honk)),
    at(240, 224 - honk * 10, 2 - honk * 5, 1.08, horn(honk), puff(honk)),
    tube([186, 330], [250, 306], [250, 244 - honk * 8], [38, 34, 28], C.sky),
  ];
};

/** A badger sees them across. 460 × 660 */
export const warden: Drawing = (t) => {
  const beat = sway(t, 1.6);
  const cross = sway(t, 1.6, 0.25);
  return [
    ...leg([200, 470], [180, 628], 166, 1, [82, 76, 66], C.ink, 4, 0.94, shoe(C.white, C.lime)),
    ...leg([276, 470], [306, 628], 166, -1, [82, 76, 66], C.ink, -6, 0.94, shoe(C.white, C.lime)),
    tube([176, 332], [82, 300 + beat * 10], [86, 176 + beat * 26], [70, 64, 52], C.blue),
    at(86, 178 + beat * 26, -92 + beat * 12, 1.1, paw(C.ink, "open", C.cream)),
    path("M146 332C150 262 326 260 334 334C344 414 336 494 240 500C146 498 138 410 146 332Z", C.blue),
    path("M206 288L240 392L278 286C258 276 226 276 206 288Z", C.cream),
    path("M228 312l12 -8 12 8 -6 14 8 46 -14 16 -14 -16 8 -46Z", C.tomato),
    path("M150 404C200 424 282 422 336 396L338 420C284 446 200 448 148 428Z", C.lime),
    path("M172 278L206 494L184 494C160 470 148 410 146 340C148 306 156 288 172 278Z", C.lime),
    path("M308 280L280 496L302 490C326 462 340 406 334 336C332 306 324 290 308 280Z", C.lime),
    at(
      238,
      282,
      cross * 5,
      1.18,
      badger(C.ink, C.white, 0.35 + 0.3 * Math.max(0, beat), pulse(t, 2.9, 0.06)),
    ),
    at(
      230,
      206,
      cross * 5,
      1.1,
      path("M-56 6C-50 -40 46 -48 58 -4Z", C.blue),
      box(-62, -4, 142, 15, 7, C.ink),
      oval(8, -18, 11, 11, C.lime),
    ),
    // The paddle.
    at(394, 158 - beat * 22, 12 + cross * 9, 1, [
      pen("M0 26V-34", C.brown, 13),
      oval(0, -86, 62, 62, C.white),
      oval(0, -86, 51, 51, C.tomato),
      path("M-28 -98H6V-114L36 -86L6 -58V-74H-28Z", C.white),
    ]),
    tube([304, 332], [402, 300 - beat * 8], [394, 186 - beat * 22], [70, 64, 52], C.blue),
    pen("M372 260q18 6 38 2"),
    at(394, 186 - beat * 22, -88, 1.06, paw(C.ink, "fist", C.cream)),
  ];
};

/** A bear with the end of a roll of bubble wrap. 460 × 560 */
export const popper: Drawing = (t) => {
  const left = pulse(t, 0.9, 0.35);
  const right = pulse(t, 0.9, 0.35, 0.5);
  const bubbles: Shape[] = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 6; col++) {
      const burst = (row === 1 && col === 1 && left > 0.2) || (row === 1 && col === 4 && right > 0.2);
      bubbles.push(
        oval(-90 + col * 36, -34 + row * 34, burst ? 9 : 14, burst ? 5 : 13, burst ? C.sky : C.white),
      );
    }
  return [
    ...leg([190, 384], [140, 504], 140, 1, [84, 78, 62], C.blue, -4, 0.98, shoe(C.lime, C.ink, C.tomato)),
    ...leg(
      [264, 384],
      [300 + right * 4, 506],
      140,
      -1,
      [84, 78, 62],
      C.blue,
      8 - right * 14,
      0.98,
      shoe(C.lime, C.ink, C.tomato),
    ),
    path("M136 250C140 180 312 176 318 254C326 326 314 404 226 408C140 406 130 326 136 250Z", C.tomato),
    pen("M150 212q76 40 158 0"),
    at(224, 192, 4 + (left - right) * 5, 1.1, bear(C.brown, C.sand, 0.35 + left * 0.35, right > 0.5 ? 1 : 0)),
    tube([156, 250], [74, 300], [122, 330 + left * 8], [62, 56, 46], C.tomato),
    tube([298, 250], [386, 300], [336, 330 + right * 8], [62, 56, 46], C.tomato),
    at(230, 326, -3 + (left - right) * 2, 1, [
      path("M-112 -52H112C120 -20 104 10 112 52C40 60 -40 46 -112 54C-104 20 -118 -16 -112 -52Z", C.sky),
      ...bubbles,
    ]),
    at(128, 334 + left * 8, 8 + left * 10, 1, paw(C.brown, "fist", C.sand)),
    at(332, 334 + right * 8, 172 - right * 10, [1, -1], paw(C.brown, "fist", C.sand)),
    ...[left, right].map((v, i) =>
      pen(
        `M${178 + i * 100} ${290 - v * 14}l${i ? 8 : -8} -${2 + v * 20}M${196 + i * 72} ${284 - v * 14}v-${2 + v * 24}`,
        v > 0.1 ? C.ink : "none",
        4,
      ),
    ),
  ];
};

/** A mole wraps the good cup. 520 × 600 */
export const packer: Drawing = (t) => {
  const wrap = sway(t, 2);
  const turn = sway(t, 2, 0.25);
  return [
    ...leg([330, 468], [316, 584], 122, 1, [80, 74, 60], C.ink, 0, 0.86, shoe(C.pink, C.white)),
    ...leg([398, 468], [424, 584], 122, -1, [80, 74, 60], C.ink, 0, 0.86, shoe(C.pink, C.white)),
    path("M270 312C274 244 440 240 456 318C474 400 470 486 366 490C262 488 262 392 270 312Z", C.white),
    path("M346 262L362 486H342C330 420 328 330 326 268Z", C.lilac),
    pen("M326 268q-8 110 12 220M392 380h36v34h-36"),
    at(352, 262, -4 + turn * 3, [-1.16, 1.16], mole(C.ink, C.pink, Math.max(0, wrap))),
    tube([306, 296], [214, 300], [128, 250 + turn * 8], [58, 52, 44], C.white),
    at(136, 250 + turn * 8, 170 + turn * 6, [0.95, -0.95], paw(C.ink, "fist", C.cream)),
    // The cup, and a good deal of paper.
    at(128, 326 + wrap * 5, turn * 7, 1.16, [
      pen("M52 -26C92 -34 92 22 48 16", C.blue, 13),
      path("M-60 -50H60C62 6 40 46 0 46C-40 46 -62 6 -60 -50Z", C.white),
      oval(0, -50, 60, 14, C.sky),
      pen("M-44 -18q14 -14 28 0t28 0t28 0", C.blue, 5),
      path("M-78 6C-50 -14 -30 24 0 8C34 -10 54 22 82 2C78 52 44 74 0 72C-44 74 -74 52 -78 6Z", C.lime),
      pen("M-52 30q22 14 40 -2M12 40q22 10 44 -10"),
    ]),
    tube([298, 324], [226, 440], [168, 384 + wrap * 6], [62, 56, 46], C.white),
    pen("M236 376q8 16 26 18"),
    at(176, 384 + wrap * 6, 192, [1, -1], paw(C.ink, "flat", C.cream)),
    // Something hot went in it earlier.
    pen(`M104 ${232 - turn * 4}q-14 -18 0 -36t0 -36M66 ${240 + turn * 4}q-14 -18 0 -36t0 -36`, C.tomato, 5),
  ];
};

/** A hare who has seen the van. There is no van. 620 × 700 */
export const runner: Drawing = (t) => {
  const run = sway(t, 0.95);
  const lag = sway(t, 0.95, -0.2);
  const up = Math.abs(run) * 12;
  return [
    // A suitcase, trailing.
    at(136, 330 - up + lag * 10, 18 + lag * 14, 1, [
      pen("M-26 -52q0 -26 26 -26t26 26", C.ink, 9),
      box(-84, -54, 168, 116, 16, C.blue),
      box(-58, -54, 14, 116, 2, C.lime),
      box(44, -54, 14, 116, 2, C.lime),
      at(0, 8, -10, 1, box(-26, -16, 52, 32, 4, C.white), pen("M-16 -4h32M-16 6h20", C.tomato, 4)),
    ]),
    tube([300, 268 - up], [206, 226 - up], [146, 250 - up + lag * 8], [62, 56, 46], C.lime),
    at(146, 254 - up + lag * 8, 96, 0.92, paw(C.blue, "fist", C.white)),
    ...leg(
      [286, 392 - up],
      [120 - run * 8, 452 + run * 10],
      230,
      1,
      [92, 78, 60],
      C.lilac,
      74 + run * 8,
      0.94,
      shoe(C.tomato, C.white, C.lime),
    ),
    path("M250 270C262 206 398 206 402 274C406 338 384 414 314 414C246 410 238 336 250 270Z", C.lime),
    path("M250 340C294 362 356 360 400 334C402 380 372 424 314 424C258 420 244 386 250 340Z", C.lilac),
    pen("M262 306q62 24 134 -2", C.white, 9),
    at(338, 222 - up, 12 + run * 3, 1.12, hare(C.blue, C.pink, lag, 0.7, 0)),
    tube([378, 272 - up], [462, 322 - up], [486, 232 - up - run * 14], [62, 56, 46], C.lime),
    at(486, 234 - up - run * 14, -84, 1.08, paw(C.blue, "fist", C.white)),
    // The near leg comes down on whoever is reading.
    tube([344, 384 - up], [476, 372 + run * 8], [444 + run * 6, 516 + run * 8], [108, 104, 78], C.lilac),
    pen("M452 372q28 18 30 54M424 476q22 10 48 4"),
    at(462 + run * 6, 558 + run * 8, 160 + run * 4, [1.04, -1.04], stomp(C.tomato, C.white, C.lime)),
  ];
};

/** A goose with the dinner service. */
export const plates: Drawing = (t) => {
  const lean = sway(t, 1.9, 0.25);
  const step = sway(t, 1.4);
  return [
    ...leg(
      [214, 470],
      [168 - step * 12, 640],
      190,
      1,
      [54, 40, 26],
      C.pink,
      14,
      0.9,
      shoe(C.blue, C.white, C.lime),
    ),
    ...leg(
      [256, 470],
      [330 + step * 14, 624 - step * 6],
      190,
      -1,
      [54, 40, 26],
      C.pink,
      -10 + step * 8,
      0.9,
      shoe(C.blue, C.white, C.lime),
    ),
    path("M164 400C166 340 296 334 306 402C314 458 286 506 230 506C176 504 158 456 164 400Z", C.pink),
    path("M168 420C130 420 104 400 92 372C92 430 124 472 180 470Z", C.pink),
    path("M168 444C210 462 268 458 304 436C306 480 280 512 232 512C186 510 170 484 168 444Z", C.ink),
    tube([252, 398], [296, 330], [262, 282 + step * 4], [48, 40, 36], C.pink),
    at(262, 284 + step * 4, -6 + step * 3, 1.1, goose(C.pink, C.sun, 0.4, pulse(t, 2.6, 0.06))),
    tube([194, 396], [100, 350], [126, 226 + lean * 5], [38, 34, 28], C.pink),
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => [
      oval(128 + lean * (i * 4), 208 - i * 19 + lean * 5, 62 - (i % 3) * 7, 14, i % 2 ? C.white : C.sky),
      oval(128 + lean * (i * 4), 204 - i * 19 + lean * 5, 40 - (i % 3) * 7, 7, i % 2 ? C.sky : C.white),
    ]),
    path(`M${102 + lean * 24} ${70 + lean * 5}h52c0 34 -10 44 -26 44s-26 -10 -26 -44Z`, C.tomato),
  ];
};

/** A bear, a unicycle and an upright piano. */
export const piano: Drawing = (t) => {
  const roll = sway(t, 1.9);
  const lean = sway(t, 1.9, 0.25);
  const spin = (t * 150) % 360;
  return [
    at(690, 0, lean * 2.4, 1, [
      at(0, 586, spin, 1, [
        oval(0, 0, 92, 92, C.ink),
        oval(0, 0, 72, 72, C.mint),
        pen("M-72 0H72M0 -72V72M-51 -51L51 51M-51 51L51 -51", C.ink, 5),
      ]),
      oval(0, 586, 16, 16, C.lime),
      pen("M0 586L0 446", C.tomato, 15),
      at(0, 586, spin, 1, pen("M0 0L38 0", C.tomato, 11), pen("M0 0L-38 0", C.tomato, 11)),
      ...leg(
        [-24, 412],
        [
          Math.cos(((spin + 180) * Math.PI) / 180) * 38 - 6,
          570 + Math.sin(((spin + 180) * Math.PI) / 180) * 38,
        ],
        230,
        -1,
        [84, 76, 56],
        C.blue,
        0,
        0.8,
        shoe(C.white, C.tomato),
      ),
      path("M-48 442C-20 430 30 430 56 444C30 462 -20 462 -48 442Z", C.ink),
      path("M-84 300C-80 232 82 228 92 302C102 372 82 440 4 442C-78 440 -92 370 -84 300Z", C.lime),
      pen("M-70 330q76 28 156 -4M-72 356q80 28 160 -4", C.white, 8),
      ...leg(
        [28, 412],
        [Math.cos((spin * Math.PI) / 180) * 38 + 6, 570 + Math.sin((spin * Math.PI) / 180) * 38],
        230,
        -1,
        [84, 76, 56],
        C.blue,
        0,
        0.8,
        shoe(C.white, C.tomato),
      ),
      at(6, 246, -lean * 4, 1.12, bear(C.tomato, C.sand, 0.7, pulse(t, 3.3, 0.07))),
      at(0, 98, -lean * 5, 1, [
        box(-150, -112, 300, 150, 10, C.ink),
        box(-164, -122, 328, 18, 6, C.ink),
        box(-160, 6, 320, 40, 8, C.ink),
        box(-138, 12, 276, 20, 3, C.white),
        ...Array.from({ length: 13 }, (_, i) =>
          box(-120 + i * 20 - (i % 7 === 2 || i % 7 === 6 ? 6 : 0), 12, 9, 12, 1, C.ink),
        ),
        pen("M-120 -84h110v66h-110ZM10 -84h110v66h-110Z", C.lilac, 4),
      ]),
      tube([-70, 306], [-168, 262], [-136, 150 - lean * 12], [60, 54, 44], C.lime),
      tube([78, 306], [176, 262], [140, 150 + lean * 12], [60, 54, 44], C.lime),
      at(-138, 152 - lean * 12, -86, 1, paw(C.tomato, "fist")),
      at(138, 152 + lean * 12, -94, [1, -1], paw(C.tomato, "fist")),
    ]),
    pen(`M560 ${440 + roll * 6}q-20 -14 -40 -4M556 ${474 + roll * 6}q-24 -8 -44 6`, C.ink, 4),
  ];
};

/** A tortoise with everything on, who has done this before. */
export const house: Drawing = (t) => {
  const lean = sway(t, 1.9, 0.25);
  const step = sway(t, 1.4);
  return [
    ...leg(
      [1150, 560],
      [1108 + step * 10, 634],
      100,
      1,
      [72, 66, 54],
      C.mint,
      6,
      0.86,
      shoe(C.tomato, C.white, C.lilac),
    ),
    path("M1040 548C1036 420 1130 330 1220 336C1312 344 1356 442 1346 548Z", C.brown),
    path(
      "M1024 540C1080 566 1300 566 1360 540C1364 584 1320 600 1190 600C1070 600 1022 582 1024 540Z",
      C.sand,
    ),
    pen(
      "M1110 546C1104 470 1130 402 1160 352M1230 556C1238 480 1230 400 1212 346M1300 546C1310 470 1290 400 1262 356M1054 470C1130 492 1260 492 1340 466",
      C.sun,
      6,
    ),
    // Chimney, door, washing: all of it still up.
    box(1140, 282, 40, 74, 4, C.tomato),
    box(1132, 272, 56, 16, 4, C.ink),
    ...[0, 1, 2].map((i) => {
      const rise = (t * 0.35 + i / 3) % 1;
      return oval(1162 + rise * 34 + lean * 5, 254 - rise * 90, 8 + rise * 18, 8 + rise * 16, C.white);
    }),
    path("M1190 600V508C1190 470 1254 470 1254 508V600Z", C.blue),
    oval(1242, 550, 5, 5, C.lime),
    ...leg(
      [1300, 560],
      [1326 - step * 12, 634],
      100,
      -1,
      [72, 66, 54],
      C.mint,
      -4,
      0.86,
      shoe(C.tomato, C.white, C.lilac),
    ),
    tube([1326, 520], [1384, 500], [1376, 440 + step * 4], [62, 52, 44], C.mint),
    at(1374, 446 + step * 4, 2 + step * 2, 1.16, tortoise(C.mint, 0.4 + 0.2 * step, pulse(t, 4, 0.05))),
    at(1374, 468 + step * 4, 0, 0.8, scarf(C.pink, t)),
  ];
};

/** The face in the button: it watches the pointer and is pleased to be pressed. 40 × 40 */
export const face = (x: number, y: number, glad: number): Shape[] => [
  g(`translate(${19 + x * 4} ${35 + y * 3}) scale(.32)`, ...bear(C.lilac, C.cream, glad, 0)),
];
