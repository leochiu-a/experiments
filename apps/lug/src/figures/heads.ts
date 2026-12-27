import { at, C, eye, laugh, oval, path, pen, type Shape, smile, sway, tube } from "./kit.ts";

// Heads look to the right, their neck at the origin.

export const bear = (fur: string, muzzle: string, open = 0.5, shut = 0): Shape[] => [
  oval(-34, -84, 17, 17, fur),
  oval(-34, -84, 8, 8, muzzle),
  oval(26, -92, 17, 17, fur),
  oval(26, -92, 8, 8, muzzle),
  path("M-52 -44C-54 -86 -20 -96 6 -94C42 -92 56 -66 54 -42C52 -8 30 8 0 8C-30 8 -50 -10 -52 -44Z", fur),
  oval(26, -30, 32, 25, muzzle),
  oval(38, -50, 13, 9, C.ink, 8),
  ...laugh(28, -32, 17, open),
  eye(4, -60, 5, shut),
  eye(44, -66, 4.6, shut),
  pen("M-6 -74q8 -7 16 -3M36 -78q7 -4 13 0"),
];

export const hare = (fur: string, inner: string, lag: number, open = 0.4, shut = 0): Shape[] => [
  tube([-14, -78], [-38 - lag * 6, -126], [-74 - lag * 16, -146 + lag * 14], [26, 34, 16], fur),
  tube([-16, -84], [-37 - lag * 6, -122], [-64 - lag * 14, -138 + lag * 12], [8, 14, 6], inner),
  tube([8, -82], [2 - lag * 8, -134], [-20 - lag * 20, -170 + lag * 10], [26, 34, 16], fur),
  tube([6, -88], [1 - lag * 7, -132], [-16 - lag * 18, -160 + lag * 9], [8, 14, 6], inner),
  path("M-38 -42C-42 -78 -14 -92 8 -88C40 -84 58 -58 54 -34C50 -4 24 8 -2 6C-24 4 -36 -14 -38 -42Z", fur),
  oval(34, -26, 22, 17, C.cream),
  path("M46 -44q14 -2 12 8q-8 8 -14 0Z", C.tomato),
  ...laugh(34, -26, 12, open),
  eye(14, -52, 5, shut),
  oval(-2, -30, 9, 6, inner),
  pen("M8 -66q8 -5 14 0"),
];

export const goose = (body: string, beak: string, open: number, shut = 0): Shape[] => [
  path("M-30 -22C-32 -48 -10 -58 10 -54C30 -50 36 -32 32 -16C28 2 6 8 -10 4C-24 0 -30 -8 -30 -22Z", body),
  at(24, -26, -open * 16, 1, path("M0 -14C26 -14 52 -6 62 4C40 8 18 8 0 6Z", beak), pen("M20 -5l6 1")),
  at(22, -18, open * 26, 1, path("M0 -4C20 0 38 6 48 14C28 18 10 14 0 10Z", C.brown)),
  eye(10, -34, 4.6, shut),
];

export const frog = (skin: string, belly: string, open: number, look: number): Shape[] => [
  oval(-34, -66, 21, 21, skin),
  oval(30, -68, 21, 21, skin),
  path("M-66 -30C-68 -66 -30 -72 0 -70C34 -72 68 -62 66 -28C64 4 34 14 0 14C-34 14 -64 4 -66 -30Z", skin),
  oval(-34, -68, 14, 14, C.white),
  oval(30, -70, 14, 14, C.white),
  eye(-34 + look * 5, -67, 6),
  eye(30 + look * 5, -69, 6),
  path("M-62 -20C-40 0 40 0 62 -18C58 6 32 14 0 14C-32 14 -58 6 -62 -20Z", belly),
  ...laugh(0, -18, 34, open),
  pen("M-8 -40l3 4M10 -40l-3 4"),
];

