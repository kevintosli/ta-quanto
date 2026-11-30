import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SCREENS, useNav } from "../lib/nav";
import { Icon } from "./Icon";

/** Space the lists leave at the top so they start below the floating header. */
/** Header: 80px tall, right below the status bar; lists start 8px under it. */
export const HEADER_SPACE = "calc(var(--tq-top) + 88px)";

type Props = {
  /** Total and count on the right (optional). */
  total?: string;
  detail?: string;
};

/**
 * Floating header card, always light. The title opens the menu that
 * switches between Mercado, Histórico and Ajustes.
 */
export function ScreenHeader({ total, detail }: Props) {
  const { tab, setTab } = useNav();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const current = SCREENS.find((s) => s.value === tab) ?? SCREENS[0];

  // Close the menu on a tap outside or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="pointer-events-none absolute inset-x-4 z-20"
      style={{ top: "var(--tq-top)" }}
    >
      <header className="pointer-events-auto flex min-h-20 items-center justify-between gap-3 rounded-[32px] bg-header px-8 py-4 text-on-header shadow-tq">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="-ml-2 flex min-w-0 items-center rounded-full py-1 pl-2 active:opacity-60"
        >
          <h1 className="truncate text-2xl leading-[1.3] font-semibold">{current.label}</h1>
          <motion.span animate={{ rotate: open ? 180 : 0 }} className="flex">
            <Icon name="arrow_drop_down" />
          </motion.span>
        </button>
        {total && (
          <div className="flex min-w-0 flex-col items-end px-1 text-right" aria-live="polite">
            <span className="tabular -mb-1 text-2xl leading-[1.3] font-semibold whitespace-nowrap">
              {total}
            </span>
            {detail && <span className="text-sm leading-[1.4]">{detail}</span>}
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
            className="pointer-events-auto mt-2 flex w-60 origin-top-left flex-col rounded-3xl bg-header p-2 text-on-header shadow-tq"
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
                    className="flex h-12 w-full items-center gap-3 rounded-full px-4 text-left text-base active:bg-black/5"
                  >
                    <Icon name={screen.icon} size={24} fill={active} />
                    <span className={`flex-1 ${active ? "font-semibold" : ""}`}>{screen.label}</span>
                    {active && <Icon name="check" size={20} />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Empty state shown inside a card that fills the screen. */
export function EmptyCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col rounded-[28px] bg-card px-8 py-6 text-center">
      {/* m-auto centers without cutting the top off when space is short */}
      <div className="m-auto flex flex-col items-center">{children}</div>
    </div>
  );
}
