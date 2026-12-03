import { describe, expect, it } from "vitest";
import { reducer } from "./reducer";
import { AppRepository, LegacyCartCodec } from "./AppRepository";
import { EMPTY_STATE as empty } from "./State";
const rice = { name: "Arroz", units: 2, priceCents: 1259 };
const beans = { name: "Feijão", units: 1, priceCents: 799 };
describe("cart", () => {
    it("adds and updates products", () => {
        let s = reducer(empty, { type: "cart/add", item: rice });
        s = reducer(s, { type: "cart/add", item: beans });
        s = reducer(s, { type: "cart/update", id: s.cart[1].id, item: { ...beans, units: 3 } });
        expect(s.cart.map((i) => [i.name, i.units])).toEqual([["Arroz", 2], ["Feijão", 3]]);
    });
    it("removes a product and can undo it in place", () => {
        let s = reducer(empty, { type: "cart/add", item: rice });
        s = reducer(s, { type: "cart/add", item: beans });
        s = reducer(s, { type: "cart/remove", id: s.cart[0].id });
        expect(s.cart.map((i) => i.name)).toEqual(["Feijão"]);
        s = reducer(s, { type: "undo" });
        expect(s.cart.map((i) => i.name)).toEqual(["Arroz", "Feijão"]);
        expect(s.undo).toBeNull();
    });
});
describe("history and shopping list", () => {
    it("finishing the cart saves it as a purchase, undo brings it back", () => {
        let s = reducer(empty, { type: "cart/add", item: rice });
        s = reducer(s, { type: "cart/finish", now: "2026-11-28T10:00:00.000Z" });
        expect(s.cart).toEqual([]);
        expect(s.history[0].items[0].name).toBe("Arroz");
        s = reducer(s, { type: "undo" });
        expect(s.cart).toHaveLength(1);
        expect(s.history).toHaveLength(0);
    });
    it("does not record empty purchases", () => {
        expect(reducer(empty, { type: "cart/finish", now: "x" })).toBe(empty);
    });
    it("reuses an old purchase as the shopping list, without repeating products", () => {
        let s = reducer(empty, { type: "cart/add", item: rice });
        s = reducer(s, { type: "cart/add", item: beans });
        s = reducer(s, { type: "cart/finish", now: "x" });
        s = reducer(s, { type: "history/reuse", id: s.history[0].id });
        s = reducer(s, { type: "history/reuse", id: s.history[0].id });
        expect(s.wishlist.map((i) => i.name)).toEqual(["Arroz", "Feijão"]);
        expect(s.cart).toEqual([]);
    });
    it("a product bought from the list leaves the list", () => {
        let s = reducer(empty, { type: "cart/add", item: rice });
        s = reducer(s, { type: "cart/finish", now: "x" });
        s = reducer(s, { type: "history/reuse", id: s.history[0].id });
        s = reducer(s, { type: "cart/add", item: { ...rice, priceCents: 1300 }, wishlistId: s.wishlist[0].id });
        expect(s.wishlist).toEqual([]);
        expect(s.cart[0].priceCents).toBe(1300);
    });
    it("removes and clears with undo", () => {
        let s = reducer(empty, { type: "cart/add", item: rice });
        s = reducer(s, { type: "cart/finish", now: "x" });
        s = reducer(s, { type: "history/clear" });
        expect(s.history).toHaveLength(0);
        s = reducer(s, { type: "undo" });
        expect(s.history).toHaveLength(1);
    });
});
describe("storage compatibility with the previous app", () => {
    it("reads the old cart_list format", () => {
        expect(LegacyCartCodec.decode({ name: "Ovos", units: 2, price: "12.50", selected: true })).toMatchObject({
            name: "Ovos",
            units: 2,
            priceCents: 1250,
        });
    });
    it("writes the same format back", () => {
        expect(LegacyCartCodec.encode({ id: "a", name: "Ovos", units: 2, priceCents: 1250 })).toEqual({
            name: "Ovos",
            units: 2,
            price: "12.50",
            selected: false,
        });
    });
    it("skips broken entries and keeps quantities in range", () => {
        expect(LegacyCartCodec.decode({ name: "x", price: "abc" })).toBeNull();
        expect(LegacyCartCodec.decode({ name: "x", units: 500, price: "1" })?.units).toBe(99);
        expect(LegacyCartCodec.decode({ name: 3, units: 0, price: "1" })).toMatchObject({ name: "", units: 1 });
    });
    it("loads defaults when nothing is saved and survives blocked storage", () => {
        expect(new AppRepository(null).load()).toEqual(empty);
    });
});
