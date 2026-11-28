import { describe, expect, it } from "vitest";
import { limiterCurve, MAX_LEVEL } from "./tick";

describe("tick limiter", () => {
  it("never outputs more than 30% of full scale", () => {
    const curve = limiterCurve();
    expect(Math.max(...curve)).toBeCloseTo(MAX_LEVEL);
    expect(Math.min(...curve)).toBeCloseTo(-MAX_LEVEL);
    expect(MAX_LEVEL).toBe(0.3);
  });

  it("passes quiet signals through unchanged", () => {
    const curve = limiterCurve(2001);
    // input 0.1 sits at index (0.1 + 1) / 2 * 2000 = 1100
    expect(curve[1100]).toBeCloseTo(0.1);
    expect(curve[1000]).toBeCloseTo(0);
  });
});
