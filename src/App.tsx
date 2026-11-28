import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react";
import { BottomNav, type Tab } from "./components/BottomNav";
import { Toasts } from "./components/Toasts";
import { useHeight } from "./lib/useHeight";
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
  // Heights of what floats over the bottom of the lists (tabs, cart keypad);
  // lists use them as bottom padding so nothing stays hidden behind
  const [navHeight, setNavHeight] = useState(0);
  const [dockHeight, setDockHeight] = useState(0);
  const navRef = useHeight<HTMLDivElement>(setNavHeight);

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
      className="relative flex h-full flex-col"
      style={
        {
          background: "linear-gradient(var(--tq-dim), transparent 146px), var(--tq-bg)",
          "--nav-h": `${navHeight}px`,
          "--dock-h": `${dockHeight}px`,
        } as CSSProperties
      }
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
          {tab === "carrinho" && (
            <CartScreen typing={typing} onTyping={setTyping} onDockHeight={setDockHeight} />
          )}
          {tab === "historico" && <HistoryScreen onReused={() => setTab("carrinho")} />}
          {tab === "ajustes" && <SettingsScreen />}
        </motion.main>
      </AnimatePresence>

      {/* iOS-style progressive blur behind the floating controls: the list
          passing underneath gets blurrier towards the bottom of the screen */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] backdrop-blur-xl"
        style={{
          height: "calc(var(--nav-h) + var(--dock-h) + 48px)",
          WebkitBackdropFilter: "blur(24px)",
          maskImage: "linear-gradient(to bottom, transparent, #000 72px)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 72px)",
          background: "linear-gradient(to bottom, transparent, var(--tq-scrim-soft) 72px)",
        }}
      />

      {/* Tabs float over the content; hidden while typing the product name */}
      <AnimatePresence initial={false}>
        {!typing && (
          <motion.div
            ref={navRef}
            key="nav"
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
            onAnimationStart={() => setNavMoving(true)}
            onAnimationComplete={() => setNavMoving(false)}
            className="absolute inset-x-0 bottom-0 z-20"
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
