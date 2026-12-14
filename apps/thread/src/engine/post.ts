import {
  BufferGeometry,
  CanvasTexture,
  ClampToEdgeWrapping,
  Color,
  DepthTexture,
  Float32BufferAttribute,
  HalfFloatType,
  LinearFilter,
  Matrix4,
  Mesh,
  OrthographicCamera,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from "three";
import type {
  IUniform,
  Object3D,
  PerspectiveCamera,
  ShaderMaterialParameters,
  Texture,
  WebGLRenderer,
} from "three";
import { mulberry32 } from "./math";
import {
  AO_BLUR_FRAG,
  AO_FRAG,
  BLOOM_DOWN_FRAG,
  BLOOM_UP_FRAG,
  BOKEH_FRAG,
  BOX_BLUR_FRAG,
  COC_FRAG,
  COMPOSITE_FRAG,
  FULLSCREEN_VERT,
  LIQUID_FRAG,
  STREAK_FRAG,
  VAPOUR_FRAG,
} from "./post-shaders";

function createFullscreenTriangle(): BufferGeometry {
  let e = new BufferGeometry();
  return (
    e.setAttribute(`position`, new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)),
    e.setAttribute(`uv`, new Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)),
    e
  );
}
/** A light the vapour pass scatters: a PointLight, or anything shaped like one. */
export interface VapourLight {
  position: Vector3;
  color: Color;
  intensity: number;
  distance: number;
}
/** What PostProcessor.render reads each frame. */
export interface PostParams {
  // depth of field
  focus: number;
  aperture: number;
  farMax: number;
  nearMax: number;
  maxRadius: number;
  // bloom
  threshold: number;
  knee: number;
  bloom: number;
  bloomRadius: number;
  // anamorphic streak
  streak: number;
  streakThreshold: number;
  streakTint: Color;
  // composite
  dirt: number;
  lens: number;
  ca: number;
  fbm: number;
  speed: number;
  exposure: number;
  contrast: number;
  saturation: number;
  vignette: number;
  grain: number;
  flash: number;
  flashColor: Color;
  letterbox: number;
  lift: Vector3;
  gain: Vector3;
  tint: Vector3;
  cursorUv: Vector2;
  cursorAmt: number;
  time: number;
  dt: number;
  // volumetric vapour
  vapour: number;
  vapourScale: number;
  vapourRange: number;
  vapourAmb: Color;
  vapourLight: number;
  /** up to 7 lights; null before main hands them over */
  vapourLights: readonly (VapourLight | undefined)[] | null;
  // cursor liquid
  liquid: number;
  liquidSplat: number;
  liquidRadius: number;
  liquidDamp: number;
  liquidVisc: number;
  /** pointer in 0..1, y up */
  pointer: Vector2;
  pointerLive: boolean;
  breath: number;
  // ambient occlusion
  ao: number;
  aoRadius: number;
  aoIntensity: number;
  // egg aura
  aura: number;
  egg: Vector3;
  waveR: Vector4;
  waveA: Vector4;
}
export interface PostProcessorOptions {
  bloomLevels?: number;
  /** MSAA samples of the scene target */
  samples?: number;
  vapourScale?: number;
  vapourSteps?: number;
  liquidRes?: number;
  ao?: boolean;
  aoSamples?: number;
}
type Uniforms = Record<string, IUniform<unknown>>;
/** A full-screen pass material whose uniforms keep their declared types. */
type PassMaterial<U extends Uniforms> = ShaderMaterial & { uniforms: U };
interface LiquidState {
  acc: number;
  x: number;
  y: number;
  has: boolean;
  still: number;
  cur: WebGLRenderTarget;
  other: WebGLRenderTarget;
  live: boolean;
}
type U<T> = IUniform<T>;
type WorldUniforms = {
  uInvProj: U<Matrix4>;
  uCamWorld: U<Matrix4>;
  uCamPos: U<Vector3>;
};
type AuraUniforms = {
  uEgg: U<Vector3>;
  uWaveR: U<Vector4>;
  uWaveA: U<Vector4>;
  uAura: U<number>;
};
type AoShareUniforms = {
  tAO: U<Texture>;
  uAO: U<number>;
};
type AoUniforms = {
  tDepth: U<DepthTexture | null>;
  uInvProj: U<Matrix4>;
  uTexel: U<Vector2>;
  uPixel: U<Vector2>;
  uRadius: U<number>;
  uProjScale: U<number>;
  uIntensity: U<number>;
};
type AoBlurUniforms = {
  tSrc: U<Texture | null>;
  uDir: U<Vector2>;
};
type CocUniforms = AoShareUniforms & {
  tColor: U<Texture>;
  tDepth: U<DepthTexture | null>;
  uTexel: U<Vector2>;
  uNear: U<number>;
  uFar: U<number>;
  uFocus: U<number>;
  uAperture: U<number>;
  uFarMax: U<number>;
  uNearMax: U<number>;
};
type BokehUniforms = {
  tCoc: U<Texture>;
  uTexel: U<Vector2>;
  uMaxR: U<number>;
};
type BloomDownUniforms = {
  tSrc: U<Texture | null>;
  uTexel: U<Vector2>;
  uThreshold: U<number>;
  uKnee: U<number>;
  uPrefilter: U<number>;
};
type BloomUpUniforms = {
  tSrc: U<Texture | null>;
  uTexel: U<Vector2>;
  uRadius: U<number>;
  uWeight: U<number>;
};
type StreakUniforms = {
  tSrc: U<Texture | null>;
  uTexel: U<Vector2>;
  uStep: U<number>;
  uThresh: U<number>;
};
type VapourUniforms = WorldUniforms &
  AuraUniforms & {
    tDepth: U<DepthTexture | null>;
    uTime: U<number>;
    uAmt: U<number>;
    uScale: U<number>;
    uRange: U<number>;
    uAmb: U<Color>;
    uLPos: U<Vector3[]>;
    uLCol: U<Vector4[]>;
  };
