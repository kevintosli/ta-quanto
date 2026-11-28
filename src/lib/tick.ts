// A short, low "tock" for the quantity drum, synthesized with Web Audio so
// there is no file to download. Think of a quartz wall clock: a soft
// mechanical click and a round ~250 Hz body that fades quickly.

/** Overall loudness of the tick (1 = full scale at the peak). */
export const LEVEL = 0.82;
/** Pitch of the tick, in hertz. */
export const PITCH = 250;

let ctx: AudioContext | null = null;
let output: AudioNode | null = null;
let noise: AudioBuffer | null = null;

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/** Shared output: ticks → master volume → speakers. */
export function buildOutput(context: BaseAudioContext): AudioNode {
  const master = context.createGain();
  master.gain.value = LEVEL;
  master.connect(context.destination);
  return master;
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
  body.gain.exponentialRampToValueAtTime(0.75, when + 0.003);
  body.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
  body.connect(out);

  for (const [multiple, level] of [
    [1, 1],
    [2, 0.7],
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
  clickGain.gain.setValueAtTime(0.25, when);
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
 * Browsers only allow sound after a touch. iOS counts the end of a touch
 * (touchend / pointerup / click), not its start, so the store calls this on
 * every such event; it is cheap once audio is running.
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
  if (ctx.state === "running") return;
  // Not running yet: "suspended" before a valid gesture, "interrupted" on
  // iOS after a call, a notification, locking the screen or switching apps.
  // iOS only starts audio when something plays inside a gesture it accepts
  // (the end of a touch, not its start), so on every attempt until it runs:
  // play one silent sample and ask to resume.
  const silent = ctx.createBufferSource();
  silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
  silent.connect(ctx.destination);
  silent.start(0);
  void ctx.resume().catch(() => {});
}

export type AudioStatus = "unsupported" | "not-started" | "running" | "suspended" | "interrupted" | "closed";

/** Current state of the sound engine, for the "Testar som" diagnostics. */
export function audioStatus(): AudioStatus {
  const AudioCtx = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
  if (!AudioCtx) return "unsupported";
  if (!ctx) return "not-started";
  return ctx.state as AudioStatus;
}

/** Play one tick (no-op until primeTick ran after a touch). */
export function tick() {
  if (!ctx || !output || !noise || ctx.state !== "running") return;
  scheduleTick(ctx, output, noise, ctx.currentTime);
}

/**
 * Key click for the number pad: a short, dry "tock" like a phone keyboard.
 * No tonal body (unlike the quantity tick): a band-passed noise burst for
 * the click plus a very short mid-high knock so it has some weight.
 */
export function scheduleKeyClick(
  context: BaseAudioContext,
  out: AudioNode,
  click: AudioBuffer,
  when: number
) {
  const source = context.createBufferSource();
  source.buffer = click;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 3200 * (1 + (Math.random() - 0.5) * 0.06);
  filter.Q.value = 0.9;
  const clickGain = context.createGain();
  clickGain.gain.setValueAtTime(0.95, when);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.012);
  source.connect(filter).connect(clickGain).connect(out);
  source.start(when);

  const knock = context.createOscillator();
  knock.type = "triangle";
  knock.frequency.setValueAtTime(1100, when);
  knock.frequency.exponentialRampToValueAtTime(700, when + 0.02);
  const knockGain = context.createGain();
  knockGain.gain.setValueAtTime(0.0001, when);
  knockGain.gain.exponentialRampToValueAtTime(0.7, when + 0.001);
  knockGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.025);
  knock.connect(knockGain).connect(out);
  knock.start(when);
  knock.stop(when + 0.03);
}

/** Play one key click (no-op until audio was unlocked by a touch). */
export function keyClick() {
  if (!ctx || !output || !noise || ctx.state !== "running") return;
  scheduleKeyClick(ctx, output, noise, ctx.currentTime);
}
