import { describe, expect, it } from "vitest";
import { eraseDigit, formatAmount, formatBRL, typeDigit } from "./money";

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

  it("stops accepting digits past R$ 1.000,00, like the old app", () => {
    expect(typeDigit(100_000, 9)).toBe(1_000_009);
    expect(typeDigit(100_001, 9)).toBeNull();
  });

  it("formats in Brazilian reais", () => {
    expect(formatBRL(17600)).toBe("R$ 176,00");
    expect(formatAmount(123456)).toBe("1.234,56");
  });
});
