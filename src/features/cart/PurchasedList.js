import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { useScrollFade } from "@animate-ui/react/primitives/effects/scroll-fade";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { displayName, lineTotal, Units } from "../../domain/Item";
import { useRowGestures } from "../../hooks/useRowGestures";
import { EmptyState } from "../../ui/EmptyState";
import { ItemColumns } from "../../ui/ItemColumns";
import { card, cardShape } from "../../ui/surface";
import { SwipeableRow } from "../../ui/SwipeableRow";
import { RowMenu } from "./RowMenu";
import { useRiseIn } from "./useRiseIn";
/**
 * Keep the right part of the list in view while the space around it
 * changes (panels opening, even mid-drag): the product being edited if
 * any, otherwise the end of the list when it was showing.
 */
function useKeepInView(scroller, selectedId, hasItems) {
    const reveal = () => {
        const el = scroller.current;
        const row = el?.querySelector('[aria-pressed="true"]');
        if (!el || !row)
            return false;
        const box = el.getBoundingClientRect();
        const r = row.getBoundingClientRect();
        if (r.bottom > box.bottom - 8)
            el.scrollTop += r.bottom - box.bottom + 8;
        else if (r.top < box.top + 8)
            el.scrollTop -= box.top + 8 - r.top;
        return true;
    };
    const latest = useRef(reveal);
    latest.current = reveal;
    useEffect(() => {
        if (selectedId)
            requestAnimationFrame(() => latest.current());
    }, [selectedId]);
    useEffect(() => {
        const el = scroller.current;
        if (!el)
            return;
        let atEnd = true;
        const onScroll = () => {
            atEnd = el.scrollHeight - el.clientHeight - el.scrollTop < 8;
        };
        const observer = new ResizeObserver(() => {
            if (!latest.current() && atEnd)
                el.scrollTop = el.scrollHeight;
        });
        observer.observe(el);
        if (el.firstElementChild)
            observer.observe(el.firstElementChild);
        el.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            observer.disconnect();
            el.removeEventListener("scroll", onScroll);
        };
    }, [scroller, hasItems]);
}
/**
 * What is already in the cart. Tap a product to edit it, hold it for a
 * menu, swipe it left to delete it. Short lists rest at the bottom, next
 * to the total and the keypad.
 */
export function PurchasedList({ items, selectedId, onSelect, onEdit, onRemove }) {
    const reduce = !!useReducedMotion();
    const scroller = useRef(null);
    const rows = useRef(new Map());
    const [menu, setMenu] = useState(null);
    const hasItems = items.length > 0;
    // Animate UI scroll fade: rows fade out at the edge they scroll past. No
    // blur: per-row blur filters in a masked list draw magenta seams in Safari.
    useScrollFade(scroller, { size: 40, blur: 0, enabled: hasItems });
    useKeepInView(scroller, selectedId, hasItems);
    useRiseIn(items.map((item) => item.id), rows);
    const gestures = useRowGestures({
        onSwipeDelete: onRemove,
        onHold: (id, rect) => {
            const item = items.find((i) => i.id === id);
            if (item)
                setMenu({ item, rect });
        },
        // The product being edited has the delete key instead
        canSwipe: (id) => id !== selectedId,
        reduceMotion: reduce,
    });
    return (_jsxs("tq-purchased-list", { className: `flex min-h-0 flex-1 flex-col overflow-hidden ${card} ${cardShape.top}`, children: [_jsx("div", { ref: scroller, "data-tq-scroller": true, className: "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-2", children: hasItems ? (_jsx(Highlight, { controlledItems: true, value: selectedId, hover: false, click: false, className: "inset-0 rounded-full bg-raised", transition: { type: "spring", stiffness: 420, damping: 38 }, children: _jsx("ul", { className: "mt-auto flex flex-col", "aria-label": "Produtos no carrinho", children: items.map((item) => {
                            const selected = item.id === selectedId;
                            return (_jsx(HighlightItem, { value: item.id, as: "li", className: "relative", children: _jsx(SwipeableRow, { ref: (el) => {
                                        if (el)
                                            rows.current.set(item.id, el);
                                        else
                                            rows.current.delete(item.id);
                                    }, selected: selected, className: "px-3", "aria-label": `${displayName(item)}, ${Units.describe(item.units)}, ${lineTotal(item).formatBRL()}. Toque para editar`, ...gestures.bind(item.id), onClick: () => {
                                        if (!gestures.consumeClick())
                                            onSelect(item.id);
                                    }, children: _jsx(ItemColumns, { name: _jsx("span", { className: item.name || selected ? "" : "text-fg-disabled", children: displayName(item) }), units: item.units, amount: lineTotal(item).format() }) }) }, item.id));
                        }) }) })) : (_jsx(EmptyState, { icon: "cart", title: "Seu carrinho est\u00E1 vazio", children: "Digite o pre\u00E7o no teclado e toque em \u2713 para adicionar." })) }), createPortal(_jsx(AnimatePresence, { children: menu && (_jsx(RowMenu, { item: menu.item, rect: menu.rect, reduce: reduce, onClose: () => setMenu(null), onEdit: () => {
                        setMenu(null);
                        onEdit(menu.item.id);
                    }, onRemove: () => {
                        setMenu(null);
                        onRemove(menu.item.id);
                    } }, menu.item.id)) }), document.body)] }));
}
