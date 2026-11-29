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
/** Swipe left past this share of the row (or fling) to delete it. */
const SWIPE_DELETE = 0.35;
const SWIPE_FLING = -700; // px/s
const SNAP_BACK = { type: "spring", stiffness: 520, damping: 40 } as const;

type Swipe = {
  /** Current horizontal offset of the row (px, ≤ 0). */
  dx: number;
  x: number;
  y: number;
  active: boolean;
  armed: boolean;
  lastX: number;
  lastT: number;
  velocity: number;
  el: HTMLButtonElement;
  bg: HTMLElement | null;
};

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
  const swipe = useRef<Swipe | null>(null);
  // The click that follows a swipe is not a tap
  const swiped = useRef(false);

  /**
   * Paint a swipe offset: the row moves with the CSS `translate` property
   * (apart from the transforms other animations use) and the red strip
   * behind it is as wide as the gap. Driven by plain numbers, not element
   * animations, so Safari never keeps a stale strip on screen.
   */
  const paintSwipe = (s: Swipe, dx: number) => {
    s.dx = dx;
    s.el.style.translate = dx < -0.5 ? `${dx}px 0` : "";
    if (s.bg) {
      // Out of the rendering entirely while not swiping
      s.bg.style.display = dx < -0.5 ? "flex" : "none";
      s.bg.style.width = `${Math.max(0, -dx)}px`;
    }
  };

  const setArmed = (s: Swipe, armed: boolean) => {
    if (armed === s.armed) return;
    s.armed = armed;
    const icon = s.bg?.firstElementChild as HTMLElement | null;
    if (icon) icon.style.scale = armed ? "1.3" : "";
    if (armed && "vibrate" in navigator) navigator.vibrate(8);
  };

  const snapBack = (s: Swipe) => {
    setArmed(s, false);
    animate(s.dx, 0, {
      ...SNAP_BACK,
      onUpdate: (dx) => paintSwipe(s, dx),
      onComplete: () => paintSwipe(s, 0),
    });
  };

  /** Swiped away: the row slides out, its space closes, then it's removed. */
  const swipeAway = async (s: Swipe, id: string) => {
    const box = s.el.parentElement;
    const width = s.el.offsetWidth;
    await animate(s.dx, -width - 24, {
      duration: 0.18,
      ease: "easeIn",
      onUpdate: (dx) => {
        s.el.style.translate = `${dx}px 0`;
        if (s.bg) s.bg.style.width = `${Math.min(width, -dx)}px`;
      },
    });
    if (box && !reduce) {
      const h = box.offsetHeight;
      box.style.overflow = "hidden";
      await animate(h, 0, {
        duration: 0.18,
        ease: "easeOut",
        onUpdate: (v) => {
          box.style.height = `${v}px`;
          box.style.opacity = String(v / h);
        },
      });
    }
    onRemove(id);
  };

  const cancelHold = () => {
    if (hold.current) window.clearTimeout(hold.current.timer);
  };
  useEffect(() => cancelHold, []);

  const holdHandlers = (item: Item, selected: boolean) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      cancelHold();
      const el = event.currentTarget;
      swiped.current = false;
      // The product being edited has the delete key instead
      swipe.current = selected
        ? null
        : {
            dx: 0,
            x: event.clientX,
            y: event.clientY,
            active: false,
            armed: false,
            lastX: event.clientX,
            lastT: event.timeStamp,
            velocity: 0,
            el,
            bg: el.parentElement?.querySelector<HTMLElement>("[data-tq-swipe]") ?? null,
          };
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
      const s = swipe.current;
      if (s && !s.active) {
        const dx = event.clientX - s.x;
        const dy = event.clientY - s.y;
        if (dx < -10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          // A sideways drag to the left: it's a swipe, not a hold or a tap
          s.active = true;
          cancelHold();
          event.currentTarget.setPointerCapture(event.pointerId);
        } else if (Math.abs(dy) > 10 || dx > 10) {
          swipe.current = null; // scrolling the list
        }
      }
      if (s?.active) {
        const dx = Math.min(0, event.clientX - s.x);
        paintSwipe(s, dx);
        setArmed(s, -dx > s.el.offsetWidth * SWIPE_DELETE);
        const dt = event.timeStamp - s.lastT;
        if (dt > 30) {
          s.velocity = ((event.clientX - s.lastX) / dt) * 1000;
          s.lastX = event.clientX;
          s.lastT = event.timeStamp;
        }
        return;
      }
      const h = hold.current;
      if (!h || h.fired) return;
      if (Math.hypot(event.clientX - h.x, event.clientY - h.y) > HOLD_SLOP) cancelHold();
    },
    onPointerUp: (event: PointerEvent<HTMLButtonElement>) => {
      cancelHold();
      const s = swipe.current;
      swipe.current = null;
      if (!s?.active) return;
      swiped.current = true;
      const dx = event.clientX - s.x;
      if (s.armed || (s.velocity < SWIPE_FLING && dx < -40)) void swipeAway(s, item.id);
      else snapBack(s);
    },
    onPointerCancel: () => {
      cancelHold();
      const s = swipe.current;
      swipe.current = null;
      if (s?.active) snapBack(s);
    },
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
    // (also an undo puts a product back in its old place: only a product
    // added at the end of the list comes from the keypad)
    if (added.length !== 1 || added[0] !== ids[ids.length - 1]) return;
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
                <div className="relative">
                  {/* Revealed behind the row while it is swiped left */}
                  <span
                    aria-hidden
                    data-tq-swipe
                    className="pointer-events-none absolute inset-y-0 right-0 hidden w-0 items-center justify-end overflow-hidden rounded-full bg-destructive pr-4 text-on-toast"
                  >
                    <span className="flex transition-[scale] duration-150">
                      <Icon name="delete" size={22} />
                    </span>
                  </span>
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
                    {...holdHandlers(item, selected)}
                    onClick={() => {
                      if (swiped.current) {
                        swiped.current = false;
                        return;
                      }
                      // The finger lifting after a hold is not a tap
                      if (hold.current?.fired) {
                        hold.current = null;
                        return;
                      }
                      onSelect(item.id);
                    }}
                    className={`relative z-[1] flex h-11 w-full touch-pan-y items-center gap-2 rounded-full px-3 text-left text-base leading-relaxed transition-colors ${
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
                </div>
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
