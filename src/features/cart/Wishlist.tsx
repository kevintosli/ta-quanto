import { motion, useReducedMotion, useTransform } from "motion/react";
import { displayName, ItemList, lineTotal, type Item } from "../../domain/Item";
import { useDrawer, useElementHeight } from "../../hooks/useDrawer";
import { SCREENS, useNav } from "../../hooks/useNav";
import { useRowGestures } from "../../hooks/useRowGestures";
import { DragHandle } from "../../ui/DragHandle";
import { Icon } from "../../ui/Icon";
import { ItemColumns } from "../../ui/ItemColumns";
import { card, cardShape } from "../../ui/surface";
import { SwipeableRow } from "../../ui/SwipeableRow";

type Props = {
  items: readonly Item[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Tap on a product: type it on the keypad, at its last price. */
  onBuy: (item: Item) => void;
  onRemove: (id: string) => void;
};

/** At most this share of the screen for the open list. */
const MAX_SHARE = 0.45;

/**
 * The shopping list, between the cart and the keypad. Closed it is one
 * line (how many products are left and their estimated cost); its handle
 * or a tap opens it. Tapping a product sends it to the keypad, swiping it
 * left removes it. It also leads to the other screens.
 */
export function Wishlist({ items, open, onOpenChange, onBuy, onRemove }: Props) {
  const list = new ItemList(items);
  const reduce = !!useReducedMotion();
  const [body, bodyHeight] = useElementHeight<HTMLDivElement>();
  const size = Math.min(bodyHeight, Math.round(window.innerHeight * MAX_SHARE));
  const drawer = useDrawer({ open, onOpenChange, size });
  const bodyOpacity = useTransform(drawer.height, [0, Math.max(1, size * 0.5)], [0, 1]);
  const gestures = useRowGestures({ onSwipeDelete: onRemove, reduceMotion: reduce });

  return (
    <tq-wishlist className="flex shrink-0 flex-col px-4">
      <DragHandle label="lista de compras" {...drawer.handle} />
      <div className={`overflow-hidden ${card} ${cardShape.alone}`}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => onOpenChange(!open)}
          className={`flex h-11 w-full items-center px-5 text-base active:bg-holo ${open ? "text-fg-highlight" : "text-fg"}`}
        >
          <ItemColumns
            name="Lista de compras"
            units={list.size}
            amount={<span className={list.isEmpty ? "text-fg-disabled" : ""}>{list.total().format()}</span>}
          />
        </button>
        <motion.div style={{ height: drawer.height, opacity: bodyOpacity }} inert={!open} aria-hidden={!open} className="overflow-y-auto overscroll-contain">
          <div ref={body} className="flex flex-col pb-2">
            {list.isEmpty ? (
              <p className="px-5 py-3 text-sm text-fg-secondary">
                Sua lista está vazia. No Histórico, toque em “Reutilizar” numa compra para montar a lista com ela.
              </p>
            ) : (
              <ul aria-label="Produtos a comprar">
                {items.map((item) => (
                  <li key={item.id}>
                    <SwipeableRow
                      className="px-5 text-fg-secondary"
                      aria-label={`${displayName(item)}: toque para pôr no carrinho`}
                      {...gestures.bind(item.id)}
                      onClick={() => {
                        if (!gestures.consumeClick()) onBuy(item);
                      }}
                    >
                      <ItemColumns name={displayName(item)} units={item.units} amount={lineTotal(item).format()} />
                    </SwipeableRow>
                  </li>
                ))}
              </ul>
            )}
            <ScreenLinks />
          </div>
        </motion.div>
      </div>
    </tq-wishlist>
  );
}

/** Ways to the other screens, at the end of the open list. */
function ScreenLinks() {
  const { setTab } = useNav();
  return (
    <nav aria-label="Outras telas" className="flex gap-2 px-3 pt-2">
      {SCREENS.filter((s) => s.value !== "carrinho").map((screen) => (
        <button
          key={screen.value}
          type="button"
          onClick={() => setTab(screen.value)}
          className="tq-press flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-raised text-sm text-fg"
        >
          <Icon name={screen.icon} size={18} />
          {screen.label}
        </button>
      ))}
    </nav>
  );
}
