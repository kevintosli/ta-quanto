// Every sound of the app lives in this file, and so does the vibration that
// goes with it: the vibration is worked out from the sound (hapticPattern),
// so the two always match. Sounds are synthesized with Web Audio, so there
// is nothing to download: each one is a short recipe of tones and noise
// bursts, listed in SOUNDS below.

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

export type AudioStatus = "unsupported" | "not-started" | "running" | "suspended" | "interrupted" | "closed";

/** Overall loudness (1 = full scale at the peak). */
const LEVEL = 0.82;

/** A small random detune (±spread/2) so repeated sounds don't feel synthetic. */
const jitter = (value: number, spread: number) => value * (1 + (Math.random() - 0.5) * spread);

type Tone = {
  wave: OscillatorType;
  /** Starting pitch (Hz). */
  pitch: number;
  /** Pitch at the end of the bend, as a ratio of the start. */
  bend: number;
  /** How long the bend takes (s). */
  bendTime: number;
  /** Partials as [multiple of the pitch, level]. */
  partials?: readonly (readonly [number, number])[];
  peak: number;
  attack: number;
  /** Time until silent (s). */
  decay: number;
};

type Noise = { frequency: number; q: number; level: number; length: number };

/** What a sound recipe can play. */
interface Synth {
  tone(when: number, tone: Tone): void;
  noise(when: number, noise: Noise): void;
}

type Bubble = {
  /** Pitch when the bubble starts to close (Hz): smaller bubbles are higher. */
  pitch: number;
  /** How far the pitch jumps up as it closes, as a ratio of the start. */
  rise: number;
  /** Time until silent (s): bigger bubbles ring longer. */
  ring: number;
  peak: number;
};

/**
 * A bubble popping: a pure, soft tone whose pitch jumps up as the bubble
 * closes (the "bloop"), with a faint tick of the film breaking. The 3 ms
 * fade-in keeps it round, without the edge of a click.
 */
const bubble = (s: Synth, when: number, { pitch, rise, ring, peak }: Bubble) => {
  const start = jitter(pitch, 0.06);
  s.tone(when, { wave: "sine", pitch: start, bend: rise, bendTime: ring * 0.5, peak, attack: 0.003, decay: ring });
  s.noise(when, { frequency: start * rise, q: 1.4, level: 0.12, length: 0.004 });
};

/**
 * The sounds, by name. They share one family (a soap bubble popping) and
 * differ in size: the bigger the bubble, the deeper and longer the pop.
 */
export const SOUNDS = {
  /** A number key: a small bubble. */
  key: (s: Synth, when: number) => bubble(s, when, { pitch: 820, rise: 2.3, ring: 0.04, peak: 0.75 }),

  /** ⌫ and C/AC: a bigger bubble, deeper and longer, so erasing sounds different. */
  erase: (s: Synth, when: number) => bubble(s, when, { pitch: 470, rise: 2, ring: 0.06, peak: 0.8 }),

  /**
   * One quantity step: a tiny, low bubble that barely rises, like a drop.
   * It starts above ~300 Hz, where small phone speakers still play it.
   */
  step: (s: Synth, when: number) => bubble(s, when, { pitch: 360, rise: 1.6, ring: 0.05, peak: 0.85 }),

  /** Purchase finished: two small bubbles going up, like a "done". */
  finish: (s: Synth, when: number) => {
    bubble(s, when, { pitch: 820, rise: 2.3, ring: 0.04, peak: 0.75 });
    bubble(s, when + 0.09, { pitch: 1100, rise: 2.3, ring: 0.04, peak: 0.75 });
  },
} as const;

export type SoundName = keyof typeof SOUNDS;

/** Hits closer than this (s) are felt as one. */
const SAME_HIT = 0.005;
/** A hit that rings for 1 s would vibrate this long (ms): heavier sounds buzz longer. */
const PULSE_PER_SECOND = 400;
const PULSE_MIN = 6;
const PULSE_MAX = 24;

const patterns = new Map<SoundName, number[]>();

/**
 * The vibration that imitates a sound, for navigator.vibrate: one pulse per
 * hit of the sound, at the same moments, as long as the hit rings (a deeper,
 * longer sound vibrates longer). E.g. key → [10], finish → [10, 80, 10].
 */
