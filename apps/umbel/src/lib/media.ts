import { href } from "./base-path";

/** A piece alone, with its shadow (public/pieces), large or for a card. */
export const pieceImage = (slug: string, large = false) =>
  href(`/pieces/${slug}${large ? "-large" : ""}.webp`);
export const model = (slug: string) => href(`/models/${slug}.glb`);
/** A photograph (public/photos), whole or for a phone. */
export const photo = (name: string, small = false) => href(`/photos/${name}${small ? "-small" : ""}.webp`);
export const TUNNEL = Array.from({ length: 10 }, (_, i) => href(`/tunnel/${i}.webp`));
