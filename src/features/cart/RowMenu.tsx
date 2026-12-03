import { motion } from "motion/react";
import { useEffect } from "react";
import { displayName, lineTotal, type Item } from "../../domain/Item";
import { Icon } from "../../ui/Icon";
import { ItemColumns } from "../../ui/ItemColumns";

type Props = {
  item: Item;
  /** Where the row is on screen. */
  rect: DOMRect;
  reduce: boolean;
  onClose: () => void;
  onEdit: () => void;
  onRemove: () => void;
};

const MENU_H = 2 * 44 + 16;

/**
 * Press-and-hold menu, like iOS context menus: the rest of the screen dims,
 * the row lifts in place and the actions open right below it (or above it,
 * near the bottom of the screen).
 */
export function RowMenu({ item, rect, reduce, onClose, onEdit, onRemove }: Props) {
  const below = rect.bottom + 8 + MENU_H < window.innerHeight - 16;
  const top = below ? rect.bottom + 8 : rect.top - 8 - MENU_H;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const spring = reduce ? { duration: 0 } : ({ type: "spring", stiffness: 520, damping: 34 } as const);
  const actions = [
    { label: "Editar", icon: "edit", onClick: onEdit, tone: "" },
    { label: "Apagar", icon: "trash", onClick: onRemove, tone: "text-destructive" },
  ] as const;

  return (
    <tq-row-menu className="fixed inset-0 z-[600]">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-scrim backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onPointerDown={(event) => {
          event.preventDefault();
          onClose();
        }}
      />
      <motion.div
        aria-hidden
        className="absolute flex items-center rounded-full bg-raised px-3 text-base text-fg-highlight shadow-tq"
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        initial={{ scale: 1 }}
        animate={{ scale: 1.03 }}
        exit={{ scale: 1, opacity: 0 }}
        transition={spring}
      >
        <ItemColumns name={displayName(item)} units={item.units} amount={lineTotal(item).format()} />
      </motion.div>
      <motion.div
        role="menu"
        aria-label={`Opções de ${displayName(item)}`}
        className="absolute flex w-52 flex-col rounded-3xl bg-raised p-2 text-fg shadow-tq"
        style={{ left: rect.left + 8, top, transformOrigin: below ? "top left" : "bottom left" }}
        initial={{ opacity: 0, scale: reduce ? 1 : 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
        transition={spring}
      >
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            role="menuitem"
            onClick={action.onClick}
            className={`flex h-11 items-center gap-3 rounded-full px-4 text-left text-base active:bg-holo ${action.tone}`}
          >
            <Icon name={action.icon} size={20} />
            {action.label}
          </button>
        ))}
      </motion.div>
    </tq-row-menu>
  );
}
