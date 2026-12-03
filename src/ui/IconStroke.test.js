import { describe, expect, it } from "vitest";
import { IconStroke, KEY_TEXT_PX } from "./IconStroke";
describe("IconStroke", () => {
    it("matches the Geist stem of the text next to the icon", () => {
        expect(IconStroke.width("body")).toBe(1.3);
        expect(IconStroke.width("body-strong")).toBe(1.6);
        expect(IconStroke.width("title")).toBe(1.5);
        expect(IconStroke.width("key")).toBe(Math.round(KEY_TEXT_PX * 0.82) / 10);
    });
    it("applies the optical compensations", () => {
        expect(IconStroke.width("body", { icon: "dot" })).toBe(2);
        expect(IconStroke.width("body", { onLight: true })).toBe(1.5);
    });
    it("shifts ⌫ 3px left at 32px, scaled with the size", () => {
        expect(IconStroke.opticalShift("backspace", 32)).toBe(-3);
        expect(IconStroke.opticalShift("backspace", 26)).toBe(-2.4);
        expect(IconStroke.opticalShift("check", 32)).toBe(0);
    });
});
