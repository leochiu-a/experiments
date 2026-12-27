// Every sound is made here, from oscillators and noise. Nothing is loaded, and nothing sounds before a key or a click.
import type { Stuff } from "./physics";

export function createSound() {
  let ctx: AudioContext | null = null;
  let out: GainNode;
  let hiss: AudioBuffer;
  let motor: { low: OscillatorNode; high: OscillatorNode; gain: GainNode };
  let surf: GainNode;
  let on = true;
  let last = 0;

  const start = () => {
    if (ctx) return;
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = on ? 0.5 : 0;
    out.connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

    const [low, high, gain, soft] = [
      ctx.createOscillator(),
      ctx.createOscillator(),
      ctx.createGain(),
      ctx.createBiquadFilter(),
    ];
    low.type = "sawtooth";
    high.type = "triangle";
    soft.frequency.value = 620;
    gain.gain.value = 0;
    low.connect(soft);
    high.connect(soft);
    soft.connect(gain).connect(out);
    low.start();
    high.start();
    motor = { low, high, gain };

    const [sea, wash] = [ctx.createBufferSource(), ctx.createBiquadFilter()];
    sea.buffer = hiss;
    sea.loop = true;
    wash.type = "bandpass";
    wash.frequency.value = 480;
    wash.Q.value = 0.4;
    surf = ctx.createGain();
    surf.gain.value = 0;
    sea.connect(wash).connect(surf).connect(out);
    sea.start();
  };

  const tone = (
    frequency: number,
    length: number,
    level: number,
    type: OscillatorType = "sine",
    delay = 0,
  ) => {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const [o, g] = [ctx.createOscillator(), ctx.createGain()];
    o.type = type;
    o.frequency.value = frequency;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + length);
  };
  const thud = (frequency: number, length: number, level: number) => {
    if (!ctx) return;
    const t = ctx.currentTime;
    const [s, f, g] = [ctx.createBufferSource(), ctx.createBiquadFilter(), ctx.createGain()];
    s.buffer = hiss;
    f.type = "lowpass";
    f.frequency.setValueAtTime(frequency, t);
    f.frequency.exponentialRampToValueAtTime(frequency * 0.2, t + length);
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random(), length);
  };

  return {
    start,
    get on() {
      return on;
    },
    mute() {
      on = !on;
      if (ctx) out.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.05);
      return on;
    },
    rest: () => void ctx?.suspend(),
    wake: () => void ctx?.resume(),
    /** The motor sings with the speed, the sea is louder near the shore. */
    drive(pace: number, pull: number, shore: number) {
      if (!ctx) return;
      const t = ctx.currentTime;
      const fast = Math.abs(pace);
      motor.low.frequency.setTargetAtTime(42 + fast * 9, t, 0.06);
      motor.high.frequency.setTargetAtTime(168 + fast * 27, t, 0.06);
      motor.gain.gain.setTargetAtTime(Math.min(0.11, 0.008 + fast * 0.005 + Math.abs(pull) * 0.025), t, 0.08);
      surf.gain.setTargetAtTime(
        Math.max(0.02, 0.17 - Math.max(0, shore) * 0.014) * (0.7 + 0.3 * Math.sin(t * 0.7)),
        t,
        0.3,
      );
    },
    knock(stuff: Stuff, hard: number) {
      if (!ctx || ctx.currentTime - last < 0.035) return;
      last = ctx.currentTime;
      const level = Math.min(0.32, hard * 0.028);
      const shift = 0.9 + Math.random() * 0.3;
      if (stuff === "glass") {
        tone(2350 * shift, 0.28, level * 0.6);
        tone(3920 * shift, 0.16, level * 0.35);
      } else if (stuff === "metal") {
        tone(410 * shift, 0.5, level * 0.5, "triangle");
        tone(1130 * shift, 0.3, level * 0.25);
      } else if (stuff === "letter") thud(900, 0.16, level * 1.3);
      else thud(stuff === "cheese" ? 340 : 1700, 0.11, level);
    },
    splash() {
      thud(5200, 0.75, 0.6);
      tone(70, 0.5, 0.5);
    },
    ding() {
      tone(1318, 0.5, 0.16);
      tone(1760, 0.7, 0.14, "sine", 0.09);
    },
    tick: (high: boolean) => tone(high ? 880 : 440, high ? 0.5 : 0.16, 0.16, "triangle"),
    horn() {
      for (const f of [392, 494]) tone(f, 0.34, 0.09, "square");
    },
    stop: () => void ctx?.close(),
  };
}
export type Sound = ReturnType<typeof createSound>;
