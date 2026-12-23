// The button at the lower left: wind over a hill, made out of noise, and now and then a bell on a collar.
// Nothing sounds, and no audio is set up, until it is pressed.

type Air = { audio: AudioContext; out: GainNode; bells: ReturnType<typeof setInterval> };
let air: Air | undefined;

function blow(): Air {
  const audio = new AudioContext();
  const out = audio.createGain();
  out.gain.value = 0;
  out.connect(audio.destination);
  const noise = audio.createBuffer(1, audio.sampleRate * 6, audio.sampleRate);
  const data = noise.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.4;
  }
  // The two ends are blended, or the loop would click.
  const seam = audio.sampleRate / 2;
  for (let i = 0; i < seam; i++)
    data[data.length - seam + i] = data[data.length - seam + i] * (1 - i / seam) + data[i] * (i / seam);
  for (const [pitch, pace, level] of [
    [380, 0.07, 0.5],
    [900, 0.11, 0.16],
  ]) {
    const source = new AudioBufferSourceNode(audio, { buffer: noise, loop: true });
    const pass = new BiquadFilterNode(audio, { type: "bandpass", frequency: pitch, Q: 0.7 });
    const gust = new GainNode(audio, { gain: level });
    const wave = new OscillatorNode(audio, { frequency: pace });
    const depth = new GainNode(audio, { gain: pitch * 0.4 });
    wave.connect(depth).connect(pass.frequency);
    source.connect(pass).connect(gust).connect(out);
    source.start();
    wave.start();
  }
  const ring = () => {
    if (audio.state !== "running" || Math.random() < 0.45) return;
    const base = 620 + Math.random() * 190;
    for (const [part, level] of [
      [1, 0.05],
      [2.43, 0.022],
      [3.9, 0.009],
    ]) {
      const tone = new OscillatorNode(audio, { frequency: base * part });
      const gain = new GainNode(audio, { gain: 0 });
      gain.gain.linearRampToValueAtTime(level, audio.currentTime + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 1.1 / part + 0.2);
      tone.connect(gain).connect(out);
      tone.start();
      tone.stop(audio.currentTime + 1.6);
    }
  };
  return { audio, out, bells: setInterval(ring, 2600) };
}

export function wind(root: Element) {
  const button = root.querySelector<HTMLElement>("[data-hum]");
  if (!button) return () => {};
  const on = () => button.getAttribute("aria-pressed") === "true";
  if (air?.audio.state === "running") button.setAttribute("aria-pressed", "true");
  const press = () => {
    const to = !on();
    button.setAttribute("aria-pressed", `${to}`);
    air ??= blow();
    const { audio, out } = air;
    out.gain.cancelScheduledValues(audio.currentTime);
    if (to) {
      void audio.resume();
      out.gain.setTargetAtTime(0.5, audio.currentTime, 0.5);
    } else {
      out.gain.setTargetAtTime(0, audio.currentTime, 0.2);
      setTimeout(() => !on() && void audio.suspend(), 900);
    }
  };
  button.addEventListener("click", press);
  return () => button.removeEventListener("click", press);
}