export function hapticPattern(name: SoundName): number[] {
  const cached = patterns.get(name);
  if (cached) return cached;
  const hits: { at: number; rings: number }[] = [];
  SOUNDS[name](
    {
      tone: (at, tone) => hits.push({ at, rings: tone.decay }),
      noise: (at, noise) => hits.push({ at, rings: noise.length }),
    },
    0
  );
  hits.sort((a, b) => a.at - b.at);
  const merged: { at: number; rings: number }[] = [];
  for (const hit of hits) {
    const last = merged.at(-1);
    if (last && hit.at - last.at < SAME_HIT) last.rings = Math.max(last.rings, hit.rings);
    else merged.push({ ...hit });
  }
  const pattern: number[] = [];
  let end = 0;
  for (const { at, rings } of merged) {
    const start = Math.round(at * 1000);
    const pulse = Math.min(PULSE_MAX, Math.max(PULSE_MIN, Math.round(rings * PULSE_PER_SECOND)));
    if (pattern.length) pattern.push(Math.max(0, start - end));
    pattern.push(pulse);
    end = start + pulse;
  }
  patterns.set(name, pattern);
  return pattern;
}

/** What "Testar som" plays, in order, with the gap before each (ms). */
const SAMPLE: readonly (readonly [SoundName, number])[] = [
  ["key", 60],
  ["erase", 200],
  ["step", 200],
  ["finish", 260],
];

/** The vibration of the whole SAMPLE: each sound's pulses at its moment. */
export function samplePattern(): number[] {
  const pulses: { at: number; ms: number }[] = [];
  let time = 0;
  for (const [name, gap] of SAMPLE) {
    time += gap;
    let at = time;
    hapticPattern(name).forEach((ms, i) => {
      if (i % 2 === 0) pulses.push({ at, ms });
      at += ms;
    });
  }
  const pattern: number[] = [];
  let end = pulses[0]?.at ?? 0;
  for (const { at, ms } of pulses) {
    if (pattern.length) pattern.push(Math.max(0, at - end));
    pattern.push(ms);
    end = at + ms;
  }
  return pattern;
}

/**
 * Plays the app's interface sounds. Browsers only allow sound after a
 * touch, and iOS counts the end of a touch, not its start: call `prime()`
 * from such events (cheap once audio runs). Sounds are silent until then.
 */
export class SoundEngine implements Synth {
  private context: AudioContext | null = null;
  private output: AudioNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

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
      this.noiseBuffer = SoundEngine.makeNoise(this.context);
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

  /** Play one of the SOUNDS now (silent until audio runs). */
  play(name: SoundName) {
    if (this.context?.state !== "running") return;
    SOUNDS[name](this, this.context.currentTime);
  }

  /** Let people hear every sound once ("Testar som" and turning sound on). */
  playSample() {
    this.prime();
    let delay = 0;
    for (const [name, gap] of SAMPLE) {
      delay += gap;
      window.setTimeout(() => this.play(name), delay);
    }
  }

  tone(when: number, { wave, pitch, bend, bendTime, partials = [[1, 1]], peak, attack, decay }: Tone) {
    const { context, output } = this;
    if (!context || !output) return;
    const body = context.createGain();
    body.gain.setValueAtTime(0.0001, when);
    body.gain.exponentialRampToValueAtTime(peak, when + attack);
    body.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    body.connect(output);
    for (const [multiple, level] of partials) {
      const osc = context.createOscillator();
      osc.type = wave;
      osc.frequency.setValueAtTime(pitch * multiple, when);
      osc.frequency.exponentialRampToValueAtTime(pitch * multiple * bend, when + bendTime);
      const gain = context.createGain();
      gain.gain.value = level;
      osc.connect(gain).connect(body);
      osc.start(when);
      osc.stop(when + decay + 0.01);
    }
  }

  /** A band-passed burst of noise: the attack of a click. */
  noise(when: number, { frequency, q, level, length }: Noise) {
    const { context, output, noiseBuffer } = this;
    if (!context || !output || !noiseBuffer) return;
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = context.createGain();
    gain.gain.setValueAtTime(level, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
    source.connect(filter).connect(gain).connect(output);
    source.start(when);
  }

  /** 12 ms of white noise. */
  private static makeNoise(context: BaseAudioContext): AudioBuffer {
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.012), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }
}

export const soundEngine = new SoundEngine();
