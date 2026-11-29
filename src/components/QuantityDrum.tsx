import { useRef, useState, type PointerEvent } from "react";
import { MAX_UNITS, MIN_UNITS } from "../state/types";
import { Icon } from "./Icon";

/** Distance between numbers on the drum, and one step of drag. */
const STEP = 28;

type Props = {
  value: number;
  onChange: (value: number) => void;
  /** Tell the parent to lock the rest of the screen while dragging. */
  onDragging: (dragging: boolean) => void;
  onLimit: (which: "min" | "max") => void;
  /** Feedback for each step (tick sound / vibration). */
  onStep: () => void;
  /** Unlock audio on the first touch. */
  onPrime: () => void;
};

/**
 * Quantity picker: the bar stays still and the numbers roll inside it.
 * Pulling down brings the next larger number in from the top.
 */
export function QuantityDrum({ value, onChange, onDragging, onLimit, onStep, onPrime }: Props) {
  const [offset, setOffset] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ pressed: false, active: false, startY: 0, startValue: 1, id: -1, justDragged: false });

  const settle = () => {
    setRolling(true);
    setOffset(0);
  };

  const step = (direction: 1 | -1) => {
    const next = value + direction;
    if (next > MAX_UNITS) return onLimit("max");
    if (next < MIN_UNITS) return;
    onChange(next);
    onStep();
    // Start where the new number was, then roll it into the middle
    setRolling(false);
    setOffset(-direction * STEP);
    requestAnimationFrame(() => requestAnimationFrame(settle));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    // Grows 1.5× while touched (see .tq-press); set by hand, since a
    // touch-none element doesn't reliably get :active on phones
    event.currentTarget.dataset.pressed = "";
    onPrime();
    drag.current = { pressed: true, active: false, startY: event.clientY, startValue: value, id: event.pointerId, justDragged: false };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.pressed || event.pointerId !== d.id) return;
    const dy = event.clientY - d.startY; // positive = finger moved down
    if (!d.active) {
      if (Math.abs(dy) < 6) return; // still a tap
      d.active = true;
      setDragging(true);
      setRolling(false);
      onDragging(true);
      // Every move now comes here, wherever the finger goes
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    const wanted = d.startValue + Math.round(dy / STEP);
    const next = Math.min(MAX_UNITS, Math.max(MIN_UNITS, wanted));
    let rest = dy - (next - d.startValue) * STEP;
    if (next !== wanted) rest *= 0.25; // resist past the ends
    setOffset(Math.max(-STEP, Math.min(STEP, rest)));
    if (next !== value) {
      onChange(next);
      onStep();
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.pressed) return;
    if (d.active) {
      d.justDragged = true; // the click that follows is not a tap
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      setDragging(false);
      onDragging(false);
    }
    d.pressed = false;
    delete event.currentTarget.dataset.pressed;
    d.active = false;
    settle();
  };

  const numbers: number[] = [];
  for (let n = value - 2; n <= value + 2; n++) if (n >= MIN_UNITS && n <= MAX_UNITS) numbers.push(n);

  return (
    <div
      role="group"
      aria-label="Quantidade: arraste para baixo para aumentar"
      className={`tq-press z-[2] col-start-4 row-span-4 row-start-1 flex touch-none flex-col items-center justify-between rounded-full px-1 select-none ${
        dragging ? "bg-accent text-on-accent" : "bg-raised text-fg"
      }`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={(event) => {
        if (drag.current.justDragged) {
          drag.current.justDragged = false;
          event.stopPropagation();
          event.preventDefault();
        }
      }}
    >
      <button
        type="button"
        aria-label="Aumentar quantidade"
        title="Aumentar quantidade"
        className="flex h-11 w-full touch-none items-center justify-center rounded-full active:bg-holo"
        onClick={() => step(1)}
      >
        <Icon name="keyboard_arrow_up" />
      </button>

      <div
        className="relative w-full flex-1 overflow-hidden"
        style={{ maskImage: "linear-gradient(transparent, #000 30%, #000 70%, transparent)" }}
        aria-live="polite"
        aria-label={`${value} ${value === 1 ? "unidade" : "unidades"}`}
      >
        {numbers.map((n) => {
          const y = -(n - value) * STEP + offset;
          const distance = Math.min(1, Math.abs(y) / (STEP * 2));
          return (
            <span
              key={n}
              aria-hidden="true"
              className={`tabular absolute inset-x-0 top-1/2 -mt-[14px] h-7 text-center font-digits text-base leading-7 ${
                n === value ? "font-semibold" : ""
              } ${rolling ? "transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]" : ""}`}
              style={{ transform: `translateY(${y}px) scale(${1 - distance * 0.25})`, opacity: 1 - distance * 0.75 }}
            >
              {n}
            </span>
          );
        })}
      </div>

      <button
        type="button"
        aria-label="Diminuir quantidade"
        title="Diminuir quantidade"
        className={`flex h-11 w-full touch-none items-center justify-center rounded-full active:bg-holo ${
          value <= MIN_UNITS && !dragging ? "text-fg-disabled" : ""
        }`}
        onClick={() => step(-1)}
      >
        <Icon name="keyboard_arrow_down" />
      </button>
    </div>
  );
}
