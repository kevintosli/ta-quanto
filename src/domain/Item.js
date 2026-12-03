import { Ids } from "./Ids";
import { Money } from "./Money";
/** The quantity of a product: a whole number from 1 to 99. */
export class Units {
    static MIN = 1;
    static MAX = 99;
    static clamp(units) {
        if (!Number.isFinite(units))
            return Units.MIN;
        return Math.min(Units.MAX, Math.max(Units.MIN, Math.round(units)));
    }
    static isValid(units) {
        return Number.isInteger(units) && units >= Units.MIN && units <= Units.MAX;
    }
    /** "1 unidade", "3 unidades". */
    static describe(units) {
        return `${units} ${units === 1 ? "unidade" : "unidades"}`;
    }
}
/** Price of one unit times the quantity. */
export const lineTotal = (item) => Money.fromCents(item.priceCents).times(item.units);
/** "Arroz" or "Sem nome". */
export const displayName = (item) => item.name || "Sem nome";
/**
 * An ordered, immutable list of products (the cart or the shopping list).
 * Every change returns a new list, so it fits React state and the reducer.
 */
export class ItemList {
    items;
    constructor(items = []) {
        this.items = items;
    }
    get size() {
        return this.items.length;
    }
    get isEmpty() {
        return this.items.length === 0;
    }
    find(id) {
        return this.items.find((item) => item.id === id);
    }
    has(id) {
        return this.items.some((item) => item.id === id);
    }
    /** Sum of every line total. */
    total() {
        return Money.sum(this.items.map(lineTotal));
    }
    /** Number of units of every product together. */
    units() {
        return this.items.reduce((sum, item) => sum + item.units, 0);
    }
    add(fields, id = Ids.next()) {
        return new ItemList([...this.items, { ...fields, id }]);
    }
    /** Append copies of other products, each with a new id. */
    addCopies(items) {
        return new ItemList([...this.items, ...items.map((item) => ({ ...copyFields(item), id: Ids.next() }))]);
    }
    update(id, fields) {
        return new ItemList(this.items.map((item) => (item.id === id ? { ...fields, id } : item)));
    }
    remove(id) {
        return new ItemList(this.items.filter((item) => item.id !== id));
    }
    toArray() {
        return [...this.items];
    }
}
const copyFields = ({ name, units, priceCents }) => ({ name, units, priceCents });
