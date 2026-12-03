import { Ids } from "../domain/Ids";
import { Units } from "../domain/Item";
import { DEFAULT_SETTINGS } from "./State";
/**
 * The cart keeps the key and format of the previous version of the app, so
 * carts already saved on people's phones keep working:
 *   cart_list = [{ name, units, price: "12.50", selected }]
 */
export class LegacyCartCodec {
    static decode(raw) {
        const price = Number(raw.price);
        if (!Number.isFinite(price) || price < 0)
            return null;
        const units = Number(raw.units);
        return {
            id: Ids.next(),
            name: typeof raw.name === "string" ? raw.name : "",
            units: Number.isInteger(units) && units >= Units.MIN ? Math.min(units, Units.MAX) : Units.MIN,
            priceCents: Math.round(price * 100),
        };
    }
    static encode(item) {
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
};
/**
 * Saves the app's data on this device (localStorage). Never throws: with
 * blocked or full storage (private mode) the app keeps working in memory.
 */
export class AppRepository {
    storage;
    constructor(storage = AppRepository.defaultStorage()) {
        this.storage = storage;
    }
    static defaultStorage() {
        try {
            return typeof localStorage === "undefined" ? null : localStorage;
        }
        catch {
            return null;
        }
    }
    load() {
        const legacy = this.read(KEYS.cart);
        const settings = this.read(KEYS.settings);
        return {
            cart: Array.isArray(legacy) ? legacy.map(LegacyCartCodec.decode).filter((item) => item !== null) : [],
            wishlist: this.readArray(KEYS.wishlist),
            history: this.readArray(KEYS.history),
            settings: { ...DEFAULT_SETTINGS, ...settings },
            undo: null,
        };
    }
    saveCart(cart) {
        this.write(KEYS.cart, cart.map(LegacyCartCodec.encode));
    }
    saveWishlist(wishlist) {
        this.write(KEYS.wishlist, wishlist);
    }
    saveHistory(history) {
        this.write(KEYS.history, history);
    }
    saveSettings(settings) {
        this.write(KEYS.settings, settings);
    }
    /** Extra height the keypad was pulled to, in px. */
    loadPadExtra() {
        const value = this.read(KEYS.padExtra);
        return typeof value === "number" && Number.isFinite(value) ? value : 0;
    }
    savePadExtra(px) {
        this.write(KEYS.padExtra, Math.round(px));
    }
    readArray(key) {
        const value = this.read(key);
        return Array.isArray(value) ? value : [];
    }
    read(key) {
        try {
            const raw = this.storage?.getItem(key);
            return raw ? JSON.parse(raw) : null;
        }
        catch {
            return null; // corrupted data: start fresh
        }
    }
    write(key, value) {
        try {
            this.storage?.setItem(key, JSON.stringify(value));
        }
        catch {
            // storage full or blocked: keep working in memory
        }
    }
}
export const repository = new AppRepository();
