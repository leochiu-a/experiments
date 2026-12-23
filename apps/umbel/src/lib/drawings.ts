type View = { w: number; h: number; d: string };
export type Drawing = { front: View; side: View; top: View };

// One file per piece, so a page carries only its own (scripts/blender/drawings.py makes them).
const files = import.meta.glob<{ default: Drawing }>("./drawings/*.json");
export const drawingOf = async (slug: string) => (await files[`./drawings/${slug}.json`]()).default;
