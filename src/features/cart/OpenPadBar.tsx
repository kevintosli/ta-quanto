import { useVerticalDrag } from "../../hooks/useVerticalDrag";
import { Icon } from "../../ui/Icon";
import type { DragHandleProps } from "../../ui/DragHandle";

type Props = Omit<DragHandleProps, "label" | "expanded">;

/**
 * With the keypad closed and nothing to finish: a big bar to bring the
 * keypad back, by a tap or pulling it up. It keeps that pull clear of the
 * phone's home bar, whose upward swipe would leave the app.
 */
export function OpenPadBar(gesture: Props) {
  const { pressed, bind } = useVerticalDrag(gesture);
  return (
    <tq-open-pad className="flex flex-col px-4">
      <button
        type="button"
        aria-label="Abrir o teclado numérico"
        className={`flex h-18 w-full touch-none items-center gap-4 rounded-full bg-card p-1 text-left transition-transform duration-150 ${
          pressed ? "scale-[0.98]" : ""
        }`}
        {...bind}
      >
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-raised text-fg">
          <Icon name="calculator" size={28} />
        </span>
        <span className="text-base text-fg-secondary">Toque ou puxe para digitar</span>
      </button>
    </tq-open-pad>
  );
}
