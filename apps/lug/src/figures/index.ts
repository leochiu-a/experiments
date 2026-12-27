import { climber, crew, horns, house, lost, packer, piano, plates, popper, runner, warden } from "./crew.ts";
import type { Drawing } from "./kit.ts";
import { evening, parlour } from "./rooms.ts";

/** Every figure with its viewBox. */
export const FIGURES = {
  crew: { size: [0, -80, 800, 640], draw: crew },
  climber: { size: [0, 0, 500, 680], draw: climber },
  lost: { size: [0, 60, 620, 520], draw: lost },
  horns: { size: [0, 0, 560, 560], draw: horns },
  warden: { size: [20, 0, 460, 690], draw: warden },
  popper: { size: [20, 60, 420, 500], draw: popper },
  packer: { size: [20, 120, 480, 520], draw: packer },
  runner: { size: [0, 0, 620, 720], draw: runner },
  plates: { size: [40, 50, 370, 620], draw: plates },
  piano: { size: [500, -50, 380, 730], draw: piano },
  house: { size: [1010, 140, 450, 520], draw: house },
  parlour: { size: [0, 0, 1440, 900], draw: parlour },
  evening: { size: [0, 0, 1440, 900], draw: evening },
} satisfies Record<string, { size: [number, number, number, number]; draw: Drawing }>;

export type FigureName = keyof typeof FIGURES;
