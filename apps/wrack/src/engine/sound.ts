// The sea, out of noise. Nothing is made before the reader presses the button.
//
// The two waves are the ones of WAVES in glsl.ts: same periods, same shape, so each one is heard as it runs up. While
// the window is full the reader's ears are under water: only the low end is left. As the line goes out it gets quieter.
import type { Stroke } from "./sea";

type Moment = {
  time: number;
  /** How far the surface is over the top of the window, and how far the edge is below it, in windows. */
  over: number;
  near: number;
  writing: Stroke[];
};

const clamp = (t: number) => Math.min(1, Math.max(0, t));
/** How strongly a wave hisses at a share of its period: rises with the run up, then drains away. */
const wash = (at: number) => {
  const f = at - Math.floor(at);
  return f < 0.3 ? Math.sin((f / 0.3) * Math.PI * 0.5) ** 2 : ((1 - f) / 0.7) ** 2.2;
};

export function startSound(button: HTMLButtonElement, signal: AbortSignal) {
  let on = false;
  let kit: ReturnType<typeof build> | null = null;

  button.addEventListener(
    "click",
    () => {
      on = !on;
      button.setAttribute("aria-pressed", String(on));
      if (on) kit ??= build();
      kit?.context.resume();
      kit?.all.gain.setTargetAtTime(on ? 0.8 : 0, kit.context.currentTime, 0.4);
    },
    { signal },
  );
  signal.addEventListener("abort", () => kit?.context.close());
  document.addEventListener(
    "visibilitychange",
    () => (document.hidden ? kit?.context.suspend() : on && kit?.context.resume()),
    { signal },
  );

  return {
    hear({ time, over, near, writing }: Moment) {
      if (!on || !kit) return;
      const now = kit.context.currentTime;
      const under = clamp(over * 8 + 0.5);
      const far = clamp(near);
      const set = (param: AudioParam, value: number, lag = 0.12) => param.setTargetAtTime(value, now, lag);
      set(kit.ears.frequency, 260 + (1 - under) ** 2 * (15000 - 9500 * far), 0.18);
      set(kit.swell.gain, 0.32 + 0.4 * under);
      const loud = 0.55 * (1 - 0.55 * far) * (1 - 0.5 * under);
      set(kit.hiss[0]!.gain, wash(time / 7.3 + 0.06) * loud);
      set(kit.hiss[1]!.gain, wash(time / 10.7 + 0.46) * loud * 0.8);
      const pace = writing.reduce((sum, s) => sum + Math.hypot(s.x1 - s.x0, s.y1 - s.y0) * s.press, 0);
      set(kit.scrape.gain, Math.min(0.22, pace * 0.006), 0.04);
    },
  };
}

function build() {
  const context = new AudioContext();
  const length = context.sampleRate * 6;
  const noise = context.createBuffer(2, length, context.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = noise.getChannelData(side);
    // Pink enough: white noise leaning on its own past.
    let slow = 0;
    for (let n = 0; n < length; n++) {
      const white = Math.random() * 2 - 1;
      slow = 0.97 * slow + 0.03 * white;
      data[n] = white * 0.32 + slow * 2.6;
    }
  }
  const all = context.createGain();
  all.gain.value = 0;
  const ears = context.createBiquadFilter();
  ears.type = "lowpass";
  ears.frequency.value = 260;
  ears.connect(all).connect(context.destination);

  const voice = (type: BiquadFilterType, frequency: number, q: number, pan: number, rate: number) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.playbackRate.value = rate;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const side = context.createStereoPanner();
    side.pan.value = pan;
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(side).connect(gain).connect(ears);
    source.start(0, Math.random() * 5);
    return gain;
  };
  return {
    context,
    all,
    ears,
    swell: voice("lowpass", 190, 0.4, 0, 0.5),
    hiss: [voice("bandpass", 1500, 0.35, -0.35, 1), voice("bandpass", 2300, 0.3, 0.4, 0.92)],
    scrape: voice("bandpass", 3400, 1.1, 0, 1.3),
  };
}
