import { describe, expect, it } from "vitest";
import { eraseDigit, formatAmount, formatBRL, priceJoke, typeDigit } from "./money";

describe("price typing", () => {
  it("shifts digits in from the right like a calculator", () => {
    let cents = 0;
    for (const d of [1, 2, 5, 0]) cents = typeDigit(cents, d)!;
    expect(cents).toBe(1250);
    expect(formatAmount(cents)).toBe("12,50");
  });

  it("erases the last digit", () => {
    expect(eraseDigit(1250)).toBe(125);
    expect(eraseDigit(5)).toBe(0);
    expect(eraseDigit(0)).toBe(0);
  });

  it("has no price limit", () => {
    expect(typeDigit(100_001, 9)).toBe(1_000_019);
    expect(typeDigit(123_456_789, 0)).toBe(1_234_567_890);
  });

  it("only refuses numbers too long to keep exact", () => {
    expect(typeDigit(Number.MAX_SAFE_INTEGER, 9)).toBeNull();
  });

  it("jokes once when the price crosses an absurd mark", () => {
    expect(priceJoke(99_999, 999_990)).toBeNull(); // R$ 9.999,90
    expect(priceJoke(100_000, 1_000_001)).toMatch(/mercado inteiro/); // R$ 10 mil
    expect(priceJoke(1_000_001, 10_000_012)).toBeNull(); // already past it
    expect(priceJoke(10_000_000, 100_000_005)).toMatch(/motorista/); // R$ 1 milhão
  });

  it("formats in Brazilian reais", () => {
    expect(formatBRL(17600)).toBe("R$ 176,00");
    expect(formatAmount(123456)).toBe("1.234,56");
  });
});
