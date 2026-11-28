import type { Item, Purchase, Settings, State } from "./types";

export type Action =
  | { type: "add"; item: Omit<Item, "id"> }
  | { type: "update"; id: string; item: Omit<Item, "id"> }
  | { type: "remove"; id: string }
  | { type: "finish"; now: string }
  | { type: "history/remove"; id: string }
  | { type: "history/reuse"; id: string }
  | { type: "history/clear" }
  | { type: "settings"; settings: Partial<Settings> }
  | { type: "undo" };

let counter = 0;
export const newId = () =>
  `${Date.now().toString(36)}-${(counter++).toString(36)}`;

const withUndo = (state: State): State["undo"] => ({
  cart: state.cart,
  history: state.history,
});

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "add":
      return { ...state, cart: [...state.cart, { ...action.item, id: newId() }] };

    case "update":
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.id === action.id ? { ...action.item, id: item.id } : item
        ),
      };

    case "remove":
      if (!state.cart.some((item) => item.id === action.id)) return state;
      return {
        ...state,
        undo: withUndo(state),
        cart: state.cart.filter((item) => item.id !== action.id),
      };

    // Emptying the cart keeps the purchase in the history
    case "finish": {
      if (state.cart.length === 0) return state;
      const purchase: Purchase = {
        id: newId(),
        finishedAt: action.now,
        items: state.cart,
      };
      return {
        ...state,
        undo: withUndo(state),
        cart: [],
        history: [purchase, ...state.history],
      };
    }

    case "history/remove":
      return {
        ...state,
        undo: withUndo(state),
        history: state.history.filter((p) => p.id !== action.id),
      };

    // Put the products of an old purchase back in the cart
    case "history/reuse": {
      const purchase = state.history.find((p) => p.id === action.id);
      if (!purchase) return state;
      return {
        ...state,
        undo: withUndo(state),
        cart: [
          ...state.cart,
          ...purchase.items.map((item) => ({ ...item, id: newId() })),
        ],
      };
    }

    case "history/clear":
      if (state.history.length === 0) return state;
      return { ...state, undo: withUndo(state), history: [] };

    case "settings":
      return { ...state, settings: { ...state.settings, ...action.settings } };

    case "undo":
      if (!state.undo) return state;
      return { ...state, ...state.undo, undo: null };
  }
}
