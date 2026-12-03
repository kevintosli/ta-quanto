import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { displayName, ItemList, lineTotal } from "../../domain/Item";
import { Money } from "../../domain/Money";
import { useNav } from "../../hooks/useNav";
import { useStore } from "../../state/store";
import { EmptyState } from "../../ui/EmptyState";
import { Icon } from "../../ui/Icon";
import { ItemColumns } from "../../ui/ItemColumns";
import { HEADER_SPACE, ScreenHeader } from "../../ui/ScreenHeader";
import { card } from "../../ui/surface";
const DAY = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" });
const TIME = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });
/** "sex, 28 de nov · 10:00". */
function when(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime()))
        return "";
    return `${DAY.format(date).replace(/\./g, "")} · ${TIME.format(date)}`;
}
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** Past purchases: open one to see its products, reuse it or delete it. */
export function HistoryScreen() {
    const { state } = useStore();
    const [openId, setOpenId] = useState(null);
    const history = state.history;
    const total = Money.sum(history.map((p) => new ItemList(p.items).total()));
    return (_jsxs("tq-history", { className: "relative flex min-h-0 flex-1 flex-col", children: [_jsx(ScreenHeader, { total: history.length > 0 ? total.formatBRL() : undefined, detail: plural(history.length, "compra", "compras") }), _jsx("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4", style: { paddingTop: HEADER_SPACE, paddingBottom: "calc(var(--tq-bottom) + 16px)" }, children: history.length === 0 ? (_jsx("div", { className: `flex flex-1 rounded-[32px] ${card}`, children: _jsx(EmptyState, { icon: "history", title: "Nenhuma compra ainda", children: "Quando voc\u00EA finalizar um carrinho, a compra fica guardada aqui com a data e o total." }) })) : (_jsx("ul", { className: "flex flex-col gap-2", children: history.map((purchase) => (_jsx(PurchaseCard, { purchase: purchase, open: openId === purchase.id, onToggle: () => setOpenId(openId === purchase.id ? null : purchase.id) }, purchase.id))) })) })] }));
}
function PurchaseCard({ purchase, open, onToggle }) {
    const { dispatch, notify } = useStore();
    const { setTab } = useNav();
    const reduce = useReducedMotion();
    const list = new ItemList(purchase.items);
    const detailsId = `purchase-${purchase.id}`;
    const reuse = () => {
        dispatch({ type: "history/reuse", id: purchase.id });
        notify({ kind: "success", text: "Produtos na lista de compras", undoable: true });
        setTab("carrinho");
    };
    const remove = () => {
        dispatch({ type: "history/remove", id: purchase.id });
        notify({ kind: "info", text: "Compra apagada", undoable: true });
    };
    return (_jsxs("li", { className: `overflow-hidden rounded-[32px] ${card}`, children: [_jsxs("button", { type: "button", "aria-expanded": open, "aria-controls": detailsId, onClick: onToggle, className: "flex w-full items-center gap-3 px-5 py-4 text-left active:bg-holo", children: [_jsxs("span", { className: "min-w-0 flex-1", children: [_jsx("span", { className: "block text-base font-medium text-fg-highlight first-letter:uppercase", children: when(purchase.finishedAt) }), _jsx("span", { className: "block text-sm text-fg-secondary", children: plural(list.units(), "produto", "produtos") })] }), _jsx("span", { className: "tabular text-lg font-medium whitespace-nowrap text-fg-highlight", children: list.total().formatBRL() }), _jsx(motion.span, { animate: { rotate: open ? 180 : 0 }, className: "flex text-fg-secondary", children: _jsx(Icon, { name: "chevron-down" }) })] }), _jsx(AnimatePresence, { initial: false, children: open && (_jsxs(motion.div, { id: detailsId, initial: reduce ? { opacity: 0 } : { height: 0, opacity: 0 }, animate: reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }, exit: reduce ? { opacity: 0 } : { height: 0, opacity: 0 }, transition: { type: "spring", stiffness: 380, damping: 38 }, className: "overflow-hidden", children: [_jsx("ul", { className: "border-t border-stroke px-2 py-2", children: purchase.items.map((item) => (_jsx("li", { children: _jsx(ItemColumns, { className: "h-10 px-3", name: _jsx("span", { className: item.name ? "" : "text-fg-disabled", children: displayName(item) }), units: item.units, amount: lineTotal(item).format() }) }, item.id))) }), _jsxs("div", { className: "flex gap-2 px-4 pb-4", children: [_jsxs("button", { type: "button", className: "flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand font-medium text-on-brand", onClick: reuse, children: [_jsx(Icon, { name: "list", size: 22 }), "Reutilizar"] }), _jsxs("button", { type: "button", className: "flex h-11 items-center justify-center gap-2 rounded-full bg-holo px-4 text-destructive", onClick: remove, children: [_jsx(Icon, { name: "trash", size: 22 }), "Apagar"] })] })] })) })] }));
}
