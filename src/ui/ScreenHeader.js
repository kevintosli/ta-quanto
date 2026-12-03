import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SCREENS, useNav } from "../hooks/useNav";
import { Icon } from "./Icon";
import { card } from "./surface";
/** Space the screens below the floating header leave at the top. */
export const HEADER_SPACE = "calc(var(--tq-top) + 72px)";
/** Closes a popup on a tap outside it or on Escape. */
function useDismiss(open, close) {
    const root = useRef(null);
    useEffect(() => {
        if (!open)
            return;
        const onDown = (event) => {
            if (!root.current?.contains(event.target))
                close();
        };
        const onKey = (event) => event.key === "Escape" && close();
        document.addEventListener("pointerdown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open, close]);
    return root;
}
/**
 * Floating header of the secondary screens (Histórico, Ajustes). The title
 * opens the menu that switches screens, back to the market too.
 */
export function ScreenHeader({ total, detail }) {
    const { tab, setTab } = useNav();
    const [open, setOpen] = useState(false);
    const reduce = useReducedMotion();
    const root = useDismiss(open, () => setOpen(false));
    const current = SCREENS.find((s) => s.value === tab) ?? SCREENS[0];
    return (_jsxs("tq-screen-header", { ref: root, className: "pointer-events-none absolute inset-x-4 z-20", style: { top: "var(--tq-top)" }, children: [_jsxs("header", { className: `pointer-events-auto flex min-h-16 items-center justify-between gap-3 rounded-[32px] px-6 py-3 shadow-tq ${card}`, children: [_jsxs("button", { type: "button", "aria-haspopup": "menu", "aria-expanded": open, onClick: () => setOpen((v) => !v), className: "-ml-2 flex min-w-0 items-center gap-1 rounded-full py-1 pl-2 active:opacity-60", children: [_jsx("h1", { className: "truncate text-xl font-medium text-fg-highlight", children: current.label }), _jsx(motion.span, { animate: { rotate: open ? 180 : 0 }, className: "flex", children: _jsx(Icon, { name: "chevron-down", text: "heading" }) })] }), total && (_jsxs("div", { className: "flex min-w-0 flex-col items-end text-right", "aria-live": "polite", children: [_jsx("span", { className: "tabular text-xl font-medium whitespace-nowrap text-fg-highlight", children: total }), detail && _jsx("span", { className: "text-xs text-fg-secondary", children: detail })] }))] }), _jsx(AnimatePresence, { children: open && (_jsx(motion.ul, { role: "menu", "aria-label": "Telas", initial: reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }, transition: { type: "spring", stiffness: 520, damping: 36 }, className: "pointer-events-auto mt-2 flex w-60 origin-top-left flex-col rounded-3xl bg-raised p-2 text-fg shadow-tq", children: SCREENS.map((screen) => {
                        const active = screen.value === tab;
                        return (_jsx("li", { role: "none", children: _jsxs("button", { type: "button", role: "menuitemradio", "aria-checked": active, onClick: () => {
                                    setOpen(false);
                                    setTab(screen.value);
                                }, className: "flex h-12 w-full items-center gap-3 rounded-full px-4 text-left text-base active:bg-holo", children: [_jsx(Icon, { name: screen.icon, text: active ? "body-strong" : "body" }), _jsx("span", { className: `flex-1 ${active ? "font-medium text-fg-highlight" : ""}`, children: screen.label }), active && _jsx(Icon, { name: "check", size: 20 })] }) }, screen.value));
                    }) })) })] }));
}
