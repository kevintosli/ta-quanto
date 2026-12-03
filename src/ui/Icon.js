import { jsx as _jsx } from "react/jsx-runtime";
import { Check, ChevronDown, CircleAlert, CircleCheck, Delete, Dot, History, Info, ListChecks, Minus, Music, Pencil, Plus, Settings, ShoppingCart, ShoppingCartPlus, Trash2, Vibrate, Volume2, } from "lucide-react";
import { IconStroke } from "./IconStroke";
/** Lucide icons (lucide.dev), the same set as the Figma file. */
const ICONS = {
    alert: CircleAlert,
    backspace: Delete,
    cart: ShoppingCart,
    "cart-plus": ShoppingCartPlus,
    check: Check,
    "chevron-down": ChevronDown,
    dot: Dot,
    edit: Pencil,
    history: History,
    info: Info,
    list: ListChecks,
    minus: Minus,
    music: Music,
    plus: Plus,
    settings: Settings,
    success: CircleCheck,
    trash: Trash2,
    vibrate: Vibrate,
    volume: Volume2,
};
export function Icon({ name, size = 24, text = "body", onLight = false, className = "" }) {
    const Glyph = ICONS[name];
    const shift = IconStroke.opticalShift(name, size);
    return (_jsx(Glyph, { "aria-hidden": "true", focusable: "false", width: size, height: size, absoluteStrokeWidth: true, strokeWidth: IconStroke.width(text, { icon: name, onLight }), style: shift ? { transform: `translateX(${shift}px)` } : undefined, className: `inline-block shrink-0 ${className}` }));
}
