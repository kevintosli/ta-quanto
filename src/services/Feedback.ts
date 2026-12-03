import type { Settings } from "../state/State";
import type { Haptics } from "./Haptics";
import { hapticPattern, type SoundEngine, type SoundName } from "./SoundEngine";

/**
 * Touch feedback: each moment plays its sound and the vibration that
 * imitates it (both from SoundEngine.ts), each as the person's settings
 * allow. Built anew whenever the settings change.
 */
export class Feedback {
  constructor(
    private readonly settings: Settings,
    private readonly sound: SoundEngine,
    private readonly haptics: Haptics
  ) {}

  /** Unlock audio; call from a touch before the first sound. */
  prime() {
    if (this.settings.sound) this.sound.prime();
  }

  /**
   * key: a number key · erase: ⌫, C/AC, deleting · step: the quantity
   * changed by one, a swipe reached "delete", a menu opened · finish: the
   * purchase was saved.
   */
  play(name: SoundName) {
    if (this.settings.sound) this.sound.play(name);
    if (this.settings.haptics) this.haptics.play(hapticPattern(name));
  }
}
