// Quality tiers: phones and `?q=low` get the light one, `?q=high` the heavy one, everyone else medium.
export interface Quality {
  name: "low" | "med" | "high";
  maxDpr: number;
  msaa: number;
  dust: number;
  debris: number;
  grass: number;
  debrisK: number;
  shadow: number;
  dofR: number;
  vapourScale: number;
  vapourSteps: number;
  liquidRes: number;
  ao: boolean;
  aoN: number;
}

export function pickQuality(params: URLSearchParams): Quality {
  let e = matchMedia(`(pointer: coarse)`).matches,
    t = Math.min(innerWidth, innerHeight) < 700,
    n = params.get(`q`);
  return n === `low` || (e && t)
    ? {
        name: `low`,
        maxDpr: 1,
        msaa: 0,
        dust: 3500,
        debris: 3600,
        grass: 0.45,
        debrisK: 0.45,
        shadow: 1024,
        dofR: 7,
        vapourScale: 0.34,
        vapourSteps: 4,
        liquidRes: 160,
        ao: false,
        aoN: 8,
      }
    : n === `high`
      ? {
          name: `high`,
          maxDpr: 2,
          msaa: 4,
          dust: 12e3,
          debris: 18e3,
          grass: 1.3,
          debrisK: 1.2,
          shadow: 2048,
          dofR: 11,
          vapourScale: 0.5,
          vapourSteps: 7,
          liquidRes: 256,
          ao: true,
          aoN: 16,
        }
      : {
          name: `med`,
          maxDpr: 1.5,
          msaa: 4,
          dust: 9e3,
          debris: 12e3,
          grass: 1,
          debrisK: 1,
          shadow: 2048,
          dofR: 10,
          vapourScale: 0.5,
          vapourSteps: 6,
          liquidRes: 256,
          ao: true,
          aoN: 12,
        };
}
