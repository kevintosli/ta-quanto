import { Units } from "./Item";
import { Money } from "./Money";
const NEW = { kind: "new" };
/**
 * The product being typed on the keypad: name, quantity and unit price.
 * Immutable: each keystroke returns a new draft.
 */
export class Draft {
    data;
    static EMPTY = new Draft({
        name: "",
        units: Units.MIN,
        price: Money.ZERO,
        target: NEW,
        replacePrice: false,
        replaceUnits: false,
    });
    constructor(data) {
        this.data = data;
    }
    /** Start editing a product of the cart. */
    static forEdit(item) {
        return Draft.from(item, { kind: "edit", id: item.id }, false);
    }
    /** Start buying a product of the shopping list, at its last known price. */
    static forWishlist(item) {
        return Draft.from(item, { kind: "wishlist", id: item.id }, true);
    }
    static from(item, target, replacePrice) {
        return new Draft({
            name: item.name,
            units: Units.clamp(item.units),
            price: Money.fromCents(item.priceCents),
            target,
            replacePrice,
            replaceUnits: false,
        });
    }
    get name() {
        return this.data.name;
    }
    get units() {
        return this.data.units;
    }
    get price() {
        return this.data.price;
    }
    get target() {
        return this.data.target;
    }
    get isEditing() {
        return this.data.target.kind === "edit";
    }
    /** The cart product being edited, if any. */
    get editingId() {
        return this.data.target.kind === "edit" ? this.data.target.id : null;
    }
    /** A product can only be added once it has a price. */
    get isReady() {
        return !this.data.price.isZero;
    }
    get lineTotal() {
        return this.data.price.times(this.data.units);
    }
    withName(name) {
        return this.with({ name });
    }
    /** Type one price digit; null when the price would get too long. */
    typePriceDigit(digit) {
        const base = this.data.replacePrice ? Money.ZERO : this.data.price;
        const price = base.withDigit(digit);
        return price && this.with({ price, replacePrice: false });
    }
    erasePriceDigit() {
        return this.with({ price: this.data.price.withoutLastDigit(), replacePrice: false });
    }
    withUnits(units) {
        return this.with({ units: Units.clamp(units), replaceUnits: false });
    }
    /** One more (+1) or one less (−1), within 1…99. */
    stepUnits(direction) {
        return this.withUnits(this.data.units + direction);
    }
    /** The keypad now types the quantity: the first digit replaces it. */
    startTypingUnits() {
        return this.with({ replaceUnits: true });
    }
    /** Type one quantity digit; null when it would go past the maximum. */
    typeUnitsDigit(digit) {
        const units = this.data.replaceUnits ? digit : this.data.units * 10 + digit;
        if (units > Units.MAX)
            return null;
        // 0 alone is not a quantity, but it can start one ("0" then "5" = 5)
        return this.with({ units: Math.max(Units.MIN, units), replaceUnits: units === 0 });
    }
    eraseUnitsDigit() {
        return this.with({ units: Math.max(Units.MIN, Math.floor(this.data.units / 10)), replaceUnits: this.data.units < 10 });
    }
    /** The product to save, with the name tidied up. */
    toFields() {
        return { name: this.data.name.trim(), units: this.data.units, priceCents: this.data.price.cents };
    }
    with(changes) {
        return new Draft({ ...this.data, ...changes });
    }
}
