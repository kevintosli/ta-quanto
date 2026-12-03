import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ItemList } from "../../domain/Item";
import { CartTotal } from "./CartTotal";
import { Keyboard } from "./Keyboard";
import { PurchasedList } from "./PurchasedList";
import { useCartEntry } from "./useCartEntry";
import { Wishlist } from "./Wishlist";
/**
 * The market screen, in two halves: information (what is in the cart and
 * its total) and controls (the shopping list and the keypad). Each handle
 * resizes the part below it and the cart gives or takes the space.
 */
export function CartScreen() {
    const entry = useCartEntry();
    return (_jsxs("tq-cart", { className: "flex min-h-0 flex-1 flex-col", style: { paddingTop: "var(--tq-top)" }, children: [_jsxs("div", { className: "flex min-h-0 flex-1 flex-col gap-2 px-4", children: [_jsx(PurchasedList, { items: entry.cart, selectedId: entry.draft.editingId, onSelect: entry.select, onEdit: entry.edit, onRemove: entry.removeItem }), _jsx(CartTotal, { list: new ItemList(entry.cart) })] }), _jsx(Wishlist, { items: entry.wishlist, open: entry.wishlistOpen, onOpenChange: entry.setWishlistOpen, onBuy: entry.buyFromWishlist, onRemove: entry.removeFromWishlist }), _jsx(Keyboard, { entry: entry })] }));
}
