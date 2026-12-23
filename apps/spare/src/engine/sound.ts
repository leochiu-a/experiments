import { clamp } from "./ease";

// Everything heard is made here: a pad that changes chord with each act, air that rises with the
// scroll, a low tremble while holding, breaking glass, a chime for every twelve minutes. Nothing
// starts before the reader's own gesture.
const CHORDS = [
  [146.83, 220, 293.66, 369.99],
  [110, 164.81, 207.65, 220],
  [98, 146.83, 174.61, 233.08],
  [130.81, 196, 261.63, 329.63],
  [146.83, 220, 277.18, 329.63],
];

export class Sound {
  private ctx = new AudioContext();
  private out = this.ctx.createGain();
  private air = this.ctx.createGain();
  private tone = this.ctx.createBiquadFilter();
  private low = this.ctx.createGain();
  private voices: OscillatorNode[] = [];
  private noise: AudioBuffer;

  constructor() {
    const { ctx } = this;
    this.out.gain.value = 0;
    this.out.connect(ctx.destination);
    const soft = ctx.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 620;
    soft.connect(this.out);
    CHORDS[0].forEach((f, i) => {
      const [o, g, lfo, by] = [
        ctx.createOscillator(),
        ctx.createGain(),
        ctx.createOscillator(),
        ctx.createGain(),
      ];
      o.type = i ? "triangle" : "sawtooth";
      o.frequency.value = f;
      o.detune.value = i % 2 ? 5 : -4;
      g.gain.value = i ? 0.055 : 0.03;
      lfo.frequency.value = 0.06 + i * 0.027;
      by.gain.value = g.gain.value * 0.6;
      lfo.connect(by).connect(g.gain);
      o.connect(g).connect(soft);
      o.start();
      lfo.start();
      this.voices.push(o);
    });
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const wind = ctx.createBufferSource();
    wind.buffer = this.noise;
    wind.loop = true;
    this.tone.type = "bandpass";
    this.tone.Q.value = 0.7;
    this.air.gain.value = 0;
    wind.connect(this.tone).connect(this.air).connect(this.out);
    wind.start();
    const deep = ctx.createOscillator();
    deep.frequency.value = 46;
    this.low.gain.value = 0;
    deep.connect(this.low).connect(this.out);
    deep.start();
  }
  set(on: boolean) {
    void this.ctx.resume();
    this.out.gain.setTargetAtTime(on ? 0.6 : 0, this.ctx.currentTime, 0.4);
  }
  act(i: number) {
    this.voices.forEach((o, k) => o.frequency.setTargetAtTime(CHORDS[i][k], this.ctx.currentTime, 0.9));
  }
  mix(speed: number, hold: number) {
    const t = this.ctx.currentTime;
    this.air.gain.setTargetAtTime(0.012 + clamp(speed) * 0.13 + hold * 0.08, t, 0.12);
    this.tone.frequency.setTargetAtTime(320 + clamp(speed) * 900 + hold * 600, t, 0.2);
    this.low.gain.setTargetAtTime(hold * 0.4, t, 0.1);
  }
  chime() {
    [587.33, 880, 1174.66].forEach((f, i) => this.strike(f, 0.07, 1.6, i * 0.09));
  }
  glass() {
    for (let i = 0; i < 22; i++)
      this.strike(
        1400 + Math.random() * 4200,
        0.03,
        0.3 + Math.random() * 0.5,
        0.25 + Math.random() ** 2 * 1.1,
      );
    const { ctx } = this;
    const [s, g, f] = [ctx.createBufferSource(), ctx.createGain(), ctx.createBiquadFilter()];
    s.buffer = this.noise;
    f.type = "highpass";
    f.frequency.value = 1800;
    const t = ctx.currentTime + 0.25;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    s.connect(f).connect(g).connect(this.out);
    s.start(t, 0, 0.6);
  }
  private strike(f: number, loud: number, long: number, wait: number) {
    const t = this.ctx.currentTime + wait;
    const [o, g] = [this.ctx.createOscillator(), this.ctx.createGain()];
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(loud, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + long + 0.05);
  }
  dispose() {
    void this.ctx.close();
  }
}
