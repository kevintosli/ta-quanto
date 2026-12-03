import type { Item } from "../domain/Item";
import type { Purchase } from "../domain/Purchase";

export type Settings = {
  haptics: boolean;
  /** Key clicks and quantity ticks. */
  sound: boolean;
};

export const DEFAULT_SETTINGS: Settings = { haptics: true, sound: true };

/** What a destructive action changed, so it can be undone. */
export type Snapshot = Pick<State, "cart" | "wishlist" | "history">;

export type State = {
  cart: Item[];
  /** The shopping list: products still to buy. */
  wishlist: Item[];
  history: Purchase[];
  settings: Settings;
  undo: Snapshot | null;
};

export const EMPTY_STATE: State = {
  cart: [],
  wishlist: [],
  history: [],
  settings: DEFAULT_SETTINGS,
  undo: null,
};
