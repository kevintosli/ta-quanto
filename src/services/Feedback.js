/**
 * Touch feedback (sound and vibration), following the person's settings.
 * Built anew whenever the settings change.
 */
export class Feedback {
    settings;
    sound;
    constructor(settings, sound) {
        this.settings = settings;
        this.sound = sound;
    }
    static get canVibrate() {
        return typeof navigator !== "undefined" && "vibrate" in navigator;
    }
    /** Unlock audio; call from a touch before the first sound. */
    prime() {
        if (this.settings.sound)
            this.sound.prime();
    }
    /** A number key was pressed. */
    key() {
        if (this.settings.sound)
            this.sound.keyClick();
    }
    /** The quantity changed by one step. */
    step() {
        if (this.settings.sound)
            this.sound.tick();
        this.vibrate(5);
    }
    vibrate(ms = 8) {
        if (this.settings.haptics && Feedback.canVibrate)
            navigator.vibrate(ms);
    }
}
