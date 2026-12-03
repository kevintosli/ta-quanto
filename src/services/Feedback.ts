import type { Settings } from "../state/State";
import type { SoundEngine } from "./SoundEngine";

/**
 * Touch feedback (sound and vibration), following the person's settings.
 * Built anew whenever the settings change.
 */
export class Feedback {
  constructor(
    private readonly settings: Settings,
    private readonly sound: SoundEngine
  ) {}

  static get canVibrate(): boolean {
    return typeof navigator !== "undefined" && "vibrate" in navigator;
  }

  /** Unlock audio; call from a touch before the first sound. */
  prime() {
    if (this.settings.sound) this.sound.prime();
  }

  /** A number key was pressed. */
  key() {
    if (this.settings.sound) this.sound.play("key");
  }

  /** ⌫ or C/AC was pressed. */
  erase() {
    if (this.settings.sound) this.sound.play("erase");
  }

  /** The quantity changed by one step. */
  step() {
    if (this.settings.sound) this.sound.play("step");
    this.vibrate(5);
  }

  vibrate(ms = 8) {
    if (this.settings.haptics && Feedback.canVibrate) navigator.vibrate(ms);
  }
}
