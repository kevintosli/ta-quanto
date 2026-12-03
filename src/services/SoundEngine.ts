// Short sounds synthesized with Web Audio, so there is nothing to download:
// a soft wooden "tock" for each quantity step (think of a quartz wall clock)
// and a dry click for the number keys.

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

export type AudioStatus = "unsupported" | "not-started" | "running" | "suspended" | "interrupted" | "closed";

/** Overall loudness (1 = full scale at the peak). */
const LEVEL = 0.82;
/** Pitch of the quantity tick, in hertz. */
const PITCH = 250;

/**
 * Plays the app's interface sounds. Browsers only allow sound after a
 * touch, and iOS counts the end of a touch, not its start: call `prime()`
 * from such events (cheap once audio runs). Sounds are silent until then.
 */
export class SoundEngine {
  private context: AudioContext | null = null;
  private output: AudioNode | null = null;
  private noise: AudioBuffer | null = null;

  private static audioContextClass(): typeof AudioContext | undefined {
    if (typeof window === "undefined") return undefined;
    return window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
  }

  /** Create or wake the audio context from inside a user gesture. */
  prime() {
    const AudioCtx = SoundEngine.audioContextClass();
    if (!AudioCtx) return;
    if (!this.context) {
      this.context = new AudioCtx();
      const master = this.context.createGain();
      master.gain.value = LEVEL;
      master.connect(this.context.destination);
      this.output = master;
      this.noise = this.makeNoise(this.context);
    }
    if (this.context.state === "running") return;
    // "suspended" before a valid gesture, "interrupted" on iOS after a call,
    // locking the screen or switching apps. iOS only starts audio when
    // something plays inside a gesture: play one silent sample and resume.
    const silent = this.context.createBufferSource();
    silent.buffer = this.context.createBuffer(1, 1, this.context.sampleRate);
    silent.connect(this.context.destination);
    silent.start(0);
    void this.context.resume().catch(() => {});
  }

  /** State of the engine, for the "Testar som" diagnostics. */
  status(): AudioStatus {
    if (!SoundEngine.audioContextClass()) return "unsupported";
    if (!this.context) return "not-started";
    return this.context.state as AudioStatus;
  }

  /** One quantity step: a 250 Hz body with a mechanical click. */
  tick() {
    this.play((context, out, noise, when) => {
      // A 500 Hz harmonic lets small phone speakers (weak below ~300 Hz)
      // still suggest the pitch; a tiny detune keeps ticks from sounding
      // synthetic.
      const pitch = PITCH * (1 + (Math.random() - 0.5) * 0.03);
      const body = context.createGain();
      body.gain.setValueAtTime(0.0001, when);
      body.gain.exponentialRampToValueAtTime(0.75, when + 0.003);
      body.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
      body.connect(out);
      for (const [multiple, level] of [[1, 1], [2, 0.7]] as const) {
        const osc = context.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(pitch * multiple, when);
        // Slight downward bend, like struck wood or plastic
        osc.frequency.exponentialRampToValueAtTime(pitch * multiple * 0.94, when + 0.06);
        const gain = context.createGain();
        gain.gain.value = level;
        osc.connect(gain).connect(body);
        osc.start(when);
        osc.stop(when + 0.08);
      }
      this.noiseBurst(context, out, noise, when, 1800, 1, 0.25, 0.008);
    });
  }

  /** One number key: a dry click with a very short knock for weight. */
  keyClick() {
    this.play((context, out, noise, when) => {
      this.noiseBurst(context, out, noise, when, 3200 * (1 + (Math.random() - 0.5) * 0.06), 0.9, 0.95, 0.012);
      const knock = context.createOscillator();
      knock.type = "triangle";
      knock.frequency.setValueAtTime(1100, when);
      knock.frequency.exponentialRampToValueAtTime(700, when + 0.02);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(0.7, when + 0.001);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.025);
      knock.connect(gain).connect(out);
      knock.start(when);
      knock.stop(when + 0.03);
    });
  }

  private play(schedule: (context: AudioContext, out: AudioNode, noise: AudioBuffer, when: number) => void) {
    const { context, output, noise } = this;
    if (!context || !output || !noise || context.state !== "running") return;
    schedule(context, output, noise, context.currentTime);
  }

  /** A band-passed burst of noise: the attack of a click. */
  private noiseBurst(
    context: AudioContext,
    out: AudioNode,
    noise: AudioBuffer,
    when: number,
    frequency: number,
    q: number,
    level: number,
    length: number
  ) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = context.createGain();
    gain.gain.setValueAtTime(level, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
    source.connect(filter).connect(gain).connect(out);
    source.start(when);
  }

  /** 12 ms of white noise. */
  private makeNoise(context: BaseAudioContext): AudioBuffer {
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.012), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }
}

export const soundEngine = new SoundEngine();
