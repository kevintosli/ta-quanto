import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The three aligned columns used everywhere a product shows up: name,
 * quantity (48px, centered) and amount (80px, right-aligned). The list
 * rows, the total, the shopping list and the entry field all line up.
 */
export function ItemColumns({ name, units, amount, className = "" }) {
    return (_jsxs("span", { className: `flex w-full min-w-0 items-center gap-2 ${className}`, children: [_jsx("span", { className: "min-w-0 flex-1 truncate text-left", children: name }), _jsx("span", { className: "tabular w-12 shrink-0 text-center", children: units }), _jsx("span", { className: "tabular min-w-20 shrink-0 text-right whitespace-nowrap", children: amount })] }));
}
