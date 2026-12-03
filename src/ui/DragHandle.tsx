import { useRef, useState, type PointerEvent } from "react";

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

/** Moving more than this turns a tap into a drag. */
const DRAG_SLOP = 4;
/** Speed is measured over the last stretch of the movement. */
const VELOCITY_WINDOW = 40;

type Press = { y: number; lastY: number; lastT: number; dragged: boolean };

/**
 * The pill between the two halves of the screen. It reacts as soon as it is
 * touched: dragging resizes the panel below it; a tap toggles it.
 */
export function DragHandle({ label, expanded, onToggle, onDragStart, onDrag, onDragEnd }: DragHandleProps) {
  const press = useRef<Press | null>(null);
  const justDragged = useRef(false);
  const [pressed, setPressed] = useState(false);

  const end = (event: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const p = press.current;
    if (!p) return;
    press.current = null;
    setPressed(false);
    if (!p.dragged) return; // a tap: the click toggles
    justDragged.current = true;
    const dt = Math.max(1, event.timeStamp - p.lastT);
    const velocity = cancelled ? 0 : ((event.clientY - p.lastY) / dt) * 1000;
    onDragEnd(event.clientY - p.y, velocity);
  };

  return (
    <button
      type="button"
      aria-label={expanded ? `Fechar ${label}` : `Abrir ${label}`}
      aria-expanded={expanded}
      className="flex h-6 w-full shrink-0 touch-none items-center justify-center"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        press.current = { y: event.clientY, lastY: event.clientY, lastT: event.timeStamp, dragged: false };
        justDragged.current = false;
        setPressed(true);
      }}
      onPointerMove={(event) => {
        const p = press.current;
        if (!p) return;
        const dy = event.clientY - p.y;
        if (!p.dragged && Math.abs(dy) > DRAG_SLOP) {
          p.dragged = true;
          onDragStart();
        }
        if (event.timeStamp - p.lastT > VELOCITY_WINDOW) {
          p.lastY = event.clientY;
          p.lastT = event.timeStamp;
        }
        if (p.dragged) onDrag(dy);
      }}
      onPointerUp={(event) => end(event, false)}
      onPointerCancel={(event) => end(event, true)}
      onClick={() => {
        if (justDragged.current) justDragged.current = false;
        else onToggle();
      }}
    >
      <span
        className={`h-1.5 w-[66px] rounded-full transition-all duration-150 ${
          pressed ? "scale-150 bg-fg-disabled" : "bg-handle"
        }`}
      />
    </button>
  );
}
