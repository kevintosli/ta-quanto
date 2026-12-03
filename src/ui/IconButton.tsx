import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "./Icon";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: IconName;
  /** What it does, for screen readers (the button shows only the icon). */
  label: string;
  /** "glass" floats over content (Figma "Botão de ícone"); "solid" sits on the canvas. */
  look?: "glass" | "solid";
};

/** A round 44px button with just an icon, like the iOS controls. */
export function IconButton({ icon, label, look = "glass", className = "", ...rest }: Props) {
  const surface =
    look === "glass" ? "bg-glass ring-1 ring-stroke ring-inset backdrop-blur-xl" : "bg-raised";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`tq-press flex size-11 shrink-0 items-center justify-center rounded-full text-fg ${surface} ${className}`}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}
