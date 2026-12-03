import { describe, expect, it } from "vitest";
import { Money } from "./Money";
import { PriceJokes } from "./PriceJokes";
const typed = (...digits) => digits.reduce((m, d) => m.withDigit(d), Money.ZERO);
describe("Money", () => {
    it("shifts typed digits in from the right like a calculator", () => {
        expect(typed(1, 2, 5, 0).cents).toBe(1250);
        expect(typed(1, 2, 5, 0).format()).toBe("12,50");
    });
    it("erases the last digit", () => {
        expect(Money.fromCents(1250).withoutLastDigit().cents).toBe(125);
        expect(Money.fromCents(5).withoutLastDigit().isZero).toBe(true);
        expect(Money.ZERO.withoutLastDigit().isZero).toBe(true);
    });
    it("has no price limit, only refuses numbers too long to keep exact", () => {
        expect(Money.fromCents(123_456_789).withDigit(0)?.cents).toBe(1_234_567_890);
        expect(Money.fromCents(Number.MAX_SAFE_INTEGER).withDigit(9)).toBeNull();
    });
    it("rejects invalid amounts", () => {
        expect(() => Money.fromCents(-1)).toThrow(RangeError);
        expect(() => Money.fromCents(1.5)).toThrow(RangeError);
    });
    it("adds, multiplies and formats in Brazilian reais", () => {
        expect(Money.sum([Money.fromCents(100), Money.fromCents(250)]).cents).toBe(350);
        expect(Money.fromCents(1259).times(2).cents).toBe(2518);
        expect(Money.fromCents(17600).formatBRL()).toBe("R$ 176,00");
        expect(Money.fromCents(123456).format()).toBe("1.234,56");
    });
});
describe("PriceJokes", () => {
    const joke = (before, after) => PriceJokes.crossed(Money.fromCents(before), Money.fromCents(after));
    it("jokes once when the price crosses an absurd mark", () => {
        expect(joke(99_999, 999_990)).toBeNull(); // R$ 9.999,90
        expect(joke(100_000, 1_000_001)).toMatch(/mercado inteiro/); // R$ 10 mil
        expect(joke(1_000_001, 10_000_012)).toBeNull(); // already past it
        expect(joke(10_000_000, 100_000_005)).toMatch(/motorista/); // R$ 1 milhão
    });
});
