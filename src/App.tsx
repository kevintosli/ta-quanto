import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { BottomNav, type Tab } from "./components/BottomNav";
import { Toasts } from "./components/Toasts";
import { useIsPhone } from "./lib/useIsPhone";
import { useVisualViewport } from "./lib/useVisualViewport";
import { CartScreen } from "./screens/CartScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { useStore } from "./state/store";
import { cartUnits } from "./state/types";

// Desktop-only screen: phones never download it
const DesktopQR = lazy(() =>
  import("./components/DesktopQR").then((m) => ({ default: m.DesktopQR }))
);

const TABS: Tab[] = ["carrinho", "historico", "ajustes"];
const tabFromHash = (): Tab => {
  const hash = window.location.hash.slice(1) as Tab;
  return TABS.includes(hash) ? hash : "carrinho";
};

export function App() {
  const phone = useIsPhone();
  useVisualViewport();
  const { state } = useStore();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>(tabFromHash);
  const [typing, setTyping] = useState(false);
  const [navMoving, setNavMoving] = useState(false);

  // Keep the tab in the address so reloading stays on the same screen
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

  const direction = (to: Tab, from: Tab) => TABS.indexOf(to) - TABS.indexOf(from);

  return (
    <div
      className="flex h-full flex-col"
      style={{ background: "linear-gradient(var(--tq-dim), transparent 146px), var(--tq-bg)" }}
    >
      <Toasts />
      <AnimatePresence mode="popLayout" initial={false} custom={tab}>
        <motion.main
          key={tab}
          className="flex min-h-0 flex-1 flex-col"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ type: "spring", stiffness: 380, damping: 36 }}
        >
          {tab === "carrinho" && <CartScreen typing={typing} onTyping={setTyping} />}
          {tab === "historico" && <HistoryScreen onReused={() => setTab("carrinho")} />}
          {tab === "ajustes" && <SettingsScreen />}
        </motion.main>
      </AnimatePresence>

      {/* Hidden while the phone keyboard is open for the product name */}
      <AnimatePresence initial={false}>
        {!typing && (
          <motion.div
            key="nav"
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
            onAnimationStart={() => setNavMoving(true)}
            onAnimationComplete={() => setNavMoving(false)}
            className="shrink-0"
            style={{ overflow: navMoving ? "hidden" : "visible" }}
          >
            <BottomNav
              value={tab}
              onChange={(next) => {
                if (direction(next, tab) !== 0) setTab(next);
              }}
              cartCount={cartUnits(state.cart)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
