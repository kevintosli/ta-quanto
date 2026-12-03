/**
 * Plays a vibration pattern (see hapticPattern in SoundEngine.ts) where the
 * browser can vibrate: Android has navigator.vibrate. iPhones don't let web
 * apps vibrate (Safari has no vibration API), so there it does nothing and
 * Ajustes says so.
 */
export class Haptics {
  static get supported(): boolean {
    return typeof navigator !== "undefined" && "vibrate" in navigator;
  }

  /** [pulse, pause, pulse, …] in ms, like navigator.vibrate. */
  play(pattern: readonly number[]) {
    if (pattern.length && Haptics.supported) navigator.vibrate([...pattern]);
  }
}

export const haptics = new Haptics();
