import { href } from "./base-path";
import type { PictureName } from "./pictures";

/** The large file, or the one for a phone. */
export const picture = (name: PictureName, small = false) =>
  href(`/media/${name}${small ? "-small" : ""}.webp`);
export const filmFrame = (i: number) => href(`/film/${String(i).padStart(2, "0")}.webp`);
