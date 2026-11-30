import {
  Check,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  CircleCheck,
  Delete,
  Dot,
  Grid3x3,
  History,
  Info,
  Keyboard,
  Music,
  Pencil,
  Settings,
  ShoppingCart,
  ShoppingCartPlus,
  Trash2,
  Vibrate,
  Volume2,
  X,
  type LucideIcon,
} from "lucide-react";

/**
 * Lucide icons (lucide.dev), as in the Figma file. The names are the ones
 * the app used with Material Symbols, so call sites didn't change.
 */
const ICONS: Record<string, LucideIcon> = {
  add_shopping_cart: ShoppingCartPlus,
  arrow_drop_down: ChevronDown,
  backspace: Delete,
  check: Check,
  check_circle: CircleCheck,
  close: X,
  delete: Trash2,
  dialpad: Grid3x3,
  dot: Dot,
  edit: Pencil,
  error: CircleAlert,
  expand_less: ChevronUp,
  expand_more: ChevronDown,
  history: History,
  info: Info,
  keyboard: Keyboard,
  keyboard_arrow_down: ChevronDown,
  keyboard_arrow_up: ChevronUp,
  music_note: Music,
  settings: Settings,
  shopping_cart: ShoppingCart,
  vibration: Vibrate,
  volume_up: Volume2,
};

type IconProps = {
  name: keyof typeof ICONS | string;
  size?: number;
  /** Active state (e.g. the current screen in the menu): a bolder stroke. */
  fill?: boolean;
  /** Kept for older call sites; Lucide has no grade. */
  grade?: number;
  className?: string;
};

export function Icon({ name, size = 28, fill = false, className = "" }: IconProps) {
  const Glyph = ICONS[name];
  if (!Glyph) return null;
  // Thin 1.5 stroke like the design; the dot keeps Lucide's 2 to look solid
  const stroke = name === "dot" ? 2 : fill ? 2 : 1.5;
  return (
    <Glyph
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      strokeWidth={stroke}
      absoluteStrokeWidth={false}
      className={`inline-block shrink-0 ${className}`}
    />
  );
}
