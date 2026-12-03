import { Units, type Item, type ItemFields } from "./Item";
import { Money } from "./Money";

/** What the product being typed will become once confirmed. */
export type DraftTarget =
  | { kind: "new" }
  /** Changes a product already in the cart. */
  | { kind: "edit"; id: string }
  /** Buys a product of the shopping list (it leaves the list when added). */
  | { kind: "wishlist"; id: string };

type DraftData = {
  name: string;
  units: number;
  price: Money;
  target: DraftTarget;
  /** The next price digit starts a new price (an estimate from the list). */
  replacePrice: boolean;
  /** The next quantity digit starts a new quantity. */
  replaceUnits: boolean;
};

const NEW: DraftTarget = { kind: "new" };

/**
 * The product being typed on the keypad: name, quantity and unit price.
 * Immutable: each keystroke returns a new draft.
 */
export class Draft {
  static readonly EMPTY = new Draft({
    name: "",
    units: Units.MIN,
    price: Money.ZERO,
    target: NEW,
    replacePrice: false,
    replaceUnits: false,
  });

  private constructor(private readonly data: DraftData) {}

  /** Start editing a product of the cart. */
  static forEdit(item: Item): Draft {
    return Draft.from(item, { kind: "edit", id: item.id }, false);
  }

  /** Start buying a product of the shopping list, at its last known price. */
  static forWishlist(item: Item): Draft {
    return Draft.from(item, { kind: "wishlist", id: item.id }, true);
  }

  private static from(item: Item, target: DraftTarget, replacePrice: boolean): Draft {
    return new Draft({
      name: item.name,
      units: Units.clamp(item.units),
      price: Money.fromCents(item.priceCents),
      target,
      replacePrice,
      replaceUnits: false,
    });
  }

  get name(): string {
    return this.data.name;
  }
  get units(): number {
    return this.data.units;
  }
  get price(): Money {
    return this.data.price;
  }
  get target(): DraftTarget {
    return this.data.target;
  }
  get isEditing(): boolean {
    return this.data.target.kind === "edit";
  }
  /** The cart product being edited, if any. */
  get editingId(): string | null {
    return this.data.target.kind === "edit" ? this.data.target.id : null;
  }
  /** A product can only be added once it has a price. */
  get isReady(): boolean {
    return !this.data.price.isZero;
  }
  get lineTotal(): Money {
    return this.data.price.times(this.data.units);
  }

  withName(name: string): Draft {
    return this.with({ name });
  }

  /** Type one price digit; null when the price would get too long. */
  typePriceDigit(digit: number): Draft | null {
    const base = this.data.replacePrice ? Money.ZERO : this.data.price;
    const price = base.withDigit(digit);
    return price && this.with({ price, replacePrice: false });
  }

  erasePriceDigit(): Draft {
    return this.with({ price: this.data.price.withoutLastDigit(), replacePrice: false });
  }

  /** "C": the price goes back to zero (name and quantity stay). */
  clearPrice(): Draft {
    return this.with({ price: Money.ZERO, replacePrice: false });
  }

  withUnits(units: number): Draft {
    return this.with({ units: Units.clamp(units), replaceUnits: false });
  }

  /** One more (+1) or one less (−1), within 1…99. */
  stepUnits(direction: 1 | -1): Draft {
    return this.withUnits(this.data.units + direction);
  }

  /** The keypad now types the quantity: the first digit replaces it. */
  startTypingUnits(): Draft {
    return this.with({ replaceUnits: true });
  }

  /** Type one quantity digit; null when it would go past the maximum. */
  typeUnitsDigit(digit: number): Draft | null {
    const units = this.data.replaceUnits ? digit : this.data.units * 10 + digit;
    if (units > Units.MAX) return null;
    // 0 alone is not a quantity, but it can start one ("0" then "5" = 5)
    return this.with({ units: Math.max(Units.MIN, units), replaceUnits: units === 0 });
  }

  eraseUnitsDigit(): Draft {
    return this.with({ units: Math.max(Units.MIN, Math.floor(this.data.units / 10)), replaceUnits: this.data.units < 10 });
  }

  /** The product to save, with the name tidied up. */
  toFields(): ItemFields {
    return { name: this.data.name.trim(), units: this.data.units, priceCents: this.data.price.cents };
  }

  private with(changes: Partial<DraftData>): Draft {
    return new Draft({ ...this.data, ...changes });
  }
}
