/** A kitchen from the inside of a pan: steam, and now and then a bubble. Made here; there are no files. */
export function simmer() {
  const audio = new AudioContext();
  const out = audio.createGain();
  out.gain.value = 0;
  out.gain.linearRampToValueAtTime(0.5, audio.currentTime + 1.2);
  out.connect(audio.destination);

  const noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const steam = audio.createBufferSource();
  steam.buffer = noise;
  steam.loop = true;
  const low = audio.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 420;
  const soft = audio.createGain();
  soft.gain.value = 0.09;
  const swell = audio.createOscillator();
  swell.frequency.value = 0.11;
  const depth = audio.createGain();
  depth.gain.value = 0.035;
  swell.connect(depth).connect(soft.gain);
  steam.connect(low).connect(soft).connect(out);
  steam.start();
  swell.start();

  let timer = 0;
  const bubble = () => {
    const t = audio.currentTime;
    const tone = audio.createOscillator();
    const loud = audio.createGain();
    const from = 130 + Math.random() * 190;
    tone.frequency.setValueAtTime(from, t);
    tone.frequency.exponentialRampToValueAtTime(from * 2.3, t + 0.09);
    loud.gain.setValueAtTime(0, t);
    loud.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.06, t + 0.012);
    loud.gain.exponentialRampToValueAtTime(0.0005, t + 0.13);
    tone.connect(loud).connect(out);
    tone.start(t);
    tone.stop(t + 0.15);
    timer = window.setTimeout(bubble, Math.random() < 0.4 ? 90 : 300 + Math.random() * 1500);
  };
  bubble();
  const hush = () => void (document.hidden ? audio.suspend() : audio.resume());
  document.addEventListener("visibilitychange", hush);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", hush);
    out.gain.cancelScheduledValues(audio.currentTime);
    out.gain.setTargetAtTime(0, audio.currentTime, 0.12);
    setTimeout(() => void audio.close(), 600);
  };
}
