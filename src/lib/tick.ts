// A short, high "tick" for the quantity drum, synthesized with Web Audio so
// there is no file to download. Think of a modern watch escapement: a tiny
// bright click followed by a high, quickly fading ring.

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Browsers only allow sound after a touch, so call this from a pointerdown.
 * Creating the context early also avoids a delay on the first tick.
 */
export function primeTick() {
  const AudioCtx = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
  if (!AudioCtx) return;
  if (!ctx) {
    ctx = new AudioCtx();
    // 6 ms of white noise for the mechanical "click" at the start
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.006), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
}

/** Play one tick. Quiet on purpose: it should be felt more than heard. */
export function tick(volume = 1) {
  if (!ctx || !noise || ctx.state !== "running") return;
  const now = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = 0.9 * volume;
  out.connect(ctx.destination);

  // Ring: a high sine that drops slightly in pitch as it fades, like metal.
  // A small random detune keeps consecutive ticks from sounding synthetic.
  const pitch = 3600 * (1 + (Math.random() - 0.5) * 0.04);
  const ring = ctx.createOscillator();
  ring.type = "sine";
  ring.frequency.setValueAtTime(pitch, now);
  ring.frequency.exponentialRampToValueAtTime(pitch * 0.82, now + 0.04);
  const ringGain = ctx.createGain();
  ringGain.gain.setValueAtTime(0.0001, now);
  ringGain.gain.exponentialRampToValueAtTime(0.12, now + 0.002);
  ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  ring.connect(ringGain).connect(out);
  ring.start(now);
  ring.stop(now + 0.06);

  // Click: filtered noise burst for the analog attack
  const click = ctx.createBufferSource();
  click.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 7000;
  filter.Q.value = 1.2;
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.16, now);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.006);
  click.connect(filter).connect(clickGain).connect(out);
  click.start(now);
}
