import type { ButtonHTMLAttributes } from "react";

/**
 * Key looks of the calculator (Figma "Tecla (calculadora)"): digits on the
 * raised grey, functions (⌫ + − C) a lighter grey, ✓ lime — dimmed until
 * there is a price.
 */
export type KeyTone = "digit" | "function" | "accent" | "accent-off";

const TONES: Record<KeyTone, string> = {
  digit: "bg-raised text-fg-highlight",
  function: "bg-key-fn text-fg-highlight",
  accent: "bg-brand text-on-brand",
  "accent-off": "bg-accent text-fg-disabled",
};

type KeyProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: KeyTone };

/**
 * One key of the number pad: a pill with 32px digits (keep
 * IconStroke.KEY_TEXT_PX in sync). It lights up while pressed, like the
 * iPhone calculator.
 */
export function Key({ tone = "digit", className = "", children, ...rest }: KeyProps) {
  return (
    <button
      type="button"
      className={`flex min-h-0 touch-manipulation items-center justify-center rounded-full text-[32px] leading-10 transition-[filter] duration-200 active:brightness-150 active:duration-0 data-[pressed]:brightness-150 data-[pressed]:duration-0 ${TONES[tone]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
