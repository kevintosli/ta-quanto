import { useVerticalDrag } from "../hooks/useVerticalDrag";

export type DragHandleProps = {
  /** What the handle opens, for screen readers ("teclado numérico"). */
  label: string;
  expanded: boolean;
  onToggle: () => void;
  /** The finger started dragging. */
  onDragStart: () => void;
  /** Finger travel since the press (px, positive = down). */
  onDrag: (dy: number) => void;
  /** The finger lifted after a drag, with its speed (px/s, positive = down). */
  onDragEnd: (dy: number, velocity: number) => void;
};

/**
 * The pill between the two halves of the screen. It reacts as soon as it is
 * touched: dragging resizes the panel below it; a tap toggles it.
 */
export function DragHandle({ label, expanded, ...gesture }: DragHandleProps) {
  const { pressed, bind } = useVerticalDrag(gesture);
  return (
    <button
      type="button"
      aria-label={expanded ? `Fechar ${label}` : `Abrir ${label}`}
      aria-expanded={expanded}
      className="flex h-7 w-full shrink-0 touch-none items-center justify-center"
      {...bind}
    >
      <span
        className={`h-1 w-16 rounded-full transition-all duration-150 ${
          pressed ? "scale-150 bg-fg-disabled" : "bg-handle"
        }`}
      />
    </button>
  );
}
