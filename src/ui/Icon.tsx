import {
  Calculator,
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
  X,
  type LucideIcon,
} from "lucide-react";
import { IconStroke, type IconText } from "./IconStroke";

/** Lucide icons (lucide.dev), the same set as the Figma file. */
const ICONS = {
  alert: CircleAlert,
  backspace: Delete,
  calculator: Calculator,
  cart: ShoppingCart,
  "cart-plus": ShoppingCartPlus,
  check: Check,
  close: X,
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
  /** The text the icon sits next to; the stroke matches its weight. */
  text?: IconText;
  /** Dark icon on a light fill (e.g. ✓ on lime): slightly heavier stroke. */
  onLight?: boolean;
  className?: string;
};

export function Icon({ name, size = 24, text = "body", onLight = false, className = "" }: IconProps) {
  const Glyph = ICONS[name];
  const shift = IconStroke.opticalShift(name, size);
  return (
    <Glyph
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      absoluteStrokeWidth
      strokeWidth={IconStroke.width(text, { icon: name, onLight })}
      style={shift ? { transform: `translateX(${shift}px)` } : undefined}
      className={`inline-block shrink-0 ${className}`}
    />
  );
}
