/**
 * Plays a vibration pattern (see hapticPattern in SoundEngine.ts) on the
 * phone. Android browsers have navigator.vibrate. Safari has no vibration
 * API, but since iOS 18 the Taptic Engine taps when a switch control
 * (`<input type="checkbox" switch>`) is toggled, also through its label:
 * one light tap per pulse, at the pattern's moments (iOS can't vary its
 * length).
 *
 * iOS only taps inside a user gesture, and for touches that is the END of
 * the touch (like audio), while number keys act as the finger goes down.
 * So a pattern asked for during a touch start waits for that touch's end.
 */
export class Haptics {
  private label: HTMLLabelElement | null = null;
  private pending: readonly number[] | null = null;

  private static get vibrationApi(): boolean {
    return typeof navigator !== "undefined" && "vibrate" in navigator;
  }

  /** iPhone or iPad (iPadOS reports a Mac with touch). Taps need iOS 18+. */
  private static get ios(): boolean {
    if (typeof navigator === "undefined") return false;
    return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  static get supported(): boolean {
    return Haptics.vibrationApi || Haptics.ios;
  }

  /** [pulse, pause, pulse, …] in ms, like navigator.vibrate. */
  play(pattern: readonly number[]) {
    if (!pattern.length) return;
    if (Haptics.vibrationApi) {
      navigator.vibrate([...pattern]);
      return;
    }
    if (!Haptics.ios) return;
    if (Haptics.touchStarting()) this.waitForTouchEnd(pattern);
    else this.tapPattern(pattern);
  }

  /** Inside a touch start, which iOS doesn't count as a user gesture. */
  private static touchStarting(): boolean {
    const type = (window.event as Event | undefined)?.type;
    return type === "pointerdown" || type === "touchstart";
  }

  private waitForTouchEnd(pattern: readonly number[]) {
    // Several requests in one touch (a held key repeating): the last one wins
    const first = this.pending === null;
    this.pending = pattern;
    if (!first) return;
    const flush = () => {
      document.removeEventListener("touchend", flush, true);
      document.removeEventListener("pointerup", flush, true);
      document.removeEventListener("click", flush, true);
      const next = this.pending;
      this.pending = null;
      if (next) this.tapPattern(next);
    };
    document.addEventListener("touchend", flush, true);
    document.addEventListener("pointerup", flush, true);
    document.addEventListener("click", flush, true);
  }

  private tapPattern(pattern: readonly number[]) {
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
      // Rendered but invisible (not display: none): the tap comes from the
      // switch control itself
      const label = document.createElement("label");
      label.setAttribute("aria-hidden", "true");
      label.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.setAttribute("switch", "");
      input.tabIndex = -1;
      label.append(input);
      // Its clicks are ours alone: nothing else on the page reacts to them
      label.addEventListener("click", (event) => event.stopPropagation());
      document.body.append(label);
      this.label = label;
    }
    this.label.click();
  }
}

export const haptics = new Haptics();
