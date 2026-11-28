// Prices are kept as whole cents to avoid floating point surprises.
// Typing works like a calculator: every digit shifts in from the right,
// so 1, 2, 5, 0 reads R$ 0,01 → 0,12 → 1,25 → 12,50.

/** Largest value that still accepts another digit (R$ 1.000,00). */
const LAST_ACCEPTING_CENTS = 100_000;

/** Returns the new value, or null when the price can't grow any more. */
export function typeDigit(cents: number, digit: number): number | null {
  if (cents > LAST_ACCEPTING_CENTS) return null;
  return cents * 10 + digit;
}

export function eraseDigit(cents: number): number {
  return Math.floor(cents / 10);
}

const AMOUNT = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** "24,50" — the symbol is shown apart in the design. */
export function formatAmount(cents: number): string {
  return AMOUNT.format(cents / 100);
}

/** "R$ 24,50" with a normal space, for titles and messages. */
export function formatBRL(cents: number): string {
  return `R$ ${formatAmount(cents)}`;
}
