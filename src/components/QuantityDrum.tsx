import { useEffect, useRef, useState, type PointerEvent } from "react";
import { MAX_UNITS, MIN_UNITS } from "../state/types";
import { Icon } from "./Icon";

/** Distance between numbers on the drum, and one step of drag. */
const STEP = 28;

// Same edge fade as the cart list (Animate UI ScrollFade, size 40, shrink
// 0.03, no blur): the numbers fade out at the top and bottom of the drum
// and shrink slightly as they near those edges.
const FADE = 40;
const SHRINK = 0.03;
const FADE_MASK = `linear-gradient(to bottom, transparent 0, #000 ${FADE}px, #000 calc(100% - ${FADE}px), transparent 100%)`;
const smooth = (v: number) => v * v * (3 - 2 * v);
const edgeDepth = (distance: number) => smooth(Math.min(1, Math.max(0, 1 - distance / (FADE * 1.75))));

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

  // iOS shows its text magnifier on a long press unless the touch itself is
  // cancelled; pointer events still arrive, so taps are read on pointerup
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stop = (event: TouchEvent) => event.preventDefault();
    el.addEventListener("touchstart", stop, { passive: false });
    return () => el.removeEventListener("touchstart", stop);
  }, []);
  const tapStep = useRef<1 | -1 | 0>(0);
  // Height of the numbers window (it grows with a taller keypad)
  const windowRef = useRef<HTMLDivElement>(null);
  const [windowH, setWindowH] = useState(128);
  useEffect(() => {
    const el = windowRef.current;
    if (!el) return;
    const measure = () => setWindowH(el.clientHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const arrow = (event.target as HTMLElement).closest<HTMLElement>("[data-step]");
    tapStep.current = arrow ? (Number(arrow.dataset.step) as 1 | -1) : 0;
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
    // A tap (no drag) on an arrow steps the quantity
    const tapped = !d.active && event.type === "pointerup" ? tapStep.current : 0;
    tapStep.current = 0;
    d.pressed = false;
    delete event.currentTarget.dataset.pressed;
    d.active = false;
    settle();
    if (tapped) step(tapped);
  };

  const numbers: number[] = [];
  // As many neighbours as fit in the window (more with a taller keypad)
  const reach = Math.ceil(windowH / 2 / STEP);
  for (let n = value - reach; n <= value + reach; n++) if (n >= MIN_UNITS && n <= MAX_UNITS) numbers.push(n);

  return (
    <div
      ref={root}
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
        data-step="1"
        className="flex h-11 w-full touch-none items-center justify-center rounded-full active:bg-holo"
        // Touch and mouse taps come through pointerup; this is the keyboard
        onClick={(e) => e.detail === 0 && step(1)}
      >
        <Icon name="keyboard_arrow_up" />
      </button>

      <div
        ref={windowRef}
        className="relative w-full flex-1 overflow-hidden"
        style={{ maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK }}
        aria-live="polite"
        aria-label={`${value} ${value === 1 ? "unidade" : "unidades"}`}
      >
        {numbers.map((n) => {
          const y = -(n - value) * STEP + offset;
          const center = windowH / 2 + y;
          const depth = edgeDepth(Math.min(center, windowH - center));
          return (
            <span
              key={n}
              aria-hidden="true"
              className={`tabular absolute inset-x-0 top-1/2 -mt-[14px] h-7 text-center font-digits text-base leading-7 ${
                n === value ? "font-semibold" : ""
              } ${rolling ? "transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]" : ""}`}
              style={{ transform: `translateY(${y}px) scale(${1 - SHRINK * depth})` }}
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
        data-step="-1"
        className={`flex h-11 w-full touch-none items-center justify-center rounded-full active:bg-holo ${
          value <= MIN_UNITS && !dragging ? "text-fg-disabled" : ""
        }`}
        onClick={(e) => e.detail === 0 && step(-1)}
      >
        <Icon name="keyboard_arrow_down" />
      </button>
    </div>
  );
}
