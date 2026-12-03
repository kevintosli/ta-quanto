import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { SwipeToConfirm } from "../../ui/SwipeToConfirm";
/** With the keypad closed: slide to finish the purchase. */
export function FinishBar({ onFinish, onTap }) {
    return (_jsxs("tq-finish-bar", { className: "flex flex-col items-center gap-2 px-4 pt-2", children: [_jsx(SwipeToConfirm, { label: "Deslize para finalizar", icon: "cart", onConfirm: onFinish, onTap: onTap }), _jsx("p", { className: "text-xs text-fg-disabled", children: "A compra fica guardada no Hist\u00F3rico" })] }));
}