type BoxBlurUniforms = {
  tSrc: U<Texture | null>;
  uTexel: U<Vector2>;
  uStep: U<number>;
};
type LiquidUniforms = {
  tPrev: U<Texture | null>;
  uTexel: U<Vector2>;
  uA: U<Vector2>;
  uB: U<Vector2>;
  uSplat: U<number>;
  uRadius: U<number>;
  uAspect: U<number>;
  uDamp: U<number>;
  uVisc: U<number>;
};
type CompositeUniforms = WorldUniforms &
  AuraUniforms &
  AoShareUniforms & {
    tSharp: U<Texture>;
    tDof: U<Texture>;
    tBloom: U<Texture>;
    tStreak: U<Texture>;
    tDirt: U<Texture>;
    uRes: U<Vector2>;
    uTime: U<number>;
    uLens: U<number>;
    uCA: U<number>;
    uFbm: U<number>;
    uSpeed: U<number>;
    uBloom: U<number>;
    uStreak: U<number>;
    uDirt: U<number>;
    uExposure: U<number>;
    uContrast: U<number>;
    uSaturation: U<number>;
    uVignette: U<number>;
    uGrain: U<number>;
    uFlashAmt: U<number>;
    uLetterbox: U<number>;
    uLift: U<Vector3>;
    uGain: U<Vector3>;
    uTint: U<Vector3>;
    uFlashColor: U<Color>;
    uStreakTint: U<Color>;
    uCursorUv: U<Vector2>;
    uCursorAmt: U<number>;
    tDepth: U<DepthTexture | null>;
    tVapour: U<Texture>;
    tLiquid: U<Texture>;
    uLiquidTexel: U<Vector2>;
    uVapour: U<number>;
    uLiquid: U<number>;
    uBreath: U<number>;
  };

