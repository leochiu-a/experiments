import { Vector2, Vector3 } from "three";

export const sharedUniforms = {
  uTime: {
    value: 0,
  },
  uRayO: {
    value: new Vector3(),
  },
  uRayD: {
    value: new Vector3(0, 0, -1),
  },
  uCursor: {
    value: new Vector2(),
  },
  uCursorVel: {
    value: 0,
  },
  uFocus: {
    value: 10,
  },
  uBokeh: {
    value: 1,
  },
  uPixelRatio: {
    value: 1,
  },
  uViewH: {
    value: 1e3,
  },
  uProjScale: {
    value: 1e3,
  },
  uKeyShade: {
    value: 0,
  },
};
export const SHARED_UNIFORMS_GLSL = `
uniform float uTime;
uniform vec3 uRayO;
uniform vec3 uRayD;
uniform vec2 uCursor;
uniform float uCursorVel;
uniform float uFocus;
uniform float uBokeh;
uniform float uPixelRatio;
uniform float uViewH;
uniform float uProjScale;
uniform float uKeyShade;
`;
