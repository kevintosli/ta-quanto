import { Ids } from "./Ids";
import { Money } from "./Money";

/** What describes a product, without its identity. */
export type ItemFields = {
  name: string;
  units: number;
  /** Price of one unit, in cents. */
  priceCents: number;
};

/** A product in the cart, the shopping list or a past purchase. */
export type Item = ItemFields & { id: string };

/** The quantity of a product: a whole number from 1 to 99. */
export class Units {
  static readonly MIN = 1;
  static readonly MAX = 99;

  static clamp(units: number): number {
    if (!Number.isFinite(units)) return Units.MIN;
    return Math.min(Units.MAX, Math.max(Units.MIN, Math.round(units)));
  }

  static isValid(units: number): boolean {
    return Number.isInteger(units) && units >= Units.MIN && units <= Units.MAX;
  }

  /** "1 unidade", "3 unidades". */
  static describe(units: number): string {
    return `${units} ${units === 1 ? "unidade" : "unidades"}`;
  }
}

/** Price of one unit times the quantity. */
export const lineTotal = (item: ItemFields): Money => Money.fromCents(item.priceCents).times(item.units);

/** "Arroz" or "Sem nome". */
export const displayName = (item: Pick<ItemFields, "name">): string => item.name || "Sem nome";

/**
 * An ordered, immutable list of products (the cart or the shopping list).
 * Every change returns a new list, so it fits React state and the reducer.
 */
export class ItemList {
  constructor(readonly items: readonly Item[] = []) {}

  get size(): number {
    return this.items.length;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  find(id: string): Item | undefined {
    return this.items.find((item) => item.id === id);
  }

  has(id: string): boolean {
    return this.items.some((item) => item.id === id);
  }

  /** Sum of every line total. */
  total(): Money {
    return Money.sum(this.items.map(lineTotal));
  }

  /** Number of units of every product together. */
  units(): number {
    return this.items.reduce((sum, item) => sum + item.units, 0);
  }

  add(fields: ItemFields, id: string = Ids.next()): ItemList {
    return new ItemList([...this.items, { ...fields, id }]);
  }

  /** Append copies of other products, each with a new id. */
  addCopies(items: readonly ItemFields[]): ItemList {
    return new ItemList([...this.items, ...items.map((item) => ({ ...copyFields(item), id: Ids.next() }))]);
  }

  update(id: string, fields: ItemFields): ItemList {
    return new ItemList(this.items.map((item) => (item.id === id ? { ...fields, id } : item)));
  }

  remove(id: string): ItemList {
    return new ItemList(this.items.filter((item) => item.id !== id));
  }

  toArray(): Item[] {
    return [...this.items];
  }
}

const copyFields = ({ name, units, priceCents }: ItemFields): ItemFields => ({ name, units, priceCents });
