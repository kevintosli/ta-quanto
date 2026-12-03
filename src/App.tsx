import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { CartScreen } from "./features/cart/CartScreen";
import { HistoryScreen } from "./features/history/HistoryScreen";
import { SettingsScreen } from "./features/settings/SettingsScreen";
import { useIsPhone } from "./hooks/useIsPhone";
import { NavContext, TABS, type Tab } from "./hooks/useNav";
import { useVisualViewport } from "./hooks/useVisualViewport";
import { Toasts } from "./ui/Toasts";

// Desktop-only screen: phones never download it
const DesktopQR = lazy(() => import("./features/desktop/DesktopQR").then((m) => ({ default: m.DesktopQR })));

const tabFromHash = (): Tab => {
  const hash = window.location.hash.slice(1) as Tab;
  return TABS.includes(hash) ? hash : "carrinho";
};

/** Keep the screen in the address, so reloading stays on it. */
function useTab() {
  const [tab, setTab] = useState<Tab>(tabFromHash);
  useEffect(() => {
    window.history.replaceState(null, "", tab === "carrinho" ? window.location.pathname : `#${tab}`);
  }, [tab]);
  return [tab, setTab] as const;
}

const SCREENS: Record<Tab, () => ReactNode> = {
  carrinho: () => <CartScreen />,
  historico: () => <HistoryScreen />,
  ajustes: () => <SettingsScreen />,
};

export function App() {
  const phone = useIsPhone();
  useVisualViewport();
  const reduce = useReducedMotion();
  const [tab, setTab] = useTab();

  if (!phone) {
    return (
      <Suspense fallback={null}>
        <DesktopQR />
      </Suspense>
    );
  }

  return (
    <NavContext.Provider value={{ tab, setTab }}>
      {/* Edge to edge: the black background covers the whole screen, while
          the content keeps clear of the notch in landscape */}
      <tq-app
        className="relative flex h-full flex-col bg-bg"
        style={{ paddingLeft: "env(safe-area-inset-left, 0px)", paddingRight: "env(safe-area-inset-right, 0px)" }}
      >
        <Toasts />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.main
            key={tab}
            className="flex min-h-0 flex-1 flex-col"
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
          >
            {SCREENS[tab]()}
          </motion.main>
        </AnimatePresence>
      </tq-app>
    </NavContext.Provider>
  );
}
