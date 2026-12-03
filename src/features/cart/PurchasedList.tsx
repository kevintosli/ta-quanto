import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { useScrollFade } from "@animate-ui/react/primitives/effects/scroll-fade";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { displayName, lineTotal, Units, type Item } from "../../domain/Item";
import { useRowGestures } from "../../hooks/useRowGestures";
import { EmptyState } from "../../ui/EmptyState";
import { ItemColumns } from "../../ui/ItemColumns";
import { SwipeableRow } from "../../ui/SwipeableRow";
import { RowMenu } from "./RowMenu";
import { useRiseIn } from "./useRiseIn";

type Props = {
  items: readonly Item[];
  /** The product being edited. */
  selectedId: string | null;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
  /** Shown in place of the selected product's row: it is typed right there. */
  editor?: ReactNode;
};

/**
 * Keep the right part of the list in view while the space around it
 * changes (panels opening, even mid-drag): the product being edited if
 * any, otherwise the end of the list when it was showing.
 */
function useKeepInView(scroller: RefObject<HTMLElement | null>, selectedId: string | null, hasItems: boolean) {
  const reveal = () => {
    const el = scroller.current;
    const row = el?.querySelector<HTMLElement>("[data-tq-editing]");
    if (!el || !row) return false;
    const box = el.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    if (r.bottom > box.bottom - 8) el.scrollTop += r.bottom - box.bottom + 8;
    else if (r.top < box.top + 8) el.scrollTop -= box.top + 8 - r.top;
    return true;
  };
  const latest = useRef(reveal);
  latest.current = reveal;

  useEffect(() => {
    if (selectedId) requestAnimationFrame(() => latest.current());
  }, [selectedId]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let atEnd = true;
    const onScroll = () => {
      atEnd = el.scrollHeight - el.clientHeight - el.scrollTop < 8;
    };
    const observer = new ResizeObserver(() => {
      if (!latest.current() && atEnd) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", onScroll);
    };
  }, [scroller, hasItems]);
}

/**
 * What is already in the cart. Tap a product to edit it, hold it for a
 * menu, swipe it left to delete it. Short lists rest at the bottom, next
 * to the total and the keypad.
 */
export function PurchasedList({ items, selectedId, onSelect, onEdit, onRemove, editor }: Props) {
  const reduce = !!useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLElement>());
  const [menu, setMenu] = useState<{ item: Item; rect: DOMRect } | null>(null);
  const hasItems = items.length > 0;

  // Animate UI scroll fade: rows fade out at the edge they scroll past. No
  // blur: per-row blur filters in a masked list draw magenta seams in Safari.
  useScrollFade(scroller, { size: 64, blur: 0, enabled: hasItems }); // Figma "Esmaecer topo"
  useKeepInView(scroller, selectedId, hasItems);
  useRiseIn(
    items.map((item) => item.id),
    rows
  );
  const gestures = useRowGestures({
    onSwipeDelete: onRemove,
    onHold: (id, rect) => {
      const item = items.find((i) => i.id === id);
      if (item) setMenu({ item, rect });
    },
    // The product being edited has the delete key instead
    canSwipe: (id) => id !== selectedId,
    reduceMotion: reduce,
  });

  return (
    <tq-purchased-list className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Room at the top for the floating buttons; rows fade out under them */}
      <div ref={scroller} data-tq-scroller className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pt-14 pb-1">
        {hasItems ? (
          <Highlight
            controlledItems
            value={selectedId}
            hover={false}
            click={false}
            className="inset-0 rounded-full bg-raised"
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
          >
            <ul className="mt-auto flex flex-col" aria-label="Produtos no carrinho">
              {items.map((item) => {
                const selected = item.id === selectedId;
                return (
                  <HighlightItem key={item.id} value={item.id} as="li" className="relative">
                    {selected && editor ? (
                      editor
                    ) : (
                      <SwipeableRow
                        ref={(el) => {
                          if (el) rows.current.set(item.id, el);
                          else rows.current.delete(item.id);
                        }}
                        selected={selected}
                        className="px-5"
                        aria-label={`${displayName(item)}, ${Units.describe(item.units)}, ${lineTotal(item).formatBRL()}. Toque para editar`}
                        {...gestures.bind(item.id)}
                        onClick={() => {
                          if (!gestures.consumeClick()) onSelect(item.id);
                        }}
                      >
                        <ItemColumns
                          className={selected ? "text-fg-highlight" : "text-fg-secondary"}
                          name={<span className={item.name || selected ? "" : "text-fg-disabled"}>{displayName(item)}</span>}
                          units={item.units}
                          amount={lineTotal(item).format()}
                        />
                      </SwipeableRow>
                    )}
                  </HighlightItem>
                );
              })}
            </ul>
          </Highlight>
        ) : (
          <EmptyState icon="cart" title="Seu carrinho está vazio">
            Digite o preço no teclado e toque em ✓ para adicionar.
          </EmptyState>
        )}
      </div>
      {createPortal(
        <AnimatePresence>
          {menu && (
            <RowMenu
              key={menu.item.id}
              item={menu.item}
              rect={menu.rect}
              reduce={reduce}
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
    </tq-purchased-list>
  );
}
