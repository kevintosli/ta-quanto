import type { Item } from "./Item";

/** A finished cart, kept in the history. */
export type Purchase = {
  id: string;
  /** ISO date of when the cart was finished. */
  finishedAt: string;
  items: Item[];
};
