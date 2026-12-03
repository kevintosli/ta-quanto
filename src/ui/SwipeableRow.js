import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from "react";
import { Icon } from "./Icon";
/**
 * A full-width list row (a button) with the red delete strip that a swipe
 * to the left reveals behind it (see useRowGestures).
 */
export const SwipeableRow = forwardRef(function SwipeableRow({ selected = false, className = "", children, ...rest }, ref) {
    return (_jsxs("div", { className: "relative", children: [_jsx("span", { "aria-hidden": true, "data-tq-swipe": true, className: "pointer-events-none absolute inset-y-0 right-0 hidden w-0 items-center justify-end overflow-hidden rounded-full bg-destructive pr-4 text-on-brand", children: _jsx("span", { className: "flex transition-[scale] duration-150", children: _jsx(Icon, { name: "trash", size: 22 }) }) }), _jsx("button", { ref: ref, type: "button", "aria-pressed": selected, className: `relative z-[1] flex h-11 w-full touch-pan-y items-center rounded-full text-base leading-relaxed transition-colors ${selected ? "text-fg-highlight" : "text-fg active:bg-holo"} ${className}`, ...rest, children: children })] }));
});
