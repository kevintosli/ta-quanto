const AMOUNT = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});
/**
 * An amount of Brazilian reais, kept as whole cents to avoid floating point
 * surprises. Immutable: every operation returns a new value.
 *
 * Typing works like a calculator: each digit shifts in from the right, so
 * 1, 2, 5, 0 reads R$ 0,01 → 0,12 → 1,25 → 12,50.
 */
export class Money {
    cents;
    static ZERO = new Money(0);
    constructor(cents) {
        this.cents = cents;
    }
    static fromCents(cents) {
        if (!Number.isSafeInteger(cents) || cents < 0) {
            throw new RangeError(`Invalid amount: ${cents}`);
        }
        return cents === 0 ? Money.ZERO : new Money(cents);
    }
    static sum(amounts) {
        let cents = 0;
        for (const amount of amounts)
            cents += amount.cents;
        return Money.fromCents(cents);
    }
    get isZero() {
        return this.cents === 0;
    }
    /**
     * The amount with one more digit typed. There is no price limit: null
     * only when the number gets too long to keep exact (over 15 digits).
     */
    withDigit(digit) {
        const next = this.cents * 10 + digit;
        return Number.isSafeInteger(next) ? Money.fromCents(next) : null;
    }
    /** The amount with its last typed digit erased. */
    withoutLastDigit() {
        return Money.fromCents(Math.floor(this.cents / 10));
    }
    times(factor) {
        return Money.fromCents(this.cents * factor);
    }
    equals(other) {
        return this.cents === other.cents;
    }
    /** "24,50": the design shows amounts without the currency symbol. */
    format() {
        return AMOUNT.format(this.cents / 100);
    }
    /** "R$ 24,50", for messages and screen readers. */
    formatBRL() {
        return `R$ ${this.format()}`;
    }
}
