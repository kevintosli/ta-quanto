import { Ids } from "../domain/Ids";
import { Units, type Item } from "../domain/Item";
import type { Purchase } from "../domain/Purchase";
import { DEFAULT_SETTINGS, type Settings, type State } from "./State";

/** A cart product as saved by the previous (Vue) version of the app. */
type LegacyItem = { name?: unknown; units?: unknown; price?: unknown; selected?: unknown };

/**
 * The cart keeps the key and format of the previous version of the app, so
 * carts already saved on people's phones keep working:
 *   cart_list = [{ name, units, price: "12.50", selected }]
 */
export class LegacyCartCodec {
  static decode(raw: LegacyItem): Item | null {
    const price = Number(raw.price);
    if (!Number.isFinite(price) || price < 0) return null;
    const units = Number(raw.units);
    return {
      id: Ids.next(),
      name: typeof raw.name === "string" ? raw.name : "",
      units: Number.isInteger(units) && units >= Units.MIN ? Math.min(units, Units.MAX) : Units.MIN,
      priceCents: Math.round(price * 100),
    };
  }

  static encode(item: Item) {
    return {
      name: item.name,
      units: item.units,
      price: (item.priceCents / 100).toFixed(2),
      selected: false,
    };
  }
}

const KEYS = {
  cart: "cart_list",
  wishlist: "ta_quanto_wishlist",
  history: "ta_quanto_history",
  settings: "ta_quanto_settings",
  padExtra: "ta_quanto_pad_extra",
} as const;

/**
 * Saves the app's data on this device (localStorage). Never throws: with
 * blocked or full storage (private mode) the app keeps working in memory.
 */
export class AppRepository {
  constructor(private readonly storage: Storage | null = AppRepository.defaultStorage()) {}

  private static defaultStorage(): Storage | null {
    try {
      return typeof localStorage === "undefined" ? null : localStorage;
    } catch {
      return null;
    }
  }

  load(): State {
    const legacy = this.read<LegacyItem[]>(KEYS.cart);
    const settings = this.read<Partial<Settings>>(KEYS.settings);
    return {
      cart: Array.isArray(legacy) ? legacy.map(LegacyCartCodec.decode).filter((item) => item !== null) : [],
      wishlist: this.readArray<Item>(KEYS.wishlist),
      history: this.readArray<Purchase>(KEYS.history),
      settings: { ...DEFAULT_SETTINGS, ...settings },
      undo: null,
    };
  }

  saveCart(cart: Item[]) {
    this.write(KEYS.cart, cart.map(LegacyCartCodec.encode));
  }
  saveWishlist(wishlist: Item[]) {
    this.write(KEYS.wishlist, wishlist);
  }
  saveHistory(history: Purchase[]) {
    this.write(KEYS.history, history);
  }
  saveSettings(settings: Settings) {
    this.write(KEYS.settings, settings);
  }

  /** Extra height the keypad was pulled to, in px. */
  loadPadExtra(): number {
    const value = this.read<number>(KEYS.padExtra);
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
  }
  savePadExtra(px: number) {
    this.write(KEYS.padExtra, Math.round(px));
  }

  private readArray<T>(key: string): T[] {
    const value = this.read<T[]>(key);
    return Array.isArray(value) ? value : [];
  }

  private read<T>(key: string): T | null {
    try {
      const raw = this.storage?.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null; // corrupted data: start fresh
    }
  }

  private write(key: string, value: unknown) {
    try {
      this.storage?.setItem(key, JSON.stringify(value));
    } catch {
      // storage full or blocked: keep working in memory
    }
  }
}

export const repository = new AppRepository();