export const badger = (dark: string, light: string, open = 0.2, shut = 0): Shape[] => [
  oval(-30, -72, 13, 13, dark),
  oval(18, -78, 13, 13, dark),
  path("M-44 -38C-46 -74 -16 -82 6 -80C38 -78 74 -44 78 -28C78 -14 40 6 4 6C-26 6 -42 -8 -44 -38Z", light),
  path(
    "M-36 -66C-22 -80 -6 -80 -2 -79C10 -62 28 -44 58 -34C40 -26 6 -30 -12 -40C-26 -48 -34 -58 -36 -66Z",
    dark,
  ),
  path("M20 -78C40 -70 58 -56 68 -42C50 -46 30 -58 20 -78Z", dark),
  oval(76, -28, 10, 8, C.ink),
  eye(8, -48, 4.6, shut),
  oval(9.5, -50, 1.5, 1.5, C.white),
  ...(open > 0.05 ? laugh(44, -20, 13, open) : [smile(44, -18, 10)]),
];

export const mole = (fur: string, nose: string, sniff: number): Shape[] => [
  path(
    "M-44 -34C-46 -72 -14 -82 8 -78C40 -72 56 -52 86 -38C92 -32 90 -24 82 -22C54 -8 36 8 0 8C-28 8 -42 -8 -44 -34Z",
    fur,
  ),
  oval(88 + sniff * 3, -32 - sniff * 2, 13, 11, nose),
  pen("M60 -24l22 10M58 -20l16 14", C.ink, 2),
  oval(16, -46, 17, 17, C.white),
  oval(48, -44, 14, 15, C.white),
  pen("M33 -46q3 -4 2 0M-1 -48L-34 -54", C.ink, 3),
  pen("M16 -63a17 17 0 1 0 .1 0M48 -59a14 15 0 1 0 .1 0", C.ink, 3),
  eye(19, -45, 4),
  eye(50, -43, 4),
  smile(46, -12, 9),
];

export const goat = (coat: string, horn: string, open: number, shut = 0): Shape[] => [
  pen("M-6 -78C-10 -112 -40 -118 -54 -100", horn, 15),
  pen("M16 -82C14 -118 -14 -130 -32 -118", horn, 15),
  tube([-22, -52], [-50, -48], [-70, -34], [16, 20, 8], coat),
  path(
    "M-30 -40C-32 -72 -8 -86 14 -84C34 -82 42 -62 56 -44C70 -28 68 -8 50 -4C34 0 18 6 0 6C-20 6 -28 -14 -30 -40Z",
    coat,
  ),
  path("M20 -4C24 18 30 28 40 40C44 22 46 10 44 -6Z", C.cream),
  oval(50, -24, 18, 16, C.cream),
  pen("M58 -34l6 3"),
  ...laugh(44, -20, 12, open),
  eye(16, -56, 5, shut),
];

export const cat = (coat: string, breath: number): Shape[] => [
  path("M-30 -30L-34 -66L-10 -50Q4 -54 18 -50L40 -66L40 -28C40 -4 24 6 4 6C-18 6 -30 -6 -30 -30Z", coat),
  pen("M-18 -26q6 6 12 0M14 -26q6 6 12 0", C.cream, 2.6),
  path("M2 -16h8l-4 5Z", C.pink),
  pen(`M6 -11q-6 ${6 + breath * 2} -12 1M6 -11q6 ${6 + breath * 2} 12 1`, C.cream, 2),
];

export const tortoise = (skin: string, open: number, shut = 0): Shape[] => [
  path("M-28 -24C-30 -52 -6 -62 14 -58C40 -54 50 -34 46 -18C42 0 20 8 -4 6C-20 4 -28 -8 -28 -24Z", skin),
  eye(18, -36, 5, shut),
  ...laugh(26, -18, 13, open),
  pen("M8 -50q9 -6 18 0M-16 -20l-6 4M-14 -10l-6 4"),
];

export const scarf = (color: string, t: number): Shape[] => [
  tube([-26, 4], [0, 14], [26, 2], [18, 22, 18], color),
  tube([-22, 8], [-48, 14 + sway(t, 1.1) * 6], [-78, 8 + sway(t, 1.1, 0.25) * 12], [16, 20, 26], color),
];
