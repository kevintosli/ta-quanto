import type { ButtonHTMLAttributes } from "react";

export type KeyTone = "default" | "muted" | "accent" | "destructive" | "selected";

const TONES: Record<KeyTone, string> = {
  default: "text-fg active:bg-holo data-[pressed]:bg-holo",
  muted: "text-fg-disabled",
  accent: "bg-brand text-on-brand",
  destructive: "text-destructive active:bg-holo data-[pressed]:bg-holo",
  selected: "bg-raised text-fg-highlight",
};

type KeyProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: KeyTone };

/** One key (labels are text-xl: keep IconStroke.KEY_TEXT_PX in sync) of the number pad; grows 1.5× while pressed (see .tq-press). */
export function Key({ tone = "default", className = "", children, ...rest }: KeyProps) {
  return (
    <button
      type="button"
      className={`tq-press flex min-h-0 touch-manipulation items-center justify-center rounded-full text-xl transition-colors ${TONES[tone]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
