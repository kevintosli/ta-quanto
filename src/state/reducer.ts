import { Ids } from "../domain/Ids";
import { ItemList, type ItemFields } from "../domain/Item";
import type { Purchase } from "../domain/Purchase";
import type { Settings, Snapshot, State } from "./State";

export type Action =
  /** Add a product; bought from the shopping list, it leaves the list. */
  | { type: "cart/add"; item: ItemFields; wishlistId?: string }
  | { type: "cart/update"; id: string; item: ItemFields }
  | { type: "cart/remove"; id: string }
  /** Empty the cart into a purchase of the history. */
  | { type: "cart/finish"; now: string }
  | { type: "wishlist/remove"; id: string }
  | { type: "history/remove"; id: string }
  /** Put the products of an old purchase on the shopping list. */
  | { type: "history/reuse"; id: string }
  | { type: "history/clear" }
  | { type: "settings"; settings: Partial<Settings> }
  | { type: "undo" };

const snapshot = ({ cart, wishlist, history }: State): Snapshot => ({ cart, wishlist, history });

/** Apply a change that can be undone. */
const undoable = (state: State, changes: Partial<Snapshot>): State => ({
  ...state,
  ...changes,
  undo: snapshot(state),
});

export function reducer(state: State, action: Action): State {
  const cart = new ItemList(state.cart);
  const wishlist = new ItemList(state.wishlist);

  switch (action.type) {
    case "cart/add": {
      const next = { ...state, cart: cart.add(action.item).toArray() };
      if (action.wishlistId && wishlist.has(action.wishlistId)) next.wishlist = wishlist.remove(action.wishlistId).toArray();
      return next;
    }

    case "cart/update":
      return { ...state, cart: cart.update(action.id, action.item).toArray() };

    case "cart/remove":
      if (!cart.has(action.id)) return state;
      return undoable(state, { cart: cart.remove(action.id).toArray() });

    case "cart/finish": {
      if (cart.isEmpty) return state;
      const purchase: Purchase = { id: Ids.next(), finishedAt: action.now, items: state.cart };
      return undoable(state, { cart: [], history: [purchase, ...state.history] });
    }

    case "wishlist/remove":
      if (!wishlist.has(action.id)) return state;
      return undoable(state, { wishlist: wishlist.remove(action.id).toArray() });

    case "history/remove":
      return undoable(state, { history: state.history.filter((p) => p.id !== action.id) });

    case "history/reuse": {
      const purchase = state.history.find((p) => p.id === action.id);
      if (!purchase) return state;
      // Products already on the list are not added twice
      const listed = new Set(state.wishlist.map((item) => item.name.trim().toLowerCase()));
      const missing = purchase.items.filter((item) => !item.name || !listed.has(item.name.trim().toLowerCase()));
      return undoable(state, { wishlist: wishlist.addCopies(missing).toArray() });
    }

    case "history/clear":
      if (state.history.length === 0) return state;
      return undoable(state, { history: [] });

    case "settings":
      return { ...state, settings: { ...state.settings, ...action.settings } };

    case "undo":
      if (!state.undo) return state;
      return { ...state, ...state.undo, undo: null };
  }
}
