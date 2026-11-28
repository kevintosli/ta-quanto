// A short, low "tock" for the quantity drum, synthesized with Web Audio so
// there is no file to download. Think of a quartz wall clock: a soft
// mechanical click and a round ~250 Hz body that fades quickly.
//
// Loudness: a website can't read or set the phone's volume, so the limit is
// applied to the signal itself. Every tick passes through a brick-wall
// limiter that never lets the output exceed MAX_LEVEL of full scale, i.e.
// never louder than 30% of whatever volume the phone is set to, even when
// several ticks overlap during a fast drag.

/** Highest output level, as a fraction of full scale (0.3 = 30%). */
export const MAX_LEVEL = 0.3;
/** Pitch of the tick, in hertz. */
export const PITCH = 250;

let ctx: AudioContext | null = null;
let output: AudioNode | null = null;
let noise: AudioBuffer | null = null;

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/** Curve that passes the signal through but clips it at ±MAX_LEVEL. */
export function limiterCurve(size = 2049): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(new ArrayBuffer(size * 4));
  for (let i = 0; i < size; i++) {
    const x = (i / (size - 1)) * 2 - 1;
    curve[i] = Math.max(-MAX_LEVEL, Math.min(MAX_LEVEL, x));
  }
  return curve;
}

/** Build the shared output chain: ticks → limiter → speakers. */
export function buildOutput(context: BaseAudioContext): AudioNode {
  const limiter = context.createWaveShaper();
  limiter.curve = limiterCurve();
  limiter.oversample = "4x"; // smooth any clipping
  limiter.connect(context.destination);
  return limiter;
}

/** Schedule one tick at `when` on any audio context (live or offline). */
export function scheduleTick(
  context: BaseAudioContext,
  out: AudioNode,
  click: AudioBuffer,
  when: number
) {
  // Body: 250 Hz with a softer 500 Hz harmonic, so small phone speakers
  // (weak below ~300 Hz) still let the ear "hear" the 250 Hz pitch.
  // A tiny random detune keeps consecutive ticks from sounding synthetic.
  const pitch = PITCH * (1 + (Math.random() - 0.5) * 0.03);
  const body = context.createGain();
  body.gain.setValueAtTime(0.0001, when);
  body.gain.exponentialRampToValueAtTime(0.2, when + 0.003);
  body.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
  body.connect(out);

  for (const [multiple, level] of [
    [1, 1],
    [2, 0.45],
  ] as const) {
    const osc = context.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch * multiple, when);
    // Slight downward bend, like a struck piece of wood or plastic
    osc.frequency.exponentialRampToValueAtTime(pitch * multiple * 0.94, when + 0.06);
    const gain = context.createGain();
    gain.gain.value = level;
    osc.connect(gain).connect(body);
    osc.start(when);
    osc.stop(when + 0.08);
  }

  // Click: a short noise burst around 1.8 kHz for the mechanical attack
  const source = context.createBufferSource();
  source.buffer = click;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1800;
  filter.Q.value = 1;
  const clickGain = context.createGain();
  clickGain.gain.setValueAtTime(0.06, when);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.008);
  source.connect(filter).connect(clickGain).connect(out);
  source.start(when);
}

/** 8 ms of white noise for the click. */
export function makeClick(context: BaseAudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.008), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/**
 * Browsers only allow sound after a touch, so call this from a pointerdown.
 * Creating the context early also avoids a delay on the first tick.
 */
export function primeTick() {
  const AudioCtx = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
  if (!AudioCtx) return;
  if (!ctx) {
    ctx = new AudioCtx();
    output = buildOutput(ctx);
    noise = makeClick(ctx);
  }
  if (ctx.state === "suspended") void ctx.resume();
}

/** Play one tick (no-op until primeTick ran after a touch). */
export function tick() {
  if (!ctx || !output || !noise || ctx.state !== "running") return;
  scheduleTick(ctx, output, noise, ctx.currentTime);
}
