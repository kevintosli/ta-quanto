import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useStore } from "../state/store";
import { Icon } from "./Icon";

const ICONS = { info: "info", success: "check_circle", alert: "error" } as const;

export function Toasts() {
  const { toast, undo } = useStore();
  const reduce = useReducedMotion();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[400] flex justify-center px-5"
      // Just below the floating header
      style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 100px)" }}
      role="status"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduce
                ? { opacity: 0, pointerEvents: "none" }
                : { opacity: 0, y: -12, scale: 0.98, pointerEvents: "none" }
            }
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex max-w-full items-center gap-2 rounded-full bg-toast py-2.5 pr-2.5 pl-3.5 text-sm text-on-toast shadow-tq"
          >
            <Icon name={ICONS[toast.kind]} size={20} />
            <span className="min-w-0 truncate">{toast.text}</span>
            {toast.undoable && (
              <button
                type="button"
                onClick={undo}
                className="tq-press ml-1 rounded-full bg-on-toast/15 px-3 py-1 font-semibold"
              >
                Desfazer
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
