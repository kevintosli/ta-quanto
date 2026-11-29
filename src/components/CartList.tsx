import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { formatAmount } from "../lib/money";
import { lineTotal, type Item } from "../state/types";
import { Icon } from "./Icon";

type Props = {
  items: Item[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** From the press-and-hold menu. */
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
};

/** How long a finger must stay on a row to open its menu. */
const HOLD_MS = 450;
/** Moving more than this means scrolling, not holding. */
const HOLD_SLOP = 8;

const RISE = { type: "spring", stiffness: 360, damping: 30, mass: 0.9 } as const;

/**
 * The product being edited gets a lime pill that slides between rows.
 *
 * A product just added rises from the price field into its place, like a
 * message sent in iMessage: it starts as a pill the color of the field,
 * right where the field is, springs up to the end of the list and the pill
 * fades away, while the rows above glide up to make room.
 */
export function CartList({ items, selectedId, onSelect, onEdit, onRemove }: Props) {
  const reduce = useReducedMotion();
  const [menu, setMenu] = useState<{ item: Item; rect: DOMRect } | null>(null);
  const hold = useRef<{ timer: number; x: number; y: number; fired: boolean } | null>(null);

  const cancelHold = () => {
    if (hold.current) window.clearTimeout(hold.current.timer);
  };
  useEffect(() => cancelHold, []);

  const holdHandlers = (item: Item) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      cancelHold();
      const el = event.currentTarget;
      hold.current = {
        x: event.clientX,
        y: event.clientY,
        fired: false,
        timer: window.setTimeout(() => {
          if (!hold.current) return;
          hold.current.fired = true;
          if ("vibrate" in navigator) navigator.vibrate(12);
          setMenu({ item, rect: el.getBoundingClientRect() });
        }, HOLD_MS),
      };
    },
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
      const h = hold.current;
      if (!h || h.fired) return;
      if (Math.hypot(event.clientX - h.x, event.clientY - h.y) > HOLD_SLOP) cancelHold();
    },
    onPointerUp: cancelHold,
    onPointerCancel: cancelHold,
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  });
  const rows = useRef(new Map<string, HTMLButtonElement>());
  const known = useRef<Set<string> | null>(null);

  // Where every row was on screen before this render changed the list
  // (read during render, while the DOM still shows the previous list)
  const before = new Map<string, number>();
  for (const [id, el] of rows.current) before.set(id, el.getBoundingClientRect().top);

  useLayoutEffect(() => {
    const ids = items.map((i) => i.id);
    const previous = known.current;
    known.current = new Set(ids);
    if (!previous || reduce) return;
    const added = ids.filter((id) => !previous.has(id));
    // Only a single product typed on the keypad flies; undo or reusing a
    // purchase brings many at once and just appears
    if (added.length !== 1) return;
    const row = rows.current.get(added[0]);
    if (!row) return;

    // Make room first: the list rests at the bottom, so show its end
    const scroller = row.closest<HTMLElement>("[data-tq-scroller]");
    if (scroller) scroller.scrollTop = scroller.scrollHeight;

    // Rows already there slide from where they were to their new place
    for (const [id, el] of rows.current) {
      const top = before.get(id);
      if (id === added[0] || top === undefined) continue;
      const delta = top - el.getBoundingClientRect().top;
      if (Math.abs(delta) > 0.5) animate(el, { y: [delta, 0] }, RISE);
    }

    // The list clips its rows, so a copy of the new row flies above
    // everything, from the price field to the row's place; the real row
    // shows up when it lands
    const field = document.querySelector<HTMLElement>("[data-tq-field]");
    const to = row.getBoundingClientRect();
    const from = field?.getBoundingClientRect();
    const dy = from ? from.top + from.height / 2 - (to.top + to.height / 2) : 96;
    const ghost = row.cloneNode(true) as HTMLElement;
    ghost.setAttribute("aria-hidden", "true");
    ghost.tabIndex = -1;
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      height: `${to.height}px`,
      margin: "0",
      zIndex: "15",
      pointerEvents: "none",
    });
    document.body.appendChild(ghost);
    row.style.opacity = "0";
    const pill = ghost.querySelector<HTMLElement>("[data-tq-pill]");
    const flights = [animate(ghost, { y: [dy, 0], scale: [0.94, 1] }, RISE)];
    if (pill) flights.push(animate(pill, { opacity: [1, 1, 0] }, { duration: 0.55, times: [0, 0.55, 1], ease: "easeOut" }));
    Promise.all(flights).finally(() => {
      row.style.opacity = "";
      ghost.remove();
    });
    // `before` is measured again on every render, so it is always current
  }, [items]);

  return (
    <div className="rounded-[28px] bg-card px-2 pt-4 pb-6">
      <Highlight
        controlledItems
        value={selectedId}
        hover={false}
        click={false}
        className="inset-0 rounded-full bg-accent"
        transition={{ type: "spring", stiffness: 420, damping: 38 }}
      >
        <ul className="flex flex-col">
          {items.map((item) => {
            const selected = item.id === selectedId;
            return (
              <HighlightItem key={item.id} value={item.id} as="li" className="relative">
                  <button
                    ref={(el) => {
                      if (el) rows.current.set(item.id, el);
                      else rows.current.delete(item.id);
                    }}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${item.name || "Sem nome"}, ${item.units} ${
                      item.units === 1 ? "unidade" : "unidades"
                    }, R$ ${formatAmount(lineTotal(item))}. Toque para editar`}
                    {...holdHandlers(item)}
                    onClick={() => {
                      // The finger lifting after a hold is not a tap
                      if (hold.current?.fired) {
                        hold.current = null;
                        return;
                      }
                      onSelect(item.id);
                    }}
                    className={`relative z-[1] flex h-11 w-full items-center gap-2 rounded-full px-3 text-left text-base leading-relaxed transition-colors ${
                      selected ? "text-on-accent" : "text-fg active:bg-holo"
                    }`}
                  >
                    {/* The field's color while the new row rises */}
                    <span
                      aria-hidden
                      data-tq-pill
                      className="absolute inset-0 -z-10 rounded-full bg-raised opacity-0"
                    />
                    <span
                      className={`min-w-0 flex-1 truncate ${
                        !item.name && !selected ? "text-fg-disabled" : ""
                      }`}
                    >
                      {item.name || "Sem nome"}
                    </span>
                    <span className="tabular w-12 shrink-0 text-center">{item.units}</span>
                    <span className="tabular flex min-w-20 shrink-0 gap-2 whitespace-nowrap">
                      <span>R$</span>
                      <span className="flex-1 text-right">{formatAmount(lineTotal(item))}</span>
                    </span>
                  </button>
              </HighlightItem>
            );
          })}
        </ul>
      </Highlight>
      {createPortal(
        <AnimatePresence>
          {menu && (
            <RowMenu
              key={menu.item.id}
              item={menu.item}
              rect={menu.rect}
              reduce={!!reduce}
              onClose={() => setMenu(null)}
              onEdit={() => {
                setMenu(null);
                onEdit(menu.item.id);
              }}
              onRemove={() => {
                setMenu(null);
                onRemove(menu.item.id);
              }}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}

type RowMenuProps = {
  item: Item;
  rect: DOMRect;
  reduce: boolean;
  onClose: () => void;
  onEdit: () => void;
  onRemove: () => void;
};

const MENU_H = 2 * 48 + 16;

/**
 * Press-and-hold menu, like iOS context menus: the rest of the screen dims,
 * the row lifts in place and the actions open right below it (or above it,
 * near the bottom of the screen).
 */
function RowMenu({ item, rect, reduce, onClose, onEdit, onRemove }: RowMenuProps) {
  const below = rect.bottom + 12 + MENU_H < window.innerHeight - 16;
  const top = below ? rect.bottom + 12 : rect.top - 12 - MENU_H;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const spring = reduce ? { duration: 0 } : ({ type: "spring", stiffness: 520, damping: 34 } as const);
  return (
    <div className="fixed inset-0 z-[600]">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-scrim backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onPointerDown={(e) => {
          e.preventDefault();
          onClose();
        }}
      />
      {/* The row, lifted */}
      <motion.div
        aria-hidden
        className="absolute flex items-center gap-2 rounded-full bg-raised px-3 text-base leading-relaxed text-fg shadow-tq"
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        initial={{ scale: 1 }}
        animate={{ scale: 1.04 }}
        exit={{ scale: 1, opacity: 0 }}
        transition={spring}
      >
        <span className={`min-w-0 flex-1 truncate ${item.name ? "" : "text-fg-disabled"}`}>
          {item.name || "Sem nome"}
        </span>
        <span className="tabular w-12 shrink-0 text-center">{item.units}</span>
        <span className="tabular flex min-w-20 shrink-0 gap-2 whitespace-nowrap">
          <span>R$</span>
          <span className="flex-1 text-right">{formatAmount(lineTotal(item))}</span>
        </span>
      </motion.div>
      <motion.div
        role="menu"
        aria-label={`Opções de ${item.name || "produto sem nome"}`}
        className="absolute flex w-56 flex-col rounded-3xl bg-raised p-2 text-fg shadow-tq"
        style={{ left: rect.left + 8, top, transformOrigin: below ? "top left" : "bottom left" }}
        initial={{ opacity: 0, scale: reduce ? 1 : 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
        transition={spring}
      >
        <button
          type="button"
          role="menuitem"
          onClick={onEdit}
          className="flex h-12 items-center gap-3 rounded-full px-4 text-left text-base active:bg-holo"
        >
          <Icon name="edit" size={24} />
          Editar
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={onRemove}
          className="flex h-12 items-center gap-3 rounded-full px-4 text-left text-base text-destructive active:bg-holo"
        >
          <Icon name="delete" size={24} />
          Apagar
        </button>
      </motion.div>
    </div>
  );
}
