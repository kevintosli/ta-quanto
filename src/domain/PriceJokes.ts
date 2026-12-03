import type { Money } from "./Money";

/** A joke for each absurd price, told once when the typed price crosses it. */
export class PriceJokes {
  private static readonly MARKS: readonly [cents: number, joke: string][] = [
    [1_000_000, "Eita! Vai levar o mercado inteiro?"], // R$ 10 mil
    [100_000_000, "R$ 1 milhão? Esse carrinho vem com motorista?"],
    [100_000_000_000, "Um bilhão… o caixa vai precisar sentar."],
  ];

  /** What to say when the price can't take another digit. */
  static readonly TOO_LONG = "Esse preço não cabe nem na calculadora!";

  /** The joke for a price that just went past one of the marks, if any. */
  static crossed(before: Money, after: Money): string | null {
    let joke: string | null = null;
    for (const [mark, text] of PriceJokes.MARKS) {
      if (before.cents < mark && after.cents >= mark) joke = text;
    }
    return joke;
  }
}
