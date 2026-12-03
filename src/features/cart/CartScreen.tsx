import { ItemList } from "../../domain/Item";
import { CartTotal } from "./CartTotal";
import { DraftRow } from "./DraftRow";
import { Keyboard } from "./Keyboard";
import { PurchasedList } from "./PurchasedList";
import { TopBar } from "./TopBar";
import { useCartEntry } from "./useCartEntry";
import { Wishlist } from "./Wishlist";

/**
 * The market screen, calm like a calculator: the cart list with the
 * product being typed as its last line, the total, and the keys. The
 * handle resizes the keys and the list gives or takes the space.
 */
export function CartScreen() {
  const entry = useCartEntry();
  const { draft, typingName } = entry;
  const padShown = entry.keyboardOpen && !typingName;
  const editing = draft.editingId !== null;
  const draftRow = (variant: "pill" | "inline") => (
    <DraftRow
      variant={variant}
      draft={draft}
      mode={entry.mode}
      padShown={padShown}
      typingName={typingName}
      onName={entry.setName}
      onTypingName={entry.setTypingName}
      onUnitsPress={entry.toggleUnits}
      onPricePress={entry.focusPrice}
    />
  );
  return (
    <tq-cart className="relative flex min-h-0 flex-1 flex-col" style={{ paddingTop: "var(--tq-top)" }}>
      <TopBar />
      <div className="flex min-h-0 flex-1 flex-col px-4">
        <PurchasedList
          items={entry.cart}
          selectedId={draft.editingId}
          onSelect={entry.select}
          onEdit={entry.edit}
          onRemove={entry.removeItem}
          // Editing a product: it is typed in its own row, caret and all
          editor={editing ? draftRow("inline") : undefined}
        />
        {!editing && (entry.keyboardOpen || typingName) && draftRow("pill")}
        {!typingName && (
          <CartTotal list={new ItemList(entry.cart)} wishlistSize={entry.wishlist.length} onOpenWishlist={() => entry.setWishlistOpen(true)} />
        )}
      </div>
      <Keyboard entry={entry} />
      <Wishlist
        items={entry.wishlist}
        open={entry.wishlistOpen}
        onOpenChange={entry.setWishlistOpen}
        onBuy={entry.buyFromWishlist}
        onRemove={entry.removeFromWishlist}
      />
    </tq-cart>
  );
}
