import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Icon } from "./Icon";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
};

/**
 * A full-width list row (a button) with the red delete strip that a swipe
 * to the left reveals behind it (see useRowGestures).
 */
export const SwipeableRow = forwardRef<HTMLButtonElement, Props>(function SwipeableRow(
  { selected = false, className = "", children, ...rest },
  ref
) {
  return (
    <div className="relative">
      <span
        aria-hidden
        data-tq-swipe
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-0 items-center justify-end overflow-hidden rounded-full bg-destructive pr-4 text-on-brand"
      >
        <span className="flex transition-[scale] duration-150">
          <Icon name="trash" size={22} />
        </span>
      </span>
      <button
        ref={ref}
        type="button"
        aria-pressed={selected}
        className={`relative z-[1] flex h-11 w-full touch-pan-y items-center rounded-full text-base leading-relaxed transition-colors ${
          selected ? "text-fg-highlight" : "text-fg active:bg-holo"
        } ${className}`}
        {...rest}
      >
        {children}
      </button>
    </div>
  );
});
