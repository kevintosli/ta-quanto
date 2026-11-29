// Prices are kept as whole cents to avoid floating point surprises.
// Typing works like a calculator: every digit shifts in from the right,
// so 1, 2, 5, 0 reads R$ 0,01 → 0,12 → 1,25 → 12,50.

/**
 * Returns the new value. There is no price limit: null only when the number
 * would get too long to keep exact (over 15 digits), which no real price
 * reaches.
 */
export function typeDigit(cents: number, digit: number): number | null {
  const next = cents * 10 + digit;
  return Number.isSafeInteger(next) ? next : null;
}

/** A joke for each absurd price, shown once when the typed price crosses it. */
const PRICE_JOKES: [cents: number, joke: string][] = [
  [1_000_000, "Eita! Vai levar o mercado inteiro?"], // R$ 10 mil
  [100_000_000, "R$ 1 milhão? Esse carrinho vem com motorista?"],
  [100_000_000_000, "Um bilhão… o caixa vai precisar sentar."],
];

/** The joke for a price that just went past one of the marks, if any. */
export function priceJoke(before: number, after: number): string | null {
  let joke: string | null = null;
  for (const [mark, text] of PRICE_JOKES) if (before < mark && after >= mark) joke = text;
  return joke;
}

/** What to say when the price can't take another digit. */
export const TOO_LONG_JOKE = "Esse preço não cabe nem na calculadora!";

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
