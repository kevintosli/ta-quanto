export type Item = {
  id: string;
  name: string;
  units: number;
  /** Price of one unit, in cents. */
  priceCents: number;
};

export type Purchase = {
  id: string;
  /** ISO date of when the cart was finished. */
  finishedAt: string;
  items: Item[];
};

export type Theme = "system" | "light" | "dark";

export type Settings = {
  theme: Theme;
  haptics: boolean;
  /** Tick sound when changing the quantity. */
  sound: boolean;
};

export type State = {
  cart: Item[];
  history: Purchase[];
  settings: Settings;
  /** What the last destructive action changed, so it can be undone. */
  undo: { cart: Item[]; history: Purchase[] } | null;
};

export const MIN_UNITS = 1;
export const MAX_UNITS = 99;

export const lineTotal = (item: Item) => item.priceCents * item.units;
export const cartTotal = (items: Item[]) =>
  items.reduce((sum, item) => sum + lineTotal(item), 0);
export const cartUnits = (items: Item[]) =>
  items.reduce((sum, item) => sum + item.units, 0);
