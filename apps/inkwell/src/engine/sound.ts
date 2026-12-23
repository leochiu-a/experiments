// The score is synthesised: a low drone, paper-rustle noise that rises with the scroll, a slow pulse
// near the red disc, and a few struck notes. Nothing starts before the reader's first click.
export class Sound {
  private ctx = new AudioContext();
  private out = this.ctx.createGain();
  private wind = this.ctx.createGain();
  private windTone = this.ctx.createBiquadFilter();
  private pulse = this.ctx.createGain();
  private pour = this.ctx.createGain();

  constructor() {
    const { ctx } = this;
    this.out.gain.value = 0;
    this.out.connect(ctx.destination);
    const pad = ctx.createBiquadFilter();
    pad.type = "lowpass";
    pad.frequency.value = 420;
    pad.connect(this.out);
    // D minor with an open fifth, each voice breathing at its own rate.
    [73.42, 110, 146.83, 174.61, 220].forEach((f, i) => {
      const [o, g, lfo, depth] = [
        ctx.createOscillator(),
        ctx.createGain(),
        ctx.createOscillator(),
        ctx.createGain(),
      ];
      o.type = i < 2 ? "sawtooth" : "triangle";
      o.frequency.value = f * (1 + (i % 2 ? 0.0021 : -0.0017));
      g.gain.value = 0.05 / (1 + i * 0.5);
      lfo.frequency.value = 0.05 + i * 0.023;
      depth.gain.value = g.gain.value * 0.7;
      lfo.connect(depth).connect(g.gain);
      o.connect(g).connect(pad);
      o.start();
      lfo.start();
    });
    const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const loop = () => {
      const s = ctx.createBufferSource();
      s.buffer = noise;
      s.loop = true;
      s.start();
      return s;
    };
    this.windTone.type = "bandpass";
    this.windTone.Q.value = 0.8;
    this.wind.gain.value = 0;
    loop().connect(this.windTone).connect(this.wind).connect(this.out);
    const gurgle = ctx.createBiquadFilter();
    gurgle.type = "bandpass";
    gurgle.frequency.value = 900;
    gurgle.Q.value = 6;
    const [warble, by] = [ctx.createOscillator(), ctx.createGain()];
    warble.frequency.value = 11;
    by.gain.value = 320;
    warble.connect(by).connect(gurgle.frequency);
    warble.start();
    this.pour.gain.value = 0;
    loop().connect(gurgle).connect(this.pour).connect(this.out);
    const [low, beat, amount] = [ctx.createOscillator(), ctx.createOscillator(), ctx.createGain()];
    low.frequency.value = 55;
    beat.frequency.value = 0.35;
    const gate = ctx.createGain();
    gate.gain.value = 0.5;
    amount.gain.value = 0.5;
    beat.connect(amount).connect(gate.gain);
    this.pulse.gain.value = 0;
    low.connect(gate).connect(this.pulse).connect(this.out);
    low.start();
    beat.start();
  }
  set(on: boolean) {
    void this.ctx.resume();
    this.out.gain.setTargetAtTime(on ? 0.55 : 0, this.ctx.currentTime, 0.4);
  }
  /** Called every frame: scroll speed, nearness to the disc, pouring; all 0..1. */
  mix(speed: number, disc: number, pour: number) {
    const t = this.ctx.currentTime;
    this.wind.gain.setTargetAtTime(0.02 + speed * 0.16, t, 0.15);
    this.windTone.frequency.setTargetAtTime(380 + speed * 900, t, 0.2);
    this.pulse.gain.setTargetAtTime(disc * 0.4, t, 0.4);
    this.pour.gain.setTargetAtTime(pour * 0.22, t, 0.08);
  }
  note(n: number) {
    const t = this.ctx.currentTime;
    [1, 2.76, 5.4].forEach((k, i) => {
      const [o, g] = [this.ctx.createOscillator(), this.ctx.createGain()];
      o.frequency.value = 293.66 * 2 ** ([0, 3, 7, 10][n % 4] / 12) * k;
      g.gain.setValueAtTime(0.13 / (1 + i * 2.5), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8 / (1 + i));
      o.connect(g).connect(this.out);
      o.start(t);
      o.stop(t + 2);
    });
  }
  dispose() {
    void this.ctx.close();
  }
}
