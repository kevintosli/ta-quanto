import { ItemList } from "../../domain/Item";
import { ItemColumns } from "../../ui/ItemColumns";
import { card, cardShape } from "../../ui/surface";

/** The sum of the cart, under its list, in the same columns. */
export function CartTotal({ list }: { list: ItemList }) {
  const empty = list.isEmpty;
  const total = list.total();
  return (
    <tq-cart-total
      className={`shrink-0 p-2 ${card} ${cardShape.bottom}`}
      aria-label={`Total: ${total.formatBRL()}, ${list.units()} ${list.units() === 1 ? "produto" : "produtos"}`}
    >
      <ItemColumns
        className={`h-11 px-3 text-base ${empty ? "text-fg-disabled" : "text-fg-highlight"}`}
        name="Total"
        units={list.units()}
        amount={total.format()}
      />
    </tq-cart-total>
  );
}
