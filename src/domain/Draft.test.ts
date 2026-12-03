import { describe, expect, it } from "vitest";
import { Draft } from "./Draft";

const item = { id: "a", name: "Arroz", units: 2, priceCents: 1890 };

describe("Draft", () => {
  it("starts empty and becomes ready once it has a price", () => {
    expect(Draft.EMPTY.isReady).toBe(false);
    const d = Draft.EMPTY.typePriceDigit(5)!;
    expect(d.isReady).toBe(true);
    expect(d.price.cents).toBe(5);
  });

  it("edits a product of the cart, digits append to its price", () => {
    const d = Draft.forEdit(item);
    expect(d.editingId).toBe("a");
    expect(d.typePriceDigit(0)!.price.cents).toBe(18900);
  });

  it("replaces the estimated price of a shopping-list product on the first digit", () => {
    const d = Draft.forWishlist(item);
    expect(d.target).toEqual({ kind: "wishlist", id: "a" });
    const typed = d.typePriceDigit(7)!.typePriceDigit(5)!;
    expect(typed.price.cents).toBe(75);
  });

  it("keeps the quantity within 1…99", () => {
    expect(Draft.EMPTY.stepUnits(-1).units).toBe(1);
    expect(Draft.EMPTY.withUnits(500).units).toBe(99);
    expect(Draft.EMPTY.withUnits(98).stepUnits(1).stepUnits(1).units).toBe(99);
  });

  it("types a quantity, replacing it first and refusing past 99", () => {
    let d = Draft.EMPTY.withUnits(3).startTypingUnits();
    d = d.typeUnitsDigit(1)!.typeUnitsDigit(2)!;
    expect(d.units).toBe(12);
    expect(d.typeUnitsDigit(0)).toBeNull();
    expect(d.eraseUnitsDigit().units).toBe(1);
  });

  it("tidies the name when saved", () => {
    const fields = Draft.EMPTY.withName("  Café ").typePriceDigit(9)!.toFields();
    expect(fields).toEqual({ name: "Café", units: 1, priceCents: 9 });
  });
});

describe("Draft.clearPrice", () => {
  it("zeroes the price and keeps the rest", () => {
    const d = Draft.EMPTY.withName("Pão").typePriceDigit(5)!.typePriceDigit(0)!.stepUnits(1).clearPrice();
    expect(d.price.isZero).toBe(true);
    expect(d.name).toBe("Pão");
    expect(d.units).toBe(2);
  });
});