function createPassMaterial<U extends Uniforms>(
  e: string,
  t: U,
  n: ShaderMaterialParameters = {},
): PassMaterial<U> {
  // the material is built from these very uniforms
  return new ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: e,
    uniforms: t,
    depthTest: false,
    depthWrite: false,
    ...n,
  }) as PassMaterial<U>;
}
function createLensDirtTexture(): CanvasTexture {
  let e = document.createElement(`canvas`);
  e.width = e.height = 512;
  let t = e.getContext(`2d`) as CanvasRenderingContext2D;
  t.fillStyle = `#000`;
  t.fillRect(0, 0, 512, 512);
  let n = mulberry32(42);
  for (let e = 0; e < 90; e++) {
    let e = n() * 512,
      r = n() * 512,
      i = 6 + n() * n() * 70,
      a = t.createRadialGradient(e, r, 0, e, r, i),
      o = 0.04 + n() * 0.14;
    a.addColorStop(0, `rgba(255,255,255,${o})`);
    a.addColorStop(0.7, `rgba(255,255,255,${o * 0.6})`);
    a.addColorStop(1, `rgba(255,255,255,0)`);
    t.fillStyle = a;
    t.beginPath();
    t.arc(e, r, i, 0, Math.PI * 2);
    t.fill();
  }
  t.globalAlpha = 0.5;
  for (let e = 0; e < 700; e++)
    ((t.fillStyle = `rgba(255,255,255,${0.2 + n() * 0.6})`),
      t.beginPath(),
      t.arc(n() * 512, n() * 512, 0.4 + n() * 1.6, 0, Math.PI * 2),
      t.fill());
  t.globalAlpha = 0.08;
  t.strokeStyle = `#fff`;
  for (let e = 0; e < 14; e++) {
    t.lineWidth = 4 + n() * 18;
    t.beginPath();
    let e = n() * 512,
      r = n() * 512;
    t.moveTo(e, r);
    t.bezierCurveTo(
      e + n() * 200 - 100,
      r + n() * 200 - 100,
      e + n() * 200 - 100,
      r + n() * 200 - 100,
      e + n() * 300 - 150,
      r + n() * 300 - 150,
    );
    t.stroke();
  }
  let r = new CanvasTexture(e);
  return ((r.colorSpace = ``), r);
}
export class PostProcessor {
  renderer: WebGLRenderer;
  aoOn: boolean;
  vapourScale: number;
  liquidRes: number;
  camera: OrthographicCamera;
  quad: Mesh<BufferGeometry, ShaderMaterial>;
  scene: Scene;
  rtScene: WebGLRenderTarget;
  rtCoc: WebGLRenderTarget;
  rtDof: WebGLRenderTarget;
  bloom: WebGLRenderTarget[];
  streakA: WebGLRenderTarget;
  streakB: WebGLRenderTarget;
  rtVapour: WebGLRenderTarget;
  rtVapourB: WebGLRenderTarget;
  liqA: WebGLRenderTarget;
  liqB: WebGLRenderTarget;
  rtAO: WebGLRenderTarget;
  rtAOB: WebGLRenderTarget;
  worldU: WorldUniforms;
  auraU: AuraUniforms;
  timeU: U<number>;
  aoMat: PassMaterial<AoUniforms>;
  aoBlurMat: PassMaterial<AoBlurUniforms>;
  aoU: AoShareUniforms;
  cocMat: PassMaterial<CocUniforms>;
  bokehMat: PassMaterial<BokehUniforms>;
  downMat: PassMaterial<BloomDownUniforms>;
  upMat: PassMaterial<BloomUpUniforms>;
  streakMat: PassMaterial<StreakUniforms>;
  vapourMat: PassMaterial<VapourUniforms>;
  blurMat: PassMaterial<BoxBlurUniforms>;
  liquidMat: PassMaterial<LiquidUniforms>;
  liq: LiquidState;
  compMat: PassMaterial<CompositeUniforms>;
  width: number;
  height: number;

