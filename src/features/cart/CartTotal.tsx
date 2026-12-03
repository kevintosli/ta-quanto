import { ItemList } from "../../domain/Item";

type Props = {
  list: ItemList;
  /** Products left on the shopping list. */
  wishlistSize: number;
  onOpenWishlist: () => void;
};

/**
 * The sum of the cart, under its list, in the same columns (Figma
 * "Total"). The chip next to it opens the shopping list.
 */
export function CartTotal({ list, wishlistSize, onOpenWishlist }: Props) {
  const empty = list.isEmpty;
  const total = list.total();
  const units = list.units();
  return (
    <tq-cart-total
      className={`flex h-12 shrink-0 items-center gap-2 px-5 text-base font-medium ${empty ? "text-fg-disabled" : "text-fg-highlight"}`}
      aria-label={`Total: ${total.formatBRL()}, ${units} ${units === 1 ? "produto" : "produtos"}`}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        Total
        <button
          type="button"
          onClick={onOpenWishlist}
          aria-label={`Abrir a lista de compras (${wishlistSize} ${wishlistSize === 1 ? "produto" : "produtos"})`}
          className="tq-press rounded-full bg-card px-3 py-1.5 text-[13px] leading-4 font-normal text-fg-secondary"
        >
          {wishlistSize > 0 ? `Lista · ${wishlistSize}` : "Lista"}
        </button>
      </span>
      <span className="tabular w-12 shrink-0 text-center">{units}</span>
      <span className="tabular min-w-20 shrink-0 text-right whitespace-nowrap">{total.format()}</span>
    </tq-cart-total>
  );
}
