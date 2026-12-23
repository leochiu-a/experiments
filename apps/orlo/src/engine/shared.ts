import { Color, Vector2, Vector3 } from "three";

/** What every material of the story reads: the size of the window, the dark, and how the picture is graded. */
export const shared = {
  uView: { value: new Vector2(1, 1) },
  uTime: { value: 0 },
  uVoid: { value: new Color() },
  uLamp: { value: new Color() },
  /** Where the lamp is, in windows from the bottom left, and how far it reaches. */
  uLampAt: { value: new Vector3(0, 0, 0.8) },
  uDark: { value: 0 },
  uGrey: { value: 0 },
  uHeat: { value: 0 },
};

/** Colours are used as they are written, not converted for a renderer that works in linear light. */
export const paint = (hex: string) => new Color().setStyle(hex, "srgb-linear");
export const VOIDS = {
  warm: { base: paint("#1b1511"), lamp: paint("#63371b"), at: new Vector3(-0.02, -0.02, 0.62) },
  stage: { base: paint("#1b1511"), lamp: paint("#4a2a18"), at: new Vector3(0.5, 1.05, 0.5) },
  dirt: { base: paint("#120d09"), lamp: paint("#1c130d"), at: new Vector3(0.5, 0.5, 0.7) },
  black: { base: paint("#070605"), lamp: paint("#0c0a08"), at: new Vector3(0.5, 0.5, 0.7) },
};
