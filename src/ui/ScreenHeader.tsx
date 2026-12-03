import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SCREENS, useNav } from "../hooks/useNav";
import { Icon } from "./Icon";
import { card } from "./surface";

/** Space the screens below the floating header leave at the top. */
export const HEADER_SPACE = "calc(var(--tq-top) + 72px)";

type Props = {
  /** Total and detail on the right (optional). */
  total?: string;
  detail?: string;
};

/** Closes a popup on a tap outside it or on Escape. */
function useDismiss(open: boolean, close: () => void) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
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
export function ScreenHeader({ total, detail }: Props) {
  const { tab, setTab } = useNav();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const root = useDismiss(open, () => setOpen(false));
  const current = SCREENS.find((s) => s.value === tab) ?? SCREENS[0];

  return (
    <tq-screen-header ref={root} className="pointer-events-none absolute inset-x-4 z-20" style={{ top: "var(--tq-top)" }}>
      <header className={`pointer-events-auto flex min-h-16 items-center justify-between gap-3 rounded-[32px] px-6 py-3 shadow-tq ${card}`}>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="-ml-2 flex min-w-0 items-center gap-1 rounded-full py-1 pl-2 active:opacity-60"
        >
          <h1 className="truncate text-xl font-medium text-fg-highlight">{current.label}</h1>
          <motion.span animate={{ rotate: open ? 180 : 0 }} className="flex">
            <Icon name="chevron-down" text="heading" />
          </motion.span>
        </button>
        {total && (
          <div className="flex min-w-0 flex-col items-end text-right" aria-live="polite">
            <span className="tabular text-xl font-medium whitespace-nowrap text-fg-highlight">{total}</span>
            {detail && <span className="text-xs text-fg-secondary">{detail}</span>}
          </div>
        )}
      </header>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="menu"
            aria-label="Telas"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 520, damping: 36 }}
            className="pointer-events-auto mt-2 flex w-60 origin-top-left flex-col rounded-3xl bg-raised p-2 text-fg shadow-tq"
          >
            {SCREENS.map((screen) => {
              const active = screen.value === tab;
              return (
                <li key={screen.value} role="none">
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => {
                      setOpen(false);
                      setTab(screen.value);
                    }}
                    className="flex h-12 w-full items-center gap-3 rounded-full px-4 text-left text-base active:bg-holo"
                  >
                    <Icon name={screen.icon} text={active ? "body-strong" : "body"} />
                    <span className={`flex-1 ${active ? "font-medium text-fg-highlight" : ""}`}>{screen.label}</span>
                    {active && <Icon name="check" size={20} />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </tq-screen-header>
  );
}
