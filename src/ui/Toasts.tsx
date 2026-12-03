import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useStore, type ToastKind } from "../state/store";
import { Icon, type IconName } from "./Icon";

const ICONS: Record<ToastKind, IconName> = { info: "info", success: "success", alert: "alert" };
/** Icon colour by kind: the status tokens (Content/Info, Success, Warning). */
const TINT: Record<ToastKind, string> = { info: "text-info", success: "text-success", alert: "text-warning" };

/** The one message of the moment, floating at the top of the screen. */
export function Toasts() {
  const { toast, undo } = useStore();
  const reduce = useReducedMotion();
  return (
    <tq-toasts
      className="pointer-events-none fixed inset-x-0 top-0 z-[400] flex justify-center px-5"
      style={{ paddingTop: "calc(var(--tq-top) + 56px)" }}
      role="status"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div
            key={toast.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0, pointerEvents: "none" } : { opacity: 0, y: -12, scale: 0.98, pointerEvents: "none" }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex max-w-full items-center gap-2 rounded-full bg-toast py-2 pr-2 pl-3.5 text-sm text-on-toast shadow-tq"
          >
            <span className={`flex ${TINT[toast.kind]}`}>
              <Icon name={ICONS[toast.kind]} size={20} />
            </span>
            <span className="min-w-0 truncate">{toast.text}</span>
            {toast.undoable && (
              <button type="button" onClick={undo} className="tq-press ml-1 rounded-full bg-button px-3 py-1 font-medium">
                Desfazer
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </tq-toasts>
  );
}
