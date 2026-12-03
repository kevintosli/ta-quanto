import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { displayName, ItemList, lineTotal, type Item } from "../../domain/Item";
import { useRowGestures } from "../../hooks/useRowGestures";
import { IconButton } from "../../ui/IconButton";
import { ItemColumns } from "../../ui/ItemColumns";
import { SwipeableRow } from "../../ui/SwipeableRow";

type Props = {
  items: readonly Item[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Tap on a product: type it on the keypad, at its last price. */
  onBuy: (item: Item) => void;
  onRemove: (id: string) => void;
};

/**
 * The shopping list, opened from the "Lista" chip next to the total: a
 * sheet over the calculator. Tapping a product sends it to the keypad,
 * swiping it left removes it; a tap outside closes it.
 */
export function Wishlist({ items, open, onOpenChange, onBuy, onRemove }: Props) {
  const list = new ItemList(items);
  const reduce = !!useReducedMotion();
  const gestures = useRowGestures({ onSwipeDelete: onRemove, reduceMotion: reduce });
  const close = () => onOpenChange(false);

  return (
    <AnimatePresence>
      {open && (
        <tq-wishlist className="absolute inset-0 z-30 flex flex-col justify-end">
          <motion.button
            type="button"
            aria-label="Fechar a lista de compras"
            className="absolute inset-0 bg-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.section
            role="dialog"
            aria-label="Lista de compras"
            className="relative mx-2 flex max-h-[60%] flex-col rounded-[40px] bg-card"
            style={{ marginBottom: "var(--tq-bottom)" }}
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "110%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <header className="flex items-center gap-3 py-3 pr-3 pl-7">
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-medium text-fg-highlight">Lista de compras</span>
                <span className="block text-sm text-fg-secondary">
                  {list.size} {list.size === 1 ? "produto" : "produtos"} · R$ {list.total().format()}
                </span>
              </span>
              <IconButton icon="close" label="Fechar" look="solid" onClick={close} />
            </header>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-2 pb-4">
              {list.isEmpty ? (
                <p className="px-5 pb-2 text-sm text-fg-secondary">
                  Sua lista está vazia. No Histórico, toque em “Reutilizar” numa compra para montar a lista com ela.
                </p>
              ) : (
                <ul aria-label="Produtos a comprar">
                  {items.map((item) => (
                    <li key={item.id}>
                      <SwipeableRow
                        className="px-5"
                        aria-label={`${displayName(item)}: toque para pôr no carrinho`}
                        {...gestures.bind(item.id)}
                        onClick={() => {
                          if (!gestures.consumeClick()) onBuy(item);
                        }}
                      >
                        <ItemColumns className="text-fg-secondary" name={displayName(item)} units={item.units} amount={lineTotal(item).format()} />
                      </SwipeableRow>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.section>
        </tq-wishlist>
      )}
    </AnimatePresence>
  );
}
