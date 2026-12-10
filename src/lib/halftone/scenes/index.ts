import type { Painter } from "../kit";
import { cut, leading, markup, web } from "./desks";
import { front } from "./front";
import { bell, candle, clock, correct, glass, leads, links, paste, tag } from "./loops";
import { spiked } from "./spiked";

/** Every picture the paper prints, by the name in `data-halftone`. */
export const scenes = {
  front,
  web,
  markup,
  leading,
  cut,
  clock,
  correct,
  candle,
  glass,
  bell,
  links,
  tag,
  leads,
  paste,
  spiked,
} satisfies Record<string, Painter>;

export type SceneName = keyof typeof scenes;

export const isScene = (name: string | undefined): name is SceneName =>
  name !== undefined && Object.hasOwn(scenes, name);
