import list from "./register.json";
import tiles from "./tiles.json";

export type Thing = { id: string; title: string; by: string; when: number; note: string };
/** Sixty-four things that were lent on Pottle Row. All of it is invented. */
export const THINGS: Thing[] = list;
/** Width and height of each picture as a share of its square tile. */
export const SIZES = tiles as [number, number][];