  constructor(
    e: WebGLRenderer,
    {
      bloomLevels: t = 6,
      samples: n = 4,
      vapourScale: r = 0.5,
      vapourSteps: i = 6,
      liquidRes: a = 256,
      ao: o = true,
      aoSamples: c = 12,
    }: PostProcessorOptions = {},
  ) {
    this.renderer = e;
    this.aoOn = o;
    this.vapourScale = r;
    this.liquidRes = a;
    this.camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.scene = new Scene();
    let l = {
      type: HalfFloatType,
      format: RGBAFormat,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      wrapS: ClampToEdgeWrapping,
      wrapT: ClampToEdgeWrapping,
    };
    this.rtScene = new WebGLRenderTarget(4, 4, {
      ...l,
      depthBuffer: true,
      samples: n,
    });
    this.rtScene.depthTexture = new DepthTexture(4, 4);
    this.rtCoc = new WebGLRenderTarget(4, 4, l);
    this.rtDof = new WebGLRenderTarget(4, 4, l);
    this.bloom = Array.from(
      {
        length: t,
      },
      () => new WebGLRenderTarget(4, 4, l),
    );
    this.streakA = new WebGLRenderTarget(4, 4, l);
    this.streakB = new WebGLRenderTarget(4, 4, l);
    this.rtVapour = new WebGLRenderTarget(4, 4, l);
    this.rtVapourB = new WebGLRenderTarget(4, 4, l);
    this.liqA = new WebGLRenderTarget(4, 4, l);
    this.liqB = new WebGLRenderTarget(4, 4, l);
    this.rtAO = new WebGLRenderTarget(4, 4, l);
    this.rtAOB = new WebGLRenderTarget(4, 4, l);
    let u = {
        uInvProj: {
          value: new Matrix4(),
        },
        uCamWorld: {
          value: new Matrix4(),
        },
        uCamPos: {
          value: new Vector3(),
        },
      },
      d = {
        uEgg: {
          value: new Vector3(),
        },
        uWaveR: {
          value: new Vector4(),
        },
        uWaveA: {
          value: new Vector4(),
        },
        uAura: {
          value: 0,
        },
      };
    this.worldU = u;
    this.auraU = d;
    let f = {
      value: 0,
    };
    this.timeU = f;
    this.aoMat = createPassMaterial(
      AO_FRAG,
      {
        tDepth: {
          value: this.rtScene.depthTexture,
        },
        uInvProj: {
          value: new Matrix4(),
        },
        uTexel: {
          value: new Vector2(),
        },
        uPixel: {
          value: new Vector2(),
        },
        uRadius: {
          value: 0.8,
        },
        uProjScale: {
          value: 500,
        },
        uIntensity: {
          value: 1,
        },
      },
      {
        defines: {
          AO_N: c,
        },
      },
    );
    this.aoBlurMat = createPassMaterial(AO_BLUR_FRAG, {
      tSrc: {
        value: null,
      },
      uDir: {
        value: new Vector2(),
      },
    });
    let p = {
      tAO: {
        value: this.rtAO.texture,
      },
      uAO: {
        value: 0,
      },
    };
    this.aoU = p;
    this.cocMat = createPassMaterial(COC_FRAG, {
      ...p,
      tColor: {
        value: this.rtScene.texture,
      },
      tDepth: {
        value: this.rtScene.depthTexture,
      },
      uTexel: {
        value: new Vector2(),
      },
      uNear: {
        value: 0.1,
      },
      uFar: {
        value: 1e3,
      },
      uFocus: {
        value: 10,
      },
      uAperture: {
        value: 6,
      },
      uFarMax: {
        value: 6,
      },
      uNearMax: {
        value: 10,
      },
    });
    this.bokehMat = createPassMaterial(BOKEH_FRAG, {
      tCoc: {
        value: this.rtCoc.texture,
      },
      uTexel: {
        value: new Vector2(),
      },
      uMaxR: {
        value: 10,
      },
    });
    this.downMat = createPassMaterial(BLOOM_DOWN_FRAG, {
      tSrc: {
        value: null,
      },
      uTexel: {
        value: new Vector2(),
      },
      uThreshold: {
        value: 1,
      },
      uKnee: {
        value: 0.5,
      },
      uPrefilter: {
        value: 0,
      },
    });
    this.upMat = createPassMaterial(
      BLOOM_UP_FRAG,
      {
        tSrc: {
          value: null,
        },
        uTexel: {
          value: new Vector2(),
        },
        uRadius: {
          value: 1,
        },
        uWeight: {
          value: 1,
        },
      },
      {
        blending: 2,
        transparent: true,
      },
    );
    this.streakMat = createPassMaterial(STREAK_FRAG, {
      tSrc: {
        value: null,
      },
      uTexel: {
        value: new Vector2(),
      },
      uStep: {
        value: 1,
      },
      uThresh: {
        value: 0,
      },
    });
    this.vapourMat = createPassMaterial(
      VAPOUR_FRAG,
      {
        ...u,
        ...d,
        tDepth: {
          value: this.rtScene.depthTexture,
        },
        uTime: f,
        uAmt: {
          value: 0,
        },
        uScale: {
          value: 0.3,
        },
        uRange: {
          value: 30,
        },
        uAmb: {
          value: new Color(),
        },
        uLPos: {
          value: Array.from(
            {
              length: 7,
            },
            () => new Vector3(),
          ),
        },
        uLCol: {
          value: Array.from(
            {
              length: 7,
            },
            () => new Vector4(),
          ),
        },
      },
      {
        defines: {
          STEPS: i,
        },
      },
    );
    this.blurMat = createPassMaterial(BOX_BLUR_FRAG, {
      tSrc: {
        value: null,
      },
      uTexel: {
        value: new Vector2(),
      },
      uStep: {
        value: 1,
      },
    });
    this.liquidMat = createPassMaterial(LIQUID_FRAG, {
      tPrev: {
        value: null,
      },
      uTexel: {
        value: new Vector2(),
      },
      uA: {
        value: new Vector2(),
      },
      uB: {
        value: new Vector2(),
      },
      uSplat: {
        value: 0,
      },
      uRadius: {
        value: 0.02,
      },
      uAspect: {
        value: 1,
      },
      uDamp: {
        value: 0.985,
      },
      uVisc: {
        value: 0.1,
      },
    });
    this.liq = {
      acc: 0,
      x: 0.5,
      y: 0.5,
      has: false,
      still: 1e3,
      cur: this.liqA,
      other: this.liqB,
      live: false,
    };
    this.compMat = createPassMaterial(COMPOSITE_FRAG, {
      tSharp: {
        value: this.rtScene.texture,
      },
      tDof: {
        value: this.rtDof.texture,
      },
      tBloom: {
        value: this.bloom[0].texture,
      },
      tStreak: {
        value: this.streakB.texture,
      },
      tDirt: {
        value: createLensDirtTexture(),
      },
      uRes: {
        value: new Vector2(1, 1),
      },
      uTime: {
        value: 0,
      },
      uLens: {
        value: 0.05,
      },
      uCA: {
        value: 0.003,
      },
      uFbm: {
        value: 0.001,
      },
      uSpeed: {
        value: 0,
      },
      uBloom: {
        value: 0.8,
      },
      uStreak: {
        value: 0.3,
      },
      uDirt: {
        value: 0.5,
      },
      uExposure: {
        value: 1,
      },
      uContrast: {
        value: 1,
      },
      uSaturation: {
        value: 1,
      },
      uVignette: {
        value: 0.5,
      },
      uGrain: {
        value: 0.06,
      },
      uFlashAmt: {
        value: 0,
      },
      uLetterbox: {
        value: 0,
      },
      uLift: {
        value: new Vector3(0, 0, 0),
      },
      uGain: {
        value: new Vector3(1, 1, 1),
      },
      uTint: {
        value: new Vector3(1, 1, 1),
      },
      uFlashColor: {
        value: new Color(1, 1, 1),
      },
      uStreakTint: {
        value: new Color(1, 0.3, 0.2),
      },
      uCursorUv: {
        value: new Vector2(0.5, 0.5),
      },
      uCursorAmt: {
        value: 0,
      },
      ...u,
      ...d,
      tDepth: {
        value: this.rtScene.depthTexture,
      },
      tVapour: {
        value: this.rtVapour.texture,
      },
      tLiquid: {
        value: this.liqA.texture,
      },
      uLiquidTexel: {
        value: new Vector2(),
      },
      uVapour: {
        value: 0,
      },
      uLiquid: {
        value: 0,
      },
      uBreath: {
        value: 0,
      },
      ...p,
    });
    this.compMat.uniforms.uTime = f;
    // every pass sets its own material on the quad before drawing
    this.quad = new Mesh(createFullscreenTriangle(), this.compMat);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    this.width = 4;
    this.height = 4;
  }
  setSize(e: number, t: number): void {
    this.width = e;
    this.height = t;
    this.rtScene.setSize(e, t);
    let n = Math.max(1, Math.ceil(e / 2)),
      r = Math.max(1, Math.ceil(t / 2));
    this.rtAO.setSize(n, r);
    this.rtAOB.setSize(n, r);
    this.aoMat.uniforms.uTexel.value.set(1 / n, 1 / r);
    this.aoMat.uniforms.uPixel.value.set(1 / e, 1 / t);
    this.rtCoc.setSize(n, r);
    this.rtDof.setSize(n, r);
    let i = n,
      a = r;
    for (let e of this.bloom)
      ((i = Math.max(1, Math.ceil(i / 2))), (a = Math.max(1, Math.ceil(a / 2))), e.setSize(i, a));
    let o = this.bloom[1] || this.bloom[0];
    this.streakA.setSize(o.width, o.height);
    this.streakB.setSize(o.width, o.height);
    let s = Math.max(1, Math.round(e * this.vapourScale)),
      c = Math.max(1, Math.round(t * this.vapourScale));
    this.rtVapour.setSize(s, c);
    this.rtVapourB.setSize(s, c);
    this.blurMat.uniforms.uTexel.value.set(1 / s, 1 / c);
    let l = e / t,
      u = this.liquidRes,
      d = Math.max(8, Math.round(l >= 1 ? u : u * l)),
      f = Math.max(8, Math.round(l >= 1 ? u / l : u));
    (d !== this.liqA.width || f !== this.liqA.height) &&
      (this.liqA.setSize(d, f),
      this.liqB.setSize(d, f),
      (this.liq.live = false),
      (this.liq.still = 1e3),
      this.clearLiquid());
    this.liquidMat.uniforms.uTexel.value.set(1 / d, 1 / f);
    this.liquidMat.uniforms.uAspect.value = l;
    this.compMat.uniforms.uLiquidTexel.value.set(1 / d, 1 / f);
    this.compMat.uniforms.uRes.value.set(e, t);
  }
  compile(): Promise<Object3D[]> {
    let e = this.renderer,
      t: Promise<Object3D>[] = [],
      n: [ShaderMaterial, WebGLRenderTarget | null][] = [
        [this.cocMat, this.rtCoc],
        [this.bokehMat, this.rtDof],
        [this.downMat, this.bloom[0]],
        [this.streakMat, this.streakA],
        [this.upMat, this.bloom[0]],
        [this.vapourMat, this.rtVapour],
        [this.blurMat, this.rtVapourB],
        [this.liquidMat, this.liqA],
        [this.aoMat, this.rtAO],
        [this.aoBlurMat, this.rtAOB],
        [this.compMat, null],
      ];
    for (let [r, i] of n)
      ((this.quad.material = r),
        e.setRenderTarget(i),
        t.push(e.compileAsync(this.quad, this.camera, this.scene)));
    return (e.setRenderTarget(null), Promise.all(t));
  }
  clearLiquid(): void {
    let e = this.renderer,
      t = e.getRenderTarget();
    e.setClearColor(0, 0);
    for (let t of [this.liqA, this.liqB]) (e.setRenderTarget(t), e.clear(true, false, false));
    e.setRenderTarget(t);
  }
  stepLiquid(e: PostParams): boolean {
    let t = this.liq,
      n = this.liquidMat.uniforms,
      r = n.uAspect.value,
      i = e.pointer.x,
      a = e.pointer.y,
      o = t.x,
      s = t.y,
      c = Math.hypot((i - o) * r, a - s);
    (!t.has || c > 0.35 || !e.pointerLive) && ((o = i), (s = a), (t.has = e.pointerLive));
    let l = Math.hypot((i - o) * r, a - s) > 1e-4;
    if (((t.still = l ? 0 : t.still + e.dt), t.still > 6))
      return ((t.live &&= (this.clearLiquid(), false)), (t.x = i), (t.y = a), (t.acc = 0), false);
    t.live = true;
    t.acc = Math.min(t.acc + e.dt, 4 / 60);
    let u = Math.floor(t.acc * 60 + 1e-6);
    t.acc -= u / 60;
    n.uDamp.value = e.liquidDamp;
    n.uVisc.value = e.liquidVisc;
    n.uRadius.value = e.liquidRadius;
    for (let c = 0; c < u; c++) {
      let d = c / u,
        f = (c + 1) / u;
      n.uA.value.set(o + (i - o) * d, s + (a - s) * d);
      n.uB.value.set(o + (i - o) * f, s + (a - s) * f);
      let p = Math.hypot((i - o) * r, a - s) / u;
      n.uSplat.value = l ? e.liquidSplat * Math.min(1, p * 30) : 0;
      n.tPrev.value = t.cur.texture;
      this.pass(this.liquidMat, t.other);
      let m = t.cur;
      t.cur = t.other;
      t.other = m;
    }
    return ((t.x = i), (t.y = a), true);
  }
  pass(e: ShaderMaterial, t: WebGLRenderTarget | null): void {
    this.quad.material = e;
    this.renderer.setRenderTarget(t);
    this.renderer.render(this.scene, this.camera);
  }
  render(e: Object3D, t: PerspectiveCamera, n: PostParams): void {
    let r = this.renderer;
    r.autoClear = false;
    r.setRenderTarget(this.rtScene);
    r.setClearColor(0, 1);
    r.clear(true, true, false);
    r.render(e, t);
    let i = this.worldU,
      a = this.auraU;
    i.uInvProj.value.copy(t.projectionMatrixInverse);
    i.uCamWorld.value.copy(t.matrixWorld);
    i.uCamPos.value.setFromMatrixPosition(t.matrixWorld);
    a.uEgg.value.copy(n.egg);
    a.uWaveR.value.copy(n.waveR);
    a.uWaveA.value.copy(n.waveA);
    a.uAura.value = n.aura;
    this.timeU.value = n.time;
    let o = n.vapour > 0.001;
    if (o) {
      let e = this.vapourMat.uniforms;
      e.uAmt.value = n.vapour;
      e.uScale.value = n.vapourScale;
      e.uRange.value = n.vapourRange;
      e.uAmb.value.copy(n.vapourAmb);
      for (let t = 0; t < 7; t++) {
        let r = n.vapourLights?.[t],
          i = e.uLPos.value[t],
          a = e.uLCol.value[t];
        if (!r || r.intensity <= 0) {
          a.set(0, 0, 0, 0);
          continue;
        }
        i.copy(r.position);
        let o = r.intensity * n.vapourLight;
        a.set(
          r.color.r * o,
          r.color.g * o,
          r.color.b * o,
          r.distance > 0 ? 1 / (r.distance * r.distance) : 0,
        );
      }
      this.pass(this.vapourMat, this.rtVapour);
      let t = this.blurMat.uniforms;
      t.tSrc.value = this.rtVapour.texture;
      t.uStep.value = 0.75;
      this.pass(this.blurMat, this.rtVapourB);
      t.tSrc.value = this.rtVapourB.texture;
      t.uStep.value = 1.6;
      this.pass(this.blurMat, this.rtVapour);
    }
    let s = n.liquid > 0 && this.stepLiquid(n),
      c = this.aoOn && n.ao > 0.001;
    if (((this.aoU.uAO.value = c ? n.ao : 0), c)) {
      let e = this.aoMat.uniforms;
      e.uInvProj.value.copy(t.projectionMatrixInverse);
      e.uProjScale.value = this.height * t.projectionMatrix.elements[5] * 0.5;
      e.uRadius.value = n.aoRadius;
      e.uIntensity.value = n.aoIntensity;
      this.pass(this.aoMat, this.rtAO);
      let r = this.aoBlurMat.uniforms;
      r.tSrc.value = this.rtAO.texture;
      r.uDir.value.set(1 / this.rtAO.width, 0);
      this.pass(this.aoBlurMat, this.rtAOB);
      r.tSrc.value = this.rtAOB.texture;
      r.uDir.value.set(0, 1 / this.rtAO.height);
      this.pass(this.aoBlurMat, this.rtAO);
    }
    let l = this.cocMat.uniforms;
    l.uTexel.value.set(1 / this.width, 1 / this.height);
    l.uNear.value = t.near;
    l.uFar.value = t.far;
    l.uFocus.value = n.focus;
    l.uAperture.value = n.aperture;
    l.uFarMax.value = n.farMax;
    l.uNearMax.value = n.nearMax;
    this.pass(this.cocMat, this.rtCoc);
    let u = this.bokehMat.uniforms;
    u.uTexel.value.set(1 / this.rtCoc.width, 1 / this.rtCoc.height);
    u.uMaxR.value = n.maxRadius;
    this.pass(this.bokehMat, this.rtDof);
    let d = this.downMat.uniforms,
      f = this.rtDof;
    for (let e = 0; e < this.bloom.length; e++)
      ((d.tSrc.value = f.texture),
        d.uTexel.value.set(1 / f.width, 1 / f.height),
        (d.uPrefilter.value = +(e === 0)),
        (d.uThreshold.value = n.threshold),
        (d.uKnee.value = n.knee),
        this.pass(this.downMat, this.bloom[e]),
        (f = this.bloom[e]));
    let p = this.streakMat.uniforms;
    if (n.streak > 0.001) {
      let e = this.bloom[1] || this.bloom[0];
      p.uTexel.value.set(1 / e.width, 1 / e.height);
      p.tSrc.value = e.texture;
      p.uStep.value = 1;
      p.uThresh.value = n.streakThreshold;
      this.pass(this.streakMat, this.streakA);
      p.tSrc.value = this.streakA.texture;
      p.uStep.value = 4;
      p.uThresh.value = 0;
      this.pass(this.streakMat, this.streakB);
      p.tSrc.value = this.streakB.texture;
      p.uStep.value = 14;
      this.pass(this.streakMat, this.streakA);
      p.tSrc.value = this.streakA.texture;
      p.uStep.value = 40;
      this.pass(this.streakMat, this.streakB);
    } else (r.setRenderTarget(this.streakB), r.clear(true, false, false));
    let m = this.upMat.uniforms;
    for (let e = this.bloom.length - 2; e >= 0; e--) {
      let t = this.bloom[e + 1];
      m.tSrc.value = t.texture;
      m.uTexel.value.set(1 / t.width, 1 / t.height);
      m.uRadius.value = n.bloomRadius;
      m.uWeight.value = 1;
      this.pass(this.upMat, this.bloom[e]);
    }
    let h = this.compMat.uniforms;
    h.uTime.value = n.time;
    h.uLens.value = n.lens;
    h.uCA.value = n.ca;
    h.uFbm.value = n.fbm;
    h.uSpeed.value = n.speed;
    h.uBloom.value = n.bloom / this.bloom.length;
    h.uStreak.value = n.streak;
    h.uStreakTint.value.copy(n.streakTint);
    h.uDirt.value = n.dirt / this.bloom.length;
    h.uExposure.value = n.exposure / 0.6;
    h.uContrast.value = n.contrast;
    h.uSaturation.value = n.saturation;
    h.uVignette.value = n.vignette;
    h.uGrain.value = n.grain;
    h.uFlashAmt.value = n.flash;
    h.uFlashColor.value.copy(n.flashColor);
    h.uLetterbox.value = n.letterbox;
    h.uLift.value.copy(n.lift);
    h.uGain.value.copy(n.gain);
    h.uTint.value.copy(n.tint);
    h.uCursorUv.value.copy(n.cursorUv);
    h.uCursorAmt.value = n.cursorAmt;
    h.uVapour.value = +!!o;
    h.uLiquid.value = s ? n.liquid : 0;
    h.tLiquid.value = this.liq.cur.texture;
    h.uBreath.value = n.breath;
    this.pass(this.compMat, null);
  }
}
