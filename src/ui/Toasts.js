import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useStore } from "../state/store";
import { Icon } from "./Icon";
const ICONS = { info: "info", success: "success", alert: "alert" };
/** The one message of the moment, floating at the top of the screen. */
export function Toasts() {
    const { toast, undo } = useStore();
    const reduce = useReducedMotion();
    return (_jsx("tq-toasts", { className: "pointer-events-none fixed inset-x-0 top-0 z-[400] flex justify-center px-5", style: { paddingTop: "calc(var(--tq-top) + 8px)" }, role: "status", "aria-live": "polite", children: _jsx(AnimatePresence, { mode: "popLayout", children: toast && (_jsxs(motion.div, { initial: reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: reduce ? { opacity: 0, pointerEvents: "none" } : { opacity: 0, y: -12, scale: 0.98, pointerEvents: "none" }, transition: { type: "spring", stiffness: 420, damping: 32 }, className: "pointer-events-auto flex max-w-full items-center gap-2 rounded-full bg-toast py-2.5 pr-2.5 pl-3.5 text-sm text-on-toast shadow-tq", children: [_jsx(Icon, { name: ICONS[toast.kind], size: 20 }), _jsx("span", { className: "min-w-0 truncate", children: toast.text }), toast.undoable && (_jsx("button", { type: "button", onClick: undo, className: "tq-press ml-1 rounded-full bg-on-toast/15 px-3 py-1 font-semibold", children: "Desfazer" }))] }, toast.id)) }) }));
}
