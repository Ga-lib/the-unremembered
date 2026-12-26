/** All sound is made in the browser, so there are no audio files to load or license. */
let context: AudioContext | null = null;
let output: GainNode | null = null;
let rain: GainNode | null = null;

function noise(ctx: AudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

/** Browsers only allow sound after a tap or key press, so call this from one. */
export function startSound(): void {
  try {
    context ??= new AudioContext();
    void context.resume();
    if (output) return;
    output = context.createGain();
    output.connect(context.destination);
    const source = noise(context, 4);
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 0.35;
    rain = context.createGain();
    rain.gain.value = 0;
    source.connect(filter).connect(rain).connect(output);
    source.start();
  } catch {
    context = null; // No audio on this device. The game does not depend on it.
  }
}

const fade = (node: GainNode | null, value: number, seconds: number) => {
  if (context && node) node.gain.setTargetAtTime(value, context.currentTime, seconds / 3);
};
export const setSoundOn = (on: boolean) => fade(output, on ? 1 : 0, 0.3);
export const setRain = (falling: boolean) => fade(rain, falling ? 0.07 : 0, falling ? 2.5 : 0.12);

export function buzz(): void {
  if (!context || !output) return;
  for (const start of [0, 0.42]) {
    const at = context.currentTime + start;
    const tone = context.createOscillator();
    tone.type = 'sawtooth';
    tone.frequency.value = 142;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.12, at + 0.02);
    gain.gain.setValueAtTime(0.12, at + 0.26);
    gain.gain.linearRampToValueAtTime(0, at + 0.3);
    tone.connect(filter).connect(gain).connect(output);
    tone.start(at);
    tone.stop(at + 0.32);
  }
}

/** An old bell: two close, clear tones, struck quickly, twice over. */
export function ring(): void {
  if (!context || !output) return;
  for (const [start, pitch] of [[0, 1320], [0.02, 1056], [1.6, 1320], [1.62, 1056]]) {
    const at = context.currentTime + start;
    const tone = context.createOscillator();
    tone.type = 'triangle';
    tone.frequency.value = pitch;
    const strike = context.createOscillator();
    strike.frequency.value = 21;
    const depth = context.createGain();
    depth.gain.value = 0.02;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.03, at);
    gain.gain.setValueAtTime(0.03, at + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
    const stop = context.createGain();
    stop.gain.setValueAtTime(1, at + 0.8);
    stop.gain.linearRampToValueAtTime(0, at + 1.4);
    strike.connect(depth).connect(gain.gain);
    tone.connect(gain).connect(stop).connect(output);
    for (const source of [tone, strike]) { source.start(at); source.stop(at + 1.45); }
  }
}

export function scratch(strokes = 7): void {
  if (!context || !output) return;
  for (let i = 0; i < strokes; i++) {
    const at = context.currentTime + i * 0.19;
    const source = noise(context, 0.16);
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600 + (i % 3) * 500;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.05, at + 0.04);
    gain.gain.linearRampToValueAtTime(0, at + 0.14);
    source.connect(filter).connect(gain).connect(output);
    source.start(at);
  }
}
