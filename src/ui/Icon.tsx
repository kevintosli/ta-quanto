import {
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Delete,
  Dot,
  History,
  Info,
  ListChecks,
  Minus,
  Music,
  Pencil,
  Plus,
  Settings,
  ShoppingCart,
  ShoppingCartPlus,
  Trash2,
  Vibrate,
  Volume2,
  type LucideIcon,
} from "lucide-react";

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
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  size?: number;
  /** Bolder stroke, e.g. for the active item of a menu. */
  strong?: boolean;
  className?: string;
};

export function Icon({ name, size = 24, strong = false, className = "" }: IconProps) {
  const Glyph = ICONS[name];
  // Thin 1.5 stroke like the design; the dot keeps 2 to look solid
  const stroke = strong || name === "dot" ? 2 : 1.5;
  return (
    <Glyph
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      strokeWidth={stroke}
      className={`inline-block shrink-0 ${className}`}
    />
  );
}
