import { jsx as _jsx } from "react/jsx-runtime";
import { pressHandlers, useHoldToRepeat, useNoMagnifier } from "../hooks/usePress";
import { Key } from "./Key";
import { card, cardShape } from "./surface";
const noop = () => { };
function PadButton({ k }) {
    const action = k.onPress ?? noop;
    const repeat = useHoldToRepeat(action, k.canRepeat ?? (() => false));
    const trigger = k.trigger ?? "tap";
    const handlers = trigger === "repeat" ? repeat : trigger === "instant" ? pressHandlers(action) : { onClick: action };
    return (_jsx(Key, { tone: k.tone, "aria-label": k.label, title: k.label, "data-tq-instant": trigger === "tap" ? undefined : "", "aria-disabled": !k.onPress || undefined, tabIndex: k.onPress ? 0 : -1, ...handlers, children: k.content }));
}
/**
 * The 3-column key grid. What each key does comes from the layout, so the
 * same pad types prices, quantities or offers quantity presets.
 */
export function NumberPad({ layout, label }) {
    const ref = useNoMagnifier();
    return (_jsx("tq-number-pad", { ref: ref, role: "group", "aria-label": label, className: `grid min-h-0 flex-1 auto-rows-fr grid-cols-3 gap-2 ${card} ${cardShape.keys}`, children: layout.flat().map((k) => (_jsx(PadButton, { k: k }, k.id))) }));
}
