/**
 * Icon stroke that follows the typography, as in the Figma tokens
 * Icon/Stroke/*: a Lucide line should weigh like the stem of the Geist
 * text next to it, whatever the icon size.
 *
 * Geist stems measured in Figma: Regular ≈ 0.082 em, Medium ≈ 0.10 em.
 */

/** The text an icon sits next to. */
export type IconText = "body" | "body-strong" | "title" | "heading" | "key";

type TextStyle = { px: number; weight: "regular" | "medium" };

/** Font size of the number pad keys (Key.tsx uses 32px digits). */
export const KEY_TEXT_PX = 32;

const TEXT_STYLES: Record<IconText, TextStyle> = {
  body: { px: 16, weight: "regular" },
  "body-strong": { px: 16, weight: "medium" },
  title: { px: 18, weight: "regular" },
  heading: { px: 20, weight: "medium" },
  key: { px: KEY_TEXT_PX, weight: "regular" },
};

const STEM_PER_EM = { regular: 0.082, medium: 0.1 } as const;

/** Optical compensations (Icon/Stroke/Optical/*). */
const DOT_STROKE = 2; // the dot needs it to read as solid
const ON_LIGHT_EXTRA = 0.2; // dark line on a light fill looks thinner (irradiation)

/**
 * Optical alignment: shift some glyphs off the geometric centre so they look
 * centred. ⌫ has its point on the left, so its weight sits to the right:
 * 3px to the left on a 40px icon (Figma), scaled with the size.
 */
const OPTICAL_SHIFT_PER_PX: Partial<Record<string, number>> = {
  backspace: -3 / 40,
};

const round1 = (n: number) => Math.round(n * 10) / 10;

export class IconStroke {
  /** Stroke width in screen pixels (use with absoluteStrokeWidth). */
  static width(text: IconText, { icon, onLight = false }: { icon?: string; onLight?: boolean } = {}): number {
    if (icon === "dot") return DOT_STROKE;
    const { px, weight } = TEXT_STYLES[text];
    const stem = round1(px * STEM_PER_EM[weight]);
    return onLight ? round1(stem + ON_LIGHT_EXTRA) : stem;
  }

  /** Horizontal nudge in pixels for optical centring (0 for most icons). */
  static opticalShift(icon: string, size: number): number {
    return round1((OPTICAL_SHIFT_PER_PX[icon] ?? 0) * size);
  }
}
