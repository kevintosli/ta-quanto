/** One pulse of a vibration pattern: when it starts and how long it lasts (ms). */
type Pulse = { at: number; ms: number };

/** Pulse lengths the web app sends: from a dry key click to the wooden "tock". */
const SHORTEST = 6;
const LONGEST = 24;

/**
 * Plays vibration patterns on the iPhone's Taptic Engine. The patterns are
 * the ones navigator.vibrate takes ([pulse, pause, pulse, …] in ms); the web
 * app works each one out from the sound it plays (hapticPattern in
 * src/services/SoundEngine.ts), so a longer pulse stands for a heavier,
 * deeper sound. Each pulse becomes a tap, stronger and duller the longer it
 * is: the key is light and crisp, erasing is softer and deeper, a quantity
 * step a dull knock, finishing two crisp taps.
 */
export class TapticHaptics {
  private engine: CHHapticEngine | null = null;
  private running = false;
  private fallback: UIImpactFeedbackGenerator | null = null;

  /** Start the engine early, so the first tap isn't late. */
  warmUp() {
    this.startEngine();
  }

  play(pattern: readonly number[]) {
    const pulses = TapticHaptics.pulses(pattern);
    if (!pulses.length) return;
    if (!this.playCoreHaptics(pulses)) this.playImpacts(pulses);
  }

  /** [pulse, pause, pulse, …] → each pulse with its start time. */
  static pulses(pattern: readonly number[]): Pulse[] {
    const pulses: Pulse[] = [];
    let at = 0;
    pattern.forEach((ms, i) => {
      if (!(ms >= 0)) return;
      if (i % 2 === 0 && ms > 0) pulses.push({ at, ms });
      at += ms;
    });
    return pulses;
  }

  /** 0 for the shortest pulse, 1 for the longest. */
  private static weight(ms: number): number {
    return Math.min(1, Math.max(0, (ms - SHORTEST) / (LONGEST - SHORTEST)));
  }

  /** Longer pulses (heavier sounds) tap harder… */
  static intensity(ms: number): number {
    return 0.55 + 0.4 * TapticHaptics.weight(ms);
  }

  /** …and duller: sharpness follows the pitch of the sound. */
  static sharpness(ms: number): number {
    return 0.85 - 0.75 * TapticHaptics.weight(ms);
  }

  private startEngine(): CHHapticEngine | null {
    try {
      if (!this.engine) {
        if (!CHHapticEngine.capabilitiesForHardware().supportsHaptics) return null;
        const engine = CHHapticEngine.alloc().initAndReturnError();
        engine.playsHapticsOnly = true;
        // iOS stops the engine (app in the background, audio interruption)
        // or resets it: start it again on the next tap
        engine.stoppedHandler = () => (this.running = false);
        engine.resetHandler = () => (this.running = false);
        this.engine = engine;
      }
      if (!this.running) {
        this.engine.startAndReturnError();
        this.running = true;
      }
      return this.engine;
    } catch {
      this.engine = null;
      this.running = false;
      return null;
    }
  }

  /** The whole pattern as one Core Haptics pattern: exact timing. */
  private playCoreHaptics(pulses: Pulse[]): boolean {
    const engine = this.startEngine();
    if (!engine) return false;
    try {
      const events = pulses.map(({ at, ms }) =>
        CHHapticEvent.alloc().initWithEventTypeParametersRelativeTime(
          CHHapticEventTypeHapticTransient,
          [
            CHHapticEventParameter.alloc().initWithParameterIDValue(CHHapticEventParameterIDHapticIntensity, TapticHaptics.intensity(ms)),
            CHHapticEventParameter.alloc().initWithParameterIDValue(CHHapticEventParameterIDHapticSharpness, TapticHaptics.sharpness(ms)),
          ],
          at / 1000
        )
      );
      const pattern = CHHapticPattern.alloc().initWithEventsParametersError(events, []);
      const player = engine.createPlayerWithPatternError(pattern);
      if (!player) return false;
      player.startAtTimeError(0);
      return true;
    } catch {
      this.running = false;
      return false;
    }
  }

  /** Without Core Haptics: one UIKit impact per pulse. */
  private playImpacts(pulses: Pulse[]) {
    const generator = (this.fallback ??= UIImpactFeedbackGenerator.alloc().initWithStyle(UIImpactFeedbackStyle.Rigid));
    for (const { at, ms } of pulses) {
      const tap = () => generator.impactOccurredWithIntensity(TapticHaptics.intensity(ms));
      if (at === 0) tap();
      else setTimeout(tap, at);
    }
  }
}
