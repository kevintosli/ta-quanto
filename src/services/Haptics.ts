/**
 * Plays a vibration pattern (see hapticPattern in SoundEngine.ts) on the
 * phone. Android browsers have navigator.vibrate. Safari has no vibration
 * API, but iOS 18 taps the Taptic Engine when a switch (an
 * `<input type="checkbox" switch>`) is toggled, also through its label: one
 * light tap per pulse, at the pattern's moments (iOS can't vary its length).
 */
export class Haptics {
  private label: HTMLLabelElement | null = null;

  private static get vibrationApi(): boolean {
    return typeof navigator !== "undefined" && "vibrate" in navigator;
  }

  /** iPhone or iPad whose Safari knows the switch control (17.4+; taps from 18). */
  private static get iosSwitch(): boolean {
    if (typeof document === "undefined") return false;
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    return ios && "switch" in document.createElement("input");
  }

  static get supported(): boolean {
    return Haptics.vibrationApi || Haptics.iosSwitch;
  }

  /** [pulse, pause, pulse, …] in ms, like navigator.vibrate. */
  play(pattern: readonly number[]) {
    if (!pattern.length) return;
    if (Haptics.vibrationApi) {
      navigator.vibrate([...pattern]);
      return;
    }
    if (!Haptics.iosSwitch) return;
    let at = 0;
    pattern.forEach((ms, i) => {
      if (i % 2 === 0) {
        if (at === 0) this.tap();
        else window.setTimeout(() => this.tap(), at);
      }
      at += ms;
    });
  }

  private tap() {
    if (!this.label) {
      const label = document.createElement("label");
      label.setAttribute("aria-hidden", "true");
      label.style.display = "none";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.setAttribute("switch", "");
      input.tabIndex = -1;
      label.append(input);
      document.body.append(label);
      this.label = label;
    }
    this.label.click();
  }
}

export const haptics = new Haptics();
