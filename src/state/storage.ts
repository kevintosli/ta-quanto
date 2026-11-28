import type { Item, Purchase, Settings, State } from "./types";
import { newId } from "./reducer";

// The cart uses the same key and format as the previous (Vue) version of
// the app, so carts already saved on people's phones keep working:
//   cart_list = [{ name, units, price: "12.50", selected }]
const CART_KEY = "cart_list";
const HISTORY_KEY = "ta_quanto_history";
const SETTINGS_KEY = "ta_quanto_settings";

type LegacyItem = {
  name?: unknown;
  units?: unknown;
  price?: unknown;
  selected?: unknown;
};

export const DEFAULT_SETTINGS: Settings = { theme: "system", haptics: true, sound: true };

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null; // blocked storage or corrupted data: start fresh
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode): keep working in memory
  }
}

export function itemFromLegacy(raw: LegacyItem): Item | null {
  const price = Number(raw.price);
  if (!Number.isFinite(price) || price < 0) return null;
  const units = Number(raw.units);
  return {
    id: newId(),
    name: typeof raw.name === "string" ? raw.name : "",
    units: Number.isInteger(units) && units >= 1 ? Math.min(units, 99) : 1,
    priceCents: Math.round(price * 100),
  };
}

export function itemToLegacy(item: Item) {
  return {
    name: item.name,
    units: item.units,
    price: (item.priceCents / 100).toFixed(2),
    selected: false,
  };
}

export function loadState(): State {
  const legacy = read<LegacyItem[]>(CART_KEY);
  const cart = Array.isArray(legacy)
    ? legacy.map(itemFromLegacy).filter((item): item is Item => !!item)
    : [];
  const history = read<Purchase[]>(HISTORY_KEY);
  const settings = read<Partial<Settings>>(SETTINGS_KEY);
  return {
    cart,
    history: Array.isArray(history) ? history : [],
    settings: { ...DEFAULT_SETTINGS, ...(settings ?? {}) },
    undo: null,
  };
}

export function saveCart(cart: Item[]) {
  write(CART_KEY, cart.map(itemToLegacy));
}
export function saveHistory(history: Purchase[]) {
  write(HISTORY_KEY, history);
}
export function saveSettings(settings: Settings) {
  write(SETTINGS_KEY, settings);
}
