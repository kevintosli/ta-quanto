import { describe, expect, it } from "vitest";
import { reducer } from "./reducer";
import { itemFromLegacy, itemToLegacy } from "./storage";
import { cartTotal, cartUnits, type State } from "./types";

const empty: State = {
  cart: [],
  history: [],
  settings: { theme: "system", haptics: true, sound: true },
  undo: null,
};
const rice = { name: "Arroz", units: 2, priceCents: 1259 };
const beans = { name: "Feijão", units: 1, priceCents: 799 };

describe("cart", () => {
  it("adds, updates and totals products", () => {
    let s = reducer(empty, { type: "add", item: rice });
    s = reducer(s, { type: "add", item: beans });
    expect(cartTotal(s.cart)).toBe(2 * 1259 + 799);
    expect(cartUnits(s.cart)).toBe(3);
    s = reducer(s, { type: "update", id: s.cart[1].id, item: { ...beans, units: 3 } });
    expect(s.cart[1].units).toBe(3);
  });

  it("removes a product and can undo it in place", () => {
    let s = reducer(empty, { type: "add", item: rice });
    s = reducer(s, { type: "add", item: beans });
    const order = s.cart.map((i) => i.name);
    s = reducer(s, { type: "remove", id: s.cart[0].id });
    expect(s.cart.map((i) => i.name)).toEqual(["Feijão"]);
    s = reducer(s, { type: "undo" });
    expect(s.cart.map((i) => i.name)).toEqual(order);
    expect(s.undo).toBeNull();
  });
});

describe("history", () => {
  it("finishing the cart saves it as a purchase, undo brings it back", () => {
    let s = reducer(empty, { type: "add", item: rice });
    s = reducer(s, { type: "finish", now: "2026-11-28T10:00:00.000Z" });
    expect(s.cart).toEqual([]);
    expect(s.history).toHaveLength(1);
    expect(s.history[0].items[0].name).toBe("Arroz");
    s = reducer(s, { type: "undo" });
    expect(s.cart).toHaveLength(1);
    expect(s.history).toHaveLength(0);
  });

  it("does not record empty purchases", () => {
    expect(reducer(empty, { type: "finish", now: "x" })).toBe(empty);
  });

  it("reuses an old purchase by adding its products to the cart", () => {
    let s = reducer(empty, { type: "add", item: rice });
    s = reducer(s, { type: "finish", now: "x" });
    s = reducer(s, { type: "add", item: beans });
    s = reducer(s, { type: "history/reuse", id: s.history[0].id });
    expect(s.cart.map((i) => i.name)).toEqual(["Feijão", "Arroz"]);
    expect(new Set(s.cart.map((i) => i.id)).size).toBe(2);
  });

  it("removes and clears purchases with undo", () => {
    let s = reducer(empty, { type: "add", item: rice });
    s = reducer(s, { type: "finish", now: "x" });
    s = reducer(s, { type: "history/clear" });
    expect(s.history).toHaveLength(0);
    s = reducer(s, { type: "undo" });
    expect(s.history).toHaveLength(1);
  });
});

describe("storage compatibility with the previous app", () => {
  it("reads the old cart_list format", () => {
    const item = itemFromLegacy({ name: "Ovos", units: 2, price: "12.50", selected: true });
    expect(item).toMatchObject({ name: "Ovos", units: 2, priceCents: 1250 });
  });

  it("writes the same format back", () => {
    expect(itemToLegacy({ id: "a", name: "Ovos", units: 2, priceCents: 1250 })).toEqual({
      name: "Ovos",
      units: 2,
      price: "12.50",
      selected: false,
    });
  });

  it("skips broken entries and keeps quantities in range", () => {
    expect(itemFromLegacy({ name: "x", price: "abc" })).toBeNull();
    expect(itemFromLegacy({ name: "x", units: 500, price: "1" })?.units).toBe(99);
    expect(itemFromLegacy({ name: 3, units: 0, price: "1" })).toMatchObject({ name: "", units: 1 });
  });
});
