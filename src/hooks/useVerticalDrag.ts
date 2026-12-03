import { useRef, useState, type PointerEvent } from "react";
import type { DragHandleProps } from "../ui/DragHandle";

/** Moving more than this turns a tap into a drag. */
const DRAG_SLOP = 4;
/** Speed is measured over the last stretch of the movement. */
const VELOCITY_WINDOW = 40;

type Press = { y: number; lastY: number; lastT: number; dragged: boolean };
type Gesture = Omit<DragHandleProps, "label" | "expanded">;

/**
 * Up/down drag or tap on a button that drives a drawer (the handle, the
 * "Toque ou puxe para digitar" bar): spread `bind` on the button. Dragging
 * reports the finger's travel live; a plain tap calls onToggle.
 */
export function useVerticalDrag({ onToggle, onDragStart, onDrag, onDragEnd }: Gesture) {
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

  const bind = {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      press.current = { y: event.clientY, lastY: event.clientY, lastT: event.timeStamp, dragged: false };
      justDragged.current = false;
      setPressed(true);
    },
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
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
    },
    onPointerUp: (event: PointerEvent<HTMLButtonElement>) => end(event, false),
    onPointerCancel: (event: PointerEvent<HTMLButtonElement>) => end(event, true),
    onClick: () => {
      if (justDragged.current) justDragged.current = false;
      else onToggle();
    },
  };

  return { pressed, bind };
}
