import { jsx as _jsx } from "react/jsx-runtime";
import { ItemColumns } from "../../ui/ItemColumns";
import { card, cardShape } from "../../ui/surface";
/** The sum of the cart, under its list, in the same columns. */
export function CartTotal({ list }) {
    const empty = list.isEmpty;
    const total = list.total();
    return (_jsx("tq-cart-total", { className: `shrink-0 p-2 ${card} ${cardShape.bottom}`, "aria-label": `Total: ${total.formatBRL()}, ${list.units()} ${list.units() === 1 ? "produto" : "produtos"}`, children: _jsx(ItemColumns, { className: `h-11 px-3 text-base ${empty ? "text-fg-disabled" : "text-fg-highlight"}`, name: "Total", units: list.units(), amount: total.format() }) }));
}
