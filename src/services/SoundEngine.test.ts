import { describe, expect, it } from "vitest";
import { hapticPattern, ROOM, roomEcho, samplePattern, SOUNDS, type SoundName } from "./SoundEngine";

/** Records what a recipe plays instead of making sound. */
function record(name: SoundName) {
  const tones: { pitch: number; decay: number }[] = [];
  const noises: { frequency: number }[] = [];
  SOUNDS[name]({ tone: (_, tone) => tones.push(tone), noise: (_, noise) => noises.push(noise) }, 0);
  return { tones, noises };
}

describe("SOUNDS", () => {
  it("every sound plays something short", () => {
    for (const name of Object.keys(SOUNDS) as SoundName[]) {
      const { tones, noises } = record(name);
      expect(tones.length + noises.length).toBeGreaterThan(0);
      for (const tone of tones) expect(tone.decay).toBeLessThan(0.1);
    }
  });

  it("erasing sounds deeper than a number key", () => {
    const key = record("key");
    const erase = record("erase");
    expect(erase.tones[0].pitch).toBeLessThan(key.tones[0].pitch * 0.7);
    expect(erase.noises[0].frequency).toBeLessThan(key.noises[0].frequency * 0.7);
  });

  it("each sound vibrates like it sounds", () => {
    // One pulse per hit; a deeper, longer sound buzzes longer
    expect(hapticPattern("key")).toEqual([10]);
    expect(hapticPattern("erase")[0]).toBeGreaterThan(hapticPattern("key")[0]);
    // Two clicks 90 ms apart: pulse, pause, pulse
    expect(hapticPattern("finish")).toEqual([10, 80, 10]);
  });

  it("the sample vibrates once per sound, twice for finish", () => {
    const pattern = samplePattern();
    const pulses = pattern.filter((_, i) => i % 2 === 0);
    expect(pulses).toHaveLength(5);
    expect(pattern.every((ms) => ms >= 0)).toBe(true);
  });
});

describe("ROOM", () => {
  it("the echo starts after the pre-delay and fades away", () => {
    let seed = 1;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const rate = 48000;
    const echo = roomEcho(rate, random);
    const start = Math.round(rate * ROOM.preDelay);
    expect(echo).toHaveLength(start + Math.round(rate * ROOM.seconds));
    expect(echo.subarray(0, start).every((v) => v === 0)).toBe(true);
    const level = (from: number, to: number) =>
      Math.sqrt(echo.subarray(from, to).reduce((sum, v) => sum + v * v, 0) / (to - from));
    const tenth = Math.round(echo.length / 10);
    // The last tenth is more than 40 dB under the first
    expect(level(echo.length - tenth, echo.length)).toBeLessThan(level(start, start + tenth) / 100);
  });

  it("the echo doesn't change the vibration", () => {
    expect(hapticPattern("key")).toEqual([10]);
  });
});
