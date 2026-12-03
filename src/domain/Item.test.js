import { describe, expect, it } from "vitest";
import { ItemList, Units } from "./Item";
const rice = { name: "Arroz", units: 2, priceCents: 1259 };
const beans = { name: "Feijão", units: 1, priceCents: 799 };
describe("ItemList", () => {
    it("adds, updates, removes and totals products without changing itself", () => {
        const empty = new ItemList();
        const list = empty.add(rice, "r").add(beans, "b");
        expect(empty.isEmpty).toBe(true);
        expect(list.total().cents).toBe(2 * 1259 + 799);
        expect(list.units()).toBe(3);
        expect(list.update("b", { ...beans, units: 3 }).find("b")?.units).toBe(3);
        expect(list.remove("r").items.map((i) => i.name)).toEqual(["Feijão"]);
    });
    it("copies products with new ids", () => {
        const list = new ItemList().add(rice, "r");
        const copies = new ItemList().addCopies(list.items);
        expect(copies.items[0]).toMatchObject(rice);
        expect(copies.items[0].id).not.toBe("r");
    });
});
describe("Units", () => {
    it("clamps quantities to 1…99", () => {
        expect(Units.clamp(0)).toBe(1);
        expect(Units.clamp(500)).toBe(99);
        expect(Units.clamp(Number.NaN)).toBe(1);
        expect(Units.describe(1)).toBe("1 unidade");
    });
});
