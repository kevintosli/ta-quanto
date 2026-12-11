// Every sound of the app lives in this file, and so does the vibration that
// goes with it: the vibration is worked out from the sound (hapticPattern),
// so the two always match. Sounds are synthesized with Web Audio, so there
// is nothing to download: each one is a short recipe of tones and noise
// bursts, listed in SOUNDS below. The recipes are dry clicks; the engine
// plays them in a small room (ROOM) to make them wet.

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

export type AudioStatus = "unsupported" | "not-started" | "running" | "suspended" | "interrupted" | "closed";

/** Overall loudness (1 = full scale at the peak). */
const LEVEL = 0.82;

/**
 * The room every sound rings in: a short echo mixed under the dry click,
 * which makes the sounds wet without blurring fast typing. The echo is
 * made here (roomEcho), like the noise, so there is still nothing to download.
 */
export const ROOM = {
  /** How long the echo rings until it is 60 dB down (s). */
  seconds: 0.42,
  /** Gap between the click and its echo (s): the size of the room. */
  preDelay: 0.009,
  /**
   * Level of the echo (0 = dry). The convolver plays the echo quietly, so at
   * 3 a key's echo sits about 10 dB under its click: clearly wet, still crisp.
   */
  wet: 3,
  /** Brightness of the echo (Hz) when it starts and when it ends: a room swallows the highs first. */
  brightness: [8000, 1400],
  /** No echo below this (Hz), so the quantity "tock" doesn't boom. */
  lowCut: 200,
} as const;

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

/** The click of a key: a burst of noise and a short knock at `pitch`. */
const click = (s: Synth, when: number, pitch: number) => {
  s.noise(when, { frequency: jitter(pitch * 2.9, 0.06), q: 0.9, level: 0.95, length: 0.012 });
  s.tone(when, { wave: "triangle", pitch, bend: 0.64, bendTime: 0.02, peak: 0.7, attack: 0.001, decay: 0.025 });
};

/**
 * The sounds, by name. They share one family (a click on a wooden key) and
 * differ in pitch and weight, like the keys of the iPhone keyboard.
 */
export const SOUNDS = {
  /** A number key: a click with a very short knock for weight. */
  key: (s: Synth, when: number) => click(s, when, 1100),

  /** ⌫ and C/AC: the same click, deeper and softer, so erasing sounds different. */
  erase: (s: Synth, when: number) => {
    s.noise(when, { frequency: jitter(1500, 0.06), q: 0.8, level: 0.7, length: 0.014 });
    s.tone(when, { wave: "triangle", pitch: 600, bend: 0.62, bendTime: 0.03, peak: 0.8, attack: 0.001, decay: 0.045 });
  },

  /**
   * One quantity step: a soft wooden "tock" (think of a quartz wall clock).
   * The 500 Hz harmonic lets small phone speakers (weak below ~300 Hz)
   * still suggest the 250 Hz pitch; the slight downward bend is struck wood.
   */
  step: (s: Synth, when: number) => {
    s.tone(when, {
      wave: "sine",
      pitch: jitter(250, 0.03),
      bend: 0.94,
      bendTime: 0.06,
      partials: [
        [1, 1],
        [2, 0.7],
      ],
      peak: 0.75,
      attack: 0.003,
      decay: 0.07,
    });
    s.noise(when, { frequency: 1800, q: 1, level: 0.25, length: 0.008 });
  },

  /** Purchase finished: two key clicks going up, like a "done". */
  finish: (s: Synth, when: number) => {
    click(s, when, 1100);
    click(s, when + 0.09, 1480);
  },
} as const;

export type SoundName = keyof typeof SOUNDS;

/**
 * One channel of the room's echo (the impulse response of ROOM): silence for
 * the pre-delay, then noise that fades to -60 dB and gets darker as it fades.
 * `random` gives values in [0, 1), so tests can make it repeatable.
 */
export function roomEcho(sampleRate: number, random: () => number = Math.random): Float32Array<ArrayBuffer> {
  const start = Math.round(sampleRate * ROOM.preDelay);
  const length = start + Math.round(sampleRate * ROOM.seconds);
  const echo = new Float32Array(length);
  const [bright, dark] = ROOM.brightness;
  let smooth = 0;
  for (let i = start; i < length; i++) {
    const t = (i - start) / (length - start);
    // A one-pole low-pass whose cutoff slides from bright to dark
    const cutoff = bright * (dark / bright) ** t;
    smooth += (1 - Math.exp((-2 * Math.PI * cutoff) / sampleRate)) * (random() * 2 - 1 - smooth);
    echo[i] = smooth * Math.exp(-6.9 * t);
  }
  return echo;
}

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
      this.output = SoundEngine.mixer(this.context);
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

  /**
   * Where the sounds go: the dry click straight to the speaker and, through
   * a low cut, into the room, whose echo comes back at ROOM.wet.
   */
  private static mixer(context: BaseAudioContext): AudioNode {
    const master = context.createGain();
    master.gain.value = LEVEL;
    master.connect(context.destination);
    const dry = context.createGain();
    dry.connect(master);
    const lowCut = context.createBiquadFilter();
    lowCut.type = "highpass";
    lowCut.frequency.value = ROOM.lowCut;
    const room = context.createConvolver();
    room.buffer = SoundEngine.makeRoom(context);
    const wet = context.createGain();
    wet.gain.value = ROOM.wet;
    dry.connect(lowCut).connect(room).connect(wet).connect(master);
    return dry;
  }

  /** The room's echo in stereo: a different noise on each side, so it sounds wide. */
  private static makeRoom(context: BaseAudioContext): AudioBuffer {
    const left = roomEcho(context.sampleRate);
    const right = roomEcho(context.sampleRate);
    const buffer = context.createBuffer(2, left.length, context.sampleRate);
    buffer.copyToChannel(left, 0);
    buffer.copyToChannel(right, 1);
    return buffer;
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
