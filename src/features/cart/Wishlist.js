import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion, useReducedMotion, useTransform } from "motion/react";
import { displayName, ItemList, lineTotal } from "../../domain/Item";
import { useDrawer, useElementHeight } from "../../hooks/useDrawer";
import { SCREENS, useNav } from "../../hooks/useNav";
import { useRowGestures } from "../../hooks/useRowGestures";
import { DragHandle } from "../../ui/DragHandle";
import { Icon } from "../../ui/Icon";
import { ItemColumns } from "../../ui/ItemColumns";
import { card, cardShape } from "../../ui/surface";
import { SwipeableRow } from "../../ui/SwipeableRow";
/** At most this share of the screen for the open list. */
const MAX_SHARE = 0.45;
/**
 * The shopping list, between the cart and the keypad. Closed it is one
 * line (how many products are left and their estimated cost); its handle
 * or a tap opens it. Tapping a product sends it to the keypad, swiping it
 * left removes it. It also leads to the other screens.
 */
export function Wishlist({ items, open, onOpenChange, onBuy, onRemove }) {
    const list = new ItemList(items);
    const reduce = !!useReducedMotion();
    const [body, bodyHeight] = useElementHeight();
    const size = Math.min(bodyHeight, Math.round(window.innerHeight * MAX_SHARE));
    const drawer = useDrawer({ open, onOpenChange, size });
    const bodyOpacity = useTransform(drawer.height, [0, Math.max(1, size * 0.5)], [0, 1]);
    const gestures = useRowGestures({ onSwipeDelete: onRemove, reduceMotion: reduce });
    return (_jsxs("tq-wishlist", { className: "flex shrink-0 flex-col px-4", children: [_jsx(DragHandle, { label: "lista de compras", ...drawer.handle }), _jsxs("div", { className: `overflow-hidden ${card} ${cardShape.alone}`, children: [_jsx("button", { type: "button", "aria-expanded": open, onClick: () => onOpenChange(!open), className: `flex h-11 w-full items-center px-5 text-base active:bg-holo ${open ? "text-fg-highlight" : "text-fg"}`, children: _jsx(ItemColumns, { name: "Lista de compras", units: list.size, amount: _jsx("span", { className: list.isEmpty ? "text-fg-disabled" : "", children: list.total().format() }) }) }), _jsx(motion.div, { style: { height: drawer.height, opacity: bodyOpacity }, inert: !open, "aria-hidden": !open, className: "overflow-y-auto overscroll-contain", children: _jsxs("div", { ref: body, className: "flex flex-col pb-2", children: [list.isEmpty ? (_jsx("p", { className: "px-5 py-3 text-sm text-fg-secondary", children: "Sua lista est\u00E1 vazia. No Hist\u00F3rico, toque em \u201CReutilizar\u201D numa compra para montar a lista com ela." })) : (_jsx("ul", { "aria-label": "Produtos a comprar", children: items.map((item) => (_jsx("li", { children: _jsx(SwipeableRow, { className: "px-5 text-fg-secondary", "aria-label": `${displayName(item)}: toque para pôr no carrinho`, ...gestures.bind(item.id), onClick: () => {
                                                if (!gestures.consumeClick())
                                                    onBuy(item);
                                            }, children: _jsx(ItemColumns, { name: displayName(item), units: item.units, amount: lineTotal(item).format() }) }) }, item.id))) })), _jsx(ScreenLinks, {})] }) })] })] }));
}
/** Ways to the other screens, at the end of the open list. */
function ScreenLinks() {
    const { setTab } = useNav();
    return (_jsx("nav", { "aria-label": "Outras telas", className: "flex gap-2 px-3 pt-2", children: SCREENS.filter((s) => s.value !== "carrinho").map((screen) => (_jsxs("button", { type: "button", onClick: () => setTab(screen.value), className: "tq-press flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-raised text-sm text-fg", children: [_jsx(Icon, { name: screen.icon, size: 18 }), screen.label] }, screen.value))) }));
}
