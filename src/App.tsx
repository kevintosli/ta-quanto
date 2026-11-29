import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { Toasts } from "./components/Toasts";
import { NavContext, TABS, type Tab } from "./lib/nav";
import { useIsPhone } from "./lib/useIsPhone";
import { useVisualViewport } from "./lib/useVisualViewport";
import { CartScreen } from "./screens/CartScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { SettingsScreen } from "./screens/SettingsScreen";

// Desktop-only screen: phones never download it
const DesktopQR = lazy(() =>
  import("./components/DesktopQR").then((m) => ({ default: m.DesktopQR }))
);

const tabFromHash = (): Tab => {
  const hash = window.location.hash.slice(1) as Tab;
  return TABS.includes(hash) ? hash : "carrinho";
};

export function App() {
  const phone = useIsPhone();
  useVisualViewport();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>(tabFromHash);

  // Keep the screen in the address so reloading stays on the same one
  useEffect(() => {
    const next = tab === "carrinho" ? window.location.pathname : `#${tab}`;
    window.history.replaceState(null, "", next);
  }, [tab]);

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
      <div
        className="relative flex h-full flex-col bg-bg"
        style={{
          paddingLeft: "env(safe-area-inset-left, 0px)",
          paddingRight: "env(safe-area-inset-right, 0px)",
        }}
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
            {tab === "carrinho" && <CartScreen />}
            {tab === "historico" && <HistoryScreen onReused={() => setTab("carrinho")} />}
            {tab === "ajustes" && <SettingsScreen />}
          </motion.main>
        </AnimatePresence>
      </div>
    </NavContext.Provider>
  );
}
