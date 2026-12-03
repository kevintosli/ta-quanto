import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { CartScreen } from "./features/cart/CartScreen";
import { HistoryScreen } from "./features/history/HistoryScreen";
import { SettingsScreen } from "./features/settings/SettingsScreen";
import { useIsPhone } from "./hooks/useIsPhone";
import { NavContext, TABS } from "./hooks/useNav";
import { useVisualViewport } from "./hooks/useVisualViewport";
import { Toasts } from "./ui/Toasts";
// Desktop-only screen: phones never download it
const DesktopQR = lazy(() => import("./features/desktop/DesktopQR").then((m) => ({ default: m.DesktopQR })));
const tabFromHash = () => {
    const hash = window.location.hash.slice(1);
    return TABS.includes(hash) ? hash : "carrinho";
};
/** Keep the screen in the address, so reloading stays on it. */
function useTab() {
    const [tab, setTab] = useState(tabFromHash);
    useEffect(() => {
        window.history.replaceState(null, "", tab === "carrinho" ? window.location.pathname : `#${tab}`);
    }, [tab]);
    return [tab, setTab];
}
const SCREENS = {
    carrinho: () => _jsx(CartScreen, {}),
    historico: () => _jsx(HistoryScreen, {}),
    ajustes: () => _jsx(SettingsScreen, {}),
};
export function App() {
    const phone = useIsPhone();
    useVisualViewport();
    const reduce = useReducedMotion();
    const [tab, setTab] = useTab();
    if (!phone) {
        return (_jsx(Suspense, { fallback: null, children: _jsx(DesktopQR, {}) }));
    }
    return (_jsx(NavContext.Provider, { value: { tab, setTab }, children: _jsxs("tq-app", { className: "relative flex h-full flex-col bg-bg", style: { paddingLeft: "env(safe-area-inset-left, 0px)", paddingRight: "env(safe-area-inset-right, 0px)" }, children: [_jsx(Toasts, {}), _jsx(AnimatePresence, { mode: "popLayout", initial: false, children: _jsx(motion.main, { className: "flex min-h-0 flex-1 flex-col", initial: reduce ? { opacity: 0 } : { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: reduce ? { opacity: 0 } : { opacity: 0, x: -24 }, transition: { type: "spring", stiffness: 380, damping: 36 }, children: SCREENS[tab]() }, tab) })] }) }));
}
